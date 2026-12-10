# CareerOS Workspace

Open-source, local-first operating system for navigating career direction, capability evaluation, and rapid AI shifts with specialized agents. Single instruction source for **Claude Code**, **Google Antigravity**, **OpenCode**, **Codex**, or any Markdown / Obsidian workflow.

## Commands
- Initialize local private vault and config: `node scripts/init.mjs`
- Sync configured repos, Markdown summaries, folder metadata, and optional Engram memory: `node scripts/sync.mjs`
- Run privacy audit (blocks accidental leaks before commit): `node scripts/check-privacy.mjs`
- Run all checks and tests: `npm run check` (or `node scripts/check-privacy.mjs && node --test tests/`)

## Repository Layout
- `agents/`: Public, generic specialized agent definitions (no personal data).
- `skills/`: Reusable workflows (`setup`, `reset`, `capability-audit`, `practice`, `sync-context`, `reality-test`, `extract-content-ideas`).
- `.claude/commands/`: Slash command entrypoints (`/setup`, `/reset`, `/practice`) for Claude Code.
- `templates/`: Clean Markdown vault and config templates copied into your local vault on `init`.
- `documents/`: Private intake folders (`cv/`, `linkedin/`, `projects/`, `notes/`) for `/setup` (strictly git-ignored except `README.md` and `.gitkeep`).
- `scripts/` & `tests/`: Zero-dependency Node.js `.mjs` sync engine, privacy auditor, and `node:test` test suite.
- `vault/` & `local/`: **Strictly git-ignored** local workspace storing your real profile, financial runway, decisions, and `local/sources.json`.

## Hard Rules (Privacy & Rigor)
1. **Never commit personal data**: `vault/`, `local/`, user files in `documents/`, emails, phone numbers, real home directory paths, or private notes must stay out of git. Run `node scripts/check-privacy.mjs` before any commit.
2. **Never flatter or fabricate**: Separate verified evidence from both imposter syndrome and AI-assisted illusions (explicitly distinguish *manual coding fluency* vs *AI-directed architecture and orchestration*).
3. **Cite sources or flag gaps**: External market or AI claims require a primary source URL + access date (`YYYY-MM-DD`). Unverified figures or assumptions must be tagged `[ASSUMPTION]` or `[UNVERIFIED]`.
4. **One focused step at a time**: When running `capability-audit`, ask concise, focused questions one block at a time, wait for genuine answers, then synthesize.
5. **Strike through instead of erasing**: Inside your private vault, strike through superseded assumptions (`~~old~~ new (YYYY-MM-DD)`) so evolution stays auditable.
6. **Never push directly to `main`**: Use feature branches and pull requests for public template changes.
