# MC Themes

**A theme pack for EspoCRM: the Archive theme (light, dark and auto) and the Youth theme (dark).**

English · [Українська](README.uk.md)

Version **0.1.0** · EspoCRM **≥ 10.1.6** · PHP **≥ 8.3** · AGPL-3.0

> **Status: in development.** This version holds only the repository setup. The themes are not in the package yet.

## What it does

- **Archive theme.** Colors from the design system of the tplegacy.net site. Three modes: *Light*, *Dark* and *Auto*. *Auto* follows the light or dark mode of the device.
- **Youth theme.** Colors from the nwet.online site. One mode: *Dark*.
- **Only official extension points.** The themes use the standard EspoCRM theme metadata and CSS variables. No core files are changed.
- **One shared style.** All themes use one stylesheet. Only the colors are different.
- **Clean uninstall.** When you remove the extension, users and the system go back to a core theme.

## Requirements

- EspoCRM 10.1.6 or newer.
- PHP 8.3 – 8.5.

## Installation

1. Download the latest `mc-themes-X.Y.Z.zip` from [Releases](../../releases).
2. In EspoCRM, open **Administration → Extensions**, upload the ZIP and click **Install**.
3. Select a theme in **Administration → User Interface**, or let each user select one in **Preferences**.

## Upgrading

Upload the new ZIP in **Administration → Extensions**. Your theme selection stays.

## Settings

The themes have no settings of their own. You select a theme in **Administration → User Interface** or in the user's **Preferences**. The colors are fixed; a color change comes with a new version.

## Security

- The extension adds only styles and theme metadata: no API, no entry points, no access to records.
- No external fonts, scripts or CDN requests. The themes use the Inter font that EspoCRM already includes.

## For developers

**Build the ZIP locally.** The extension uses the official template.

```bash
npm ci --ignore-scripts
node build --all        # full development site
node build --extension  # installable ZIP in build/ (mc-themes-<version>.zip)
npm run sa              # static analysis (phpstan)
npm run unit-tests      # unit tests (phpunit)
```

**Releases.** Raise the version in `extension.json` and `package.json` and merge it into `main`. The workflow [.github/workflows/release.yml](.github/workflows/release.yml) creates the release `vX.Y.Z` with `mc-themes-X.Y.Z.zip` automatically. See [CHANGELOG.md](CHANGELOG.md) for the history.

## Author and license

Developed by [bshumylo](https://github.com/bshumylo). Built on the official [EspoCRM extension template](https://github.com/espocrm/ext-template).

Licensed under the [GNU AGPL v3](LICENSE). Use it at your own risk and test new versions on a copy of your CRM first.

Found a bug or have an idea? Open an [issue](../../issues).
