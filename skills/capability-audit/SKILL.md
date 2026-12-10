---
name: capability-audit
description: 4-block diagnostic protocol to evaluate hard skills, AI-orchestration leverage, soft skills, energy patterns, and life constraints against the AI-era market.
---

# Comprehensive Capability & Horizon Audit

Run this diagnostic sequentially across **4 blocks**. Do not dump all 4 blocks at once; ask **one block (or one crisp focused question set)** at a time, record verified evidence in `<vault>/01-Profile/`, and synthesize before moving to the next block.

## Before Starting Block 1
1. Run `node scripts/sync.mjs` (if `local/sources.json` exists) and inspect `<vault>/08-Sync/latest-pulse.md`.
2. Pre-fill every **verified** fact already visible in the user's repos, resume, and documents so the user never has to repeat what is already on disk.
3. State clearly what is *already verified*, what is *missing*, and begin Block 1.

## The 4 Blocks

### Block 1 — Real Capabilities, AI Leverage & Energy
Goal: Distinguish manual coding fluency vs. AI-directed architecture vs. non-technical strengths, plus energy vs. drain.

First, offer the user **two ways to calibrate Block 1** (their choice):
- **Option 1 — Direct Self-Assessment (when you already have a clear view):** Explain in your own words how much you rely on AI day-to-day vs. what you design, debug, and reason through on your own.
- **Option 2 — Optional Live Code Check (when you feel unsure, want an objective baseline, or want to test yourself):** Pick **1 real file or recent commit** (`~15–25` lines) from a local repository listed in `local/sources.json` (read-only), walk through what it does step by step, and answer 2 concrete questions:
  1. *What happens in this function/module (inputs, state/DB/side effects, edge cases)?*
  2. *What breaks if X fails in production — and where would you check first without asking an AI?*

*(Even if the user chooses Option 1 first, offer to run a quick Option 2 check on any skill they feel uncertain about.)*

Questions to cover across Block 1:
1. In your real projects, which parts did you design/debug directly vs. hand off to AI, and what happens if AI breaks subtly in production? *(Backed by Option 2 live check if the user prefers or is unsure.)*
2. Which activities give you energy after 2 hours vs. leave you drained (system design, debugging, talking to users/stakeholders, writing, organizing groups, marketing/video)?
3. Outside software, what real-world responsibilities have you led (teams, community groups, clients, teaching, operations)?

### Block 2 — Asset & Market Proof Audit
Goal: Measure what exists *today* vs. what is still unvalidated.
Questions to cover:
1. For your main project(s): what is verified working today, what blocks the first real user or dollar, and is that blocker technical, legal, or commercial discomfort?
2. How comfortable are you initiating direct conversations with strangers (cold outreach, discovery interviews, pitching)?

### Block 3 — AI Horizon Filter
Goal: Stress-test current skills against 12–24 month AI acceleration.
Actions for `horizon-scout` + `capability-auditor`:
1. Classify the user's skills into **Depreciating**, **Amplified by AI**, and **Human-Moated**.
2. Confront assumptions honestly: e.g., if hand-coding fluency is weak, does the user double down on fundamentals in one language, lean into Systems/Solutions/Product Architecture, or target domain-specific automation?

### Block 4 — Life Constraints & Strategic Decision
Goal: Align career options with real runway, family/life dates, and minimum income floor.
Questions to cover:
1. Exact financial runway end date, minimum monthly income floor, and non-negotiable life commitments.
2. Appetite for risk: what concrete signal by date X triggers doubling down vs. pivoting vs. taking strategic employment?

## Completion Output
Update:
- `<vault>/01-Profile/Capabilities-and-Energy.md`
- `<vault>/01-Profile/Capability-Audit.md`
- `<vault>/04-Paths/Strategic-Options.md` (up to 3 parallel tracks with explicit triggers)
