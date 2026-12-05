#!/usr/bin/env node
// Rasterise the brand artwork in brand/ into the PNGs GitHub accepts when an organisation avatar
// or a social preview is uploaded by hand. Needs Chrome or Edge; set CHROME_PATH if neither is in
// its usual place.
//
//   node tools/render-png.mjs
//
// Output:
//   brand/avatar-1024.png              organisation avatar (github.com shows it as a circle)
//   brand/social-preview-1280x640.png  preview image for links to the organisation

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const BRAND = join(dirname(fileURLToPath(import.meta.url)), "..", "brand");

const BROWSER = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((candidate) => candidate && existsSync(candidate));

if (!BROWSER) {
  console.error("Chrome or Edge not found; set CHROME_PATH to its executable.");
  process.exit(1);
}

const TARGETS = [
  ["avatar.svg", 1024, 1024, "avatar-1024.png"],
  ["social-preview.svg", 1280, 640, "social-preview-1280x640.png"],
];

// A throwaway profile directory keeps the browser that renders from touching the user's own.
const scratch = mkdtempSync(join(tmpdir(), "wakait-render-"));
const results = [];
try {
  for (const [source, width, height, output] of TARGETS) {
    const page = join(scratch, "page.html");
    writeFileSync(
      page,
      `<!doctype html><html><body style="margin:0;background:#0A0E15">` +
        `<img src="${pathToFileURL(join(BRAND, source)).href}" width="${width}" height="${height}" style="display:block">` +
        `</body></html>`,
    );
    const file = join(BRAND, output);
    const run = spawnSync(
      BROWSER,
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--no-first-run",
        "--no-default-browser-check",
        "--force-device-scale-factor=1",
        `--window-size=${width},${height}`,
        `--user-data-dir=${join(scratch, "profile")}`,
        `--screenshot=${file}`,
        pathToFileURL(page).href,
      ],
      { encoding: "utf8", timeout: 60_000 },
    );
    if (run.status !== 0) throw new Error(`${BROWSER} exited with ${run.status}: ${run.stderr}`);
    const png = readFileSync(file);
    // PNG layout: 8-byte signature, then the IHDR chunk whose last 8 bytes are width and height.
    const size = `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
    if (png.subarray(1, 4).toString() !== "PNG" || size !== `${width}x${height}`) {
      throw new Error(`${output} is ${size}, expected ${width}x${height}`);
    }
    results.push(`${output}  ${size}  ${png.length} bytes`);
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
console.log(results.join("\n"));
