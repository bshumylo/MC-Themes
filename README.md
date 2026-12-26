# Theme Pack

**A theme pack for EspoCRM: the Legacy theme (light, dark and auto) and the Youth theme (dark).**

English · [Українська](README.uk.md)

EspoCRM **≥ 10.1.6** · PHP **≥ 8.3** · AGPL-3.0

<img width="1200" alt="Theme Pack: one EspoCRM screen in the Legacy theme on the left and the Youth theme on the right" src="docs/images/theme-pack-cover.png" />

## What it does

- **Legacy theme.** Warm paper, dark ink and a vermilion seal. Three themes in the list: *Legacy · Light*, *Legacy · Dark* and *Legacy · Auto*. *Auto* follows the light or dark mode of the device and switches when the device switches.
- **Youth theme.** Black page, dark top bar and side menu, purple buttons and active menu item, mint links. One mode: dark.
- **Clear main and delete actions.** The main button, also "Create ..." on list pages, is filled. Delete items in menus are red. The delete button is an outline and fills on hover; in a confirmation dialog it is filled red (the core uses that dialog for other confirmations too).
- **Friendlier error pages.** The "403" and "404" pages take the theme colors: the number in the accent color, a soft card and a life ring icon. The text stays the core text, which you can change in **Administration → Label Manager**.
- **Readable.** Every main color pair passes WCAG 2.1 AA contrast. Keyboard users get a visible focus ring. Fields are flat, with a thin border and a colored ring when you click in them.
- **Only official extension points.** The themes use the standard EspoCRM theme metadata and the core CSS variables. No core files are changed. The font is Inter, which EspoCRM already includes; icons stay Font Awesome.
- **Clean uninstall.** When you remove the extension, the system, users, portals and lead capture forms that used one of its themes go back to a core theme.

## Requirements

- EspoCRM 10.1.6 or newer.
- PHP 8.3 – 8.5.

## Installation

1. Download `mc-themes-X.Y.Z.zip` from the [latest release](../../releases/latest). Do not use the automatic "Source code (zip)" file: it cannot be installed.
2. In EspoCRM, open **Administration → Extensions**, upload the ZIP and click **Install**.
3. Select a theme in **Administration → User Interface → Theme**. Users can select their own in **Preferences**, unless you disabled user themes.

To update, upload the new ZIP the same way. The selected themes stay. EspoCRM shows a notification in **Administration** when a new version is out.

## Settings

The themes have no settings of their own. The colors are fixed; a color change comes with a new version. The core theme options (side or top navbar) work as in the core themes.

Known limits:

- *Legacy · Auto* tells EspoCRM that it is a light theme. In dark mode of the device, the code editors in Administration (formulas, templates) stay light, and chart labels in dashlets stay dark.
- In *Legacy · Auto*, emails and rich text in view mode are always on a light background, so emails with their own colors stay readable. In the dark themes, an email with its own colors is shown on a light background, as in the core dark theme.
- The themes load the core stylesheet of your EspoCRM. After an EspoCRM upgrade, a browser can keep the old core stylesheet for a while. A hard refresh (Ctrl+F5) loads the new one.
- The filled "Create ..." button and the red delete items are found by the action names of the core (create, quickCreate, delete, quickRemove, remove, removeRelated). If a new EspoCRM version changes them, these items look as in the core theme again. Buttons of other extensions get the colors only if they use the same actions.

## Security

- The extension adds only stylesheets, theme metadata and labels: no API, no entry points, no access to records.
- No external fonts, scripts or CDN requests in the browser.
- The version check is made by the EspoCRM server (core code), not by the extension: one request a day to bshumylo.github.io with the extension name. GitHub sees the IP address of your server. To turn it off, clear the option in **Administration → Notifications** (this turns off the check for all extensions).
- The uninstall script changes only theme fields that point to one of its themes.

## For developers

**Build the ZIP locally.** The extension uses the official template.

```bash
npm ci --ignore-scripts
node build --all        # full development site
node build --extension  # installable ZIP in build/ (mc-themes-<version>.zip)
npm run css             # build the stylesheets from frontend/less (needs the site/ folder)
npm run contrast        # WCAG AA contrast check of the built stylesheets
npm run sa              # static analysis (phpstan)
npm run unit-tests      # unit tests (phpunit)
```

If `npm ci` stops with a "git packages disabled" error, run `npm ci --ignore-scripts --allow-git=all`.

**How it works.** Each theme is a `metadata/themes/<Theme>.json` file and a stylesheet in `client/custom/modules/mc-themes/css`. A stylesheet imports the core `espo.css` and sets the core CSS variables, the same way the core *Dark* theme does. The variables are built from the core LESS sources (`root-variables.less`) with the theme's values in `frontend/less/<theme>/variables.less`, so every derived color (hover, active, borders) follows the core rules. The built CSS is committed; CI checks that it matches the LESS sources.

**Tests.** CI installs a clean EspoCRM 10.1.6 with MySQL, installs the extension, checks the themes (`tests/live/check.php`), saves screenshots of every theme as a build artifact, uninstalls the extension and checks that nothing points to its themes.

**Releases.** Raise the version in `extension.json` and `package.json` and merge it into `main`. The workflow [.github/workflows/release.yml](.github/workflows/release.yml) creates the release `vX.Y.Z` with `mc-themes-X.Y.Z.zip` automatically. See [CHANGELOG.md](CHANGELOG.md) for the history.

## Author and license

Developed by [bshumylo](https://github.com/bshumylo). Built on the official [EspoCRM extension template](https://github.com/espocrm/ext-template).

Licensed under the [GNU AGPL v3](LICENSE). Use it at your own risk and test new versions on a copy of your CRM first.

Found a bug or have an idea? Open an [issue](../../issues).
