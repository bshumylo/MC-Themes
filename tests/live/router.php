<?php
/**
 * Router for the PHP built-in web server, used only by the screenshot test.
 * Run from the EspoCRM root: php -S 127.0.0.1:8080 -t public path/to/router.php
 * It serves the public folder like the EspoCRM web server configuration:
 * /client/ from the EspoCRM root, /api/v1/ by the API front controller.
 */

$espoRoot = getcwd();
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';

if (str_starts_with($path, '/client/')) {
    $file = realpath($espoRoot . $path);

    if ($file === false || !str_starts_with($file, $espoRoot . '/client/') || !is_file($file)) {
        http_response_code(404);

        return true;
    }

    $types = [
        'css' => 'text/css', 'js' => 'text/javascript', 'json' => 'application/json',
        'svg' => 'image/svg+xml', 'png' => 'image/png', 'woff2' => 'font/woff2',
        'woff' => 'font/woff', 'ttf' => 'font/ttf', 'tpl' => 'text/html', 'map' => 'application/json',
    ];

    header('Content-Type: ' . ($types[pathinfo($file, PATHINFO_EXTENSION)] ?? 'application/octet-stream'));
    readfile($file);

    return true;
}

if (str_starts_with($path, '/api/v1/')) {
    $_SERVER['SCRIPT_NAME'] = '/api/v1/index.php';
    $_SERVER['SCRIPT_FILENAME'] = $espoRoot . '/public/api/v1/index.php';
    chdir($espoRoot . '/public/api/v1');
    require $espoRoot . '/public/api/v1/index.php';

    return true;
}

if ($path !== '/' && is_file($espoRoot . '/public' . $path)) {
    return false;
}

$_SERVER['SCRIPT_NAME'] = '/index.php';
chdir($espoRoot . '/public');
require $espoRoot . '/public/index.php';

return true;
