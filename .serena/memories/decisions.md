# Product and architecture decisions

- Android application ID: `com.harrsh.gujaraticalendar`.
- Product is a Gujarati calendar, not a generic Hindu panchang: Gregorian month grid overlaid with Gujarati amanta months (કારતક ... આસો), Kartikadi Vikram Samvat, સુદ/વદ and તિથિ. Gujarati month boundaries fall mid-Gregorian-month.
- No backfill of any kind. Calculated values are computed on demand.
- Licence: AGPL-3.0 (official GNU text in `LICENSE`).
- No રાશિફળ in v1. No readings API, feed jobs, readings storage or Janma Rashi preference.
- AstroLogics: Free plan, validation only via dev scripts; key in local `.env`; nothing from it ships in the app or API.
- Repo is public. Commit only reviewed expected values with citations; never raw provider responses, calendar scans or secrets.
- Reminders: FCM only, no exact-alarm permission, no local OS alarms. App subscribes to topics `<district>.<event>.<lead>`; only district code leaves device. Minute cron runs the Dart engine (AOT binary in jobs image) in memory per district headquarters and sends notification messages with Gujarati text and TTL ending at the event. Dedupe calculated sends by opaque hash only. No installation registration, device credentials or server-stored FCM tokens. Offline devices may miss alerts.
- Calculation engine: own pure Dart Meeus implementation (VSOP87 Sun, ELP Moon, Espenak-Meeus delta T), Lahiri ayanamsa, in `packages/calendar_engine`, shared by app and jobs. Accepted only after Milestone 1 tolerance check. Sunrise convention default: upper limb, -0.833 deg, no elevation; confirm against Drik in Milestone 1.
- Validation reference: Drik Panchang (Gujarati, amanta, per test city). No printed calendar reference. Where traditions differ (Smarta/Vaishnav Ekadashi, Janmashtami) show both dates labelled. Jain observances such as સંવત્સરી follow the Gujarat government holiday notice, else flagged unverified.
- Milestone 2 slices: 2a engine, 2b places data and pipeline, 2c API manifest and publish job, 2d app shell, sync and calendar UI.
- Toolchain pinned with `mise` (Node, pnpm, Flutter).
- Reviewed notices, holidays and exceptions are curated via pull requests to `data/` with provenance; a job publishes them. No admin UI.
- Operator monitoring: error logs only for failed or missed jobs. No external alerting, nothing user-facing.
