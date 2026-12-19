#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat >&2 <<'EOF'
Usage: mp4-to-gif.sh <input.mp4> [output.gif] [fps] [width]

Converts a video to an optimized GIF using a generated ffmpeg palette.
Defaults: output beside the input, 15 fps and the input width.
gifsicle is used for additional optimization when available.
EOF
}

if [[ ${1:-} == '-h' || ${1:-} == '--help' ]]; then
  usage
  exit 0
fi

if [[ $# -lt 1 || $# -gt 4 ]]; then
  usage
  exit 1
fi

input="$1"
output="${2:-${input%.*}.gif}"
fps="${3:-15}"
width="${4:-}"

if [[ ! -f $input ]]; then
  echo "Input video not found: $input" >&2
  exit 1
fi

if ! [[ $fps =~ ^[1-9][0-9]*$ ]]; then
  echo 'FPS must be a positive integer' >&2
  exit 1
fi

if [[ -n $width ]] && ! [[ $width =~ ^[1-9][0-9]*$ ]]; then
  echo 'Width must be a positive integer' >&2
  exit 1
fi

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo 'ffmpeg is required' >&2
  exit 1
fi

mkdir -p "$(dirname "$output")"

video_filter="fps=${fps}"
if [[ -n $width ]]; then
  video_filter="${video_filter},scale=${width}:-1:flags=lanczos"
fi

temporary_dir="$(mktemp -d "${TMPDIR:-/tmp}/mp4-to-gif.XXXXXX")"
palette="$temporary_dir/palette.png"
optimized="$temporary_dir/optimized.gif"
trap 'rm -f "$palette" "$optimized"; rmdir "$temporary_dir" 2>/dev/null || true' EXIT

ffmpeg -hide_banner -loglevel error -y \
  -i "$input" \
  -vf "${video_filter},palettegen=stats_mode=diff" \
  "$palette"

ffmpeg -hide_banner -loglevel error -y \
  -i "$input" \
  -i "$palette" \
  -lavfi "${video_filter} [x]; [x][1:v] paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" \
  -f gif \
  "$output"

if command -v gifsicle >/dev/null 2>&1; then
  gifsicle -O3 "$output" -o "$optimized"
  mv "$optimized" "$output"
fi

echo "Generated $output"
