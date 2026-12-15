#!/usr/bin/env sh
# Run at the repository root with a staging directory outside the checkout.
set -eu
out=${1:?provide a destination directory}
mkdir -p "$out/assets/fonts"
cp index.html styles.html portfolio.html queuegate.html crucible.html raftkv.html throttle.html 404.html coding-stats.json "$out/"
cp -R assets/portfolio assets/icons "$out/assets/"
cp assets/fonts/schibsted-* assets/fonts/newsreader* assets/fonts/caveat* "$out/assets/fonts/"
cp assets/desk.webp assets/paper.webp assets/queuegate.webp assets/raftkv.webp assets/crucible.webp assets/throttle.webp "$out/assets/"
cp compare.html orbit.html glass.html paper.html "$out/"
cp assets/favicon.svg assets/icons.svg assets/reservation.webp assets/share*.jpg "$out/assets/"
touch "$out/.nojekyll"
