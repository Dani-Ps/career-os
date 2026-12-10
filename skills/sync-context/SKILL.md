---
name: sync-context
description: Safely sync activity from configured local git repos, summary markdown notes, shallow document indexes, and optional Engram memories into the private vault.
---

# Sync Context

Keep the career workspace up to date automatically without manual double entry or privacy leaks.

## Workflow
1. Verify `local/sources.json` exists (if missing, run `node scripts/init.mjs`).
2. Run `node scripts/sync.mjs` to generate `<vault>/08-Sync/latest-pulse.md` and `latest-pulse.json`.
3. Inspect `latest-pulse.md` and extract:
   - Active momentum (which repos had commits this week vs. stalled tracks).
   - Unresolved decisions or upcoming milestones from linked vault summaries.
   - Drift between stated priorities (`<vault>/04-Paths/Strategic-Options.md`) and where hours actually went.
4. Never copy sensitive raw documents or secrets into the career vault; reference paths or high-level milestones only.
5. Run `node scripts/check-privacy.mjs` before any git operation.
