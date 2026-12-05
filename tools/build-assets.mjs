#!/usr/bin/env node
// Regenerate every SVG in profile/assets and brand from the palette and geometry below.
//
//   node tools/build-assets.mjs
//
// The mark is a "W" assembled from two interlocking V strokes, one in Rust orange and one in Go
// cyan. Every image carries its own dark surface, so it reads the same in both GitHub colour
// modes; only the small inline icons come in a light and a dark variant. Banners and the footer
// exist in up to three widths, picked by the <picture> media queries in profile/README.md.

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const C = {
  ink: "#0E141C",
  inkDeep: "#0A0E15",
  tile: "#141C27",
  tileTop: "#1A2432",
  line: "#2A3646",
  fg: "#F2F5F9",
  muted: "#AEB9C6",
  faint: "#7F8B9A",
  rust: "#F28B45",
  go: "#2BC0EA",
};

// Only system fonts are available inside an SVG loaded through <img>.
const SANS = `-apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`;
const MONO = `ui-monospace, "SF Mono", "Cascadia Code", "JetBrains Mono", Consolas, "Liberation Mono", Menlo, monospace`;

const attrs = (object) =>
  Object.entries(object)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}='${value}'`)
    .join(" ");

const text = (x, y, content, { size, weight, family = SANS, fill, anchor, spacing } = {}) =>
  `<text ${attrs({
    x,
    y,
    "font-family": family,
    "font-size": size,
    "font-weight": weight,
    fill,
    "text-anchor": anchor,
    "letter-spacing": spacing,
  })}>${content}</text>`;

const defs = (body) => `<defs>${body}</defs>`;
const svg = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">\n${body}\n</svg>\n`;

const accentGradient = (id) =>
  `<linearGradient id="${id}" x1="0" x2="1">` +
  `<stop offset="0" stop-color="${C.rust}"/><stop offset="1" stop-color="${C.go}"/>` +
  `</linearGradient>`;
