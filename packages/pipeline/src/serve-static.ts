import { createServer, type Server } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".map": "application/json",
};

/**
 * Tiny static file server. Serves `root` at `/` and also remaps optional
 * `basePath` (e.g. `/UditAwasthi404/`) back to the same root so Vite builds
 * with a non-root base still work in local capture.
 */
export function startStaticServer(
  root: string,
  port: number,
  basePath = "/",
): Promise<{ server: Server; url: string }> {
  const absRoot = resolve(root);
  const normalizedBase = basePath.endsWith("/") ? basePath : `${basePath}/`;

  const server = createServer((req, res) => {
    try {
      let urlPath = decodeURIComponent((req.url ?? "/").split("?")[0] || "/");
      if (normalizedBase !== "/" && urlPath.startsWith(normalizedBase)) {
        urlPath = `/${urlPath.slice(normalizedBase.length)}`;
      }
      if (urlPath === "/") urlPath = "/index.html";

      const filePath = normalize(join(absRoot, urlPath));
      if (!filePath.startsWith(absRoot)) {
        res.writeHead(403).end("Forbidden");
        return;
      }
      if (!existsSync(filePath) || !statSync(filePath).isFile()) {
        // SPA-ish fallback for deep links
        const index = join(absRoot, "index.html");
        if (existsSync(index)) {
          res.writeHead(200, { "Content-Type": MIME[".html"] });
          res.end(readFileSync(index));
          return;
        }
        res.writeHead(404).end("Not found");
        return;
      }
      const ext = extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] ?? "application/octet-stream" });
      res.end(readFileSync(filePath));
    } catch (err) {
      res.writeHead(500).end(String(err));
    }
  });

  return new Promise((resolvePromise, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => {
      resolvePromise({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}
