// Screenshot test of the MC themes on a running EspoCRM with the extension installed.
// It signs in as the admin, switches the admin's theme through the API and saves
// screenshots of the list view, the record view, the delete confirmation and the 404 page.
// Run: ESPO_URL=http://127.0.0.1:8080 ESPO_USER=admin ESPO_PASS=... node screenshots.mjs <out-dir>
// The browser reports page errors; any error makes the exit code 1.

import fs from 'node:fs';
import path from 'node:path';
import {chromium} from 'playwright';

const base = process.env.ESPO_URL || 'http://127.0.0.1:8080';
const user = process.env.ESPO_USER || 'admin';
const pass = process.env.ESPO_PASS || '';
const outDir = process.argv[2] || 'screenshots';
const espoAuth = Buffer.from(`${user}:${pass}`).toString('base64');

fs.mkdirSync(outDir, {recursive: true});

async function api(method, url, body) {
    const response = await fetch(`${base}/api/v1/${url}`, {
        method,
        headers: {'Espo-Authorization': espoAuth, 'Content-Type': 'application/json'},
        body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
        throw new Error(`${method} ${url}: HTTP ${response.status}`);
    }

    return response.json();
}

const me = (await api('GET', 'App/user')).user;

const names = ['Svitanok LLC', 'Krok NGO', 'Melnyk Sole Trader', 'Leleka Ltd'];
let accountId = null;

for (const name of names) {
    const account = await api('POST', 'Account', {name, type: 'Customer', industry: 'Education'});
    accountId ??= account.id;
}

const cases = [
    {theme: 'McArchiveLight', scheme: 'light'},
    {theme: 'McArchiveDark', scheme: 'light'},
    {theme: 'McArchiveAuto', scheme: 'light'},
    {theme: 'McArchiveAuto', scheme: 'dark'},
    {theme: 'McYouth', scheme: 'light'},
];

const browser = await chromium.launch();
const errors = [];
const warnings = [];

for (const {theme, scheme} of cases) {
    await api('PUT', `Preferences/${me.id}`, {theme});

    const context = await browser.newContext({
        viewport: {width: 1366, height: 820},
        colorScheme: scheme,
    });

    const page = await context.newPage();
    const label = `${theme}-${scheme}`;

    page.on('pageerror', error => errors.push(`${label}: ${error.message}`));
    page.on('response', response => {
        if (response.status() >= 400 && response.url().includes('/client/')) {
            errors.push(`${label}: HTTP ${response.status()} ${response.url()}`);
        }
    });

    await page.goto(`${base}/`);
    await page.fill('#field-userName', user);
    await page.fill('#field-password', pass);
    await page.click('#btn-login');
    await page.waitForSelector('#navbar .navbar', {timeout: 30000});

    // The app applies a user theme after start, so wait for the stylesheet.
    try {
        await page.waitForFunction(
            name => getComputedStyle(document.body).getPropertyValue('--theme-name').trim() === name,
            theme,
            {timeout: 15000}
        );
    } catch (error) {
        const applied = await page.evaluate(() =>
            getComputedStyle(document.body).getPropertyValue('--theme-name').trim());

        errors.push(`${label}: --theme-name is "${applied}", expected "${theme}"`);
    }

    await page.goto(`${base}/#Account`);
    await page.waitForSelector('.list-container table', {timeout: 30000});
    await page.waitForTimeout(500);
    await page.screenshot({path: path.join(outDir, `${label}-list.png`)});

    await page.goto(`${base}/#Account/view/${accountId}`);
    await page.waitForSelector('.record .panel', {timeout: 30000});
    await page.waitForTimeout(500);
    await page.screenshot({path: path.join(outDir, `${label}-record.png`)});

    // The delete confirmation: the only place where the delete button shows.
    try {
        await page.click('.record-buttons .actions-btn-group .dropdown-toggle');
        await page.locator('.record-buttons [data-action="delete"]').first().click();
        await page.waitForSelector('.modal-dialog .btn-danger', {timeout: 10000});
        await page.waitForTimeout(300);
        await page.screenshot({path: path.join(outDir, `${label}-delete-dialog.png`)});
    } catch (error) {
        warnings.push(`${label}: no delete dialog screenshot: ${error.message.split('\n')[0]}`);
    }

    // The "404" page (core template errors/404.tpl, the same as 403). A name with a
    // hyphen is not a valid controller, so the core shows the page without a request.
    // The theme adds a decorative life ring: check that the icon and its font are there.
    try {
        await page.goto(`${base}/#No-Such-Page`);
        await page.waitForSelector('body > .container h1.text-5em', {timeout: 10000});
        await page.evaluate(() => document.fonts.ready);

        const icon = await page.evaluate(() => {
            const before = getComputedStyle(document.querySelector('body > .container h1.text-5em'), '::before');

            return {
                content: before.content,
                display: before.display,
                font: document.fonts.check('900 26px "Font Awesome 6 Free"', '\uf1cd'),
            };
        });

        if (!icon.content.includes('\uf1cd') || icon.display !== 'block' || !icon.font) {
            errors.push(`${label}: no life ring icon on the 404 page: ${JSON.stringify(icon)}`);
        }

        await page.screenshot({path: path.join(outDir, `${label}-error-404.png`)});
    } catch (error) {
        errors.push(`${label}: no 404 page: ${error.message.split('\n')[0]}`);
    }

    await context.close();
}

await browser.close();

// Leave an MC theme on the admin, so the uninstall test checks the reset.
await api('PUT', `Preferences/${me.id}`, {theme: 'McYouth', themeParams: {navbar: 'side'}});

if (warnings.length) {
    console.log(warnings.join('\n'));
}

if (errors.length) {
    console.log(errors.join('\n'));
    process.exit(1);
}

console.log(`Saved ${cases.length * 4} screenshots to ${outDir}.`);
