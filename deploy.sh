#!/usr/bin/env bash
set -euo pipefail

# Repo root (where this script lives)
cd "$(dirname "$0")"

# Load VERCEL_TOKEN from a local file (not committed). Override path with VERCEL_ENV_FILE.
ENV_FILE="${VERCEL_ENV_FILE:-.env.vercel}"
if [[ -f "$ENV_FILE" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$ENV_FILE"
  set +a
fi

if [[ -z "${VERCEL_TOKEN:-}" ]]; then
  echo "error: VERCEL_TOKEN is not set. Add it to ${ENV_FILE} (see .env.vercel.example) or export it." >&2
  exit 1
fi

rm -rf "./$2/.next"
rm -rf .vercel
mkdir .vercel
cp -r "./$2/vercel-$1.json" .vercel/project.json
yarn vercel env pull .env.production.local
mv .env.production.local "./$2/"
nx reset
yarn vercel build --prod
yarn vercel --prebuilt --prod
