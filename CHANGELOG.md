# Changelog

## Unreleased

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
