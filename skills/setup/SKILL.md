---
name: setup
description: Interactive onboarding wizard (/setup) to dump user career context from dropped documents, a pasted CV, or a guided interview into the git-ignored local vault and local/sources.json. Supports --section <repos|profile|constraints>.
---

# /setup — CareerOS Context Onboarding

Guide any new user from a fresh clone to a populated, private `<vault>/` and working `local/sources.json` with zero manual template hunting.

## Step 0: Privacy & Workspace Preflight (Before Writing Anything)
1. Check `git config core.hooksPath`. If not `.githooks`, remind the user (or offer) to run `git config core.hooksPath .githooks`.
2. Ensure `local/sources.json` and the local vault (`vault/` by default, or `vaultDir` in `local/sources.json`) exist. If missing, run `node scripts/init.mjs`.
3. Reassure the user once upfront: *All data populated by `/setup` lives strictly inside git-ignored `vault/`, `local/`, and `documents/` subfolders, and `scripts/check-privacy.mjs` blocks accidental commits.*
4. Check if `--section <repos|profile|constraints>` was passed; if so, jump directly to that section in Path C.
5. Inspect `documents/` (`cv/`, `linkedin/`, `projects/`, `notes/`, ignoring `.gitkeep` and `README.md`) and see if local repositories can be discovered nearby (`../`).

Greet the user with the detected files and offer 3 paths:
- **Path A: Import from `documents/` folder** *(recommended if files are already present)* — reads your CV, LinkedIn PDF export, project notes, and logs; cross-references inconsistencies; and proposes clean diffs into `<vault>/`.
- **Path B: Single CV / LinkedIn paste** — paste or `@`-mention one resume or export directly in chat; extracts structured baseline + asks focused follow-ups for missing context.
- **Path C: Guided interview dump** — quick section-by-section conversation (*1. Experience & Projects -> 2. Hard Skills vs. AI Orchestration -> 3. Energy & Constraints -> 4. Local Repos & Docs Sync*).

Wait for the user's choice before extracting or writing.

---

## Path A: `documents/` Intake
1. **Inventory**: List every non-`.gitkeep` file found under `documents/{cv,linkedin,projects,notes}`. If empty, point to `documents/README.md` and ask whether to switch to Path B or Path C.
2. **Read existing vault**: Read `<vault>/00-Home.md`, `<vault>/01-Profile/Capabilities-and-Energy.md`, `<vault>/02-Assets/Projects-and-Experience.md`, and `<vault>/04-Paths/Strategic-Options.md` so re-running `/setup` is idempotent.
3. **Parse & Cross-Reference**:
   - Extract timeline, titles, core languages/stacks, languages spoken, independent projects, real traction/metrics, and self-identified weaknesses.
   - Surface any timeline or role contradictions across CV vs. LinkedIn/notes for explicit resolution.
4. **Confirm before writing**: Present a concise grouped preview of proposed updates per vault file (tagging guesses `[ASSUMPTION]` / `[UNVERIFIED]`) and confirm before writing.
5. **Configure sync (`local/sources.json`) & fill gaps**: Ask for local git repo paths (e.g. `../my-app`), optional summary Markdown notes, and financial runway / life constraints not present in documents.

## Path B: Single Resume / Export Paste
1. Extract structured history, stack, projects, and roles from the pasted document.
2. Confirm summary + contradictions, write into `<vault>/02-Assets/Projects-and-Experience.md` and `<vault>/01-Profile/Capabilities-and-Energy.md`, then cover local repos (`local/sources.json`) and life constraints.

## Path C: Guided Context Dump (Conversational)
Walk sequentially through short focused sections (skipping any section the user wants to defer; jump straight to `--section` if requested):
1. **Profile & Experience**: current role/situation, formal background, main projects shipped.
2. **Real Technical Edge**: explicitly tag *Manual / Fluent* vs. *AI-Directed / Architecture* vs. *Gaps*.
3. **Constraints & Runway**: deadline/runway, target minimum income, weekly energy drains vs. non-negotiable life blocks.
4. **Repos & Sync (`repos`)**: list local project paths and folders to wire into `local/sources.json` (strictly read-only).

---

## Step 3: Populate Private Files & Sync
1. Apply confirmed edits cleanly inside `<vault>/` (`00-Home.md`, `01-Profile/Capabilities-and-Energy.md`, `02-Assets/Projects-and-Experience.md`, `04-Paths/Strategic-Options.md`). Never copy raw private files into git-tracked paths.
2. Update `local/sources.json` with configured `gitRepos`, `markdownFiles`, `documentFolders`, and `engram` settings.
3. Run:
   ```sh
   node scripts/sync.mjs
   npm run check
   ```

## Step 4: Handoff
Confirm the generated files, remind the user `npm run check` keeps private data out of git, and suggest running **`skills/capability-audit/SKILL.md`** (Block 1) next to stress-test the baseline.
