// Builds the alternate page templates from the main ones, so a fix to
// article_page.hbs or category_page.hbs reaches every variant:
//
//   templates/article_pages/full_width.hbs     no sidebar or contents column
//   templates/article_pages/faq.hbs            questions open and close
//   templates/article_pages/release_notes.hbs  entries on a timeline
//   templates/category_pages/tiles.hbs         sections as tiles
//   templates/category_pages/article_lists.hbs sections with their articles
//
// The main templates mark the parts that change with {{!-- mn:name --}} and
// {{!-- /mn:name --}} comments. Every change must match exactly once, or
// the build stops. Runs before each `yarn build`.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const templates = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "templates"
);

const GENERATED = "{{!-- Built from ";

function read(name) {
  const source = fs.readFileSync(path.join(templates, name), "utf8");
  if (source.startsWith(GENERATED)) {
    throw new Error(`${name} is a built template, not the main one`);
  }
  return source;
}

function once(source, search, file) {
  const count = source.split(search).length - 1;
  if (count !== 1) {
    throw new Error(`${file}: expected "${search}" once, found ${count}`);
  }
}

function replace(source, search, replacement, file) {
  once(source, search, file);
  return source.replace(search, () => replacement);
}

// Removes a marked block, its markers and the line breaks around it
function remove(source, name, file) {
  const start = `{{!-- mn:${name} --}}`;
  const end = `{{!-- /mn:${name} --}}`;
  once(source, start, file);
  once(source, end, file);
  const from = source.lastIndexOf("\n", source.indexOf(start));
  const to = source.indexOf(end) + end.length;
  return source.slice(0, from) + source.slice(to);
}

// Puts what is inside one marked block in place of `outer`, the
// {{#is}}…{{/is}} that holds both branches, one indent level up
function keep(source, name, outer, file) {
  const start = `{{!-- mn:${name} --}}`;
  const end = `{{!-- /mn:${name} --}}`;
  once(source, outer, file);
  const inner = outer
    .slice(outer.indexOf(start) + start.length, outer.indexOf(end))
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => line.replace(/^ {2}/, ""))
    .join("\n");
  const from = source.lastIndexOf("\n", source.indexOf(outer)) + 1;
  const to = source.indexOf(outer) + outer.length;
  return source.slice(0, from) + inner + source.slice(to);
}

function header(main) {
  return (
    `${GENERATED}${main} by bin/build-templates.mjs. Edit ${main} ` +
    `instead: yarn build writes this file again. --}}\n`
  );
}

// Files are written only once every template has been built
const outputs = [];

function write(folder, name, content) {
  outputs.push({ folder, name, content });
}

// Article templates
{
  const file = "article_page.hbs";
  const article = read(file);
  const layout =
    '<div class="mn-container mn-doc-layout" id="article-container">';
  const body = '<div class="mn-prose article-body" data-mn-doc-body>';

  let fullWidth = remove(article, "sidebar", file);
  fullWidth = remove(fullWidth, "toc-column", file);
  fullWidth = replace(
    fullWidth,
    layout,
    '<div class="mn-container mn-doc-layout mn-doc-layout--wide" id="article-container">',
    file
  );
  write("article_pages", "full_width.hbs", header(file) + fullWidth);

  let faq = remove(article, "toc-inline", file);
  faq = remove(faq, "toc-column", file);
  faq = replace(
    faq,
    body,
    '<div class="mn-prose article-body mn-faq" data-mn-doc-body>',
    file
  );
  write("article_pages", "faq.hbs", header(file) + faq);

  const releaseNotes = replace(
    article,
    body,
    '<div class="mn-prose article-body mn-releases" data-mn-doc-body>',
    file
  );
  write("article_pages", "release_notes.hbs", header(file) + releaseNotes);
}

// Category templates
{
  const file = "category_page.hbs";
  const category = read(file);
  const from = category.indexOf("{{#is settings.category_layout 'tiles'}}");
  const to =
    category.indexOf("{{/is}}", category.indexOf("{{!-- /mn:list --}}")) +
    "{{/is}}".length;
  if (from < 0 || to < from) {
    throw new Error(`${file}: the tiles and list branches were not found`);
  }
  const branches = category.slice(from, to);

  const tiles = keep(category, "tiles", branches, file);
  write("category_pages", "tiles.hbs", header(file) + tiles);

  let lists = keep(category, "list", branches, file);
  lists = replace(
    lists,
    "mn-sections--{{settings.category_layout}}",
    "mn-sections--two",
    file
  );
  write("category_pages", "article_lists.hbs", header(file) + lists);
}

for (const { folder, name, content } of outputs) {
  const dir = path.join(templates, folder);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), content);
}
