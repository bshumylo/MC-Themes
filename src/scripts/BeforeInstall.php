<?php

use Espo\Core\Container;
use Espo\Core\Exceptions\Error;
use Espo\Entities\Extension;
use Espo\ORM\EntityManager;

/**
 * Called before the files are copied.
 *
 * Theme Pack was "MC Themes" up to 1.0.0. EspoCRM finds an installed extension by
 * its name, so it cannot upgrade "MC Themes" to "Theme Pack": both would own the
 * same files. The installation stops here, before any file is copied, until the
 * administrator removes "MC Themes".
 */
class BeforeInstall
{
    private const string OLD_NAME = 'MC Themes';

    public function run(Container $container): void
    {
        $entityManager = $container->getByClass(EntityManager::class);

        $old = $entityManager
            ->getRDBRepositoryByClass(Extension::class)
            ->where([
                'name' => self::OLD_NAME,
                'isInstalled' => true,
            ])
            ->findOne();

        if ($old) {
            throw new Error(
                'Uninstall the "MC Themes" extension first (Administration > Extensions), then install Theme Pack.'
            );
        }
    }
}
