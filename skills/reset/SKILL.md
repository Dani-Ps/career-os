---
name: reset
description: Safely reset private user data (/reset) inside the local vault, local/sources.json, and/or dropped documents without touching tracked framework files. Requires explicit confirmation before deleting anything.
---

# /reset — Safely Reset Local CareerOS Data

Use this workflow when a user wants a fresh start or wants to re-run `/setup` from clean templates.

**Destructive action guard:** Never delete or overwrite anything until the user inspects the exact list of files and explicitly replies to confirm.

## Step 0: Determine Scope
Check arguments (`$ARGUMENTS` if provided):
- `vault` — restores `<vault>/` (determined from `local/sources.json` or `vault/`) back to clean `templates/vault/` starters and resets `local/sources.json` to `templates/sources.example.json`.
- `documents` — clears user-added files inside `documents/{cv,linkedin,projects,notes}` while keeping `documents/README.md` and `.gitkeep` files.
- `all` — both `vault` and `documents`.

If no valid scope was passed, ask the user to reply with `vault`, `documents`, or `all`.

## Step 1: Inventory & Preview (No Writes Yet)
1. Inspect the exact files that currently contain content inside `<vault>/`, `local/sources.json`, and/or `documents/` (excluding `README.md` and `.gitkeep`).
2. Print the exact paths that will be reset or deleted, note that tracked repository files (`agents/`, `skills/`, `scripts/`, `templates/`, `tests/`) remain untouched, and ask for explicit confirmation (`"Reply YES to proceed"`).

## Step 2: Execute Reset (Only After Explicit Confirmation)
- For `vault`: run `node scripts/init.mjs --vault <vaultDir> --force` (and remove stale custom files in `<vault>/` only if confirmed by the user).
- For `documents`: remove user files inside `documents/cv/`, `documents/linkedin/`, `documents/projects/`, and `documents/notes/`, preserving `documents/README.md` and `.gitkeep`.
- Run `npm run check` and confirm the repository is clean and ready for `/setup`.
