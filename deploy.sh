#!/usr/bin/env bash
set -euo pipefail

# Manual deployment helper for the Calculator Web App.
# This script runs the test suite and pushes the current build to the gh-pages branch.

cd "$(dirname "$0")"

echo "==> Running tests..."
npm test

echo "==> Deploying to GitHub Pages..."
# Ensure the gh-pages branch exists and is up to date
if git rev-parse --verify gh-pages >/dev/null 2>&1; then
  git checkout gh-pages
  git merge -X theirs main --no-edit || true
else
  git checkout --orphan gh-pages
  git rm -rf --cached . >/dev/null 2>&1 || true
fi

git add -A
git commit -m "Deploy static site to GitHub Pages" || true
git push origin gh-pages

git checkout main

echo "==> Deployed to https://kpollz-agent.github.io/calculator-web-app/"
