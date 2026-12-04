# Maintaining the theme

Internal notes. This file, `AGENTS.md`, `CLAUDE.md` and `.github/` are left out of `yarn package:source` (see `.gitattributes`).

## Where the theme comes from

The theme started from Zendesk's open-source Copenhagen theme v4.59.0 (Apache-2.0). The `upstream` remote points to `zendesk/copenhagen_theme`. `NOTICE` keeps the attribution the license requires; nowhere else should name it.

## Taking in a new Zendesk release

Do this when Zendesk ships new features or fixes to the base theme.

```bash
git fetch upstream --tags
git merge v4.60.0          # the release to take in
```

Then resolve the conflicts:

- `CHANGELOG.md` and `README.md` keep our version automatically. This needs a one-time setting in each clone: `git config merge.ours.driver true`.
- `translations.yml` and `bin/update-translations.js` were removed on purpose. If the merge brings them back, remove them again: `git rm translations.yml bin/update-translations.js`. The settings labels they would have generated arrive in `translations/*.json`, which merges normally.
- Module translation titles (`src/modules/*/translations/en-us.yml`, line `title:`) have no theme name. Keep ours.
- Everything else: keep our design changes and Zendesk's new features.

Finish with:

```bash
yarn install
yarn build
yarn test
yarn eslint src
git grep -i copenhagen -- ':!NOTICE' ':!MAINTAINING.md' ':!AGENTS.md'   # should find nothing
```

## Translations

- Settings labels and descriptions: edit `translations/*.json` directly. Every language file must have every key (`yarn lint:manifest` fails otherwise). New labels start in English; `yarn lint:manifest --verbose` lists the languages still waiting for translation.
- React module strings: `yarn i18n:extract` updates the module's `translations/en-us.yml`. `yarn i18n:update-translations` downloads Zendesk's translations for its modules.

## Packages

- `yarn package` builds `theme.zip` for importing in Admin Center.
- `yarn package:source` builds `theme-source.zip` from the last commit for buyers of the source code. It has no git history and leaves out the internal files listed above. Commit first.
