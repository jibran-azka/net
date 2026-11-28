#!/bin/sh

# This build runs in the PHP/Laravel runtime selected by the deployment
# provider. Wayfinder is a Vite plugin, but it generates its route and action
# types by invoking `php artisan wayfinder:generate --with-form` during
# `npm run build`; PHP must therefore be available before Vite starts.
set -eu

if ! command -v php >/dev/null 2>&1; then
    echo >&2 'PHP CLI is required for the Laravel / Wayfinder build. Select a PHP 8.3+ (Laravel) runtime for this deployment before running npm.'
    exit 127
fi

php --version
composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader
npm ci --include=dev
npm run build
