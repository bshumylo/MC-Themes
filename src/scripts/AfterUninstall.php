<?php

use Espo\Core\Container;

/**
 * Called when the extension is uninstalled.
 * The theme cleanup (reset users and the system to a core theme) is added together with the themes.
 */
class AfterUninstall
{
    public function run(Container $container): void
    {}
}
