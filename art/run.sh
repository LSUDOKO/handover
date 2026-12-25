#!/usr/bin/env bash
cd "$(dirname "$0")"; while IFS=$'\t' read -r n s; do printf '%s\0%s\0' "$n" "$s"; done < jobs.tsv | xargs -0 -n2 -P4 ./gen.sh
