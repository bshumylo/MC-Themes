import {buildGeneral} from 'espo-extension-tools';
import {addManifestExtras} from './tools/manifest-extras.mjs';

buildGeneral();

// The template does not return the build promise. 'beforeExit' runs once the
// package is written and nothing else is pending.
if (process.argv.includes('--extension')) {
    process.once('beforeExit', () => {
        try {
            addManifestExtras();
        } catch (error) {
            console.error(error.message);
            process.exitCode = 1;
        }
    });
}
