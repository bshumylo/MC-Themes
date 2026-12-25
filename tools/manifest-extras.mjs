/**
 * Adds "checkVersionUrl" from extension.json to the manifest.json of the
 * built package.
 *
 * Why: espo-extension-tools writes manifest.json with a fixed set of fields
 * and drops "checkVersionUrl". EspoCRM reads that field on install and then
 * checks `<checkVersionUrl>release/latest/?name=<extension name>` for a newer
 * version (admin notifications).
 *
 * Run by build.js after `node build --extension`. It fails the build (exit
 * code 1) when the package or the URL is wrong, so a release never ships a
 * manifest without the field.
 */
import fs from 'fs';
import AdmZip from 'adm-zip';

const camelCaseToHyphen = value => value.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

export function addManifestExtras(cwd = process.cwd()) {
    const params = JSON.parse(fs.readFileSync(`${cwd}/extension.json`, 'utf8'));
    const version = JSON.parse(fs.readFileSync(`${cwd}/package.json`, 'utf8')).version;
    const url = params.checkVersionUrl;

    if (url === undefined) {
        return;
    }

    if (typeof url !== 'string' || !/^https:\/\/[^\s?#]+\/$/.test(url)) {
        throw new Error(`extension.json: "checkVersionUrl" must be an https URL that ends with "/": ${url}`);
    }

    const file = `${cwd}/build/${camelCaseToHyphen(params.packageName ?? params.module)}-${version}.zip`;

    if (!fs.existsSync(file)) {
        throw new Error(`Package not found: ${file}`);
    }

    const zip = new AdmZip(file);
    const entry = zip.getEntry('manifest.json');

    if (!entry) {
        throw new Error(`No manifest.json in ${file}`);
    }

    const manifest = JSON.parse(entry.getData().toString('utf8'));

    manifest.checkVersionUrl = url;

    zip.updateFile(entry, Buffer.from(JSON.stringify(manifest, null, 4)));
    zip.writeZip(file);

    console.log(`manifest.json: checkVersionUrl = ${url}`);
}
