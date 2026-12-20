#!/usr/bin/env bash
# Собирает приложение и выкладывает dist/ в ветку gh-pages: npm run deploy
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
remote=$(git remote get-url origin)
name=$(git config user.name)
email=$(git config user.email)
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
cp -r dist/. "$out"
touch "$out/.nojekyll"
cd "$out"
git init -q -b gh-pages
git add -A
git -c user.name="$name" -c user.email="$email" commit -qm "Публикация"
git push -f "$remote" gh-pages
