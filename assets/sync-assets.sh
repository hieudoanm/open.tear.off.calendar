#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

PUBLIC_DIR="packages/landing/public"
mkdir -p "$PUBLIC_DIR"

cp assets/branding/svg/favicon.svg "$PUBLIC_DIR/favicon.svg"
cp assets/branding/svg/logo.svg "$PUBLIC_DIR/icon.svg"
cp assets/branding/svg/logo.svg "$PUBLIC_DIR/logo.svg"
cp assets/branding/svg/og.svg "$PUBLIC_DIR/og.svg"
cp assets/branding/png/logo-192.png "$PUBLIC_DIR/icon-192.png"
cp assets/branding/png/logo-512.png "$PUBLIC_DIR/icon-512.png"
cp assets/branding/png/og.png "$PUBLIC_DIR/og.png"

magick assets/branding/png/favicon-64.png -define icon:auto-resize=64,32,16 "$PUBLIC_DIR/favicon.ico"

echo "Synced assets into $PUBLIC_DIR"
