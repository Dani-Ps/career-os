# Documents Folder (Private Intake)

Drop your existing career materials here and run **`/setup`** (or ask your AI assistant to run `skills/setup/SKILL.md`).

> **Privacy guarantee:** Only `documents/README.md` and the `.gitkeep` folder placeholders are tracked in Git. Every PDF, Markdown note, or export you place inside these folders is **git-ignored** and blocked from commits by `scripts/check-privacy.mjs`.

## Folder Layout

```text
documents/
├── cv/          # Your resume / CV (.pdf, .md, .txt, .tex)
├── linkedin/    # LinkedIn profile export PDF ("More -> Save to PDF")
├── projects/    # Project READMEs, case studies, architecture summaries, metrics
├── notes/       # Work logs, performance reviews, learning goals, life constraints
└── README.md    # This guide
```

## Tips for Best Results
- **CV + LinkedIn together:** Dropping both lets `/setup` cross-reference dates, titles, and skills before writing to `vault/`.
- **Projects:** Short bullets on *what you built yourself vs. what AI agents generated*, stack used, and real user/production outcomes give `capability-auditor` high signal.
- **No editing needed:** Leave files as-is; `/setup` extracts structured facts into `vault/` without copying private files into Git.
