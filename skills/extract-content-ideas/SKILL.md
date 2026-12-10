---
name: extract-content-ideas
description: Mine real commits, Engram memories, and study notes from latest-pulse.md to propose 3 concrete content angles (short vertical clip, deep-dive YouTube/LinkedIn post, or relatable builder story) so you never start from a blank page.
---

# Extract Content Ideas (From Real Activity)

Use this workflow when building on autopilot with AI agents makes it hard to notice which breakthroughs, failures, or architectural decisions are worth sharing.

## Workflow
1. Run `node scripts/sync.mjs` (if not run this week) and read `<vault>/08-Sync/latest-pulse.md` plus recent notes in `<vault>/01-Profile/`.
2. Identify **3 real moments from the last 7–14 days**:
   - **An engineering safeguard or bug solved** (from real git commits — e.g., why an edge case failed or how a test/guardrail prevented risk).
   - **A counter-intuitive AI, evaluation, or hardware lesson** (from Engram observations or study drills — e.g., benchmark surprises, manual vs. AI tradeoffs).
   - **A real product or customer-facing dilemma** (from decisions/experiments — e.g., delaying a release for reliability, cutting scope to validate willingness-to-pay).
3. Filter every idea against strict privacy and compliance guardrails:
   - Never expose private client names, confidential employer details, personal finances, or raw sensitive data.
   - Use fictitious demo data only (never real third-party businesses without explicit written consent).
4. Present **3 ready-to-choose hooks** (1 short vertical clip, 1 deep-dive YouTube or LinkedIn technical angle, 1 honest builder story) and ask the user to pick **one** before writing the full script.
