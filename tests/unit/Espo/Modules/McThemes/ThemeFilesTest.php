<?php

namespace tests\unit\Espo\Modules\McThemes;

use PHPUnit\Framework\TestCase;

/**
 * Checks that the theme metadata, the stylesheets and the labels agree.
 */
class ThemeFilesTest extends TestCase
{
    private const array THEMES = [
        'McArchiveLight' => ['file' => 'mc-archive-light', 'isDark' => false],
        'McArchiveDark' => ['file' => 'mc-archive-dark', 'isDark' => true],
        'McArchiveAuto' => ['file' => 'mc-archive-auto', 'isDark' => false],
        'McYouth' => ['file' => 'mc-youth', 'isDark' => true],
    ];

    private const string FILES = __DIR__ . '/../../../../../src/files';
    private const string RESOURCES = self::FILES . '/custom/Espo/Modules/McThemes/Resources';

    /**
     * @return array<string, mixed>
     */
    private function readJson(string $path): array
    {
        $this->assertFileExists($path);

        $data = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
        $this->assertIsArray($data);

        return $data;
    }

    public function testMetadataPointsToExistingStylesheets(): void
    {
        foreach (self::THEMES as $theme => $expected) {
            $defs = $this->readJson(self::RESOURCES . "/metadata/themes/$theme.json");

            $base = 'client/custom/modules/mc-themes/css/' . $expected['file'];

            $this->assertSame("$base.css", $defs['stylesheet'], $theme);
            // Auto uses the light iframe stylesheet (see tools/build-css.mjs).
            $iframe = $theme === 'McArchiveAuto' ? 'client/custom/modules/mc-themes/css/mc-archive-light' : $base;
            $this->assertSame("$iframe-iframe.css", $defs['stylesheetIframe'], $theme);
            $this->assertSame($expected['isDark'], $defs['isDark'], $theme);
            $this->assertArrayNotHasKey('parent', $defs, "$theme inherits the Espo params");

            foreach (['stylesheet', 'stylesheetIframe'] as $key) {
                $this->assertFileExists(self::FILES . '/' . $defs[$key], "$theme $key");
            }

            if (isset($defs['stylesheetIframeFallback']) && str_starts_with($defs['stylesheetIframeFallback'], 'client/custom/')) {
                $this->assertFileExists(self::FILES . '/' . $defs['stylesheetIframeFallback'], "$theme fallback");
            }
        }
    }

    public function testStylesheetsNameTheirTheme(): void
    {
        foreach (self::THEMES as $theme => $expected) {
            $css = (string) file_get_contents(self::FILES . '/client/custom/modules/mc-themes/css/' . $expected['file'] . '.css');

            $this->assertStringStartsWith('@import url("../../../../css/espo/espo.css");', $css, $theme);
            $this->assertStringContainsString("--theme-name: $theme !important;", $css, $theme);
            $this->assertStringNotContainsString('http://', $css, $theme);
            $this->assertStringNotContainsString('https://', $css, $theme);
        }
    }

    public function testAutoHasBothModes(): void
    {
        $css = (string) file_get_contents(self::FILES . '/client/custom/modules/mc-themes/css/mc-archive-auto.css');

        $this->assertStringContainsString('@media (prefers-color-scheme: dark)', $css);
        $this->assertStringContainsString('color-scheme: light;', $css);
        $this->assertStringContainsString('color-scheme: dark;', $css);
    }

    public function testLabelsInAllLanguages(): void
    {
        foreach (['en_US', 'uk_UA', 'pl_PL'] as $language) {
            $labels = $this->readJson(self::RESOURCES . "/i18n/$language/Global.json")['themes'] ?? [];

            $this->assertSame(array_keys(self::THEMES), array_keys($labels), $language);

            foreach ($labels as $label) {
                $this->assertNotSame('', trim($label), $language);
                $this->assertStringStartsNotWith('MC ', $label, $language);
            }
        }
    }

    /**
     * Fields are flat in every theme, and no shadow is an opaque black. LESS 4 compiles
     * the core "rgb(0 0 0 / 4%)" to #000000, which drew a dark line in the fields of 1.0.0.
     */
    public function testNoOpaqueBlackShadows(): void
    {
        $dir = self::FILES . '/client/custom/modules/mc-themes/css';

        $files = (array) glob("$dir/*.css");
        $this->assertNotEmpty($files);

        foreach ($files as $path) {
            $css = (string) file_get_contents((string) $path);
            $name = basename((string) $path);

            $this->assertDoesNotMatchRegularExpression('/--[a-z-]*shadow:[^;]*(#000000|#000\b|rgb\(0,\s*0,\s*0\))/i', $css, $name);
            $this->assertStringContainsString('--input-box-shadow: none;', $css, $name);
        }
    }

    /**
     * The shared rules for the main action and the delete items are in every theme.
     */
    public function testActionRulesInEveryTheme(): void
    {
        foreach (self::THEMES as $theme => $expected) {
            $css = (string) file_get_contents(self::FILES . '/client/custom/modules/mc-themes/css/' . $expected['file'] . '.css');

            $this->assertStringContainsString('.main-header-manu-action.btn-default:is([data-action="create"], [data-action="quickCreate"])', $css, $theme);
            $this->assertStringContainsString('.dropdown-menu > li > a:is([data-action="delete"], [data-action="quickRemove"], [data-action="remove"], [data-action="removeRelated"])', $css, $theme);
            $this->assertStringContainsString('.dialog-confirm .modal-footer .btn-danger', $css, $theme);
        }
    }
}
