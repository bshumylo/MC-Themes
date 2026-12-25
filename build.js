import fs from 'fs';
import {buildGeneral} from 'espo-extension-tools';
import {addManifestExtras, packageFile} from './tools/manifest-extras.mjs';

buildGeneral();

// The template does not return the build promise. 'beforeExit' runs once the
// package is written and nothing else is pending. A failed build exits before.
if (process.argv.includes('--extension')) {
    process.once('beforeExit', () => {
        try {
            addManifestExtras();
        } catch (error) {
            console.error('The package is removed: checkVersionUrl was not added to manifest.json.', error);
            fs.rmSync(packageFile(), {force: true});
            process.exitCode = 1;
        }
    });
}
