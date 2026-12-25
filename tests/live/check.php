<?php
/**
 * Live check of Theme Pack on a real EspoCRM installation.
 *
 * Usage, from the EspoCRM root folder:
 *   php /path/to/check.php installed    # after the extension is installed
 *   php /path/to/check.php uninstalled  # after the extension is uninstalled
 *
 * "installed" checks the theme metadata and stylesheets, then sets the MC
 * themes on the config, the admin's preferences, a portal and a lead capture
 * form. "uninstalled" checks that all of them went back to a core theme.
 * Exit code 1 means a check failed.
 */

include 'bootstrap.php';

use Espo\Core\Application;
use Espo\Core\InjectableFactory;
use Espo\Core\Utils\Config;
use Espo\Core\Utils\Config\ConfigWriter;
use Espo\Core\Utils\Metadata;
use Espo\Core\Utils\Language;
use Espo\Entities\Extension;
use Espo\Entities\LeadCapture;
use Espo\Entities\Portal;
use Espo\Entities\Preferences;
use Espo\Entities\User;
use Espo\ORM\EntityManager;

$phase = $argv[1] ?? '';
$themes = ['McArchiveLight', 'McArchiveDark', 'McArchiveAuto', 'McYouth'];
$dark = ['McArchiveLight' => false, 'McArchiveDark' => true, 'McArchiveAuto' => false, 'McYouth' => true];

$app = new Application();
$app->setupSystemUser();
$container = $app->getContainer();

$metadata = $container->getByClass(Metadata::class);
$entityManager = $container->getByClass(EntityManager::class);
$config = $container->getByClass(Config::class);

$failed = 0;

$check = function (bool $ok, string $message) use (&$failed): void {
    echo ($ok ? 'PASS ' : 'FAIL ') . $message . PHP_EOL;

    if (!$ok) {
        $failed++;
    }
};

$admin = $entityManager->getRDBRepositoryByClass(User::class)->where(['userName' => 'admin'])->findOne();
$check($admin !== null, 'admin user exists');

