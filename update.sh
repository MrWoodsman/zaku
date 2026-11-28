#!/usr/bin/env bash
# Stop at the first failing step - otherwise a failed build still restarts the app and prints
# "Aktualizacja zakończona!" while the old frontend keeps being served
set -euo pipefail

# Ustawiamy bazową ścieżkę
BASE_DIR="/opt/shopping-list-pwa"

# Heap for the frontend build, in MB. The default is too small on a small container (the build
# died with "JavaScript heap out of memory"). Keep it below the container's RAM.
BUILD_MEMORY_MB="${BUILD_MEMORY_MB:-1024}"

echo "Pobieram najnowszą wersję z GitHuba..."
cd "$BASE_DIR"
git fetch --all
git reset --hard origin/main

echo "Buduję frontend..."
cd "$BASE_DIR/frontend"
npm install
# Only the bundle, without "tsc -b" (type checking) - that's for development, and on the server it
# needs the most memory. The bundle is the same either way.
NODE_OPTIONS="--max-old-space-size=$BUILD_MEMORY_MB" npx vite build

echo "Aktualizuję backend..."
cd "$BASE_DIR/backend"
npm install

echo "Restartuję aplikację..."
systemctl restart shopping-app

echo "Aktualizacja zakończona!"
