# Changelog

Notable changes to the theme. Versions follow semantic versioning and match `version` in `manifest.json`.

## Unreleased (0.1.x test uploads)

- First development version, on Templating API v4.
- Self-hosted fonts: Geist (default for headings and text), Instrument Serif (optional for headings) and Geist Mono. No requests to third-party font services.
- Theme settings: 105 settings in 18 groups covering brand (with an optional dark mode logo), colors and presets, dark mode, fonts, shape and layout, motion and accessibility, header, announcement bar, home page, search, category and section pages, article page, request form, footer and custom CSS. The look settings work through design tokens; setting labels are in every language (English until translated).
- `yarn lint:manifest` checks the settings against Zendesk's limits.
- Header, announcement bar, footer and home page in Monora's design: settings-driven links, dark mode switch, mobile menu, popular searches, topic tiles with icons chosen in the settings, promoted articles, recent activity, community and help blocks. Every page, including the ones not redesigned yet, follows the color presets and dark mode.
- Category and section pages: breadcrumbs with a compact search, a sidebar with the other topics or the category's sections (from the Help Center API, in the visitor's language, without the 100-item limit), sections in one or two columns, subsections, follow buttons and pagination.
- Article page: article tree, a contents list that highlights while reading, reading time, copy link, previous/next links, and formatting for authors: notes (blockquotes), callouts, numbered steps, tabs, accordions, scrollable tables and code blocks with a copy button. Votes, sharing, attachments, related and recently viewed articles, and comments keep working.
- `yarn package` builds the theme zip for import, and `yarn package:source` builds the source zip.
