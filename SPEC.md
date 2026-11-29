# Spatial Profile v2 — spec

Dual-target GitHub profile for `UditAwasthi404/UditAwasthi404`. All personal values live in `profile.config.json` (portfolio: https://udit-awasthi-portfolio.vercel.app).

## Targets

1. **Pages (interactive)**: `packages/scene`. Three.js r172 + WebGL2: a 3-arm spiral galaxy (600k desktop / 140k mobile points, exact 3-fold symmetry), a distant tilted hero galaxy, a nebula sky dome plus a star shell, a contribution skyline (InstancedMesh, real data, hover tooltips), 6 repo beacons with light beams and Bézier data streams, a holographic text ring, and a grid platform with pulse rings. Post stack: UnrealBloom → chromatic aberration, vignette, grain and scanlines → ACES OutputPass. OrbitControls with damping, auto-rotate and fly-to presets. Adaptive governor for DPR and particle count. Reduced motion, a mobile mode, and a no-WebGL or context-loss fallback.
2. **README media**: `packages/pipeline`.
   - `fetch-telemetry`: public contributions HTML and REST. GraphQL enriches when a token is present. Falls back to the committed fixture.
   - `generate-svgs`: `profile/telemetry.svg`, `profile/skyline.svg` (isometric 3D) and `profile/stack.svg`.
   - `capture-webgl`: `?mode=capture` with `window.__SPATIAL_PROFILE__.setDeterministicFrame(i, n)`. Every animation is periodic in `loopSeconds`, so the loop is seamless. The output is 160 frames, encoded to `profile/hero.webp` under 5 MB, plus `profile/hero-poster.png`.

README images are committed on `main` under `profile/` and referenced by relative path, so they never depend on another branch or on Pages.

## CI: `.github/workflows/update-3d-profile.yml`

- Triggers: a cron every 12h, a push to `main` (paths filter), or `workflow_dispatch` (with the optional `recapture` input to re-render the hero).
- The build job runs install → test → typecheck → telemetry → cards → scene build → (optional capture) → Pages artifact → commit `profile/` back to `main` with `[skip ci]`.
- The deploy job runs `actions/deploy-pages@v4`. Pages source is `build_type=workflow`.
- `pnpm/action-setup@v4` takes its version from `packageManager`, so don't pass `version:` too.
