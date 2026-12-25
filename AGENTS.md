# Theme Pack

EspoCRM extension: a theme pack (Legacy: light, dark, auto; Youth: dark) on one shared stylesheet. Built on the official EspoCRM ext-template.
Up to 1.0.0 the extension was named "MC Themes"; the repository, the ZIP, the module (`McThemes`) and the CSS folder (`mc-themes`) keep that name. EspoCRM identifies an extension by its manifest name: do not rename it again, because an upgrade would then install a second extension. `src/scripts/BeforeInstall.php` stops the install while "MC Themes" is still installed.
The Legacy theme keeps its 1.0.0 ids (`McArchive*`, `mc-archive-*`). Users store the theme id, so do not rename the ids.
These instructions are for all AI agents. Do not add a `CLAUDE.md`: Claude Code would then stop reading this file.

## Layout

- `src/files/custom/Espo/Modules/McThemes`: backend (PHP, metadata, translations).
- `src/files/client/custom/modules/mc-themes/css`: built theme stylesheets.
- `frontend/less`: theme colors (`<theme>/variables.less`) and shared rules.
- `extension.json`: name, version and supported EspoCRM versions.
- `tests`: tests.

## Build and test

- `npm ci --ignore-scripts --allow-git=all`: install the build tools. Do not change the global npm settings.
- `node build --extension`: build the installable ZIP into `build/`.
- `npm run css`: build the theme stylesheets from `frontend/less` with the core LESS sources in `site/`. Never edit the CSS in `src/files/client/custom/modules/mc-themes/css` by hand.
- `npm run contrast`: check WCAG AA contrast of the built stylesheets.
- `tests/live`: the CI install test (install, checks, screenshots, uninstall) on a clean EspoCRM 10.1.6.
- PHP lint, PHPStan and PHPUnit run in GitHub Actions (`.github/workflows/ci.yml`) for PHP 8.3, 8.4 and 8.5.

## Code rules

- Support PHP 8.3 and EspoCRM 10.1.6 or later. Do not raise these limits without approval.
- Use the standard EspoCRM extension points. Do not change core files.
- Keep the themes CSS-only: theme metadata and CSS variables. No external fonts, scripts or CDN requests.
- After uninstall, users and the system must use a core theme again. Leave no traces.
- Update the English, Ukrainian and Polish texts together.

## Releases

A push to `main` that changes the version in `extension.json` publishes a release automatically.

- `extension.json` and `package.json` must have the same version.
- `checkVersionUrl` in `extension.json` must be the exact GitHub Pages address with a trailing slash. EspoCRM does not follow redirects. `tools/manifest-extras.mjs` adds it to the package manifest; the release workflow publishes `release/latest/` there. Each deploy replaces the whole Pages site, so do not put other pages on GitHub Pages of this repository.
- Finish all checks before the version change is merged: the merge is the release.
- A successful build does not prove that the extension works. Install the ZIP on a test instance, test the change and check the logs.

## Safety

- Never push to `main` directly. Branch protection requires a pull request.
- Work on a short branch from the latest `main`: `feature/<short-name>` for new features, `fix/<short-name>` for bug fixes, `docs/<short-name>` or `chore/<short-name>` for the rest. One branch, one purpose.
- Open a pull request to `main`, get it reviewed, then merge. Delete the branch after the merge.
- Ask the owner before you commit, merge or publish a release.
- Never force-push to `main`, and never move or delete release tags.
- Never commit `.env` files, passwords, tokens or customer data.
- Never test on a production CRM.
