#!/usr/bin/env node
// Checks manifest.json against Zendesk's documented limits for theme settings
// and checks that every label is in every translations/*.json file.
// Run with `yarn lint:manifest`. Exits with 1 when something would fail on import.
import fs from "fs";
import path from "path";

const TYPES = new Set(["text", "list", "checkbox", "color", "file", "range"]);
const MAX_VARIABLES = 200;
const MAX_IDENTIFIER = 30;
const MAX_LABEL = 40;
const MAX_DESCRIPTION = 80;
const MAX_TEXT = 1000;
const MIN_OPTIONS = 2;
const MAX_OPTIONS = 20;

const errors = [];
const warnings = [];
const manifest = JSON.parse(fs.readFileSync("manifest.json", "utf8"));
const translationsDir = "translations";
const locales = fs
  .readdirSync(translationsDir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => [
    path.basename(file, ".json"),
    JSON.parse(fs.readFileSync(path.join(translationsDir, file), "utf8")),
  ]);
const english = Object.fromEntries(locales)["en-us"] || {};
const settingsFiles = fs.existsSync("settings")
  ? fs.readdirSync("settings")
  : [];

if (manifest.api_version !== 4)
  errors.push(`api_version is ${manifest.api_version}, expected 4`);
if (!/^\d+\.\d+\.\d+$/.test(manifest.version || ""))
  errors.push(`version "${manifest.version}" is not semver`);
for (const field of ["name", "author", "default_locale"])
  if (!manifest[field]) errors.push(`"${field}" is missing`);

const keys = new Set();
const identifiers = new Set();
let count = 0;

for (const group of manifest.settings) {
  keys.add(group.label);
  for (const v of group.variables) {
    count += 1;
    const where = `setting "${v.identifier}"`;
    if (identifiers.has(v.identifier)) errors.push(`${where} is defined twice`);
    identifiers.add(v.identifier);
    if (!/^[A-Za-z0-9_]+$/.test(v.identifier) || v.identifier.length > MAX_IDENTIFIER)
      errors.push(`${where}: identifier must be letters, digits and _, up to ${MAX_IDENTIFIER} characters`);
    if (!TYPES.has(v.type)) errors.push(`${where}: unknown type "${v.type}"`);
    if (!v.label || v.label.length > MAX_LABEL)
      errors.push(`${where}: label key missing or over ${MAX_LABEL} characters`);
    if (v.description && v.description.length > MAX_DESCRIPTION)
      errors.push(`${where}: description key over ${MAX_DESCRIPTION} characters`);
    keys.add(v.label);
    if (v.description) keys.add(v.description);

    switch (v.type) {
      case "text":
        if (typeof v.value !== "string" || v.value.length > MAX_TEXT)
          errors.push(`${where}: text value must be a string up to ${MAX_TEXT} characters`);
        break;
      case "checkbox":
        if (typeof v.value !== "boolean") errors.push(`${where}: checkbox value must be true or false`);
        break;
      case "color":
        if (!/^#[0-9A-Fa-f]{6}$/.test(v.value || "")) errors.push(`${where}: color value must be #RRGGBB`);
        break;
      case "range":
        if (![v.min, v.max, v.value].every(Number.isInteger) || v.min >= v.max || v.value < v.min || v.value > v.max)
          errors.push(`${where}: range needs whole numbers min < max and a value between them`);
        break;
      case "list": {
        const options = v.options || [];
        if (options.length < MIN_OPTIONS || options.length > MAX_OPTIONS)
          errors.push(`${where}: list needs ${MIN_OPTIONS} to ${MAX_OPTIONS} options`);
        for (const option of options)
          if (!option.label || option.label.length > MAX_LABEL)
            errors.push(`${where}: option label missing or over ${MAX_LABEL} characters`);
        if (!options.some((option) => option.value === v.value))
          errors.push(`${where}: default value is not one of the options`);
        break;
      }
      case "file":
        if ("value" in v) errors.push(`${where}: file settings take no value`);
        if (!settingsFiles.some((file) => path.parse(file).name === v.identifier))
          errors.push(`${where}: no default file named "${v.identifier}.*" in settings/`);
        break;
    }
  }
}

if (count > MAX_VARIABLES) errors.push(`${count} settings, the limit is ${MAX_VARIABLES}`);
for (const required of ["logo", "favicon"])
  if (!identifiers.has(required)) errors.push(`required file setting "${required}" is missing`);

for (const key of keys) {
  if (!(key in english)) errors.push(`label "${key}" is missing in en-us.json`);
}
for (const [locale, strings] of locales) {
  if (locale === "en-us") continue;
  const missing = [...keys].filter((key) => !(key in strings));
  if (missing.length) errors.push(`${locale}.json is missing ${missing.length} labels, e.g. "${missing[0]}"`);
  if (locale.startsWith("en")) continue;
  const untranslated = [...keys].filter((key) => strings[key] === english[key]);
  if (untranslated.length) warnings.push(`${locale}: ${untranslated.length} labels still in English`);
}

console.log(`${count} settings in ${manifest.settings.length} groups, ${keys.size} labels, ${locales.length} languages`);
if (warnings.length) {
  const total = warnings.length;
  console.log(`Untranslated labels in ${total} languages (shown in English until translated).`);
  if (process.argv.includes("--verbose")) warnings.forEach((w) => console.log(`  ${w}`));
}
if (errors.length) {
  errors.forEach((e) => console.error(`error: ${e}`));
  process.exit(1);
}
console.log("Manifest OK");
