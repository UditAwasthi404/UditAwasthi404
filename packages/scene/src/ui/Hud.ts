import type { TelemetryPayload } from "../types/telemetry";
import { VIEWS, type ViewId } from "../core/CameraDirector";
import type { BeaconSpec } from "../world/Beacons";

export interface HudLinks {
  portfolio: string;
  linkedin: string;
  github: string;
  email: string;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function fmt(n: number): string {
  return n.toLocaleString("en-US");
}

export class Hud {
  readonly root: HTMLElement;
  private labels: HTMLAnchorElement[] = [];
  private tooltip: HTMLDivElement;
  private fpsEl: HTMLElement | null;
  onView: (v: ViewId) => void = () => undefined;

  constructor(
    root: HTMLElement,
    data: TelemetryPayload,
    beacons: BeaconSpec[],
    links: HudLinks,
    tagline: string,
  ) {
    this.root = root;
    const s = data.stats;
    root.innerHTML = `
      <header class="brand glass">
        <div class="eyebrow"><span class="dot"></span> SPATIAL PROFILE // ONLINE</div>
        <h1>UDIT<span>AWASTHI</span></h1>
        <p class="tag">${esc(tagline)}</p>
        <div class="chips"><span>web</span><span>mobile</span><span>backend</span><span>ai/ml</span></div>
        <nav class="links">
          <a class="cta" href="${esc(links.portfolio)}" target="_blank" rel="noopener">Portfolio ↗</a>
          <a href="${esc(links.github)}" target="_blank" rel="noopener">GitHub</a>
          <a href="${esc(links.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>
          <a href="mailto:${esc(links.email)}">Email</a>
        </nav>
      </header>
      <aside class="stats glass">
        <div class="stat"><b>${fmt(data.contributions.totalContributions)}</b><i>contributions · last year</i></div>
        <div class="stat"><b>${fmt(s.longestStreak)}<small>d</small></b><i>longest streak</i></div>
        <div class="stat"><b>${fmt(s.currentStreak)}<small>d</small></b><i>current streak</i></div>
        <div class="stat"><b>${fmt(s.peakDay.count)}</b><i>peak day · ${esc(s.peakDay.date)}</i></div>
        <div class="langs">${data.languages
          .slice(0, 5)
          .map((l) => `<span style="--c:${esc(l.color)};--f:${(l.fraction * 100).toFixed(1)}%"><em></em>${esc(l.name)}</span>`)
          .join("")}</div>
        <div class="fps" id="hud-fps"></div>
      </aside>
      <nav class="views glass" aria-label="Camera views">
        ${(Object.keys(VIEWS) as ViewId[])
          .map((v, i) => `<button data-view="${v}" title="Key ${i + 1}">${VIEWS[v].label}</button>`)
          .join("")}
      </nav>
      <div class="hint">drag to orbit · scroll to zoom · click a beacon to open the repo · keys 1–5</div>
      <div class="tooltip glass" role="status"></div>
      <div class="labels"></div>
    `;
    this.tooltip = root.querySelector(".tooltip") as HTMLDivElement;
    this.fpsEl = root.querySelector("#hud-fps");
    const labelHost = root.querySelector(".labels") as HTMLElement;
    for (const b of beacons) {
      const a = document.createElement("a");
      a.className = "label";
      a.href = b.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.style.setProperty("--c", b.color);
      a.innerHTML = `<strong>${esc(b.name)}</strong><span>${esc(b.blurb)}</span>${
        b.language ? `<em>${esc(b.language)}</em>` : ""
      }`;
      labelHost.appendChild(a);
      this.labels.push(a);
    }
    root.querySelectorAll<HTMLButtonElement>("button[data-view]").forEach((btn) =>
      btn.addEventListener("click", () => this.onView(btn.dataset.view as ViewId)),
    );
  }

  setActiveView(v: ViewId): void {
    this.root.querySelectorAll<HTMLButtonElement>("button[data-view]").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === v);
    });
  }

  placeLabel(i: number, x: number, y: number, visible: boolean, emphasis: boolean): void {
    const el = this.labels[i];
    if (!el) return;
    el.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    el.style.opacity = visible ? "1" : "0";
    el.style.pointerEvents = visible ? "auto" : "none";
    el.classList.toggle("hot", emphasis);
  }

  showTooltip(x: number, y: number, html: string | null): void {
    if (!html) {
      this.tooltip.style.opacity = "0";
      return;
    }
    this.tooltip.innerHTML = html;
    this.tooltip.style.opacity = "1";
    this.tooltip.style.transform = `translate(${x + 14}px, ${y + 14}px)`;
  }

  setFps(fps: number, particles: number, dpr: number): void {
    if (this.fpsEl) this.fpsEl.textContent = `${fps.toFixed(0)} fps · ${fmt(particles)} particles · ${dpr.toFixed(2)}x`;
  }
}
