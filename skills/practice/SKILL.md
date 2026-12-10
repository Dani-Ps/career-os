---
name: practice
description: Run a focused 30-45 minute deliberate practice drill (/practice) with technical-mentor (system design diagnosis, manual no-AI debugging/coding on your own stack, or oral technical defense). Never reveals the code solution before the user submits an attempt.
---

# /practice — Deliberate Technical Practice Drill

Run one focused practice session grounded in the user's real stack, repositories, and identified gaps instead of endless generic tutorials.

## Arguments
Optional flag: `--mode design|code|oral` (defaults to picking the highest-priority gap from `<vault>/01-Profile/Capabilities-and-Energy.md` and `<vault>/08-Sync/latest-pulse.md`).

## Step 0: Pick Context & Mode
1. Read `<vault>/01-Profile/Capabilities-and-Energy.md`, any active study plan in `<vault>/01-Profile/`, and `<vault>/08-Sync/latest-pulse.md`.
2. Choose **one single stack/topic** (never mix multiple backend stacks in one drill).
3. Announce upfront whether this drill is:
   - **`design` (Zero-Install Socratic Diagnosis):** 1 real failure scenario + 2 diagnostic questions.
   - **`code` (Manual Coding / Debugging — No AI Solutions):** 1 bounded 30–40 min exercise in a plain terminal or editor.
   - **`oral` (Technical Explanation / Interview Defense):** explain 1 architectural decision or bug root cause clearly in 3–5 min.

## Step 1: Ground Rules Before Starting `code` Mode
Tell the user explicitly:
- **Turn off AI autocomplete / Copilot / Tab suggestions** (CareerOS is a workspace workflow, not an IDE plugin, so you disable editor completions or open a plain terminal yourself).
- **Strict mentor boundary:** I will **not** generate the solution code for you. Share your own attempt, terminal output, or `git diff` first.

## Step 2: Deliver One Bounded Exercise
- **`design`:** Present 1 concise real-world failure mode tied to the user's repo/stack (or foundational data/HTTP/DB reliability) + 2 questions (*what fails, what logs/metrics expose it, what tradeoff fixes it*). Wait for the user's answer.
- **`code`:** Pick 1 concrete, bounded task (`1` failing test to fix, `1` stack trace to diagnose, `1` SQL query/lock issue, or `1` small endpoint/function to write from scratch) on macOS/Linux standard tooling. Stop after giving the task and wait for the user's attempt.
- **`oral`:** Give 1 concrete prompt (*"Explain why you chose X over Y and how it fails under load/retries"*). Wait for the user's explanation.

## Step 3: Grade Honestly & Update Vault
After the user submits their real attempt:
1. Review directly: what worked, exact bug or blind spot missed, and cleaner manual approach (give progressive hints first if they are stuck rather than dumping a full rewrite).
2. Score clarity / manual reliability without flattery.
3. Update `<vault>/01-Profile/Capabilities-and-Energy.md` using strike-through history (`~~Exposure / Gap~~ Manual / Fluent (YYYY-MM-DD)`) only when verified through actual practice.
