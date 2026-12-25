#!/usr/bin/env bash
# usage: gen.sh name "subject" [reference.png]   Generates art/raw/<name>.png through Codex.
set -euo pipefail
cd "$(dirname "$0")/raw"
name=$1; subject=$2; ref=${3:-maintainer.png}
[ -s "$name.png" ] && exit 0
codex exec --skip-git-repo-check -s workspace-write -i "$ref" -- "Generate ONE image with your built-in image generation tool, using the attached image as reference, and save it in the current directory as $name.png. Do not draw it with code. Do not touch other files. Subject: $subject $(cat ../STYLE.txt)" </dev/null >"$name.log" 2>&1
[ -s "$name.png" ] || { echo "missing $name: $(tail -1 "$name.log")" >&2; exit 1; }
