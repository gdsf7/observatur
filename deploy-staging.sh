#!/usr/bin/env bash
#
# Staging deploy. The workflow checks out the tested commit BEFORE calling this script: if the script
# updated the code by itself, bash would be reading a file that changes under it, and a push that
# changed this script would run a mix of the two versions.
set -euo pipefail

dc() { docker compose -f docker-compose.staging.yml "$@"; }

# Up to three attempts for the steps that download packages (Composer and npm): GitHub and the npm
# registry sometimes answer 404 or time out for a moment, and the same download passes minutes later.
# A real error fails all three and the deploy stops just the same.
retry() {
    local attempt
    for attempt in 1 2 3; do
        "$@" && return 0
        echo "Falhou (tentativa $attempt de 3): $*" >&2
        [ "$attempt" -lt 3 ] && sleep 15
    done
    return 1
}

# While this file exists, nginx answers 503 with the maintenance page (docker/nginx/manutencao.html)
# instead of passing the request to PHP: vendor is half installed during composer, the database is
# empty during the migration and the assets are old until the build.
LOCK=storage/framework/deploy.lock

# Leaves the maintenance page on any exit, failures included. deploy-com-rollback.sh goes back to the
# previous commit after a failure; if that also fails, staging stays out of maintenance showing the
# Laravel error instead of a page that does not say what broke.
finish() {
    local status=$?
    rm -f "$LOCK"
    if [ "$status" -ne 0 ]; then
        echo "Deploy do staging falhou (saída $status). Site fora da manutenção para mostrar o erro." >&2
    fi
}
trap finish EXIT

touch "$LOCK"
cp ../.env.staging .env

# Brings the staging containers up on port 8080 with their own MySQL volume. The app is up before the
# nginx test below, which resolves `fastcgi_pass app-staging:9000` while loading the configuration.
dc up --build -d --remove-orphans

# default-staging.conf is a single-file bind mount: the checkout replaces the file (new inode) and the
# container would keep reading the old one. Restarting mounts it again by path. The new configuration
# is tested in a throwaway container first, as in production.
dc run --rm --no-deps -T web-staging nginx -t
dc restart web-staging

# Cache left over from an earlier deploy would point at the old code.
dc exec -T app-staging rm -f bootstrap/cache/*.php

retry dc exec -T app-staging composer install --no-interaction --prefer-dist --optimize-autoloader

# Uploads (publications, covers) live on the `public` disk: without this link /storage/... is a 404.
dc exec -T app-staging php artisan storage:link

# Waits for MySQL to answer over TCP (the image's temporary init server only listens on the socket).
db_ok=false
for _ in $(seq 1 20); do
    if dc exec -T db-staging sh -c 'mysqladmin ping -h 127.0.0.1 -uroot -p"$MYSQL_ROOT_PASSWORD" --silent' >/dev/null 2>&1; then
        db_ok=true
        break
    fi
    sleep 5
done
if [ "$db_ok" != true ]; then
    echo "O MySQL do staging não respondeu em 100 s." >&2
    exit 1
fi

# Staging recreates the database on every deploy and runs the default seed (the cities; no admin,
# since ADMIN_* are empty in .env.staging).
dc exec -T app-staging php artisan migrate:fresh --seed --force

# The test users come from the TestSeeder, run apart because the default seed does not create them
# (and the TestSeeder refuses APP_ENV=production). Their password is TEST_USERS_PASSWORD; without it
# the password is random and nobody gets into the accounts.
dc exec -T app-staging php artisan db:seed --class=TestSeeder --force

# `npm ci` installs exactly package-lock.json; `npm install` rewrote the lockfile on every deploy.
# No `ziggy:generate`: the SSR bundle imports Ziggy from vendor, nothing reads resources/js/ziggy.js.
dc exec -T app-staging php artisan optimize:clear
retry dc exec -T app-staging npm ci
dc exec -T app-staging npm run build

dc exec -T app-staging php artisan config:cache
dc exec -T app-staging php artisan route:cache
dc exec -T app-staging php artisan view:cache

# Permissions for nginx and PHP-FPM (www-data)
dc exec -T app-staging chown -R www-data:www-data storage bootstrap/cache
dc exec -T app-staging chmod -R 775 storage bootstrap/cache

rm -f "$LOCK"

# Smoke test: the home page must answer 200. Tries for about 30 s.
http_ok=false
for _ in $(seq 1 10); do
    code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 http://localhost:8080/ || true)
    if [ "$code" = "200" ]; then
        http_ok=true
        break
    fi
    sleep 3
done

if [ "$http_ok" != true ]; then
    echo "Smoke test: a home do staging não respondeu 200." >&2
    exit 1
fi

echo "Staging no ar."
