#!/usr/bin/env bash
#
# Production deploy. The workflow does, BEFORE calling this script: turn the maintenance lock on and
# check out the tested commit (github.sha). If the script updated the code by itself, bash would be reading
# a file the update swaps in the middle of the run, and a push that changed this script would run a mix
# of the two versions. It is called by deploy-com-rollback.sh, which goes back to the previous commit
# when this one fails and no new migration was applied.
set -euo pipefail

dc() { docker compose "$@"; }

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
# instead of passing the request to PHP. It lives in nginx, not in `php artisan down`, because PHP is
# exactly what is broken in the meantime: new code with the old vendor until composer runs, migrations
# half applied, old assets until the build.
LOCK=storage/framework/deploy.lock

# On failure the maintenance page stays up: better for a visitor to read "estamos atualizando" than a
# 500 or a half-deployed site. deploy-com-rollback.sh then goes back to the previous commit when no new
# migration was applied; with a new migration applied the maintenance stays.
finish() {
    local status=$?
    if [ "$status" -ne 0 ]; then
        echo "Deploy da produção falhou (saída $status). O site continua em manutenção." >&2
        echo "Depois de corrigir, para tirar a manutenção na mão: rm -f $(pwd)/$LOCK" >&2
    fi
}
trap finish EXIT

touch "$LOCK"
cp ../.env.production .env

# The app comes up BEFORE the nginx test: `nginx -t` resolves `fastcgi_pass app:9000` while loading the
# configuration, and on a new VPS, with no app running, it would fail with "host not found in
# upstream" on the very first deploy.
dc up --build -d app

# Tests the new nginx configuration in a throwaway container BEFORE the `up` that recreates `web`: an
# error in the configuration would take the whole site down, maintenance page included. Stopping here,
# the old nginx keeps showing the maintenance page.
dc run --rm --no-deps -T web nginx -t

dc up -d --remove-orphans

# default.conf is a single-file bind mount: the checkout replaces the file (new inode) and a container
# that `up` did not recreate would keep reading the old one.
dc restart web

retry dc exec -T app composer install --no-interaction --prefer-dist --optimize-autoloader

# Uploads (publications, covers) live on the `public` disk: without this link /storage/... is a 404.
dc exec -T app php artisan storage:link

# Waits for MySQL to answer over TCP (the image's temporary init server only listens on the socket):
# on the first deploy the database has just been created.
db_ok=false
for _ in $(seq 1 20); do
    if dc exec -T db sh -c 'mysqladmin ping -h 127.0.0.1 -uroot -p"$MYSQL_ROOT_PASSWORD" --silent' >/dev/null 2>&1; then
        db_ok=true
        break
    fi
    sleep 5
done
if [ "$db_ok" != true ]; then
    echo "O MySQL não respondeu em 100 s." >&2
    exit 1
fi

# Only the migrations that are new. The database is never recreated here and the seed runs once, by hand.
dc exec -T app php artisan migrate --force

# `npm ci` installs exactly package-lock.json; `npm install` rewrote the lockfile on every deploy.
# No `ziggy:generate`: the SSR bundle imports Ziggy from vendor, nothing reads resources/js/ziggy.js.
dc exec -T app php artisan optimize:clear
retry dc exec -T app npm ci
dc exec -T app npm run build

dc exec -T app php artisan config:cache
dc exec -T app php artisan route:cache
dc exec -T app php artisan view:cache

# Permissions for nginx and PHP-FPM (www-data)
dc exec -T app chown -R www-data:www-data storage bootstrap/cache
dc exec -T app chmod -R 775 storage bootstrap/cache

rm -f "$LOCK"

# Shuts the staging environment down after a production deploy to free resources. Before the smoke
# test, so it happens even when the test fails: staging has nothing to do with the result.
echo "Derrubando o ambiente de staging..."
(cd ~/app/observatur-staging && docker compose -f docker-compose.staging.yml down) || true

# Smoke test: the home page must answer 200. Tries for about 30 s.
http_ok=false
for _ in $(seq 1 10); do
    code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 http://localhost/ || true)
    if [ "$code" = "200" ]; then
        http_ok=true
        break
    fi
    sleep 3
done

# Home page down after the deploy: the maintenance page comes back, as in any other failure above.
if [ "$http_ok" != true ]; then
    touch "$LOCK"
    echo "Smoke test: a home da produção não respondeu 200." >&2
    exit 1
fi

echo "Produção no ar."