const accentBar = (x, y, width, id) =>
  `<rect ${attrs({ x, y, width, height: 6, rx: 3, fill: `url(#${id})` })}/>`;

// "万物皆可 Rust + Go" with the two language names in brand colours.
const TAGLINE =
  `万物皆可 <tspan fill="${C.rust}" font-weight="600">Rust</tspan> + ` +
  `<tspan fill="${C.go}" font-weight="600">Go</tspan>`;

const tagline = (x, y, size, { anchor, muted = C.muted } = {}) =>
  text(x, y, TAGLINE, { size, fill: muted, anchor, spacing: size * 0.01 });

// The W on a 512-unit grid: 288 wide, 176 tall, centred.
const glyph = (x, y, size) => {
  const scale = size / 512;
  const stroke = (points, color) =>
    `<polyline ${attrs({
      points: points.map(([px, py]) => `${(x + px * scale).toFixed(1)},${(y + py * scale).toFixed(1)}`).join(" "),
      fill: "none",
      stroke: color,
      "stroke-width": (44 * scale).toFixed(1),
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    })}/>`;
  return (
    stroke(
      [
        [112, 168],
        [184, 344],
        [256, 168],
      ],
      C.rust,
    ) +
    stroke(
      [
        [256, 168],
        [328, 344],
        [400, 168],
      ],
      C.go,
    )
  );
};

const markDefs = () =>
  defs(
    `<radialGradient id="mark" cx="32%" cy="18%" r="95%">` +
      `<stop offset="0" stop-color="${C.tileTop}"/><stop offset="1" stop-color="${C.inkDeep}"/>` +
      `</radialGradient>`,
  );

// The mark: the W inside a rounded dark tile.
const mark = (x, y, size) =>
  `<rect ${attrs({
    x,
    y,
    width: size,
    height: size,
    rx: (size * 0.23).toFixed(1),
    fill: "url(#mark)",
    stroke: C.line,
    "stroke-width": Math.max(1.5, size * 0.01).toFixed(1),
  })}/>` + glyph(x, y, size);

// 24-unit line icons. Entries starting with "<" are emitted as they are.
const ICONS = {
  web: [`<circle cx="12" cy="12" r="9"/>`, "M12 3a14.5 14.5 0 0 0 0 18 14.5 14.5 0 0 0 0-18z", "M3 12h18"],
  forensics: [
    "M3 7V5a2 2 0 0 1 2-2h2",
    "M17 3h2a2 2 0 0 1 2 2v2",
    "M21 17v2a2 2 0 0 1-2 2h-2",
    "M7 21H5a2 2 0 0 1-2-2v-2",
    `<circle cx="12" cy="12" r="3"/>`,
    "m16 16-1.9-1.9",
  ],
  crypto: [
    `<circle cx="7.5" cy="16.5" r="4.5"/>`,
    "m10.7 13.3 9.3-9.3",
    "m15 9 1.8 1.8",
    "m18.2 5.8 2 2",
  ],
  misc: [
    `<rect x="3" y="3" width="18" height="18" rx="2"/>`,
    `<circle cx="9" cy="9" r="2"/>`,
    "m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21",
  ],
  shield: [
    "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
    "m9 12 2 2 4-4",
  ],
  bounds: [
    "M5 3a2 2 0 0 0-2 2",
    "M19 3a2 2 0 0 1 2 2",
    "M21 19a2 2 0 0 1-2 2",
    "M5 21a2 2 0 0 1-2-2",
    "M9 3h1",
    "M14 3h1",
    "M9 21h1",
    "M14 21h1",
    "M3 9v1",
    "M3 14v1",
    "M21 9v1",
    "M21 14v1",
  ],
  rollback: ["M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", "M3 3v5h5"],
  terminal: ["M4 17l6-6-6-6", "M12 19h8"],
};

const iconPaths = (name) =>
  ICONS[name].map((entry) => (entry.startsWith("<") ? entry : `<path d='${entry}'/>`)).join("");

const iconFile = (name, stroke) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${iconPaths(name)}</svg>\n`;

const iconGroup = (name, x, y, size, stroke) =>
  `<g transform="translate(${x} ${y}) scale(${(size / 24).toFixed(4)})" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${iconPaths(name)}</g>`;

// Shared surface: dark rounded panel with a dot grid and a warm and a cool glow. With `bleed`
// it fills the canvas edge to edge and loses its stroke, as a link preview needs.
const PANEL = 3; // inset, leaves room for the stroke
const panelBox = (width, height, radius, bleed) => {
  const inset = bleed ? 0 : PANEL;
  return { x: inset, y: inset, width: width - 2 * inset, height: height - 2 * inset, rx: radius };
};

const panel = (width, height, radius, { bleed = false } = {}) =>
  `<rect ${attrs({ ...panelBox(width, height, radius, bleed), fill: "url(#panel)", stroke: bleed ? undefined : C.line, "stroke-width": bleed ? undefined : 3 })}/>` +
  `<rect ${attrs({ ...panelBox(width, height, radius, bleed), fill: "url(#dots)", mask: "url(#dotMask)" })}/>` +
  `<g clip-path="url(#clip)">` +
  `<ellipse cx="${width * 0.95}" cy="20" rx="${width * 0.36}" ry="${height * 0.72}" fill="url(#glowRust)"/>` +
  `<ellipse cx="${width * 0.05}" cy="${height + 20}" rx="${width * 0.33}" ry="${height * 0.68}" fill="url(#glowGo)"/>` +
  `</g>`;

const panelDefs = (width, height, radius, { bleed = false } = {}) =>
  defs(
    markDefs() +
      `<linearGradient id="panel" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="${C.tileTop}"/><stop offset="0.55" stop-color="${C.ink}"/><stop offset="1" stop-color="${C.inkDeep}"/>` +
      `</linearGradient>` +
      `<pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse">` +
      `<circle cx="16" cy="16" r="1.5" fill="#FFFFFF" fill-opacity="0.09"/>` +
      `</pattern>` +
      `<radialGradient id="glowRust" cx="50%" cy="50%" r="50%">` +
      `<stop offset="0" stop-color="${C.rust}" stop-opacity="0.24"/><stop offset="1" stop-color="${C.rust}" stop-opacity="0"/>` +
      `</radialGradient>` +
      `<radialGradient id="glowGo" cx="50%" cy="50%" r="50%">` +
      `<stop offset="0" stop-color="${C.go}" stop-opacity="0.22"/><stop offset="1" stop-color="${C.go}" stop-opacity="0"/>` +
      `</radialGradient>` +
      `<linearGradient id="fade" x1="0" x2="1">` +
      `<stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.45" stop-color="#FFFFFF" stop-opacity="0.55"/><stop offset="1" stop-color="#FFFFFF"/>` +
      `</linearGradient>` +
      `<mask id="dotMask" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}">` +
      `<rect width="${width}" height="${height}" fill="url(#fade)"/>` +
      `</mask>` +
      `<clipPath id="clip">` +
      `<rect ${attrs(panelBox(width, height, radius, bleed))}/>` +
      `</clipPath>`,
  );

const DOMAINS = [
  ["web", "WEB"],
  ["forensics", "FORENSICS"],
  ["crypto", "CRYPTO"],
  ["misc", "MISC"],
];

