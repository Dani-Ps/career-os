# Setup Guide

This guide walks through setting up **CareerOS** on your machine after cloning while keeping every personal note, file path, and credential out of Git.

## 1. Initialize Your Private Local Vault

```sh
node scripts/init.mjs
```

By default, this creates two **git-ignored** paths:
- `vault/`: your private Markdown / Obsidian vault initialized from `templates/vault/`.
- `local/sources.json`: local sync configuration initialized from `templates/sources.example.json`.

To use a custom single-segment folder name (for example `my-career-vault`):

```sh
node scripts/init.mjs --vault my-career-vault
```

*(Just make sure any custom vault directory is listed in `.gitignore` and `FORBIDDEN_PATH_PREFIXES` in `scripts/check-privacy.mjs` before running git commands.)*

## 2. Enable Privacy Pre-Commit Hooks

```sh
git config core.hooksPath .githooks
```

Every `git commit` executes `node scripts/check-privacy.mjs` and blocks the commit if it detects:
- Private workspace directories (`vault/`, `local/`, `profile/`, `.career-local/`) and any user files inside `documents/`
- Environment or credential files (`.env`, `*.pem`, `*.key`, `*.db*`)
- API tokens (`ghp_`, `gho_`, `github_pat_`, `sk-ant-`, `sk-proj-`, `AKIA...`)
- Non-example email addresses, phone numbers, or concrete `/Users/<username>/` or `/home/<username>/` paths

## 3. Configure `local/sources.json`

Edit `local/sources.json` using `templates/sources.example.json` as your reference:

```json
{
  "vaultDir": "vault",
  "syncDir": "08-Sync",
  "pulseBasename": "latest-pulse",
  "gitRepos": [
    { "name": "my-main-project", "path": "../my-project", "maxCommits": 10 }
  ],
  "markdownFiles": [
    { "label": "Project Status", "path": "../my-project/docs/status.md", "maxLines": 40 }
  ],
  "documentFolders": [
    {
      "label": "Documents",
      "path": "~/Documents",
      "maxDepth": 1,
      "exclude": [".DS_Store", "*.key", "*.pem", "*secret*", "*private*"]
    }
  ],
  "engram": {
    "enabled": false,
    "projects": ["my-project"],
    "query": "decision",
    "limit": 8
  }
}
```

### Security & Privacy Principles of `sync.mjs`
- **Strictly read-only:** `sync.mjs` never modifies your other repositories or documents.
- **Shallow metadata indexing only:** for `documentFolders`, it records only file/folder names and modification dates (`maxDepth: 1` or `2`). It never reads PDFs, spreadsheets, or private files.
- **Strict exclusions:** hidden dotfiles plus any glob in `exclude` or `DEFAULT_SECRET_PATTERNS` are skipped.

## 4. Run Your First Sync and Audit

```sh
node scripts/sync.mjs
npm run check
```

This generates `vault/08-Sync/latest-pulse.md` (and `.json`) with consolidated recent activity.

## 5. Populate Context Fast with `/setup`

Instead of filling Markdown templates by hand, drop existing files into `documents/` (see [documents/README.md](./documents/README.md)) and run **`/setup`** in Claude Code (or ask any AI assistant to follow `skills/setup/SKILL.md`):

- **Path A:** Reads everything in `documents/{cv,linkedin,projects,notes}` and cross-references dates, roles, and skills before updating `vault/`.
- **Path B:** Parses one pasted CV or LinkedIn export directly in chat.
- **Path C:** Runs a guided conversational dump (supports `--section repos|profile|constraints`).

Once `/setup` finishes, start the 4-block diagnostic (choosing either honest self-assessment or an optional Live Code Check on one of your repo files):

> "Read `AGENTS.md` and run `skills/capability-audit/SKILL.md` starting from Block 1."

To run focused 30–45 minute practice drills (`design`, `code`, or `oral`) without AI writing your solution, run **`/practice`** (`skills/practice/SKILL.md`). To wipe local personal files and re-run onboarding cleanly, run **`/reset`** (`skills/reset/SKILL.md`).
