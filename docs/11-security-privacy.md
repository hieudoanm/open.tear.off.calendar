# 11 — Security and privacy

## Local-first privacy

Events, language choice and coordinates remain on the device/browser profile.
There are no accounts, analytics, telemetry or server-side event storage.

## Location privacy

Browser geolocation is requested only when the user chooses it. Manual
latitude/longitude is supported and preferred for a fixed household device.
Coordinates can still be sensitive; do not commit screenshots, examples or logs
containing real home coordinates.

## Network exposure

The runtime network dependency is Open-Meteo. A production device may also
download static assets and image-backdrop resources while online. The service
worker should cache only intended application/static resources.

## Secret handling

Do not commit Apple certificates, provisioning profiles, Android keystores, API
keys or signing passwords. Release signing belongs in CI secret storage or a
local secure keychain.

## Webview/Tauri considerations

The Tauri shell should remain a thin wrapper. Avoid broad filesystem, shell or
clipboard permissions unless a concrete feature requires them. Generated mobile
projects may contain machine-specific configuration and are not committed.

## Dependency security

Dependencies are pinned and Renovate is configured with a minimum release age.
Do not bypass lockfile or supply-chain checks to make CI pass.