const LANGUAGES = ["RUST", "GO", "PYTHON"];

// Outlined square with a line icon, optionally captioned.
const domainTile = (x, y, size, icon, caption) => {
  const iconSize = size * 0.36;
  const center = x + size / 2;
  return (
    `<rect ${attrs({ x, y, width: size, height: size, rx: size * 0.22, fill: C.tile, stroke: C.line, "stroke-width": 3 })}/>` +
    iconGroup(icon, center - iconSize / 2, y + (caption ? size * 0.2 : size * 0.32), iconSize, C.fg) +
    (caption
      ? text(center, y + size * 0.82, caption, {
          size: size * 0.105,
          family: MONO,
          fill: C.muted,
          anchor: "middle",
          spacing: size * 0.016,
        })
      : "")
  );
};

// ---------- banner-wide: 896 x 300 on screen ----------
const W = 1792;
const H = 600;
const TILE = 208;
const GAP = 28;
const gridX = W - 60 - (2 * TILE + GAP);
const gridY = (H - (2 * TILE + GAP)) / 2;
const bannerWide = () =>
  svg(
    W,
    H,
    panelDefs(W, H, 40) +
      accentGradient("accent") +
      panel(W, H, 40) +
      mark(128, 190, 160) +
      text(346, 182, "OPEN-SOURCE CTF TOOLKIT", { size: 26, family: MONO, fill: C.faint, spacing: 7 }) +
      text(338, 290, "wakait", { size: 132, weight: 700, fill: C.fg, spacing: -3 }) +
      tagline(346, 362, 50) +
      accentBar(348, 392, 220, "accent") +
      text(346, 446, LANGUAGES.join(" · "), {
        size: 24,
        family: MONO,
        fill: C.faint,
        spacing: 3,
      }) +
      DOMAINS.map(([icon, caption], index) =>
        domainTile(gridX + (index % 2) * (TILE + GAP), gridY + Math.floor(index / 2) * (TILE + GAP), TILE, icon, caption),
      ).join(""),
  );

// ---------- banner-medium: the wide layout with larger type, for tablets and small laptops ----------
const MW = 1280;
const MH = 520;
const MTILE = 176;
const MGAP = 20;
const mGridX = MW - 72 - (2 * MTILE + MGAP);
const mGridY = (MH - (2 * MTILE + MGAP)) / 2;
const bannerMedium = () =>
  svg(
    MW,
    MH,
    panelDefs(MW, MH, 36) +
      accentGradient("accent") +
      panel(MW, MH, 36) +
      mark(96, 190, 128) +
      text(248, 146, "OPEN-SOURCE CTF TOOLKIT", { size: 24, family: MONO, fill: C.faint, spacing: 6 }) +
      text(242, 236, "wakait", { size: 116, weight: 700, fill: C.fg, spacing: -3 }) +
      tagline(248, 300, 44) +
      accentBar(250, 326, 190, "accent") +
      text(248, 376, DOMAINS.map(([, caption]) => caption).join(" · "), {
        size: 21,
        family: MONO,
        fill: C.faint,
        spacing: 2.5,
      }) +
      DOMAINS.map(([icon], index) =>
        domainTile(mGridX + (index % 2) * (MTILE + MGAP), mGridY + Math.floor(index / 2) * (MTILE + MGAP), MTILE, icon),
      ).join(""),
  );

// ---------- banner-narrow: stacked layout for phones ----------
const NW = 1200;
const NH = 1040;
const NTILE = 236;
const NGAP = 24;
const nGridX = (NW - (DOMAINS.length * NTILE + (DOMAINS.length - 1) * NGAP)) / 2;
const bannerNarrow = () =>
  svg(
    NW,
    NH,
    panelDefs(NW, NH, 56) +
      accentGradient("accent") +
      panel(NW, NH, 56) +
      mark((NW - 200) / 2, 116, 200) +
      text(NW / 2, 490, "wakait", { size: 168, weight: 700, fill: C.fg, anchor: "middle", spacing: -4 }) +
      tagline(NW / 2, 576, 64, { anchor: "middle" }) +
      accentBar(NW / 2 - 60, 622, 120, "accent") +
      DOMAINS.map(([icon], index) =>
        domainTile(nGridX + index * (NTILE + NGAP), 716, NTILE, icon),
      ).join(""),
  );

// ---------- logo: the mark in a rounded tile ----------
const logo = () => svg(512, 512, markDefs() + mark(8, 8, 496));

