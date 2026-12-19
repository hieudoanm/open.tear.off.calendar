# 07 — Backend

Open Tear-Off Calendar intentionally has no application backend.

## Why no backend

- A dedicated-device calendar should keep working when the network disappears.
- Events and preferences do not currently need multi-device sync.
- No accounts means no credential database, session service or privacy-heavy
  user profile store.

## External service

The only direct external service is the Open-Meteo weather API. Requests are
made from the client using latitude/longitude. Weather is an enhancement, not a
core dependency.

## Quote data

Quotes are bundled statically rather than fetched at runtime. This removes a
network dependency and keeps the offline experience deterministic.

## Future backend boundary

If synchronisation is added later, it should be optional and designed as a small
sync service with explicit conflict semantics. The local-first calendar must
still render and accept events when disconnected.
