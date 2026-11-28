import type { CameraPreset } from "../core/CameraRig";
import type { TelemetryPayload } from "../types/telemetry";

export interface HUDCallbacks {
  onPreset: (id: string) => void;
}

export class SpatialHUD {
  private root: HTMLElement;
  private assetsEl!: HTMLElement;
  private fpsEl!: HTMLElement;
  private statusEl!: HTMLElement;
  private tooltipEl!: HTMLElement;
  private visible = true;

  constructor(
    mount: HTMLElement,
    private readonly callbacks: HUDCallbacks,
  ) {
    this.root = document.createElement("div");
    this.root.id = "spatial-hud";
    this.root.innerHTML = `
      <style>
        #spatial-hud {
          position: fixed;
          inset: 0;
          pointer-events: none;
          font-family: "JetBrains Mono", "Geist Mono", ui-monospace, monospace;
          font-variant-numeric: tabular-nums;
          color: #E4E4E7;
          z-index: 10;
        }
        #spatial-hud .panel {
          pointer-events: auto;
          background: rgba(12, 12, 16, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(14px);
          border-radius: 10px;
          padding: 0.7rem 0.85rem;
        }
        #spatial-hud .top-left {
          position: absolute;
          top: 1rem;
          left: 1rem;
          max-width: min(360px, calc(100vw - 2rem));
        }
        #spatial-hud .top-right {
          position: absolute;
          top: 1rem;
          right: 1rem;
          text-align: right;
          font-size: 0.72rem;
          color: #71717A;
        }
        #spatial-hud .bottom {
          position: absolute;
          left: 50%;
          bottom: 1rem;
          transform: translateX(-50%);
          display: flex;
          gap: 0.4rem;
          flex-wrap: wrap;
          justify-content: center;
          max-width: calc(100vw - 2rem);
        }
        #spatial-hud h1 {
          margin: 0;
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        #spatial-hud .muted { color: #71717A; font-size: 0.7rem; margin-top: 0.35rem; }
        #spatial-hud .accent { color: #38BDF8; }
        #spatial-hud button.preset {
          pointer-events: auto;
          background: rgba(12, 12, 16, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #E4E4E7;
          font-family: inherit;
          font-size: 0.68rem;
          padding: 0.45rem 0.7rem;
          border-radius: 999px;
          cursor: pointer;
          backdrop-filter: blur(14px);
        }
        #spatial-hud button.preset:hover,
        #spatial-hud button.preset[aria-pressed="true"] {
          border-color: rgba(56, 189, 248, 0.55);
          color: #38BDF8;
        }
        #spatial-hud .tooltip {
          position: absolute;
          pointer-events: none;
          display: none;
          padding: 0.45rem 0.6rem;
          font-size: 0.68rem;
          background: rgba(12, 12, 16, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 6px;
          transform: translate(-50%, -120%);
          white-space: nowrap;
        }
        #spatial-hud.hidden { display: none; }
      </style>
      <div class="panel top-left">
        <h1>Obsidian Spatial OS</h1>
        <div class="muted" data-status>SYS.ONLINE // GPU INSTANCED: —</div>
        <div class="muted" data-assets>ACTIVE ASSETS: —</div>
      </div>
      <div class="panel top-right">
        <div data-fps>FPS —</div>
        <div class="muted">keys 1–4 · drag orbit</div>
      </div>
      <div class="bottom" data-presets></div>
      <div class="tooltip" data-tooltip></div>
    `;
    mount.appendChild(this.root);
    this.assetsEl = this.root.querySelector("[data-assets]")!;
    this.fpsEl = this.root.querySelector("[data-fps]")!;
    this.statusEl = this.root.querySelector("[data-status]")!;
    this.tooltipEl = this.root.querySelector("[data-tooltip]")!;
  }

  setPresets(presets: CameraPreset[]): void {
    const host = this.root.querySelector("[data-presets]")!;
    host.innerHTML = "";
    for (const p of presets) {
      if (p.id === "vortex") {
        // still show — useful deep link
      }
      const btn = document.createElement("button");
      btn.className = "preset";
      btn.type = "button";
      btn.textContent = p.label.toUpperCase();
      btn.dataset.id = p.id;
      btn.setAttribute("aria-pressed", p.id === "overview" ? "true" : "false");
      btn.addEventListener("click", () => {
        this.setActivePreset(p.id);
        this.callbacks.onPreset(p.id);
      });
      host.appendChild(btn);
    }
  }

  setActivePreset(id: string): void {
    this.root.querySelectorAll("button.preset").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-id") === id ? "true" : "false");
    });
  }

  updateTelemetry(data: TelemetryPayload): void {
    this.statusEl.textContent = `SYS.ONLINE // GPU INSTANCED: 1,000,000 · ${data.stats.velocity30d.toFixed(1)} c/d`;
  }

  updateAssets(active: number, max: number): void {
    this.assetsEl.textContent = `ACTIVE ASSETS: ${active.toLocaleString("en-US")} / ${max.toLocaleString("en-US")}`;
  }

  updateFps(fps: number): void {
    this.fpsEl.textContent = `FPS ${fps.toFixed(0)}`;
  }

  showTooltip(text: string, x: number, y: number): void {
    this.tooltipEl.style.display = "block";
    this.tooltipEl.style.left = `${x}px`;
    this.tooltipEl.style.top = `${y}px`;
    this.tooltipEl.textContent = text;
  }

  hideTooltip(): void {
    this.tooltipEl.style.display = "none";
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    this.root.classList.toggle("hidden", !visible);
  }

  get isVisible(): boolean {
    return this.visible;
  }

  dispose(): void {
    this.root.remove();
  }
}
