# Obsidian Spatial OS — Profile Spec

Dual-target GitHub profile for `UditAwasthi404/UditAwasthi404`.

## Targets

1. **Pages (interactive):** `packages/scene` — TypeScript + Vite + Three.js WebGL2, up to 1,000,000 GPU-instanced assets.
2. **CI (README media):** `packages/pipeline` — GraphQL/mock telemetry, Playwright deterministic capture, FFmpeg WebP, SVG cards → orphan `assets` branch.

## Config

All personal values live in `profile.config.json`.

## CI workflow

`.github/workflows/update-3d-profile.yml`

- Triggers: cron every 12h, push to `main` (paths), `workflow_dispatch`
- Steps: install → test → typecheck → telemetry → scene build → Pages deploy → capture → SVGs → orphan `assets` push (hash-skip)
- Optional secret: `GH_PAT` for contribution visibility
- Pages: `build_type=workflow` via `actions/deploy-pages`

## Local

```bash
pnpm install
pnpm --filter pipeline fetch-telemetry -- --mock
pnpm --filter scene build
pnpm test
```

## Known platform constraint

If `gh workflow run` returns `Actions has been disabled for this user`, GitHub has blocked Actions at the **account** level. Repo settings cannot clear it — contact [GitHub Support](https://support.github.com) (Actions category) and check [Billing](https://github.com/settings/billing) for authorization holds.
