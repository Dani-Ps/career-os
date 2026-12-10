#!/bin/sh
# PreToolUse guard: block direct pushes to main/master and run privacy check on commit/push.
in=$(cat)
cmd=$(printf '%s' "$in" | node -e "const fs=require('fs');const s=fs.readFileSync(0,'utf8');try{const j=JSON.parse(s);console.log(j.tool_input?.command||'')}catch{console.log(s)}" 2>/dev/null)
[ -n "$cmd" ] || cmd=$in

if printf '%s' "$cmd" | grep -Eq '(^|[^[:alnum:]_])git[[:space:]]+push([[:space:]]|$)'; then
  branch=$(git symbolic-ref --short HEAD 2>/dev/null || true)
  if [ "$branch" = "main" ] || [ "$branch" = "master" ] || [ -z "$branch" ] \
     || printf '%s' "$cmd" | grep -Eq '(^|[^[:alnum:]_.-])(main|master)([^[:alnum:]_.-]|$)|--all|--mirror'; then
    printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"Direct push to main/master is blocked. Use a feature branch and PR."}}'
    exit 0
  fi
fi

if printf '%s' "$cmd" | grep -Eq '(^|[^[:alnum:]_])git[[:space:]]+commit([[:space:]]|$)'; then
  if ! node scripts/check-privacy.mjs >/dev/null 2>&1; then
    printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"Privacy audit failed: remove private files or personal identifiers before committing."}}'
    exit 0
  fi
fi

exit 0