if ($phase === 'installed') {
    foreach ($themes as $theme) {
        $defs = $metadata->get(['themes', $theme]);
        $check(is_array($defs), "theme $theme is in metadata");

        foreach (['stylesheet', 'stylesheetIframe'] as $key) {
            $file = $defs[$key] ?? '';
            $check($file !== '' && is_file($file), "$theme $key file exists: $file");

            if (is_file($file) && $key === 'stylesheet') {
                $css = file_get_contents($file);
                $check(str_contains($css, "--theme-name: $theme !important"), "$theme stylesheet sets --theme-name");
                $check(str_starts_with($css, '@import url("../../../../css/espo/espo.css");'), "$theme stylesheet imports the core stylesheet");
                $check(is_file(dirname($file) . '/../../../../css/espo/espo.css'), "$theme core stylesheet path resolves");
            }
        }

        if ($theme === 'McArchiveAuto') {
            $check(str_ends_with($defs['stylesheetIframe'], 'mc-archive-light-iframe.css'), 'Auto uses the light iframe stylesheet');
        }

        if (isset($defs['stylesheetIframeFallback'])) {
            $check(is_file($defs['stylesheetIframeFallback']), "$theme iframe fallback file exists");
        }

        $check(($defs['isDark'] ?? null) === $dark[$theme], "$theme isDark is " . var_export($dark[$theme], true));

        // The navbar and direction params come from the core Espo theme (parent).
        $check(!isset($defs['parent']) && $metadata->get(['themes', 'Espo', 'params', 'navbar']) !== null, "$theme inherits the Espo params");
    }

    // EspoCRM stores checkVersionUrl from the manifest and uses it for the
    // "new extension version" admin notification.
    $params = json_decode((string) file_get_contents(dirname(__DIR__, 2) . '/extension.json'), true);
    $check(is_array($params) && is_string($params['name'] ?? null), 'extension.json is readable');
    $name = $params['name'] ?? '';
    $expectedUrl = $params['checkVersionUrl'] ?? null;
    $check(is_string($expectedUrl) && $expectedUrl !== '', 'extension.json has checkVersionUrl');
    $extension = $entityManager->getRDBRepositoryByClass(Extension::class)
        ->where(['name' => $name, 'isInstalled' => true])
        ->findOne();
    $check($extension !== null, "extension $name is installed");
    $check(
        $extension !== null && is_string($expectedUrl) && $extension->get('checkVersionUrl') === $expectedUrl,
        'checkVersionUrl is stored: ' . var_export($extension?->get('checkVersionUrl'), true)
    );

    foreach (['en_US', 'uk_UA', 'pl_PL'] as $lang) {
        $language = $container->getByClass(InjectableFactory::class)
            ->createWith(Language::class, ['language' => $lang]);

        foreach ($themes as $theme) {
            $label = $language->translateLabel($theme, 'themes', 'Global');
            $check($label !== $theme && $label !== '' && !str_starts_with($label, 'MC '), "$lang label of $theme: $label");
        }
    }

    // Use the themes everywhere, so that the uninstall has something to clean.
    $configWriter = $container->getByClass(InjectableFactory::class)->create(ConfigWriter::class);
    $configWriter->set('theme', 'McArchiveAuto');
    $configWriter->save();

    $preferences = $entityManager->getRepositoryByClass(Preferences::class)->getById($admin->getId());
    $preferences->set('theme', 'McYouth');
    $preferences->set('themeParams', (object) ['navbar' => 'side']);
    $entityManager->saveEntity($preferences);

    $portal = $entityManager->createEntity(Portal::ENTITY_TYPE, ['name' => 'MC test portal', 'theme' => 'McArchiveDark']);
    $leadCapture = $entityManager->createEntity(LeadCapture::ENTITY_TYPE, [
        'name' => 'MC test form',
        'subscribeToTargetList' => false,
        'formEnabled' => true,
        'formTheme' => 'McArchiveLight',
    ]);

    $check($portal->get('theme') === 'McArchiveDark', 'test portal uses McArchiveDark');
    $check($leadCapture->get('formTheme') === 'McArchiveLight', 'test lead capture uses McArchiveLight');
} elseif ($phase === 'uninstalled') {
    foreach ($themes as $theme) {
        $check($metadata->get(['themes', $theme]) === null, "theme $theme is gone from metadata");
    }

    $check($config->get('theme') === 'Espo', 'system theme is Espo: ' . var_export($config->get('theme'), true));

    $preferences = $entityManager->getRepositoryByClass(Preferences::class)->getById($admin->getId());
    $check(!$preferences->get('theme'), 'admin theme is empty (system theme): ' . var_export($preferences->get('theme'), true));
    $check(!$preferences->get('themeParams'), 'admin theme params are empty');

    $portal = $entityManager->getRDBRepositoryByClass(Portal::class)->where(['name' => 'MC test portal'])->findOne();
    $check($portal !== null && !$portal->get('theme'), 'test portal theme is empty (system theme)');

    $leadCapture = $entityManager->getRDBRepositoryByClass(LeadCapture::class)->where(['name' => 'MC test form'])->findOne();
    $check($leadCapture !== null && $leadCapture->get('formTheme') === 'Espo', 'test lead capture theme is Espo');

    $check(!is_dir('client/custom/modules/mc-themes'), 'the mc-themes client folder is removed');
    $check(!is_dir('custom/Espo/Modules/McThemes'), 'the McThemes module folder is removed');
} else {
    echo "Usage: php check.php installed|uninstalled" . PHP_EOL;
    exit(2);
}

echo $failed ? "$failed check(s) failed." . PHP_EOL : 'All checks passed.' . PHP_EOL;
exit($failed ? 1 : 0);
