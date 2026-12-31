# Monora

A Zendesk help center theme by AddictedToWeb. Minimal, flat and accessible, with dark mode and an on/off animations setting.

It uses Zendesk's current theme framework (Templating API v4) and supports the request form, request list, service catalog, approvals and AI-generated answers in search. Monora is free.

![Monora's home page: a large title, a search field with popular searches, and category tiles with icons](.github/screenshot.png)

- **Demo:** [d3v-addictedtoweb.zendesk.com](https://d3v-addictedtoweb.zendesk.com/hc/en-us), with a Customize panel to try the settings
- **Support:** [support.addictedtoweb.com](https://support.addictedtoweb.com)

## Install it on your help center

You need a Zendesk plan with help center themes. Editing the theme's code needs Guide Professional or higher.

- **From the Zendesk Marketplace** (once the listing is live): in Knowledge admin, open **Customize design**, select **Marketplace**, find Monora and select **Install**.
- **From this repository:** build the package (see below) with `yarn package`, then in **Customize design** select **Add theme** › **Import theme** and upload `theme.zip`.

Either way, Monora is added next to your current theme and isn't live until you publish it. Set it up in its **Customize** panel first.

## Develop

### Requirements

- Node.js 22 (see `.nvmrc`).
- Yarn 4, bundled in `.yarn/releases` and enabled with `corepack enable`.

### Getting started

```bash
corepack enable
PUPPETEER_SKIP_DOWNLOAD=1 yarn install
yarn build
```

`PUPPETEER_SKIP_DOWNLOAD=1` skips a 150 MB browser download that only the accessibility audit needs.

### Commands

| Command | What it does |
|---|---|
| `yarn start` | Builds, watches for changes and starts the local preview |
| `yarn build` | Production build of `script.js`, `style.css` and `assets/*-bundle.js` |
| `yarn test` | Unit tests |
| `yarn eslint src` | Lints the JavaScript and TypeScript sources |
| `yarn lint:manifest` | Checks the theme settings against Zendesk's limits and the translations |
| `yarn package` | Zips the files Zendesk needs into `theme.zip`, for importing in Admin Center |
| `yarn package:source` | Zips the source code of the last commit into `theme-source.zip`, without git history or internal files |

`script.js`, `style.css` and the `assets/*-bundle.js` files are generated. Edit `src/` and `styles/`, then build.

### Local preview

The preview shows your local files on a real help center, only in your browser. The live theme does not change.

1. Sign in once. The command opens Zendesk in your browser to approve access (OAuth, no API token needed) and keeps the credentials in the system keychain:

   ```bash
   yarn zcli login -s <subdomain>
   ```

2. Start the preview:

   ```bash
   yarn start
   ```

3. Open the link it prints, `https://<subdomain>.zendesk.com/hc/admin/local_preview/start`, while signed in to Zendesk as an admin. To leave preview mode, open `/hc/admin/local_preview/stop` and stop the command with Ctrl+C.

### Project structure

| Path | Contents |
|---|---|
| `manifest.json` | Theme name, version and the settings shown in the theme editor |
| `templates/` | Page templates (Curlybars, a subset of Handlebars) |
| `templates/article_pages/`, `templates/category_pages/` | Alternate templates (full width, FAQ, release notes; tiles, article lists), built from `article_page.hbs` and `category_page.hbs` by `bin/build-templates.mjs` on each `yarn build`. Edit the main templates, not these. |
| `styles/` | SCSS, compiled into `style.css` |
| `src/` | JavaScript: `src/*.js` becomes `script.js`, `src/modules/` holds the React modules (request form, request list, service catalog, approvals) |
| `assets/` | Fonts, images and the generated module bundles |
| `settings/` | Default files for `file` settings (logo, favicon, images) |
| `translations/` | Settings labels in each language |

### Theme settings

Everything a help center admin can change lives in the settings panel, defined in `manifest.json` (119 settings in 17 groups; Zendesk allows 200).

- **Look** (colors, presets, dark mode, fonts, sizes, corners, spacing, motion) becomes CSS custom properties in `styles/_settings.scss`. Styles use the `--mn-*` tokens, never the settings directly. Settings that are lists reach CSS as data attributes on `<html>`, set early in `templates/document_head.hbs`.
- **Content and toggles** (links, texts, show/hide options) are read in the templates with `{{settings.name}}`.
- **Custom CSS** is added after the theme styles by `templates/document_head.hbs`.

To add a setting:

1. Add it to `manifest.json`, with `<identifier>_label` and `<identifier>_description` keys.
2. Add those keys to every `translations/*.json` (English in the other languages until translated).
3. Run `yarn lint:manifest`. It checks Zendesk's limits and the translations, and fails on anything that would break the import.

### Fonts

The fonts are self-hosted, so the theme makes no requests to Google Fonts or any other third party. Geist (headings and text), Geist Mono (code) and Instrument Serif (optional headings) ship as `.woff2` files in `assets/`, declared in `styles/_fonts.scss`. Each language subset loads only when a page uses it.

To add a font:

1. Put the `.woff2` files in `assets/`. Names may contain letters, numbers, `.`, `-`, `_` and `+`, up to 50 characters.
2. Reference each file as `$assets-<name>-woff2`, with dots in the name replaced by dashes, in an `@font-face` rule.
3. Add the font to the `heading_font` and `text_font` options in `manifest.json`.
4. Add its license to `assets/font-licenses.txt`.

## Support and bug reports

Questions about setting Monora up: [support.addictedtoweb.com](https://support.addictedtoweb.com). Bugs in the theme: open an issue in this repository, with the page, the browser and what you expected to see.

## License

Monora started from Zendesk's open-source [Copenhagen theme](https://github.com/zendesk/copenhagen_theme) (Apache 2.0). The code is licensed under the Apache License 2.0 (see `LICENSE` and `NOTICE`). The bundled fonts are licensed under the SIL Open Font License 1.1 (see `assets/font-licenses.txt`).
