import { defineConfig, Plugin } from "vite";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = dirname(fileURLToPath(import.meta.url));

/**
 * Resolve `#include "path"` directives inside GLSL loaded via `?raw`.
 * Paths are relative to the including file.
 */
function glslIncludePlugin(): Plugin {
  const includeRe = /#include\s+"([^"]+)"/g;

  function resolveIncludes(source: string, fromFile: string, stack: string[] = []): string {
    return source.replace(includeRe, (_match, includePath: string) => {
      const abs = resolve(dirname(fromFile), includePath);
      if (stack.includes(abs)) {
        throw new Error(`Circular GLSL include: ${abs}`);
      }
      const nested = readFileSync(abs, "utf8");
      return resolveIncludes(nested, abs, [...stack, abs]);
    });
  }

  return {
    name: "glsl-include",
    enforce: "pre",
    transform(code, id) {
      if (!id.includes(".glsl")) return null;
      const filePath = id.split("?")[0]!;
      if (!filePath.endsWith(".glsl")) return null;
      return {
        code: resolveIncludes(code, filePath),
        map: null,
      };
    },
  };
}

const base = process.env.VITE_BASE_PATH || "/";

export default defineConfig({
  base,
  plugins: [glslIncludePlugin()],
  build: {
    target: "es2022",
    sourcemap: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ["three"],
        },
      },
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
  resolve: {
    alias: {
      "@": resolve(rootDir, "src"),
    },
  },
});
