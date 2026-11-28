import { describe, expect, it } from "vitest";
import { buildStackMatrix, buildTelemetryHud, escapeXml } from "../src/generate-svgs";
import { generateMockTelemetry } from "../src/fetch-telemetry";

describe("SVG generators", () => {
  it("escapes XML entities", () => {
    expect(escapeXml(`A&B<C>"'`)).toBe("A&amp;B&lt;C&gt;&quot;&apos;");
  });

  it("emits valid XML for telemetry HUD and stack matrix", () => {
    const data = generateMockTelemetry(404);
    data.displayName = `Udit & Co <AI>`;
    const hud = buildTelemetryHud(data);
    const stack = buildStackMatrix(data);

    expect(hud.startsWith("<?xml")).toBe(true);
    expect(stack.startsWith("<?xml")).toBe(true);
    expect(hud).toContain("SYS.ONLINE");
    expect(hud).toContain("Udit &amp; Co &lt;AI&gt;");
    expect(hud).not.toContain("Udit & Co <AI>");
    expect(stack).toContain("STACK MATRIX");
    expect(hud).toContain("</svg>");
    expect(stack).toContain("</svg>");
  });
});
