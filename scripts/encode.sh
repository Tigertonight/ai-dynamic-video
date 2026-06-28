#!/usr/bin/env bash
# encode.sh — turn a frame sequence (+ optional audio) into a delivery-grade MP4.
#
# Usage:
#   scripts/encode.sh <frames_dir> <out.mp4> [fps] [audio.(wav|mp3|m4a)]
#
# Examples:
#   scripts/encode.sh ./frames out.mp4 30
#   scripts/encode.sh ./frames final.mp4 60 ./assets/audio/mix.wav
#
# Output: H.264 yuv420p, CRF 17 (visually lossless), +faststart (web-streamable),
# even dimensions enforced. Audio (if given) is AAC 192k, trimmed to video length.
#
# ffmpeg resolution order: $FFMPEG env  ->  ffmpeg on PATH  ->  /tmp/ffmpeg-*-static/ffmpeg
# (the skill's setup downloads a static ffmpeg there if the system has none.)

set -euo pipefail

FRAMES="${1:?frames_dir required}"
OUT="${2:?out.mp4 required}"
FPS="${3:-30}"
AUDIO="${4:-}"

# locate ffmpeg
find_ffmpeg() {
  if [[ -n "${FFMPEG:-}" && -x "${FFMPEG}" ]]; then echo "$FFMPEG"; return; fi
  if command -v ffmpeg >/dev/null 2>&1; then command -v ffmpeg; return; fi
  local cand
  cand="$(ls -d /tmp/ffmpeg-*-static/ffmpeg 2>/dev/null | head -1 || true)"
  if [[ -n "$cand" && -x "$cand" ]]; then echo "$cand"; return; fi
  cand="$(ls -d "$HOME"/.openclaw/workspace/.bin/ffmpeg 2>/dev/null | head -1 || true)"
  if [[ -n "$cand" && -x "$cand" ]]; then echo "$cand"; return; fi
  echo ""; return
}
FF="$(find_ffmpeg)"
if [[ -z "$FF" ]]; then
  echo "ERROR: ffmpeg not found. Set \$FFMPEG, install ffmpeg, or run scripts/setup-ffmpeg.sh" >&2
  exit 1
fi
echo "[encode] using ffmpeg: $FF"

# detect frame number padding / pattern
FIRST="$(ls "$FRAMES"/*.png 2>/dev/null | head -1 || true)"
[[ -z "$FIRST" ]] && { echo "ERROR: no PNG frames in $FRAMES" >&2; exit 1; }
BASE="$(basename "$FIRST")"
DIGITS="$(echo "$BASE" | grep -oE '[0-9]+' | head -1 | awk '{print length}')"
PATTERN="$FRAMES/%0${DIGITS}d.png"
START_NUM="$(echo "$BASE" | grep -oE '[0-9]+' | head -1)"

# common video filter: ensure even dims + sRGB + yuv420p for max compatibility
VF="scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=lanczos,format=yuv420p"

COMMON_V=(-c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -movflags +faststart -vf "$VF")

if [[ -n "$AUDIO" && -f "$AUDIO" ]]; then
  echo "[encode] muxing audio: $AUDIO"
  "$FF" -y \
    -framerate "$FPS" -start_number "$START_NUM" -i "$PATTERN" \
    -i "$AUDIO" \
    "${COMMON_V[@]}" \
    -c:a aac -b:a 192k \
    -map 0:v:0 -map 1:a:0 -shortest \
    "$OUT"
else
  echo "[encode] silent video (no audio arg)"
  "$FF" -y \
    -framerate "$FPS" -start_number "$START_NUM" -i "$PATTERN" \
    "${COMMON_V[@]}" \
    "$OUT"
fi

echo "[encode] done -> $OUT"
# verify streams
"$FF" -hide_banner -i "$OUT" 2>&1 | grep -E "Duration|Stream" || true

# also emit a GIF loop excerpt if requested via GIF=1 (first 6s)
if [[ "${GIF:-0}" == "1" ]]; then
  GIFOUT="${OUT%.mp4}.gif"
  echo "[encode] GIF excerpt -> $GIFOUT"
  PAL="/tmp/_pal_$$.png"
  "$FF" -y -t 6 -i "$OUT" -vf "fps=15,scale=720:-1:flags=lanczos,palettegen" "$PAL"
  "$FF" -y -t 6 -i "$OUT" -i "$PAL" -lavfi "fps=15,scale=720:-1:flags=lanczos[x];[x][1:v]paletteuse" "$GIFOUT"
  rm -f "$PAL"
fi
