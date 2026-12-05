# Changelog

Notable changes to the theme. Versions follow semantic versioning and match `version` in `manifest.json`.

## Unreleased (0.1.x test uploads)

- First development version, on Templating API v4.
- Self-hosted fonts: Geist (default for headings and text), Instrument Serif (optional for headings) and Geist Mono. No requests to third-party font services.
- Theme settings: 109 settings in 18 groups covering brand (with an optional dark mode logo), colors and presets, dark mode, fonts, shape and layout, motion and accessibility, header, announcement bar, home page, search, category and section pages, article page, request form, footer and custom CSS. The look settings work through design tokens; setting labels are in every language (English until translated).
- `yarn lint:manifest` checks the settings against Zendesk's limits.
- Header, announcement bar, footer and home page in Monora's design: settings-driven links, dark mode switch, mobile menu, popular searches, topic tiles with icons chosen in the settings, promoted articles and recent activity. Every page, including the ones not redesigned yet, follows the color presets and dark mode.
- Category and section pages: breadcrumbs with a compact search, a sidebar with the other topics or the category's sections (from the Help Center API, in the visitor's language, without the 100-item limit), sections in one or two columns, subsections, follow buttons and pagination.
- Article page: article tree, a contents list that highlights while reading, reading time, copy link, previous/next links, and formatting for authors: notes (blockquotes), callouts, numbered steps, tabs, accordions, scrollable tables and code blocks with a copy button. Votes, sharing, attachments, related and recently viewed articles, and comments keep working.
- Defaults: pill buttons and search fields, softer corners (16 px), a default logo and favicon, a hero subtitle and four sample popular searches. The search fields read "Search for answers". Both texts are translated for visitors.
- Search results page: the result count as the heading, a large search field, filters by type, source, category or topic and content tag (long lists collapse), results with their location and date, Zendesk's AI answer when it's on, and an empty state with search tips and a link to submit a request.
- Request form page: heading and intro, the form, and a help column with tips, the reply time from the settings and other ways to get help. The React forms (request form, request list, service catalog, approvals) follow the theme's colors, presets, light and dark mode (also when the visitor switches), font and corner settings, and so does the rich text editor.
- Content blocks for authors, on every Zendesk plan: FAQ (questions that open and close, findable with the browser's find, linkable by anchor) and release notes (a timeline of versions), plus styles for highlights and image captions.
- Alternate templates, built from the main ones: full width, FAQ and release notes for articles; tiles and article lists for categories. The sections layout setting has a tiles option for all plans.
- Fix: an empty section on a category or section page no longer takes the search page's empty-state style.
- The search button shows an arrow next to its label (only the arrow on phones).
- Community pages in Monora's design: topics as tiles, a Topics/All posts switch, filters as chips, posts with their status, votes and comments, featured posts, recent activity and a "suggest a new post" panel. The post, new post, request, requests, profile, contributions and following pages get the breadcrumb bar, headings, tabs, panels and fields in the same style, and the error page offers a search.
- Footer: a "Still need help?" band on every page (in place of the separate help blocks on the home, category and article pages), columns by default with a support column and a titled links column, a bar with the year, social links and language picker, and a dark or light color setting. The dark footer stays dark in dark mode.
- Topic icons match category and section names as well as IDs.
- Fields, text areas, the rich text editor, comment boxes and menus use the theme's corners and borders everywhere; the profile header has clearer spacing.
- Removed the community hero image and community banner settings, which no page uses anymore.
- Help band: a short label above the heading ("Contact us" by default, translated) and an optional extra button, which becomes the main button where Zendesk doesn't offer visitors the request form. The footer links column has four sample links, and on phones the support and links columns sit side by side.
- Fix: `yarn build` now builds the alternate templates itself (Yarn doesn't run `prebuild` scripts), so they always match the main templates.
- `yarn package` builds the theme zip for import, and `yarn package:source` builds the source zip.
- Footer: a categories column (your first five categories, in the visitor's language, with a setting to turn it off), a default line under the help center's name, and the brand and link columns in one row on wide screens.
- The default hero image is a grayscale abstract photo (CC0) instead of a flat grey placeholder. Muted text over a hero image keeps a 4.5:1 contrast, and the next section has its own space.
- Article page: when only one of the related and recently viewed lists has articles, it takes the full width instead of leaving an empty column.
- Removed the home page's community block and its setting: the header, the footer's help band and its support column already link to the community.
