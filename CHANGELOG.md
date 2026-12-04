# Changelog

Notable changes to the theme. Versions follow semantic versioning and match `version` in `manifest.json`.

## 0.1.0 (unreleased)

- First development version, on Templating API v4.
- Self-hosted fonts: Geist (default for headings and text), Instrument Serif (optional for headings) and Geist Mono. No requests to third-party font services.
- Theme settings: 103 settings in 18 groups covering brand, colors and presets, dark mode, fonts, shape and layout, motion and accessibility, header, announcement bar, home page, search, category and section pages, article page, request form, footer and custom CSS. The look settings work through design tokens; setting labels are in every language (English until translated).
- `yarn lint:manifest` checks the settings against Zendesk's limits.
- `yarn package` builds the theme zip for import, and `yarn package:source` builds the source zip.
