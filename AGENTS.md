# effortprint

- Dependencies: pin exact versions. Add one only through the `catalog:` in `pnpm-workspace.yaml`.
  The `minimumReleaseAge` policy (7 days) stays. Do not add an override without a linked advisory.
- Pin every GitHub Action to a full commit SHA with a version comment.
- Mark each deliberate simplification in code with a `shortcut: <limit>, <upgrade trigger>` comment.
  Add or update its row in `docs/shortcut-ledger.md` (location, what is simplified, ceiling, trigger).
- Do not change the Content-Security-Policy in `netlify.toml` unless the task needs a new origin.
- Before you finish, run `pnpm run format`, `lint`, `typecheck`, `test`. CI runs them and `build` and `test:e2e`.
