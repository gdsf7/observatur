set -e 
git checkout main
git reset --hard HEAD
git pull origin main
cp ../.env.production .env

docker compose up --build -d --remove-orphans

# 2. Install PHP dependencies
docker compose exec app composer install --no-interaction --prefer-dist --optimize-autoloader

# 3. Migrate FIRST. The cache table MUST exist before Laravel does anything else.
docker compose exec app php artisan migrate:fresh --seed --force

# 4. Clear old caches safely now that tables exist
docker compose exec app php artisan optimize:clear

# 5. Generate assets (Ziggy can now safely boot Laravel)
docker compose exec app php artisan ziggy:generate
docker compose exec app npm install
docker compose exec app npm run build

# 6. Cache configurations for production
docker compose exec app php artisan config:cache
docker compose exec app php artisan route:cache
docker compose exec app php artisan view:cache