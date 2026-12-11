#!/bin/bash
# foto.sh <salida.jpg> t1 t2 ...  → hoja de contacto con esos instantes
export PLAYWRIGHT=${PLAYWRIGHT:-/opt/node-tools/node_modules/playwright/index.js}
D=$(dirname "$0"); S=$(mktemp -d); out=$1; shift; a=(); i=0; ins=(); f=""
for t in "$@"; do a+=("$t" "$S/$i.png"); ins+=(-i "$S/$i.png"); f="$f[$i]"; i=$((i+1)); done
node "$D/render.mjs" foto "${a[@]}" | grep -v "GL Driver"
ffmpeg -v error -y "${ins[@]}" -filter_complex "${f}hstack=$i,scale=$((i*400)):-1" "$out"; rm -r "$S"
