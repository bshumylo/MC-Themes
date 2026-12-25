// Checks WCAG 2.1 contrast of the main color pairs in the built theme stylesheets.
// Text pairs need 4.5:1 (AA). Borders and the focus ring need 3:1 (WCAG 1.4.11).
// Run: npm run contrast. Exit code 1 means a pair fails.

import fs from 'node:fs';
import path from 'node:path';

const cssDir = path.resolve(import.meta.dirname, '../src/files/client/custom/modules/mc-themes/css');

const files = ['mc-archive-light', 'mc-archive-dark', 'mc-archive-auto', 'mc-youth'];

const pairs = [
    ['text on page', 'text-color', 'body-bg', 4.5],
    ['text on panel', 'text-color', 'panel-bg', 4.5],
    ['muted text on panel', 'text-muted-color', 'panel-bg', 4.5],
    ['muted text on page', 'text-muted-color', 'body-bg', 4.5],
    ['link on panel', 'link-color', 'panel-bg', 4.5],
    ['record link on panel', 'link-record-color', 'panel-bg', 4.5],
    ['record link on table stripe', 'link-record-color', 'table-bg-accent', 4.5],
    ['text link in panel', 'text-link-color', 'panel-bg', 4.5],
    ['primary button', 'btn-primary-color', 'btn-primary-bg', 4.5],
    ['default button', 'btn-default-color', 'btn-default-bg', 4.5],
    ['delete button outline on panel', 'mc-danger-outline', 'panel-bg', 4.5],
    ['delete button outline on dialog', 'mc-danger-outline', 'modal-content-bg', 4.5],
    ['delete button on hover', 'btn-danger-color', 'btn-danger-bg', 4.5],
    ['success button', 'btn-success-color', 'btn-success-bg', 4.5],
    ['warning button', 'btn-warning-color', 'btn-warning-bg', 4.5],
    ['info button', 'btn-info-color', 'btn-info-bg', 4.5],
    ['side menu', 'navbar-inverse-link-color', 'navbar-inverse-bg', 4.5],
    ['side menu, active item', 'navbar-inverse-link-color', 'navbar-inverse-link-active-bg', 4.5],
    ['side menu, item on hover', 'navbar-inverse-link-color', 'navbar-inverse-link-hover-bg', 4.5],
    ['side menu, muted text', 'navbar-inverse-color', 'navbar-inverse-bg', 4.5],
    ['side menu, icons', 'navbar-inverse-link-icon-color', 'navbar-inverse-bg', 3],
    ['dropdown text', 'text-color', 'dropdown-bg', 4.5],
    ['delete item in a menu', 'state-danger-text', 'dropdown-bg', 4.5],
    ['delete item in a menu, on hover', 'state-danger-text', 'state-danger-bg', 4.5],
    ['primary button on the page', 'btn-primary-bg', 'body-bg', 3],
    ['dialog text', 'text-color', 'modal-content-bg', 4.5],
    ['input text', 'text-color', 'input-bg', 4.5],
    ['error text', 'state-danger-text', 'state-danger-bg', 4.5],
    ['error text on panel', 'state-danger-text', 'panel-bg', 4.5],
    ['success text', 'state-success-text', 'state-success-bg', 4.5],
    ['warning text', 'state-warning-text', 'state-warning-bg', 4.5],
    ['info text', 'state-info-text', 'state-info-bg', 4.5],
    ['primary state text', 'state-primary-text', 'state-primary-bg', 4.5],
    ['error page number and icon on panel', 'state-primary-text', 'panel-bg', 4.5],
    ['default label', 'label-color', 'label-default-bg', 4.5],
    ['primary panel', 'panel-primary-text', 'panel-primary-bg', 4.5],
    ['danger panel', 'panel-danger-text', 'panel-danger-bg', 4.5],
    ['warning panel', 'panel-warning-text', 'panel-warning-bg', 4.5],
    ['success panel', 'panel-success-text', 'panel-success-bg', 4.5],
    ['info panel', 'panel-info-text', 'panel-info-bg', 4.5],
    ['top menu link', 'navbar-link-color', 'navbar-bg', 4.5],
    ['delete button badge', 'panel-bg', 'mc-danger-outline', 4.5],
    ['input border on panel', 'input-border', 'panel-bg', 3],
    ['input border on input', 'input-border', 'input-bg', 3],
    ['focused field border on input', 'input-border-focus', 'input-bg', 3],
    ['focus ring on panel', 'mc-focus', 'panel-bg', 3],
    ['focus ring on page', 'mc-focus', 'body-bg', 3],
];

function parseVars(block) {
    const vars = {};

    for (const match of block.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) {
        vars[match[1]] = match[2].trim();
    }

    return vars;
}

// The first :root block is the default mode. A second :root block inside
// @media (prefers-color-scheme: dark) is the dark mode of Auto.
function modes(css) {
    const result = [];
    const mediaAt = css.indexOf('@media (prefers-color-scheme: dark)');
    const head = mediaAt === -1 ? css : css.slice(0, mediaAt);

    let vars = {};

    for (const block of head.matchAll(/:root\s*\{([^}]*)\}/g)) {
        vars = {...vars, ...parseVars(block[1])};
    }

    result.push(['default', vars]);

    if (mediaAt !== -1) {
        let dark = {...vars};

        for (const block of css.slice(mediaAt).matchAll(/:root\s*\{([^}]*)\}/g)) {
            dark = {...dark, ...parseVars(block[1])};
        }

        result.push(['dark (device)', dark]);
    }

    return result;
}

function toRgb(value) {
    let hex = value.trim().toLowerCase();

    if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(hex)) {
        return null;
    }

    if (hex.length === 4) {
        hex = '#' + [...hex.slice(1)].map(c => c + c).join('');
    }

    return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
}

function luminance(rgb) {
    const [r, g, b] = rgb.map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);

    return (x + 0.05) / (y + 0.05);
}

function resolve(vars, name, depth = 0) {
    const value = vars[name];

    if (!value || depth > 5) {
        return null;
    }

    const ref = value.match(/^var\(--([a-z0-9-]+)\)$/);

    return ref ? resolve(vars, ref[1], depth + 1) : value;
}

let failed = 0;

for (const file of files) {
    const css = fs.readFileSync(path.join(cssDir, `${file}.css`), 'utf8');

    for (const [mode, vars] of modes(css)) {
        for (const [label, fg, bg, min] of pairs) {
            const fgValue = resolve(vars, fg);
            const bgValue = resolve(vars, bg);
            const fgRgb = fgValue && toRgb(fgValue);
            const bgRgb = bgValue && toRgb(bgValue);

            if (!fgRgb || !bgRgb) {
                console.log(`FAIL ${file} ${mode}: ${label}: cannot read --${fg} (${fgValue}) or --${bg} (${bgValue})`);
                failed++;

                continue;
            }

            const r = ratio(fgRgb, bgRgb);

            if (r < min) {
                console.log(`FAIL ${file} ${mode}: ${label}: ${fgValue} on ${bgValue} = ${r.toFixed(2)} (needs ${min})`);
                failed++;
            }
        }
    }
}

console.log(failed ? `${failed} contrast check(s) failed.` : 'All contrast checks passed.');
process.exit(failed ? 1 : 0);
