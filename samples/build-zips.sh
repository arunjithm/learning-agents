#!/usr/bin/env bash
# Rebuilds the two downloadable zips in public/samples/ from samples/.
# starter  = samples/projecttracker-mini
# finished = starter + samples/finished-overlay (the state after the Lesson 16 walkthrough)
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="$here/../public/samples"
tmp="$(mktemp -d)"
mkdir -p "$out"
cp -r "$here/projecttracker-mini" "$tmp/projecttracker-mini"
(cd "$tmp" && rm -f "$out/projecttracker-mini-starter.zip" && zip -qrX "$out/projecttracker-mini-starter.zip" projecttracker-mini -x '*/__pycache__/*')
cp -r "$here/finished-overlay/." "$tmp/projecttracker-mini/"
(cd "$tmp" && rm -f "$out/projecttracker-mini-finished.zip" && zip -qrX "$out/projecttracker-mini-finished.zip" projecttracker-mini -x '*/__pycache__/*')
rm -rf "$tmp"
ls -l "$out"
