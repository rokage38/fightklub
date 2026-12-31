#!/bin/sh
# Builds the page people open into a new folder: sh tools/publish.sh <new folder>
# Everything in that folder is what goes on the site (the gh-pages branch). Change nothing in it afterwards: every file in it is fingerprinted.
set -e; cd "$(dirname "$0")/.."; [ -n "$1" ] && [ ! -e "$1" ] || { echo "Give a folder that does not exist yet"; exit 1; }
[ ! -e world/story.js ] || { echo 'world/story.js is readable: it does not go out (tools/seal.mjs)'; exit 1; }
mkdir -p "$1"; cp -r index.html brawl.html engine world art snd img lib "$1"/; rm -f "$1"/lib/README.md "$1"/world/README.md "$1"/world/standins.json; touch "$1"/.nojekyll; python3 tools/app.py "$1"
