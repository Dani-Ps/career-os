# CareerOS — Local-First Multi-Agent Operating System for Career Clarity

An open-source, zero-dependency, privacy-first workspace for builders, engineers, and operators navigating rapid AI change. **CareerOS** turns scattered git commits, study notes, and life constraints into structured self-audits, portable deliberate practice, and cheap 48–72 hour reality tests.

Works out of the box with **Claude Code**, **Google Antigravity**, **OpenCode**, **Codex**, or any Markdown / Obsidian workflow.

## Why CareerOS Exists

AI shifts the value of technical skills every month, making it easy to fall into two traps:

1. **Imposter trap:** feeling obsolete because others ship flashy weekend demos or viral clips.
2. **Builder illusion:** mistaking AI-generated code speed for genuine market pull, debugging mastery, or distribution.

**CareerOS** separates a **reusable public engine** (agents, skills, templates, privacy checks) from your **strictly git-ignored local vault** (`vault/` and `local/`), so you can:

- Run an **evidence-based 4-block capability audit** separating hand-written fluency from AI-directed architecture and human leverage.
- Keep context **automatically synced in read-only mode** from your local git repositories, Markdown dashboards, and document folders.
- Stress-test product ideas, consulting offers, and job tracks with **48–72 hour cheap experiments** and clear kill criteria before burning months.
- Train missing fundamentals deliberately on **macOS and Linux** with a portable technical mentor (no OS-locked setup, no AI-autocomplete crutches during drills).

---

## Architecture (Open Source + Local Privacy)

```text
career-os/
├── agents/            # 8 specialized, generic agent prompts (public)
├── skills/            # 7 workflows incl. /setup, /practice, /reset, and capability-audit (public)
├── .claude/commands/  # Slash commands (/setup, /practice, /reset) for Claude Code (public)
├── templates/         # Clean vault & config starters (public)
├── documents/         # Drop CV, LinkedIn PDF, projects & notes here (user files GIT-IGNORED)
├── scripts/           # Zero-dependency Node ESM sync & privacy guardrails (public)
├── tests/             # Node test runner suite (public)
├── vault/             # GIT-IGNORED: your private notes, runway, profile & exam
└── local/             # GIT-IGNORED: local/sources.json pointing to your real repos
```

| Layer | Committed to Git? | Contents |
|---|---|---|
| `agents/`, `skills/`, `.claude/commands/`, `templates/`, `scripts/`, `tests/` | Yes | Generic prompts, workflows, starters, tests, and privacy checks |
| `documents/` *(user files)*, `vault/`, `local/sources.json` | **Never** | Your CV, LinkedIn export, financial runway, decisions, logs, and local paths |

Every commit runs `node scripts/check-privacy.mjs` via `.githooks/pre-commit` (and `.claude/hooks/guard.sh`) and fails closed if any private folder, dropped document, secret token, real email, phone number, or local `/Users/<name>/` path appears in staged or tracked files.

---

## Quick Start (Zero-Friction Onboarding)

Requirements: **Node.js >= 22** and **Git**. Zero `npm install` needed.

```sh
# 1. Clone the repo and enable the local privacy pre-commit hook
git clone https://github.com/Dani-Ps/career-os.git
cd career-os
git config core.hooksPath .githooks

# 2. Scaffold your private local vault and source configuration
node scripts/init.mjs
```

3. **Run `/setup` (3 ways to dump your context automatically):**
   - **Option A — Drop your files in `documents/`:** add your CV (`documents/cv/`), LinkedIn PDF (`documents/linkedin/`), and project/work notes (`documents/projects/`, `documents/notes/`), then open your AI assistant and run **`/setup`** (or `skills/setup/SKILL.md`).
   - **Option B — Paste one CV in chat:** open your AI assistant, run **`/setup`**, and paste or `@`-mention your resume.
   - **Option C — Guided interview:** run **`/setup`** with no files and answer structured questions while it builds your private `vault/` and configures `local/sources.json`.

4. **Sync & audit anytime:**

```sh
node scripts/sync.mjs
npm run check
```

Then run **`skills/capability-audit/SKILL.md`** to explain your real AI reliance (or run an optional **Live Code Check** on 1 real file from your synced repos), map AI-era leverage, and run **`/practice`** (`skills/practice/SKILL.md`) for focused 45-minute drills without AI writing the solution. To wipe local private data and start fresh cleanly, run **`/reset`** (`skills/reset/SKILL.md`).

---

## Included Agent Roster (`agents/`)

| Agent | Responsibility |
|---|---|
| `career-orchestrator` | Coordinates specialists, prevents analysis paralysis, and sets one weekly verifiable action |
| `capability-auditor` | Leads the 4-block audit; separates *manual coding fluency*, *AI-directed systems*, *gaps*, and energy patterns |
| `horizon-scout` | Tracks what AI commoditizes vs. human+AI leverage with primary URLs and access dates |
| `path-strategist` | Models up to 3 parallel tracks (venture, B2B service/consulting, strategic employment) with hard triggers |
| `problem-scout` | Finds painful, payable problems protected by distribution, compliance, integration, or trust |
| `reality-simulator` | Devil's advocate: weekend-clone test + 48–72h validation experiments before writing code |
| `technical-mentor` | Cross-platform study coach (macOS/Linux): 45-min system design, manual no-AI debugging, and oral defense |
| `vault-keeper` | Keeps `<vault>/` clean using strike-through history (`~~old~~ new`) without erasing context |

## Included Workflows (`skills/`)

| Skill / Command | Purpose |
|---|---|
| `setup` (`/setup`) | Three-path interactive onboarding: drop `documents/`, paste a CV, or guided interview dump into `vault/` |
| `reset` (`/reset`) | Safely wipe `vault/`, `local/sources.json`, and/or `documents/` with upfront inventory and confirmation |
| `capability-audit` | Run the 4-block audit with self-assessment OR an optional Live Code Check on your synced repo files |
| `practice` (`/practice`) | 30–45 min deliberate drills (`design`, `code` without AI solution generation, `oral`) on your own stack |
| `sync-context` | Read-only sync from git logs, Markdown summaries, folder indexes, and optional Engram |
| `reality-test` | Design a cheap 48–72h test with upfront success and kill thresholds |
| `extract-content-ideas` | Mine recent real commits and engineering breakthroughs into honest non-hype post/video hooks |

---

## Documentation & Verification

- Setup & customization guide: [SETUP.md](./SETUP.md)
- Agent operating rules: [AGENTS.md](./AGENTS.md)
- Run privacy check + full test suite anytime:

```sh
npm run check
```

Licensed under [MIT](./LICENSE).
