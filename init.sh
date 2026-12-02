#!/usr/bin/env bash
# One-command install + check: install dependencies, run tests, build, then smoke-test the built page.
# Usage: bash init.sh
set -euo pipefail
cd "$(dirname "$0")"

PORT=4173
URL="http://localhost:${PORT}/"
SERVER_PID=""

cleanup() {
  if [ -n "$SERVER_PID" ]; then kill "$SERVER_PID" 2>/dev/null || true; fi
}
trap cleanup EXIT

if [ -f package-lock.json ]; then npm ci; else npm install; fi
npm test
npm run build

echo "==> smoke test (npm run preview on port ${PORT})"
npm run preview >/dev/null 2>&1 &
SERVER_PID=$!

HTML=""
for _ in $(seq 1 30); do
  sleep 1
  if HTML=$(curl -fsS "$URL" 2>/dev/null); then break; fi
  HTML=""
done

[ -n "$HTML" ] || { echo "Smoke test failed: no response from $URL"; exit 1; }
echo "$HTML" | grep -q 'id="app"' || { echo "Smoke test failed: page has no canvas with id 'app'"; exit 1; }
echo "$HTML" | grep -q 'id="fps"' || { echo "Smoke test failed: page has no frame-rate readout"; exit 1; }

echo "init.sh OK: install, tests, build and smoke test all passed."
