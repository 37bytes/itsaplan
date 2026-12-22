#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
[[ $(bun --version) == 1.4.4 && $(node -p 'process.versions.node.split(".")[0]') == 24 ]]
export NEXT_TELEMETRY_DISABLED=1 DO_NOT_TRACK=1
bun install --ignore-scripts --frozen-lockfile
cd apps/web
bun run build
dest=.next/standalone/apps/web
test -f "$dest/server.js"
cp -a public "$dest/"
cp -a .next/static "$dest/.next/"
