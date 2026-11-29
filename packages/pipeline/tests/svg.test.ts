import { describe, expect, it } from "vitest";
import { buildSkyline, buildStackMatrix, buildTelemetryHud, escapeXml } from "../src/generate-svgs";
import { generateMockTelemetry, parseContributionsHtml } from "../src/fetch-telemetry";

describe("SVG generators", () => {
  it("escapes XML entities", () => {
    expect(escapeXml(`A&B<C>"'`)).toBe("A&amp;B&lt;C&gt;&quot;&apos;");
  });

  it("emits well-formed, escaped SVG cards", () => {
    const data = generateMockTelemetry(404);
    data.username = `Udit & Co <AI>`;
    for (const svg of [buildTelemetryHud(data), buildSkyline(data), buildStackMatrix(data)]) {
      expect(svg.startsWith("<?xml")).toBe(true);
      expect(svg.trim().endsWith("</svg>")).toBe(true);
      expect(svg).not.toContain("Udit & Co <AI>");
      expect(svg).not.toMatch(/NaN|undefined/);
    }
    expect(buildTelemetryHud(data)).toContain("TELEMETRY");
    expect(buildSkyline(data)).toContain("CONTRIBUTION SKYLINE");
    expect(buildStackMatrix(data)).toContain("STACK MATRIX");
  });
});

describe("parseContributionsHtml", () => {
  it("reads counts from tooltips and groups weeks by Sunday", () => {
    const html = `
      <td data-date="2026-11-22" id="contribution-day-component-0-0" data-level="1" class="x"></td>
      <td data-date="2026-11-23" id="contribution-day-component-1-0" data-level="0" class="x"></td>
      <td data-date="2026-11-29" id="contribution-day-component-0-1" data-level="4" class="x"></td>
      <tool-tip for="contribution-day-component-0-0" class="sr-only">3 contributions on November 22nd.</tool-tip>
      <tool-tip for="contribution-day-component-1-0" class="sr-only">No contributions on November 23rd.</tool-tip>
      <tool-tip for="contribution-day-component-0-1" class="sr-only">1,204 contributions on November 29th.</tool-tip>`;
    const cal = parseContributionsHtml(html);
    expect(cal.totalContributions).toBe(1207);
    expect(cal.weeks.length).toBe(2);
    expect(cal.weeks[0]!.contributionDays.map((d) => d.contributionCount)).toEqual([3, 0]);
  });
});
