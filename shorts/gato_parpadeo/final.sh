#!/bin/bash
# final.sh <carpeta> <nombre>  → une out/q*.mp4 con out/mezcla.wav, normaliza a -14 LUFS (dos pasadas) y saca out/<nombre>.mp4
set -e; cd "$1"; ls out/q*.mp4 | sort -V | sed "s|out/|file '|; s|$|'|" > out/lista.txt
M=$(ffmpeg -hide_banner -i out/mezcla.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g() { echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -f concat -safe 0 -i out/lista.txt -i out/mezcla.wav -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" \
  -ar 44100 -c:a aac -b:a 192k -shortest -movflags +faststart "out/$2.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "out/$2.mp4"
ffmpeg -hide_banner -i "out/$2.mp4" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness" | tail -1
