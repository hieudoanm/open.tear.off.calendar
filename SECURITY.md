# Security policy

## Supported versions

The `master` branch and the rolling `latest` GitHub Release are supported.

## Reporting a vulnerability

Please do not open a public issue for security-sensitive reports. Contact the
maintainer through the private channels listed on <https://github.com/hieudoanm>
or open a private GitHub security advisory for this repository.

Include reproduction steps, affected platform/browser versions, whether the
issue affects offline data, Tauri mobile packaging, network weather requests, or
the service-worker cache, and any relevant logs with secrets removed.

## Local data and secrets

Events, selected coordinates and language preferences are stored locally in the
browser or application webview. Do not commit real locations, device pairing
data, signing certificates, provisioning profiles, API keys or other secrets.
