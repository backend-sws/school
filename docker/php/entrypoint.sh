#!/usr/bin/env bash
set -e

cd /var/www/html

# Ensure writable Laravel directories exist
mkdir -p \
    storage/app/public \
    storage/app/private \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    bootstrap/cache

chmod -R 775 storage/app storage/framework storage/logs bootstrap/cache 2>/dev/null || true

# Only the primary php-fpm container runs first-boot composer/key setup
if [ "$1" = "php-fpm" ]; then
    if [ ! -f vendor/autoload.php ]; then
        echo "[entrypoint] Installing Composer dependencies..."
        composer install --no-interaction --prefer-dist --optimize-autoloader
    fi

    if [ -f .env ]; then
        APP_KEY_VAL=$(grep -E '^APP_KEY=' .env | cut -d '=' -f2- || true)
        if [ -z "$APP_KEY_VAL" ]; then
            echo "[entrypoint] Generating Laravel APP_KEY..."
            php artisan key:generate --force --no-interaction
        fi
    fi

    if [ ! -L public/storage ] && [ ! -e public/storage ]; then
        php artisan storage:link --no-interaction 2>/dev/null || true
    fi
else
    # Worker/Reverb containers wait briefly for vendor/autoload.php if app is installing it
    if [ ! -f vendor/autoload.php ]; then
        echo "[entrypoint] Waiting for vendor/autoload.php..."
        for i in $(seq 1 60); do
            [ -f vendor/autoload.php ] && break
            sleep 2
        done
    fi
fi

exec "$@"
