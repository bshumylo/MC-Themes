#!/usr/bin/env bash
# Installs a clean EspoCRM release for the live test (CI only).
# Usage: install-espo.sh <espo-dir> ; database settings come from the environment:
#   DB_HOST, DB_NAME, DB_USER, DB_PASS, ADMIN_PASS
set -euo pipefail

dir="$1"
cd "$dir"

php install/cli.php -a step1 -d "user-lang=en_US" > /dev/null
php install/cli.php -a setupConfirmation -d "host-name=${DB_HOST}&db-name=${DB_NAME}&db-platform=Mysql&db-user-name=${DB_USER}&db-user-password=${DB_PASS}" > /dev/null
php install/cli.php -a checkPermission > /dev/null || true
php install/cli.php -a saveSettings -d "site-url=http://127.0.0.1:8080&default-permissions-user=$(id -un)&default-permissions-group=$(id -gn)" > /dev/null
php install/cli.php -a buildDatabase > /dev/null
php install/cli.php -a createUser -d "user-name=admin&user-pass=${ADMIN_PASS}" > /dev/null
php install/cli.php -a finish > /dev/null

php command.php extension --list
