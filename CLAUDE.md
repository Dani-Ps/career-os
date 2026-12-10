@AGENTS.md

## Claude Code & Tooling Notes
- Hard rules and privacy guardrails are enforced by `.claude/settings.json`, `.claude/hooks/guard.sh`, and `.githooks/pre-commit`.
- If you use Engram persistent memory (`engram`), load your personal protocol when needed and keep private observations scoped locally; never export personal memories into tracked repository files.
- If you open this workspace in Obsidian, point Obsidian directly to your local git-ignored vault directory (`vault/` by default).
