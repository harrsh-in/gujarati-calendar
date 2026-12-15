# Gujarati Calendar · V1 implementation contract

## Runtime and ownership

- One pnpm workspace with Turborepo. Pin toolchains with `mise` and lockfiles. Wrap Flutter commands in package scripts for Turbo. Use Dart pub for Dart dependencies.
- `apps/mobile` — Flutter, Riverpod, Drift/SQLite, Gujarati ARB resources. Feature-first modules, repositories for I/O, pure Dart domain services for rules, platform adapters for GPS, FCM and ads. Android application ID `com.harrsh.gujaraticalendar`.
- `apps/api` — Fastify, strict TypeScript, PostgreSQL, SQL migrations, typed schemas and OpenAPI. One modular service. No Redis, Lambda or always-on queue worker.
- `apps/jobs` — TypeScript CLI in the same Docker image as API. VPS cron invokes one-shot jobs. Share adapters and rules via `packages/`. Keep reviewed fixtures, overrides and provenance in `data/`.
- Existing VPS with Docker Compose, TLS reverse proxy and private PostgreSQL. PostgreSQL owns published records, history and job state. Cloudflare R2/CDN holds versioned external content and reference files only. API owns manifest, readings and settings.

## Data pipeline

- Primary provider [AstroLogics](https://developers.astrologics.in/). Replaceable adapter. Server-only credentials. Confirm real schemas, date limits, credit budget, [usage rights](https://developers.astrologics.in/legal/terms) and Gujarati quality before production.
- GET routes under `https://api.astrologics.in/v1`. Use Gujarati labels where supported. Preserve stable IDs.
  - Calendar, lunar, tithi, festival, Ekadashi and Panchang routes are validation references only. No production ingestion of calculated values.
  - `/horoscope` — lang=gu, period, date. Verify all 12 signs, Moon-sign basis, period boundaries and archive rights. Never mislabel a Sun-sign feed. Show readings with the provider-required notice that they are traditional guidance, not prediction or professional advice.
- The rolling 16-year range is a navigation limit. Test its boundaries annually. Never backfill daily values or ship precomputed tables.
- Cross-check Drik Panchang (Gujarati, amanta, per test city). No printed calendar reference. Review disagreements manually. Where traditions differ (Smarta/Vaishnav Ekadashi, Janmashtami), show both dates labelled. Jain observances such as સંવત્સરી follow the Gujarat government holiday notice, else stay flagged unverified. Record source, region, tradition, reviewer and revision. Gujarat government and RBI notices govern respective holidays.
- Test Ahmedabad, Surat, Vadodara, Rajkot, Kutch and eastern Gujarat. Publish only independently reviewed exceptions that rules cannot resolve.
- The repo is public. Commit only reviewed expected values with citations. Never commit raw provider responses, calendar scans or secrets.
- Publish validated revisions atomically. Keep last good version on failures. Exclude mock data, unverified observances and incomplete years from claims of verified coverage.

## Sync and data model

- Persist only sources and operational state such as places, preferences, official notices, reviewed exceptions, published readings, revisions and FCM topic subscriptions. Keep computed dates and times out of schemas, exports, logs and analytics.
- `GET /v1/manifest` on every cold launch with ETag. Return coverage, revisions, schema versions, URLs, sizes, hashes and bounded remote flags for ads/features. Support manual refresh.
- First launch syncs reference places, available notices, overrides and current readings. Bundle the place index for offline startup. No network dependency for calendar maths. Archive readings load on demand.
- Import changed files only. Verify SHA-256 and schema, then swap transactionally in Drift. Never erase working data on a failed sync. Keep cached years when offline.
- `GET /v1/readings?period=...&date=...` serves published PostgreSQL content. Cache by period start. Reject future periods. Preserve original issues and corrections. Never fetch upstream per user.
- Cron checks due periods hourly in IST, fetching each current daily, weekly, monthly or yearly feed once per successful issue. Match provider week/year conventions. Archive from launch. No speculative future publication.

## Local calculations

- Pure engine inputs are date, coordinates, timezone and versioned rules. Calculate only the requested day or visible month. Bounded session RAM memoization is optional. Invalidate on input change. No disk cache, SQLite, PostgreSQL, CDN, API or background materialization of derived values.
- Use an offline, licence-compatible solar/lunar engine with bundled algorithm constants: own pure Dart implementation of Meeus algorithms (VSOP87 Sun, ELP Moon, Espenak–Meeus ΔT) with Lahiri ayanamsa in `packages/calendar_engine`, shared by app and jobs. Accept only after the Milestone 1 tolerance check. Pin conventions. Solve Sun–Moon elongation crossings at 12° intervals and new moons. Derive amanta months, adhik status, paksha and Gujarati year from validated solar ingress and lunar rules. Compute rule-based festivals, fasts and paran locally. Flag unresolved cases, never fall back to downloading computed results.

- Use Asia/Kolkata civil dates, UTC instants and half-open intervals. GPS stays on device. Validate Gujarat bounds against a state polygon. Retain coordinates locally or use gazetteer coordinates. Disambiguate duplicate names by district.
- Resolve tithi at local sunrise using neighbouring transitions. Test skipped/repeated tithis, adhik months and કારતક સુદ એકમ. Do not increment Gujarati year on January 1.
- Compute solar events in Dart. Pin sunrise convention and reviewed weekday tables. Divide sunrise to sunset and sunset to next sunrise into eight equal intervals each. Before sunrise use the previous night. Round only for display.
- Derive Rahu Kaal, Gulika and Yamaganda from daylight eighths. Gate other timings on verified rules. Recalculate on resume, clock or place changes.

## FCM and operations

- No installation registration, device credentials or server-stored FCM tokens. The app subscribes to FCM topics `<district>.<event>.<lead>` for opted-in reminders and updates subscriptions on opt-out, preference or district change. Only the district code leaves the device. Do not log coordinates.
- FCM covers external notices, published readings and calculated events. No exact-alarm permission and no local OS alarms. Send notification messages, not data-only, with Gujarati text composed server-side and a TTL ending at the event so expired alerts drop.
- Cron runs every minute. For calculated reminders, the jobs image runs `packages/calendar_engine` as a Dart AOT binary in memory for each district headquarters and sends due reminders to their topics. Deduplicate these by opaque hash only; never store their dates or times. Notices and readings go through a PostgreSQL outbox: claim batches with row locks, deduplicate, retry transient errors until expiry and cancel superseded messages. FCM delivery may be late or missed offline.
- Use advisory locks, idempotent upserts, bounded retries, missed-run recovery and error logs for stale feeds or jobs. No external alerting. Nightly encrypted off-VPS backups, regular restore drills and health checks.
- Separate dev/prod databases, buckets or prefixes, Firebase projects and credentials. AdMob test IDs in dev. Consent-aware Analytics and Crashlytics. Rate-limit requests and redact sensitive logs.
- GitHub Actions runs lint, type checks, Flutter analysis, tests and Android AAB builds. Build versioned images, deploy approved tags to VPS, migrate compatibly, smoke-test and retain rollback image. Manual Play release.

## Milestones and release checks

1. Validate provider samples, rights, quota and Gujarati reference dates. Build reviewed fixtures. No backfill of any kind.
2. Deliver in slices: 2a pure Dart calculation engine, 2b places data and pipeline, 2c API manifest and publish job, 2d app shell, first sync and local calendar. Test year rollover, leap days, denied GPS, midnight, 16 contiguous intervals and city changes. Test a fresh offline install across the full year range. Assert zero calculation-related network requests or persistent writes during browsing and after restart.
3. Add all reading periods, archive and FCM. Test duplicates, stale feeds, expired alerts and topic changes after district or preference changes.
4. Verify corrupt-update recovery, offline restart, consent, ad failure, backup restore and deployment rollback.