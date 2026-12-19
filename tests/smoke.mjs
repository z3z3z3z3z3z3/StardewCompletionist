// Browser smoke test: load the site and make sure the farmer actually renders.
// Catches runtime bugs that a syntax check cannot (e.g. an undefined variable
// inside the draw code, which stops the farmer from ever appearing).
//
// Usage: node tests/smoke.mjs        (needs `playwright-core` and a Chromium;
// set CHROME_PATH to use a specific browser binary)
import { chromium } from "playwright-core";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png",
  ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".md": "text/markdown",
};

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.resolve(root, "." + (rel.endsWith("/") ? rel + "index.html" : rel));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end("not found"); return;
  }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = `http://127.0.0.1:${server.address().port}/index.html`;

const problems = [];
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  page.on("pageerror", (e) => problems.push(`Uncaught error: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    // Third-party images/JSON failing to load is not an app bug on its own.
    if (/Failed to load resource/i.test(m.text())) return;
    problems.push(`console.error: ${m.text()}`);
  });

  await page.goto(url, { waitUntil: "load" });

  // The 4-direction preview canvases are drawn after the farmer in every frame,
  // so they only get pixels if the farmer rendered successfully.
  const farmerDrawn = await page
    .waitForFunction(() => {
      const c = document.querySelector(".turn-box canvas");
      if (!c) return false;
      const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 0) return true;
      return false;
    }, null, { timeout: 45000 })
    .then(() => true, () => false);

  if (!farmerDrawn) problems.push("The farmer was never drawn (preview canvases stayed empty).");
  // Give the loop a moment to hit any per-frame errors after the first draw.
  await page.waitForTimeout(1500);
} finally {
  await browser.close();
  server.close();
}

if (problems.length) {
  console.error("SMOKE TEST FAILED:\n - " + [...new Set(problems)].join("\n - "));
  process.exit(1);
}
console.log("Smoke test passed: page loaded, no runtime errors, farmer rendered.");
