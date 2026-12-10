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
├── agents/        # 8 specialized, generic agent prompts (public)
├── skills/        # 4 repeatable agent workflows (public)
├── templates/     # Clean vault & config starters (public)
├── scripts/       # Zero-dependency Node ESM sync & privacy guardrails (public)
├── tests/         # Node test runner suite (public)
├── vault/         # GIT-IGNORED: your private notes, runway, profile & exam
└── local/         # GIT-IGNORED: local/sources.json pointing to your real repos
```

| Layer | Committed to Git? | Contents |
|---|---|---|
| `agents/`, `skills/`, `templates/`, `scripts/`, `tests/` | Yes | Generic prompts, reusable skills, starters, tests, and privacy checks |
| `vault/`, `local/sources.json` | **Never** | Your CV, financial runway, decisions, logs, and local filesystem paths |

Every commit runs `node scripts/check-privacy.mjs` via `.githooks/pre-commit` (and `.claude/hooks/guard.sh`) and fails closed if any private folder, secret token, real email, phone number, or local `/Users/<name>/` path appears in staged or tracked files.

---

## Quick Start (3 Steps)

Requirements: **Node.js >= 22** and **Git**. Zero `npm install` needed.

```sh
# 1. Clone the repo and enable the local privacy pre-commit hook
git clone https://github.com/Dani-Ps/career-os.git
cd career-os
git config core.hooksPath .githooks

# 2. Scaffold your private local vault and source configuration
node scripts/init.mjs

# 3. Edit local/sources.json with your repos/folders, then sync & verify
node scripts/sync.mjs
npm run check
```

Then open your AI coding assistant in the repo root and ask it to run **`skills/capability-audit/SKILL.md`** starting with **Block 1**.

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

| Skill | Purpose |
|---|---|
| `capability-audit` | Run the sequential 4-block audit grounded in real repo commits and notes |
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
