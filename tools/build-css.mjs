// Builds the theme stylesheets from frontend/less into the extension's css folder.
// The core LESS sources come from the EspoCRM checkout in site/ (the same pinned
// release as CI). Run: npm run css. The output is committed, so the extension
// build itself does not need LESS.

import fs from 'node:fs';
import path from 'node:path';
import less from 'less';

const root = path.resolve(import.meta.dirname, '..');
const coreLess = path.resolve(process.env.ESPO_LESS_PATH || path.join(root, 'site/frontend/less'));
const srcLess = path.join(root, 'frontend/less');
const outDir = path.join(root, 'src/files/client/custom/modules/mc-themes/css');

// Path from the output folder (client/custom/modules/mc-themes/css) to the core files.
const toClient = '../../../..';

if (!fs.existsSync(path.join(coreLess, 'espo/root-variables.less'))) {
    console.error(`EspoCRM LESS sources not found in ${coreLess}. Run "node build --all" or set ESPO_LESS_PATH.`);
    process.exit(1);
}

const themes = [
    {name: 'McArchiveLight', file: 'mc-archive-light', modes: ['mc-archive-light']},
    {name: 'McArchiveDark', file: 'mc-archive-dark', modes: ['mc-archive-dark']},
    {name: 'McArchiveAuto', file: 'mc-archive-auto', modes: ['mc-archive-light', 'mc-archive-dark']},
    {name: 'McYouth', file: 'mc-youth', modes: ['mc-youth']},
];

async function render(source) {
    const result = await less.render(source, {
        paths: [srcLess, coreLess],
        filename: path.join(srcLess, 'index.less'),
        math: 'always',
    });

    return result.css.trim();
}

const coreVars = '@import "espo/bootstrap/variables.less"; @import "espo/value-variables.less"; @import "espo/variables.less";';

function rootBlock(mode) {
    return render(`${coreVars} @import "${mode}/variables.less"; @import "shared/root.less";`);
}

// Rules of the core iframe stylesheet (used in the rich text editor and email view).
function iframeRules(mode) {
    return render(
        `${coreVars} @import "${mode}/variables.less"; @import "shared/values.less"; @import "espo/root-variables.less"; @import "espo/fonts.less"; ` +
        `@font-path: "${toClient}/fonts"; @import "espo/iframe/iframe.less";`
    );
}

function withModes(blocks) {
    if (blocks.length === 1) {
        return blocks[0];
    }

    // Auto: light by default, dark when the device prefers dark.
    return `${blocks[0]}\n@media (prefers-color-scheme: dark) {\n${blocks[1]}\n}`;
}

const header = (theme, what) =>
    `/* Theme Pack: ${theme.name} ${what}. Built by tools/build-css.mjs from frontend/less. Do not edit. */`;

fs.mkdirSync(outDir, {recursive: true});

const rules = await render('@import "shared/rules.less";');

for (const theme of themes) {
    const roots = await Promise.all(theme.modes.map(rootBlock));

    const main = [
        `@import url("${toClient}/css/espo/espo.css");`,
        header(theme, 'stylesheet'),
        withModes(roots),
        rules,
        `body {\n  --theme-name: ${theme.name} !important;\n}`,
    ].join('\n');

    fs.writeFileSync(path.join(outDir, `${theme.file}.css`), main + '\n');

    // Auto uses the light iframe stylesheet: EspoCRM treats Auto as light
    // (isDark false), so it never applies the light fallback for emails with
    // their own colors. A light iframe keeps such emails readable.
    if (theme.modes.length > 1) {
        console.log(`Built ${theme.file}.css`);

        continue;
    }

    const iframe = [header(theme, 'iframe stylesheet'), await iframeRules(theme.modes[0])].join('\n');

    fs.writeFileSync(path.join(outDir, `${theme.file}-iframe.css`), iframe + '\n');
    console.log(`Built ${theme.file}.css and ${theme.file}-iframe.css`);
}
