#!/usr/bin/env bash
# Programa un video en la página de Facebook Xanderrr.
# Uso: ./publicar.sh video.mp4 "texto con #hashtags" "2026-12-12 12:00"   (hora de Bogotá)
# El token de la página lo inyecta el proxy en graph.facebook.com; aquí va un valor de relleno.
set -euo pipefail
PAGE=890683507452262
F="$1"; M="$2"; H="$3"
T=$(TZ=America/Bogota date -d "$H" +%s)
curl -s -m 900 -X POST "https://graph.facebook.com/v21.0/$PAGE/videos" \
  -H "Authorization: Bearer proxy-injected" \
  -F "source=@$F" --form-string "description=$M" -F published=false -F scheduled_publish_time=$T
echo
