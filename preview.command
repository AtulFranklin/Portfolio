#!/bin/bash
# local preview - double-click on the mac, rebuilds on every page refresh
cd "$(dirname "$0")" || exit 1

if ! command -v python3 >/dev/null 2>&1; then
  echo "python3 was not found. Install it (for example: xcode-select --install) and try again."
  read -r -p "Press Return to close." _
  exit 1
fi

# commit hook on
git rev-parse --git-dir >/dev/null 2>&1 && git config core.hooksPath .githooks

# port 8000, or the next free one
PORT=8000
while lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; do
  PORT=$((PORT + 1))
done

# open the browser once the server is up
( sleep 1; open "http://127.0.0.1:$PORT/" ) &
exec python3 tools/preview.py "$PORT"
