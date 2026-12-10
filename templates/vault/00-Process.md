# Operating Process

1. **Privacy first:** Never move vault files or personal data into git-tracked folders. Run `node scripts/check-privacy.mjs` before any commit.
2. **No flattery or self-deception:** Explicitly separate what you can build manually without AI, what you direct with AI, and where real gaps remain.
3. **Explicit confirmation only:** Proposals stay tagged `[PROPOSAL]` until you confirm them.
4. **Strike through, never erase:** When a skill rating or decision changes, use `~~previous~~ updated (YYYY-MM-DD)` so history remains auditable.
5. **Sources & assumptions:** Every external claim includes a URL + access date (`YYYY-MM-DD`); unverified figures are tagged `[ASSUMPTION]` or `[UNVERIFIED]`.
6. **Weekly cadence:** Spend 15 minutes per week running `node scripts/sync.mjs` and picking one concrete 7-day verifiable step.