// ---------- avatar: same W, full bleed and enlarged, because GitHub crops avatars to a circle ----------
const avatar = () =>
  svg(
    512,
    512,
    defs(
      `<radialGradient id="avatar" cx="50%" cy="38%" r="78%">` +
        `<stop offset="0" stop-color="#1B2635"/><stop offset="1" stop-color="${C.inkDeep}"/>` +
        `</radialGradient>`,
    ) +
      `<rect width="512" height="512" fill="url(#avatar)"/>` +
      glyph(-24, -24, 560),
  );

// ---------- footer: a slim brand bar that closes the page, stacked on phones ----------
const FW = 1792;
const FH = 240;
const footerWide = () =>
  svg(
    FW,
    FH,
    panelDefs(FW, FH, 40) +
      panel(FW, FH, 40) +
      mark(128, 56, 128) +
      // A single <text> keeps the tagline right behind the wordmark, whatever font the viewer has.
      `<text x="304" y="146" font-family='${SANS}'>` +
      `<tspan font-size="80" font-weight="700" fill="${C.fg}" letter-spacing="-2">wakait</tspan>` +
      `<tspan dx="30" font-size="44" fill="${C.muted}">·</tspan>` +
      `<tspan dx="30" font-size="44" fill="${C.muted}">${TAGLINE}</tspan>` +
      `</text>` +
      text(FW - 128, 144, "OPEN-SOURCE CTF TOOLKIT", {
        size: 26,
        family: MONO,
        fill: C.faint,
        anchor: "end",
        spacing: 7,
      }),
  );

const FN = 1200;
const footerNarrow = () =>
  svg(
    FN,
    560,
    panelDefs(FN, 560, 48) +
      panel(FN, 560, 48) +
      mark((FN - 150) / 2, 62, 150) +
      text(FN / 2, 344, "wakait", { size: 132, weight: 700, fill: C.fg, anchor: "middle", spacing: -3 }) +
      tagline(FN / 2, 434, 58, { anchor: "middle" }),
  );

// ---------- social-preview: 2:1 card shown when a link to the organisation is shared ----------
// Monospace glyphs are up to 0.61em wide (Menlo, DejaVu Sans Mono), wider than Consolas, so the
// letter-spaced lines are sized to leave room for them before the tiles start at x = 828.
const SW = 1280;
const SH = 640;
const STILE = 180;
const SGAP = 20;
const sGridX = SW - 72 - (2 * STILE + SGAP);
const sGridY = (SH - (2 * STILE + SGAP)) / 2;
const socialPreview = () =>
  svg(
    SW,
    SH,
    panelDefs(SW, SH, 0, { bleed: true }) +
      accentGradient("accent") +
      panel(SW, SH, 0, { bleed: true }) +
      mark(96, 250, 150) +
      text(290, 236, "OPEN-SOURCE CTF TOOLKIT", { size: 26, family: MONO, fill: C.faint, spacing: 5 }) +
      text(282, 340, "wakait", { size: 128, weight: 700, fill: C.fg, spacing: -3 }) +
      tagline(290, 412, 48) +
      accentBar(292, 442, 210, "accent") +
      text(290, 496, LANGUAGES.join(" · "), { size: 24, family: MONO, fill: C.faint, spacing: 3 }) +
      DOMAINS.map(([icon, caption], index) =>
        domainTile(sGridX + (index % 2) * (STILE + SGAP), sGridY + Math.floor(index / 2) * (STILE + SGAP), STILE, icon, caption),
      ).join(""),
  );

// profile/assets holds what profile/README.md shows; brand/ holds what gets uploaded by hand
// (organisation avatar and social preview), rasterised by tools/render-png.mjs.
const ASSETS = "profile/assets";
const BRAND = "brand";
const files = {
  [`${ASSETS}/banner-wide.svg`]: bannerWide(),
  [`${ASSETS}/banner-medium.svg`]: bannerMedium(),
  [`${ASSETS}/banner-narrow.svg`]: bannerNarrow(),
  [`${ASSETS}/footer-wide.svg`]: footerWide(),
  [`${ASSETS}/footer-narrow.svg`]: footerNarrow(),
  [`${BRAND}/logo.svg`]: logo(),
  [`${BRAND}/avatar.svg`]: avatar(),
  [`${BRAND}/social-preview.svg`]: socialPreview(),
};
for (const name of Object.keys(ICONS)) {
  files[`${ASSETS}/icon-${name}-dark.svg`] = iconFile(name, "#E6EDF3");
  files[`${ASSETS}/icon-${name}-light.svg`] = iconFile(name, "#1F2328");
}

await Promise.all(
  Object.entries(files).map(async ([name, content]) => {
    const file = join(ROOT, name);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, content);
  }),
);
console.log(`wrote ${Object.keys(files).length} files`);
