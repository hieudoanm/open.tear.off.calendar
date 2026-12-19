#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

mkdir -p branding/png

render() {
  local input="$1"
  local output="$2"
  local width="$3"
  rsvg-convert --width "$width" --keep-aspect-ratio "$input" --output "$output"
}

render branding/svg/logo.svg branding/png/logo-192.png 192
render branding/svg/logo.svg branding/png/logo-512.png 512
render branding/svg/logo.svg branding/png/logo-1024.png 1024
render branding/svg/logo-dark.svg branding/png/logo-dark-512.png 512
render branding/svg/favicon.svg branding/png/favicon-64.png 64
render branding/svg/og.svg branding/png/og.png 1200

echo "Generated PNG assets in assets/branding/png"
