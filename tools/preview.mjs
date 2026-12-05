#!/usr/bin/env node
// Preview the organization profile the way GitHub itself renders it.
//
//   node tools/preview.mjs            # then open http://127.0.0.1:4173/light.html
//                                     #           or http://127.0.0.1:4173/dark.html
//   node tools/preview.mjs --port 5000
//
// profile/README.md is rendered by the public https://api.github.com/markdown endpoint, which
// runs the same GFM pipeline and HTML sanitizer as github.com. Asset URLs that point at
// raw.githubusercontent.com are redirected to the local profile/assets folder, so files that
// have not been pushed yet show up too. The result is wrapped in the github-markdown-css
// stylesheet, cached under tools/.cache.

import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, extname, join, normalize, sep } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PROFILE = join(ROOT, "profile");
const CACHE = join(ROOT, "tools", ".cache");
const HOST = "127.0.0.1";
const PORT = Number(
  process.argv.includes("--port")
    ? process.argv[process.argv.indexOf("--port") + 1]
    : process.env.PORT || 4173,
);
const RAW_PREFIX = "https://raw.githubusercontent.com/wakait/.github/main/profile/";
const CSS_VERSION = "5.8.1";
const THEMES = ["light", "dark"];
const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

const README_PATH = join(PROFILE, "README.md");
let rendered = { source: "", html: "" };

async function renderReadme() {
  const text = await readFile(README_PATH, "utf8");
  const source = createHash("sha256").update(text).digest("hex");
  if (rendered.source === source) return rendered.html;

  const response = await fetch("https://api.github.com/markdown", {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text, mode: "gfm", context: "wakait/.github" }),
  });
  if (!response.ok) {
    throw new Error(`GitHub /markdown responded ${response.status}: ${await response.text()}`);
  }

  // GitHub proxies images through camo and hex-encodes the original URL in the last segment.
  let html = await response.text();
  html = html.replace(/https:\/\/camo\.githubusercontent\.com\/[0-9a-f]+\/([0-9a-f]+)/g, (match, hex) => {
    let url;
    try {
      url = Buffer.from(hex, "hex").toString("utf8");
    } catch {
      return match;
    }
    return url.startsWith(RAW_PREFIX) ? "/" + url.slice(RAW_PREFIX.length) : url;
  });
  html = html.split(RAW_PREFIX).join("/");

  rendered = { source, html };
  return html;
}

async function stylesheet(theme) {
  const file = join(CACHE, `github-markdown-${theme}.css`);
  try {
    return await readFile(file, "utf8");
  } catch {
    // Not cached yet: fetch it below.
  }
  const url = `https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/${CSS_VERSION}/github-markdown-${theme}.css`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not download ${url}: ${response.status}`);
  const css = await response.text();
  await mkdir(CACHE, { recursive: true });
  await writeFile(file, css);
  return css;
}

// github.com shows the profile in a bordered card in the left column next to the organisation
// sidebar. Measured there: the card is 896px wide from a 1440px viewport, the viewport minus 331px
// from 768px and the viewport minus 63px below that, with 24px padding and 14px text.
const FRAME = {
  light: { background: "#ffffff", border: "#d0d7de" },
  dark: { background: "#0d1117", border: "#3d444d" },
};

function page(theme, body) {
  const { background, border } = FRAME[theme];
  return `<!doctype html>
<html lang="zh-CN" data-color-mode="${theme}" data-dark-theme="dark" data-light-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>wakait profile preview (${theme})</title>
<link rel="stylesheet" href="/css/${theme}.css">
<style>
  /* github.com applies border-box sizing to everything except images. It matters here: a cell
     width is the whole cell, padding included. */
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; background: ${background}; }
  .card {
    box-sizing: border-box;
    width: 896px;
    max-width: calc(100vw - 63px);
    margin: 24px auto 96px;
    border: 1px solid ${border};
    border-radius: 6px;
  }
  @media (min-width: 768px) {
    .card { max-width: calc(100vw - 331px); }
  }
  .card-body { padding: 24px; }
  .markdown-body { background: transparent; font-size: 14px; }
  /* github.com hides the image that does not match the selected colour mode this way. */
  :root[data-color-mode="dark"] .entry-content [href$="#gh-light-mode-only"],
  :root[data-color-mode="light"] .entry-content [href$="#gh-dark-mode-only"] { display: none; }
</style>
</head>
<body>
<div class="card">
<div class="card-body">
<article class="markdown-body entry-content">
${body}
</article>
</div>
</div>
</body>
</html>`;
}

async function sendFile(res, file) {
  const data = await readFile(file);
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream" });
  res.end(data);
}

const server = createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, `http://${HOST}`);
    if (pathname === "/") {
      res.writeHead(302, { Location: "/dark.html" });
      return res.end();
    }
    const theme = THEMES.find((name) => pathname === `/${name}.html`);
    if (theme) {
      const body = await renderReadme();
      res.writeHead(200, { "Content-Type": TYPES[".html"] });
      return res.end(page(theme, body));
    }
    if (THEMES.some((name) => pathname === `/css/${name}.css`)) {
      res.writeHead(200, { "Content-Type": TYPES[".css"] });
      return res.end(await stylesheet(pathname.slice("/css/".length, -4)));
    }
    if (pathname.startsWith("/assets/")) {
      const file = normalize(join(PROFILE, pathname));
      if (file.startsWith(PROFILE + sep)) return await sendFile(res, file);
    }
    res.writeHead(404);
    res.end("Not found");
  } catch (error) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(String(error));
  }
});

server.listen(PORT, HOST, async () => {
  console.log(`light: http://${HOST}:${PORT}/light.html`);
  console.log(`dark:  http://${HOST}:${PORT}/dark.html`);
  try {
    await renderReadme();
    for (const theme of THEMES) await stylesheet(theme);
  } catch (error) {
    console.error(String(error));
  }
});
