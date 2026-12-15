# Gujarati Calendar

Read docs/PRODUCT_OVERVIEW.md and docs/TECHNICAL_SPECIFICATIONS.md first.
Inspect the repo and follow the agreed architecture. Discuss UI/UX with Harrsh separately.
Compute deterministic values offline on demand. Never download or persist results. Flag unverified data.
Work one milestone at a time. Report checks, changes and blockers briefly.

## Agent routing

Delegate without being asked:
- `gate` (Haiku): lint, type checks, tests, analysis runs.
- `Explore`: broad read-only searches across many files.
- `builder` (Sonnet): fully specified implementation tasks spanning several files or heavy boilerplate.
- `reviewer` (Sonnet): diff review before committing a slice.

Keep inline: planning, architecture and spec decisions, astronomy math in `packages/calendar_engine`, validation disagreement calls, final verification, small edits.
