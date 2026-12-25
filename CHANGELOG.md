# Changelog

## Unreleased

## 1.0.3

### Added
- Error pages "403" and "404" in all themes: the number in the accent color of the theme, a soft centered card and a decorative life ring icon (Font Awesome from the core, hidden from screen readers). CSS only: the page text stays the core label (Label Manager).

### Development
- The screenshot test also photographs the "404" page and checks that the icon font is loaded.

## 1.0.2

### Added
- EspoCRM shows an admin notification when a new *Theme Pack* version is out. The package manifest has "checkVersionUrl"; each release publishes the latest version on GitHub Pages. EspoCRM checks it once a day.

### Development
- The build adds "checkVersionUrl" from extension.json to the package manifest; the template does not copy this field.
- The release workflow publishes release/latest on GitHub Pages and checks the address with curl. CI checks the field in the package and on a test install.

## 1.0.1

### Changed
- The extension is now named *Theme Pack* (was *MC Themes*). EspoCRM identifies an extension by its name, so uninstall *MC Themes* 1.0.0 before you install *Theme Pack* (see README, "From MC Themes 1.0.0"). A script stops the install while *MC Themes* is still installed.
- The theme *MC Archive* is now *Legacy* (a nod to tplegacy.net), and *MC Youth* is now *Youth*. Theme names have no "MC" prefix. The theme ids stay the same.
- Theme names are translated: Ukrainian *Спадщина* and *Молодь*, Polish *Dziedzictwo* and *Młodzież*.
- *Youth*: the top bar and the side menu are dark (#202326), as the nwet.online header. A purple part of a logo is now visible, and entity icon colors keep 3:1 contrast. The active menu item is dark purple with a purple stripe on the left.
- The main action of a list page ("Create ...") is a filled primary button in all themes.
- Delete items in menus (record, row, mass action, relationship) are red, with a red tint on hover. In a confirmation dialog the red button is filled; elsewhere, other modals included, it stays an outline.
- Fields in all themes are flat: a thin border, no inset shadow, and a colored ring on focus.

### Fixed
- A dark line at the top of every field. The LESS build turned the core shadow "rgb(0 0 0 / 4%)" into opaque black. A unit test now blocks opaque black shadows.

### Development
- The contrast check also covers the muted text and the icons of the side menu.

## 1.0.0

### Added
- Theme *MC Archive* in three entries: *Light*, *Dark* and *Auto* (follows the device mode). Colors from the tplegacy.net design system.
- Theme *MC Youth* (dark). Colors from the nwet.online site.
- Delete buttons are an outline and fill on hover, so they never look like the filled main button.
- A visible focus ring for keyboard users.
- *MC Archive · Auto* shows emails and rich text on a light background, so emails with their own colors stay readable.
- Theme names in English, Ukrainian and Polish.
- Uninstall resets the system theme, user preferences, portals and lead capture forms that used an MC theme.

### Development
- Stylesheets are built from the core LESS sources of EspoCRM 10.1.6 (`npm run css`); CI checks that the committed CSS is up to date and that the main color pairs pass WCAG AA (`npm run contrast`).
- CI install test on a clean EspoCRM 10.1.6 with MySQL: install, theme checks, screenshots, uninstall and cleanup check.
- Repository setup from the official EspoCRM extension template: AGPL-3.0 license, README in English and Ukrainian, CI (PHP 8.3, 8.4, 8.5 on EspoCRM 10.1.6), Dependabot and the release workflow.
