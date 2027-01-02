#!/bin/bash
# domain sync - double-click after editing domain-linker.txt
cd "$(dirname "$0")" || exit 1
# commit hook on
git rev-parse --git-dir >/dev/null 2>&1 && git config core.hooksPath .githooks
python3 tools/build.py
read -r -p "Press Return to close." _
