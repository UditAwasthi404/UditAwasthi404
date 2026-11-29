<div align="center">

<a href="https://uditawasthi404.github.io/UditAwasthi404/">
  <img src="https://uditawasthi404.github.io/UditAwasthi404/profile/hero.webp" width="100%" alt="Udit Awasthi — animated 3D profile: a particle galaxy, a skyline built from real GitHub contributions, and glowing project beacons. Click to enter the interactive 3D world." />
</a>

<p>
  <a href="https://uditawasthi404.github.io/UditAwasthi404/"><img src="https://img.shields.io/badge/ENTER_THE_3D_WORLD-%E2%86%97-22d3ee?style=for-the-badge&labelColor=07071a" alt="Enter the 3D world" /></a>
  <a href="https://udit-awasthi-portfolio.vercel.app"><img src="https://img.shields.io/badge/Portfolio-07071a?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio" /></a>
  <a href="https://www.linkedin.com/in/udit-awasthi-2b546a380"><img src="https://img.shields.io/badge/LinkedIn-07071a?style=for-the-badge&logo=linkedin&logoColor=a78bfa" alt="LinkedIn" /></a>
  <a href="mailto:uditawasthi19jan@gmail.com"><img src="https://img.shields.io/badge/Email-07071a?style=for-the-badge&logo=gmail&logoColor=f472b6" alt="Email" /></a>
  <a href="https://gitlab.com/UditAwasthi"><img src="https://img.shields.io/badge/GitLab-07071a?style=for-the-badge&logo=gitlab&logoColor=fbbf24" alt="GitLab" /></a>
</p>

</div>

### hey, i'm udit 👋

I build the whole thing — pixels, APIs, models. Full-stack across **web, mobile, backend and AI/ML**: a React/Next.js front end in the morning, a NestJS or FastAPI service after lunch, a Rust cache or a YOLOv8 pipeline by night.

B.Tech CSE at **PSIT Kanpur** ('29) · CGPA **8.9** · open to **paid internships** and **remote junior roles**. Portfolio → **[udit-awasthi-portfolio.vercel.app](https://udit-awasthi-portfolio.vercel.app)**

<div align="center">
  <img src="https://uditawasthi404.github.io/UditAwasthi404/profile/telemetry.svg" width="100%" alt="GitHub telemetry: contributions in the last year, longest and current streak, peak day, public repos, 90-day activity" />
  <img src="https://uditawasthi404.github.io/UditAwasthi404/profile/skyline.svg" width="100%" alt="Isometric 3D skyline of the last year of GitHub contributions" />
</div>

### what i've been shipping

| | Project | What it is | Stack |
| :-: | --- | --- | --- |
| 🧠 | **[AgentOS](https://github.com/UditAwasthi404/DeadLettersBot)** *(preview)* | Self-hosted desktop where every AI agent gets its own VM and browser. Still a preview, not launched. | TypeScript · VMs · agents |
| 📱 | **[Kairos](https://github.com/UditAwasthi404/Kairos)** | Personal memory app: capture notes, files, images and voice, then just ask in plain language. | Expo · React Native |
| 🛰️ | **[LiveScope](https://github.com/UditAwasthi404/LiveScope)** | AI-native reliability stack: observe → reproduce → fix → verify. | TypeScript · AI |
| ⚡ | **[TinyRedis](https://github.com/UditAwasthi404/myRedis)** | Redis-inspired in-memory database and cache, from scratch. | Rust |
| 🌐 | **[Zynon](https://github.com/UditAwasthi404/zynonfinal)** | Social product built around communities and identity. | Next.js · Expo · NestJS |
| 🛒 | **[ShelfSense](https://github.com/UditAwasthi404/XYZ)** | YOLOv8 shelf auditing against planograms, with a live FastAPI dashboard. | Python · YOLOv8 · FastAPI |

<sub>also: [FeedRankAI](https://github.com/UditAwasthi404/FeedRankAi) (train, benchmark and serve feed-ranking models) · [Border Intruder Alert](https://github.com/UditAwasthi404/Protech) (TechExpo + ProTech finalist) · [Pylotix](https://github.com/UditAwasthi404/Pylotix)</sub>

### stack

<div align="center">
  <img src="https://uditawasthi404.github.io/UditAwasthi404/profile/stack.svg" width="100%" alt="Stack matrix: language split across public repos, plus tools for web, mobile, backend and AI/ML" />
  <br/><br/>
  <img src="https://skillicons.dev/icons?i=react,nextjs,ts,threejs,nodejs,nestjs,python,fastapi,postgres,prisma,docker,rust,pytorch,kotlin&theme=dark" alt="Skill icons" />
</div>

<div align="center">
  <br/>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://uditawasthi404.github.io/UditAwasthi404/profile/github-contribution-grid-snake-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://uditawasthi404.github.io/UditAwasthi404/profile/github-contribution-grid-snake.svg" />
    <img alt="Contribution snake" src="https://uditawasthi404.github.io/UditAwasthi404/profile/github-contribution-grid-snake-dark.svg" width="100%" />
  </picture>
</div>

<details>
<summary><b>how this profile works</b></summary>

<br/>

- **[The 3D world](https://uditawasthi404.github.io/UditAwasthi404/)** (`packages/scene`): Three.js + WebGL2 on GitHub Pages. A 600k-particle spiral galaxy, a skyline city where every building is a real day of contributions (hover for counts), six orbiting project beacons with data streams (click to open the repo), a holographic ring, and an UnrealBloom → chromatic aberration → ACES post stack. It has an adaptive FPS governor, a lighter mobile mode, reduced-motion support and a no-WebGL fallback. Keys `1`–`5` switch the camera; deep links: `?view=skyline`, `?view=beacons`, `?view=galaxy`, `?view=top`.
- **The README hero** (`profile/hero.webp`): the same scene rendered frame-by-frame in headless Chromium (`?mode=capture`, deterministic, seamless 8-second loop) and encoded to animated WebP with FFmpeg.
- **Cards** (`profile/*.svg`): generated from public GitHub data by `packages/pipeline`. [`Update 3D Profile`](.github/workflows/update-3d-profile.yml) runs every 12h to refresh them and redeploy Pages.

```bash
corepack enable && pnpm install
pnpm --filter pipeline fetch-telemetry   # real public data, no token needed
pnpm --filter pipeline generate-svgs     # profile/*.svg
pnpm --filter scene dev                  # http://127.0.0.1:5173
pnpm test && pnpm typecheck
```

</details>
