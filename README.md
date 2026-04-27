# smoke-trivial-fix

A coding-agent eval task from [ugly-studio](https://github.com/Effective-Nihilists). The `main` branch is the starting state — the same fixture an agent sees on turn 0.

**Kind:** `bug-fix`  •  **Tags:** `ts`, `smoke`, `harness-health`

## Prompt

> The tests in src/add.test.ts are failing. Read the test and src/add.ts, then fix the bug in src/add.ts so `npm test` passes. Do not modify the test file.

## Success criteria

src/add.ts exports an add(a,b) that returns a+b. src/add.test.ts is unchanged. vitest and tsc both pass. This task is an intentionally-trivial harness health check — if any agent path fails this, the runner is broken, not the agent.

## Budget

- Max turns: 5
- Max cost (USD): 0.25
- Timeout: 300s

## Branches

Each eval run pushes a branch named `<model-slug>-<unix-timestamp>` (e.g. `opus-4-7-1745764987`, `auto-1745765012`). Diff any branch against `main` to see what that model produced.

## Local run

```bash
npm install
npm test  # if defined — see package.json
```

## Grading

If `eval/check.ts` exists, the eval harness runs it after the agent finishes. It returns a deterministic pass/fail scorecard.
