# Open Tear-Off Calendar — latest

This rolling release contains the latest CI-built mobile artifacts from the
`master` branch.

## Artifacts

- `open-tear-off-calendar-android.apk` — Android debug/test build
- `open-tear-off-calendar-ios.xcarchive.zip` — unsigned iOS archive

## Notes

The Android APK is intended for testing. The iOS archive is unsigned and is not
an installable `.ipa`; exporting an IPA requires Apple signing credentials and
provisioning.

The web version is deployed separately to GitHub Pages. Open the calendar once
while online so the service worker can cache it for offline use.
