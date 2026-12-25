<?php

use Espo\Core\Container;
use Espo\Core\InjectableFactory;
use Espo\Core\Utils\Config;
use Espo\Core\Utils\Config\ConfigWriter;
use Espo\Entities\LeadCapture;
use Espo\Entities\Portal;
use Espo\Entities\Preferences;
use Espo\Entities\User;
use Espo\ORM\EntityManager;

/**
 * Called when the extension is uninstalled.
 *
 * The MC themes are gone after the uninstall. Everything that still points to
 * one of them goes back to a core theme, so no user gets a missing stylesheet:
 * - the system theme falls back to the core default theme;
 * - user preferences and portals fall back to "use the system theme" (empty);
 * - lead capture forms fall back to the core default theme.
 */
class AfterUninstall
{
    private const array THEMES = [
        'McArchiveLight',
        'McArchiveDark',
        'McArchiveAuto',
        'McYouth',
    ];

    private const string CORE_THEME = 'Espo';

    public function run(Container $container): void
    {
        $entityManager = $container->getByClass(EntityManager::class);
        $config = $container->getByClass(Config::class);
        $configWriter = $container->getByClass(InjectableFactory::class)->create(ConfigWriter::class);

        $this->resetConfig($config, $configWriter);
        $this->resetPreferences($entityManager);
        $this->resetPortals($entityManager);
        $this->resetLeadCaptures($entityManager);
    }

    private function isMcTheme(mixed $theme): bool
    {
        return is_string($theme) && in_array($theme, self::THEMES, true);
    }

    private function resetConfig(Config $config, ConfigWriter $configWriter): void
    {
        if (!$this->isMcTheme($config->get('theme'))) {
            return;
        }

        // The core theme params (navbar, direction) stay as they are.
        $configWriter->set('theme', self::CORE_THEME);
        $configWriter->save();
    }

    private function resetPreferences(EntityManager $entityManager): void
    {
        $users = $entityManager
            ->getRDBRepositoryByClass(User::class)
            ->select(['id'])
            ->where([
                'type' => [
                    User::TYPE_SUPER_ADMIN,
                    User::TYPE_ADMIN,
                    User::TYPE_REGULAR,
                    User::TYPE_PORTAL,
                ],
            ])
            ->find();

        foreach ($users as $user) {
            $preferences = $entityManager
                ->getRepositoryByClass(Preferences::class)
                ->getById($user->getId());

            if (!$preferences || !$this->isMcTheme($preferences->get('theme'))) {
                continue;
            }

            $preferences->set('theme', null);
            $preferences->set('themeParams', null);

            $entityManager->saveEntity($preferences);
        }
    }

    private function resetPortals(EntityManager $entityManager): void
    {
        $portals = $entityManager
            ->getRDBRepositoryByClass(Portal::class)
            ->where(['theme' => self::THEMES])
            ->find();

        foreach ($portals as $portal) {
            $portal->set('theme', null);
            $portal->set('themeParams', null);

            $entityManager->saveEntity($portal);
        }
    }

    private function resetLeadCaptures(EntityManager $entityManager): void
    {
        $leadCaptures = $entityManager
            ->getRDBRepositoryByClass(LeadCapture::class)
            ->where(['formTheme' => self::THEMES])
            ->find();

        foreach ($leadCaptures as $leadCapture) {
            $leadCapture->set('formTheme', self::CORE_THEME);

            $entityManager->saveEntity($leadCapture);
        }
    }
}
