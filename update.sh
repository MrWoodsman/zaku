#!/usr/bin/env bash
# Stop at the first failing step - otherwise a failed build still restarts the app and prints
# "Aktualizacja zakończona!" while the old frontend keeps being served
set -euo pipefail

# The checkout below may replace this very file while bash is still reading it. The braces make bash
# parse the whole script before running any of it.
{

# Ustawiamy bazową ścieżkę
BASE_DIR="/opt/shopping-list-pwa"

# Heap for the frontend build, in MB. The default is too small on a small container (the build
# died with "JavaScript heap out of memory"). Keep it below the container's RAM.
BUILD_MEMORY_MB="${BUILD_MEMORY_MB:-1024}"

echo "Pobieram najnowsze wydanie z GitHuba..."
cd "$BASE_DIR"
git fetch --all --tags --force

# The newest release is the highest vX.Y.Z tag - commits on main without a tag are not installed
LATEST_TAG="$(git tag --list 'v*' --sort=-v:refname | grep -m1 -E '^v[0-9]+\.[0-9]+\.[0-9]+$' || true)"
if [ -z "$LATEST_TAG" ]; then
  echo "Nie znaleziono żadnego wydania (tagu vX.Y.Z) - przerywam."
  exit 1
fi

# Never go back: the installed code can be ahead of the newest tag (e.g. it was taken from main)
if [ "$(git rev-parse HEAD)" != "$(git rev-parse "$LATEST_TAG^{commit}")" ] &&
  git merge-base --is-ancestor "$LATEST_TAG" HEAD; then
  echo "Zainstalowana wersja jest nowsza niż ostatnie wydanie ($LATEST_TAG) - nic nie zmieniam."
  exit 0
fi

echo "Instaluję $LATEST_TAG..."
git reset --hard "$LATEST_TAG"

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
exit 0
}
