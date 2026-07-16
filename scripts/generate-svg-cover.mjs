#!/usr/bin/env node

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createRequire } from "node:module";

const args = new Map();
for (let i = 2; i < process.argv.length; i += 1) {
  const key = process.argv[i];
  if (!key.startsWith("--")) continue;
  const next = process.argv[i + 1];
  if (!next || next.startsWith("--")) {
    args.set(key, "true");
  } else {
    args.set(key, next);
    i += 1;
  }
}

const out = resolve(args.get("--out") || "bold-modular-geometry-cover.svg");
const pngOut = args.has("--png") ? resolve(args.get("--png") || out.replace(/\.svg$/i, ".png")) : null;
const skillName = args.get("--name") || args.get("--skill-name") || "";
const skillDescription = args.get("--description") || args.get("--brief") || "";
const briefText = `${skillName} ${skillDescription}`.trim();
const contentMode = briefText.length > 0;
const randomMode = parseBool(args.get("--random")) || contentMode;
const includeDirectional = parseBool(args.get("--include-directional"));
const seed = args.get("--seed") || (contentMode ? `brief:${normalizeBrief(briefText)}` : `${Date.now()}-${Math.random()}`);
const rng = randomMode ? createSeededRandom(seed) : Math.random;
const historyEnabled = randomMode && !parseBool(args.get("--no-history"));
const historyPath = resolve(args.get("--history") || join(dirname(out), ".bold-modular-cover-history.json"));
const resetHistory = parseBool(args.get("--reset-history"));

const palettes = [
  ["#AFC7E8", "#173A68"],
  ["#F5D66B", "#684A0A"],
  ["#9FD8BE", "#154B37"],
  ["#EF7C62", "#6B1F16"],
  ["#F08A98", "#6E1425"],
  ["#BFA7E6", "#3A2466"],
  ["#8FC4D8", "#164B60"],
  ["#B7D08A", "#334D1F"],
  ["#F2B073", "#6A3215"],
  ["#94D6D2", "#154D4A"],
  ["#9EADE6", "#22336B"],
  ["#E7C878", "#5B4314"],
  ["#E7A4B5", "#67263B"],
  ["#D97852", "#5F2414"],
  ["#83C99E", "#164527"],
  ["#C8A2D8", "#4B2460"],
  ["#7FB4E0", "#173F6B"],
  ["#F0BF8A", "#633918"],
  ["#7DC5B9", "#164D47"],
  ["#D29AB2", "#5F2741"],
  ["#C9D96B", "#44520F"],
  ["#A6BEDA", "#2D4664"],
  ["#E6A088", "#693022"],
  ["#A9D8A5", "#24512B"],
];
const heroVariants = [
  "hero-crescent-bite",
  "hero-arched-window",
  "hero-folded-leaf",
  "hero-offset-totem",
  "hero-soft-monogram",
  "hero-ribbon-gate",
  "hero-orbit-arch",
  "hero-dome-slice",
  "leaf-blunt-cut",
  "window-arch-blunt",
  "half-disc-stack-blunt",
  "offset-dome-blunt",
  "side-arch-stack-blunt",
  "bridge-dome-blunt",
  "block-bowl-blunt",
  "double-dome-blunt",
  "stacked-arch-blunt",
  "crescent-block-blunt",
];
const fallbackVariants = [
  "leaf-blunt-cut",
  "arch-blunt",
  "quadrant-blunt",
  "bar-circle-blunt",
  "stacked-arch-blunt",
  "split-dome-blunt",
  "offset-capsule-blunt",
  "circle-gate-blunt",
  "stepped-disc-blunt",
  "double-dome-blunt",
  "split-disc-blunt",
  "bracket-circle-blunt",
  "stair-arc-blunt",
  "window-arch-blunt",
  "column-bridge-blunt",
  "soft-plus-blunt",
  "half-disc-stack-blunt",
  "domino-arc-blunt",
  "side-gate-blunt",
  "tabbed-block-blunt",
  "arc-ladder-blunt",
  "pinwheel-block-blunt",
  "block-bowl-blunt",
  "notched-column-blunt",
  "wave-block-blunt",
  "twin-capsule-column-blunt",
  "arch-grid-blunt",
  "crescent-block-blunt",
  "slab-disc-blunt",
  "bridge-dome-blunt",
  "rounded-steps-blunt",
  "gate-stack-blunt",
  "offset-dome-blunt",
  "bowl-column-blunt",
  "side-arch-stack-blunt",
  "split-bar-orbit-blunt",
];
const safeVariants = [...new Set([...heroVariants, ...fallbackVariants])];
const randomVariants = includeDirectional
  ? [...safeVariants, "arrow-blunt"]
  : safeVariants;
const contentProfile = contentMode ? inferProfile(briefText) : null;
const variantPool = contentProfile?.variants || randomVariants;
const palettePool = contentProfile?.palettes || palettes;
const selection = chooseVisual();
const variant = selection.variant;
const bg = selection.bg;
const fg = selection.fg;
const signature = selection.signature;
const structureSignature = selection.structureSignature;
const colorSignature = selection.colorSignature;
const dedupeStatus = selection.dedupeStatus;

const W = Number(args.get("--width") || 1600);
const H = Math.round(W * 9 / 16);
const boxW = W * 0.33;
const boxH = H * 0.58;
const right = W * 0.11;
const top = (H - boxH) / 2;
const x = W - right - boxW;
const y = top;

const bgAttr = `fill="${bg}"`;
const fgAttr = `fill="${fg}"`;

function xy(tx, ty) {
  return `${round(x + boxW * tx)} ${round(y + boxH * ty)}`;
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function path(d, attr = fgAttr) {
  return `<path ${attr} d="${d.replace(/\s+/g, " ").trim()}" />`;
}

function rect(tx, ty, tw, th, radius = 0) {
  const rx = round(boxW * radius);
  const ry = round(boxH * radius);
  const radiusAttr = radius > 0 ? ` rx="${rx}" ry="${ry}"` : "";
  return `<rect ${fgAttr} x="${round(x + boxW * tx)}" y="${round(y + boxH * ty)}" width="${round(boxW * tw)}" height="${round(boxH * th)}"${radiusAttr} />`;
}

function circle(tx, ty, radius) {
  return `<circle ${fgAttr} cx="${round(x + boxW * tx)}" cy="${round(y + boxH * ty)}" r="${round(boxW * radius)}" />`;
}

function leafCusp() {
  return leafBluntCut();
}

function leafBluntCut() {
  return [
    path(`
      M ${xy(0.08, 0.12)}
      H ${round(x + boxW * 0.94)}
      C ${xy(0.94, 0.29)} ${xy(0.83, 0.40)} ${xy(0.70, 0.445)}
      S ${xy(0.56, 0.475)} ${xy(0.535, 0.488)}
      C ${xy(0.515, 0.495)} ${xy(0.515, 0.505)} ${xy(0.535, 0.512)}
      S ${xy(0.62, 0.535)} ${xy(0.70, 0.555)}
      C ${xy(0.83, 0.60)} ${xy(0.90, 0.72)} ${xy(0.90, 0.90)}
      H ${round(x + boxW * 0.42)}
      C ${xy(0.20, 0.90)} ${xy(0.08, 0.72)} ${xy(0.08, 0.52)}
      C ${xy(0.08, 0.30)} ${xy(0.24, 0.12)} ${xy(0.46, 0.12)}
      Z
    `),
  ];
}

function archCusp() {
  return [
    path(`
      M ${xy(0.08, 0.52)}
      V ${round(y + boxH * 0.38)}
      C ${xy(0.08, 0.18)} ${xy(0.25, 0.08)} ${xy(0.50, 0.08)}
      C ${xy(0.75, 0.08)} ${xy(0.92, 0.18)} ${xy(0.92, 0.38)}
      V ${round(y + boxH * 0.52)}
      H ${round(x + boxW * 0.08)}
      Z
    `),
    path(`
      M ${xy(0.08, 0.54)}
      C ${xy(0.28, 0.54)} ${xy(0.44, 0.68)} ${xy(0.46, 0.90)}
      H ${round(x + boxW * 0.08)}
      Z
    `),
    path(`
      M ${xy(0.92, 0.54)}
      C ${xy(0.72, 0.54)} ${xy(0.56, 0.68)} ${xy(0.54, 0.90)}
      H ${round(x + boxW * 0.92)}
      Z
    `),
  ];
}

function quadrantCusp() {
  return [
    path(`
      M ${xy(0.08, 0.08)}
      C ${xy(0.36, 0.08)} ${xy(0.50, 0.24)} ${xy(0.50, 0.50)}
      H ${round(x + boxW * 0.08)}
      Z
    `),
    path(`
      M ${xy(0.54, 0.08)}
      C ${xy(0.78, 0.08)} ${xy(0.92, 0.24)} ${xy(0.92, 0.50)}
      H ${round(x + boxW * 0.54)}
      Z
    `),
    path(`
      M ${xy(0.08, 0.54)}
      H ${round(x + boxW * 0.50)}
      V ${round(y + boxH * 0.92)}
      H ${round(x + boxW * 0.08)}
      Z
    `),
    path(`
      M ${xy(0.54, 0.54)}
      H ${round(x + boxW * 0.92)}
      C ${xy(0.92, 0.78)} ${xy(0.78, 0.92)} ${xy(0.54, 0.92)}
      Z
    `),
  ];
}

function arrowCusp() {
  return [
    path(`
      M ${xy(0.14, 0.18)}
      C ${xy(0.08, 0.18)} ${xy(0.04, 0.24)} ${xy(0.04, 0.31)}
      C ${xy(0.04, 0.40)} ${xy(0.12, 0.48)} ${xy(0.24, 0.48)}
      H ${round(x + boxW * 0.42)}
      L ${xy(0.26, 0.86)}
      C ${xy(0.20, 0.92)} ${xy(0.20, 0.98)} ${xy(0.28, 0.98)}
      C ${xy(0.36, 0.98)} ${xy(0.44, 0.94)} ${xy(0.50, 0.88)}
      L ${xy(0.80, 0.58)}
      C ${xy(0.88, 0.50)} ${xy(0.96, 0.38)} ${xy(0.96, 0.24)}
      V ${round(y + boxH * 0.18)}
      H ${round(x + boxW * 0.58)}
      L ${xy(0.38, 0.34)}
      H ${round(x + boxW * 0.14)}
      Z
    `),
  ];
}

function barCircleCusp() {
  return [
    path(`M ${xy(0.06, 0.16)} H ${round(x + boxW * 0.94)} V ${round(y + boxH * 0.38)} H ${round(x + boxW * 0.06)} Z`),
    path(`M ${xy(0.06, 0.66)} H ${round(x + boxW * 0.94)} V ${round(y + boxH * 0.88)} H ${round(x + boxW * 0.06)} Z`),
    `<circle ${fgAttr} cx="${round(x + boxW * 0.50)}" cy="${round(y + boxH * 0.52)}" r="${round(boxW * 0.19)}" />`,
  ];
}

function stackedArchBlunt() {
  return [
    path(`M ${xy(0.12, 0.40)} V ${round(y + boxH * 0.30)} C ${xy(0.12, 0.16)} ${xy(0.28, 0.08)} ${xy(0.50, 0.08)} C ${xy(0.72, 0.08)} ${xy(0.88, 0.16)} ${xy(0.88, 0.30)} V ${round(y + boxH * 0.40)} Z`),
    path(`M ${xy(0.12, 0.50)} H ${round(x + boxW * 0.88)} V ${round(y + boxH * 0.88)} H ${round(x + boxW * 0.62)} V ${round(y + boxH * 0.64)} H ${round(x + boxW * 0.38)} V ${round(y + boxH * 0.88)} H ${round(x + boxW * 0.12)} Z`),
  ];
}

function splitDomeBlunt() {
  return [
    path(`M ${xy(0.10, 0.46)} V ${round(y + boxH * 0.36)} C ${xy(0.10, 0.18)} ${xy(0.26, 0.08)} ${xy(0.48, 0.08)} V ${round(y + boxH * 0.46)} Z`),
    path(`M ${xy(0.52, 0.08)} C ${xy(0.74, 0.08)} ${xy(0.90, 0.18)} ${xy(0.90, 0.36)} V ${round(y + boxH * 0.46)} H ${round(x + boxW * 0.52)} Z`),
    path(`M ${xy(0.10, 0.56)} H ${round(x + boxW * 0.48)} V ${round(y + boxH * 0.90)} H ${round(x + boxW * 0.10)} Z`),
    path(`M ${xy(0.52, 0.56)} H ${round(x + boxW * 0.90)} V ${round(y + boxH * 0.90)} H ${round(x + boxW * 0.52)} Z`),
  ];
}

function offsetCapsuleBlunt() {
  return [
    rect(0.10, 0.14, 0.52, 0.28, 0.14),
    rect(0.38, 0.38, 0.52, 0.28, 0.14),
    rect(0.10, 0.62, 0.52, 0.28, 0.14),
  ];
}

function circleGateBlunt() {
  return [
    rect(0.10, 0.14, 0.28, 0.72, 0.14),
    rect(0.62, 0.14, 0.28, 0.72, 0.14),
    circle(0.50, 0.50, 0.19),
  ];
}

function steppedDiscBlunt() {
  return [
    circle(0.36, 0.34, 0.26),
    rect(0.36, 0.16, 0.52, 0.26, 0.04),
    rect(0.18, 0.56, 0.52, 0.28, 0.04),
    circle(0.70, 0.70, 0.20),
  ];
}

function doubleDomeBlunt() {
  return [
    path(`M ${xy(0.10, 0.46)} V ${round(y + boxH * 0.34)} C ${xy(0.10, 0.18)} ${xy(0.25, 0.10)} ${xy(0.44, 0.10)} C ${xy(0.63, 0.10)} ${xy(0.78, 0.18)} ${xy(0.78, 0.34)} V ${round(y + boxH * 0.46)} Z`),
    path(`M ${xy(0.22, 0.56)} V ${round(y + boxH * 0.48)} C ${xy(0.22, 0.34)} ${xy(0.36, 0.26)} ${xy(0.54, 0.26)} C ${xy(0.72, 0.26)} ${xy(0.86, 0.34)} ${xy(0.86, 0.48)} V ${round(y + boxH * 0.86)} H ${round(x + boxW * 0.22)} Z`),
  ];
}

function splitDiscBlunt() {
  return [
    path(`M ${xy(0.12, 0.50)} C ${xy(0.12, 0.28)} ${xy(0.30, 0.10)} ${xy(0.52, 0.10)} V ${round(y + boxH * 0.50)} Z`),
    path(`M ${xy(0.56, 0.10)} C ${xy(0.78, 0.10)} ${xy(0.94, 0.28)} ${xy(0.94, 0.50)} H ${round(x + boxW * 0.56)} Z`),
    path(`M ${xy(0.12, 0.54)} H ${round(x + boxW * 0.52)} V ${round(y + boxH * 0.94)} C ${xy(0.30, 0.94)} ${xy(0.12, 0.76)} ${xy(0.12, 0.54)} Z`),
    path(`M ${xy(0.56, 0.54)} H ${round(x + boxW * 0.94)} C ${xy(0.94, 0.76)} ${xy(0.78, 0.94)} ${xy(0.56, 0.94)} Z`),
  ];
}

function bracketCircleBlunt() {
  return [
    path(`M ${xy(0.12, 0.14)} H ${round(x + boxW * 0.48)} V ${round(y + boxH * 0.32)} H ${round(x + boxW * 0.30)} V ${round(y + boxH * 0.68)} H ${round(x + boxW * 0.48)} V ${round(y + boxH * 0.86)} H ${round(x + boxW * 0.12)} Z`),
    circle(0.68, 0.50, 0.24),
  ];
}

function stairArcBlunt() {
  return [
    rect(0.12, 0.66, 0.34, 0.22, 0.02),
    rect(0.32, 0.44, 0.34, 0.22, 0.02),
    rect(0.52, 0.22, 0.34, 0.22, 0.02),
    path(`M ${xy(0.12, 0.22)} C ${xy(0.38, 0.22)} ${xy(0.52, 0.36)} ${xy(0.52, 0.62)} H ${round(x + boxW * 0.30)} C ${xy(0.30, 0.48)} ${xy(0.24, 0.40)} ${xy(0.12, 0.40)} Z`),
  ];
}

function windowArchBlunt() {
  return [
    path(`M ${xy(0.14, 0.90)} V ${round(y + boxH * 0.40)} C ${xy(0.14, 0.20)} ${xy(0.30, 0.10)} ${xy(0.50, 0.10)} C ${xy(0.70, 0.10)} ${xy(0.86, 0.20)} ${xy(0.86, 0.40)} V ${round(y + boxH * 0.90)} H ${round(x + boxW * 0.62)} V ${round(y + boxH * 0.54)} H ${round(x + boxW * 0.38)} V ${round(y + boxH * 0.90)} Z`),
  ];
}

function columnBridgeBlunt() {
  return [
    rect(0.12, 0.16, 0.76, 0.18, 0.03),
    rect(0.18, 0.34, 0.20, 0.52, 0.08),
    rect(0.62, 0.34, 0.20, 0.52, 0.08),
    circle(0.50, 0.60, 0.17),
  ];
}

function softPlusBlunt() {
  return [
    rect(0.38, 0.10, 0.24, 0.80, 0.09),
    rect(0.10, 0.38, 0.80, 0.24, 0.09),
  ];
}

function halfDiscStackBlunt() {
  return [
    path(`M ${xy(0.12, 0.14)} H ${round(x + boxW * 0.88)} C ${xy(0.88, 0.34)} ${xy(0.72, 0.48)} ${xy(0.50, 0.48)} C ${xy(0.28, 0.48)} ${xy(0.12, 0.34)} ${xy(0.12, 0.14)} Z`),
    path(`M ${xy(0.12, 0.86)} H ${round(x + boxW * 0.88)} C ${xy(0.88, 0.66)} ${xy(0.72, 0.52)} ${xy(0.50, 0.52)} C ${xy(0.28, 0.52)} ${xy(0.12, 0.66)} ${xy(0.12, 0.86)} Z`),
  ];
}

function dominoArcBlunt() {
  return [
    path(`M ${xy(0.12, 0.18)} H ${round(x + boxW * 0.46)} V ${round(y + boxH * 0.50)} H ${round(x + boxW * 0.12)} Z`),
    path(`M ${xy(0.54, 0.18)} C ${xy(0.76, 0.18)} ${xy(0.90, 0.34)} ${xy(0.90, 0.50)} H ${round(x + boxW * 0.54)} Z`),
    path(`M ${xy(0.12, 0.56)} C ${xy(0.34, 0.56)} ${xy(0.46, 0.70)} ${xy(0.46, 0.90)} H ${round(x + boxW * 0.12)} Z`),
    rect(0.54, 0.56, 0.36, 0.34, 0.02),
  ];
}

function sideGateBlunt() {
  return [
    rect(0.10, 0.18, 0.56, 0.24, 0.10),
    rect(0.10, 0.58, 0.56, 0.24, 0.10),
    rect(0.64, 0.30, 0.24, 0.40, 0.10),
  ];
}

function tabbedBlockBlunt() {
  return [
    rect(0.14, 0.20, 0.62, 0.58, 0.12),
    rect(0.56, 0.12, 0.30, 0.24, 0.08),
    rect(0.56, 0.64, 0.30, 0.24, 0.08),
  ];
}

function arcLadderBlunt() {
  return [
    rect(0.12, 0.18, 0.20, 0.64, 0.08),
    rect(0.38, 0.18, 0.20, 0.64, 0.08),
    rect(0.64, 0.18, 0.20, 0.64, 0.08),
    path(`M ${xy(0.12, 0.18)} C ${xy(0.28, 0.08)} ${xy(0.68, 0.08)} ${xy(0.84, 0.18)} V ${round(y + boxH * 0.32)} C ${xy(0.68, 0.22)} ${xy(0.28, 0.22)} ${xy(0.12, 0.32)} Z`),
  ];
}

function pinwheelBlockBlunt() {
  return [
    rect(0.14, 0.14, 0.34, 0.34, 0.10),
    rect(0.52, 0.14, 0.34, 0.34, 0.02),
    rect(0.52, 0.52, 0.34, 0.34, 0.10),
    rect(0.14, 0.52, 0.34, 0.34, 0.02),
  ];
}

function blockBowlBlunt() {
  return [
    rect(0.14, 0.14, 0.72, 0.22, 0.03),
    path(`M ${xy(0.20, 0.42)} H ${round(x + boxW * 0.80)} C ${xy(0.80, 0.72)} ${xy(0.66, 0.88)} ${xy(0.50, 0.88)} C ${xy(0.34, 0.88)} ${xy(0.20, 0.72)} ${xy(0.20, 0.42)} Z`),
  ];
}

function notchedColumnBlunt() {
  return [
    rect(0.18, 0.12, 0.30, 0.76, 0.10),
    rect(0.52, 0.12, 0.30, 0.28, 0.08),
    rect(0.52, 0.60, 0.30, 0.28, 0.08),
    circle(0.67, 0.50, 0.13),
  ];
}

function waveBlockBlunt() {
  return [
    path(`M ${xy(0.10, 0.22)} H ${round(x + boxW * 0.86)} V ${round(y + boxH * 0.42)} C ${xy(0.66, 0.42)} ${xy(0.58, 0.54)} ${xy(0.50, 0.66)} C ${xy(0.40, 0.80)} ${xy(0.28, 0.86)} ${xy(0.10, 0.86)} Z`),
    path(`M ${xy(0.14, 0.14)} H ${round(x + boxW * 0.56)} C ${xy(0.76, 0.14)} ${xy(0.90, 0.26)} ${xy(0.90, 0.44)} H ${round(x + boxW * 0.58)} C ${xy(0.54, 0.30)} ${xy(0.40, 0.24)} ${xy(0.14, 0.24)} Z`),
  ];
}

function twinCapsuleColumnBlunt() {
  return [
    rect(0.16, 0.12, 0.30, 0.76, 0.14),
    rect(0.54, 0.12, 0.30, 0.76, 0.14),
    rect(0.34, 0.40, 0.32, 0.20, 0.08),
  ];
}

function archGridBlunt() {
  return [
    path(`M ${xy(0.12, 0.46)} V ${round(y + boxH * 0.34)} C ${xy(0.12, 0.18)} ${xy(0.28, 0.10)} ${xy(0.48, 0.10)} V ${round(y + boxH * 0.46)} Z`),
    path(`M ${xy(0.52, 0.10)} C ${xy(0.72, 0.10)} ${xy(0.88, 0.18)} ${xy(0.88, 0.34)} V ${round(y + boxH * 0.46)} H ${round(x + boxW * 0.52)} Z`),
    rect(0.12, 0.56, 0.36, 0.34, 0.02),
    rect(0.52, 0.56, 0.36, 0.34, 0.02),
  ];
}

function crescentBlockBlunt() {
  return [
    path(`M ${xy(0.12, 0.50)} C ${xy(0.12, 0.26)} ${xy(0.32, 0.10)} ${xy(0.58, 0.10)} H ${round(x + boxW * 0.90)} V ${round(y + boxH * 0.34)} H ${round(x + boxW * 0.60)} C ${xy(0.44, 0.34)} ${xy(0.34, 0.40)} ${xy(0.34, 0.50)} C ${xy(0.34, 0.60)} ${xy(0.44, 0.66)} ${xy(0.60, 0.66)} H ${round(x + boxW * 0.90)} V ${round(y + boxH * 0.90)} H ${round(x + boxW * 0.58)} C ${xy(0.32, 0.90)} ${xy(0.12, 0.74)} ${xy(0.12, 0.50)} Z`),
  ];
}

function slabDiscBlunt() {
  return [
    rect(0.12, 0.16, 0.76, 0.22, 0.04),
    circle(0.34, 0.60, 0.24),
    rect(0.34, 0.48, 0.54, 0.24, 0.04),
    rect(0.12, 0.72, 0.76, 0.14, 0.04),
  ];
}

function bridgeDomeBlunt() {
  return [
    path(`M ${xy(0.14, 0.50)} V ${round(y + boxH * 0.38)} C ${xy(0.14, 0.20)} ${xy(0.30, 0.10)} ${xy(0.50, 0.10)} C ${xy(0.70, 0.10)} ${xy(0.86, 0.20)} ${xy(0.86, 0.38)} V ${round(y + boxH * 0.50)} H ${round(x + boxW * 0.66)} V ${round(y + boxH * 0.34)} H ${round(x + boxW * 0.34)} V ${round(y + boxH * 0.50)} Z`),
    rect(0.14, 0.62, 0.72, 0.24, 0.04),
  ];
}

function roundedStepsBlunt() {
  return [
    rect(0.12, 0.62, 0.34, 0.24, 0.09),
    rect(0.30, 0.38, 0.34, 0.24, 0.09),
    rect(0.48, 0.14, 0.34, 0.24, 0.09),
    rect(0.52, 0.62, 0.30, 0.24, 0.09),
  ];
}

function gateStackBlunt() {
  return [
    rect(0.12, 0.12, 0.76, 0.18, 0.05),
    rect(0.18, 0.30, 0.24, 0.56, 0.08),
    rect(0.58, 0.30, 0.24, 0.56, 0.08),
    rect(0.34, 0.54, 0.32, 0.16, 0.06),
  ];
}

function offsetDomeBlunt() {
  return [
    path(`M ${xy(0.12, 0.46)} V ${round(y + boxH * 0.34)} C ${xy(0.12, 0.18)} ${xy(0.30, 0.10)} ${xy(0.54, 0.10)} H ${round(x + boxW * 0.86)} V ${round(y + boxH * 0.46)} Z`),
    path(`M ${xy(0.14, 0.56)} H ${round(x + boxW * 0.54)} C ${xy(0.76, 0.56)} ${xy(0.88, 0.68)} ${xy(0.88, 0.86)} H ${round(x + boxW * 0.14)} Z`),
  ];
}

function bowlColumnBlunt() {
  return [
    rect(0.14, 0.12, 0.30, 0.76, 0.10),
    path(`M ${xy(0.48, 0.20)} H ${round(x + boxW * 0.88)} V ${round(y + boxH * 0.42)} C ${xy(0.88, 0.66)} ${xy(0.70, 0.82)} ${xy(0.48, 0.82)} Z`),
  ];
}

function sideArchStackBlunt() {
  return [
    path(`M ${xy(0.12, 0.14)} H ${round(x + boxW * 0.54)} C ${xy(0.76, 0.14)} ${xy(0.90, 0.28)} ${xy(0.90, 0.50)} H ${round(x + boxW * 0.54)} C ${xy(0.54, 0.36)} ${xy(0.40, 0.28)} ${xy(0.12, 0.28)} Z`),
    rect(0.12, 0.58, 0.78, 0.28, 0.08),
  ];
}

function splitBarOrbitBlunt() {
  return [
    rect(0.12, 0.18, 0.34, 0.26, 0.08),
    rect(0.54, 0.18, 0.34, 0.26, 0.08),
    rect(0.12, 0.58, 0.34, 0.26, 0.08),
    rect(0.54, 0.58, 0.34, 0.26, 0.08),
    circle(0.50, 0.50, 0.13),
  ];
}

function heroCrescentBite() {
  return [
    path(`
      M ${xy(0.10, 0.50)}
      C ${xy(0.10, 0.24)} ${xy(0.30, 0.10)} ${xy(0.58, 0.10)}
      H ${round(x + boxW * 0.92)}
      C ${xy(0.92, 0.28)} ${xy(0.82, 0.39)} ${xy(0.66, 0.43)}
      C ${xy(0.58, 0.45)} ${xy(0.52, 0.47)} ${xy(0.48, 0.50)}
      C ${xy(0.52, 0.53)} ${xy(0.58, 0.55)} ${xy(0.66, 0.57)}
      C ${xy(0.82, 0.61)} ${xy(0.90, 0.72)} ${xy(0.90, 0.90)}
      H ${round(x + boxW * 0.58)}
      C ${xy(0.30, 0.90)} ${xy(0.10, 0.76)} ${xy(0.10, 0.50)}
      Z
    `),
  ];
}

function heroArchedWindow() {
  return [
    path(`
      M ${xy(0.12, 0.88)}
      V ${round(y + boxH * 0.40)}
      C ${xy(0.12, 0.20)} ${xy(0.30, 0.10)} ${xy(0.52, 0.10)}
      H ${round(x + boxW * 0.88)}
      V ${round(y + boxH * 0.88)}
      H ${round(x + boxW * 0.66)}
      V ${round(y + boxH * 0.52)}
      H ${round(x + boxW * 0.36)}
      C ${xy(0.36, 0.68)} ${xy(0.28, 0.80)} ${xy(0.12, 0.88)}
      Z
    `),
  ];
}

function heroFoldedLeaf() {
  return [
    path(`
      M ${xy(0.10, 0.88)}
      C ${xy(0.10, 0.48)} ${xy(0.38, 0.12)} ${xy(0.84, 0.12)}
      H ${round(x + boxW * 0.92)}
      C ${xy(0.92, 0.34)} ${xy(0.74, 0.52)} ${xy(0.46, 0.58)}
      C ${xy(0.28, 0.62)} ${xy(0.16, 0.72)} ${xy(0.10, 0.88)}
      Z
    `),
    path(`
      M ${xy(0.46, 0.60)}
      H ${round(x + boxW * 0.88)}
      C ${xy(0.88, 0.76)} ${xy(0.76, 0.88)} ${xy(0.58, 0.88)}
      H ${round(x + boxW * 0.34)}
      C ${xy(0.34, 0.74)} ${xy(0.38, 0.66)} ${xy(0.46, 0.60)}
      Z
    `),
  ];
}

function heroBridgeOrb() {
  return [
    rect(0.12, 0.16, 0.76, 0.18, 0.04),
    path(`
      M ${xy(0.12, 0.84)}
      H ${round(x + boxW * 0.88)}
      V ${round(y + boxH * 0.66)}
      H ${round(x + boxW * 0.66)}
      C ${xy(0.62, 0.78)} ${xy(0.56, 0.84)} ${xy(0.46, 0.84)}
      H ${round(x + boxW * 0.12)}
      Z
    `),
    circle(0.50, 0.52, 0.20),
  ];
}

function heroOffsetTotem() {
  return [
    path(`
      M ${xy(0.18, 0.14)}
      H ${round(x + boxW * 0.64)}
      C ${xy(0.80, 0.14)} ${xy(0.88, 0.24)} ${xy(0.88, 0.40)}
      H ${round(x + boxW * 0.46)}
      C ${xy(0.30, 0.40)} ${xy(0.18, 0.30)} ${xy(0.18, 0.14)}
      Z
    `),
    path(`
      M ${xy(0.12, 0.48)}
      H ${round(x + boxW * 0.54)}
      C ${xy(0.72, 0.48)} ${xy(0.84, 0.62)} ${xy(0.84, 0.86)}
      H ${round(x + boxW * 0.12)}
      Z
    `),
  ];
}

function heroSoftMonogram() {
  return [
    path(`
      M ${xy(0.14, 0.86)}
      V ${round(y + boxH * 0.18)}
      H ${round(x + boxW * 0.46)}
      C ${xy(0.46, 0.36)} ${xy(0.36, 0.48)} ${xy(0.22, 0.52)}
      C ${xy(0.36, 0.56)} ${xy(0.46, 0.68)} ${xy(0.46, 0.86)}
      Z
    `),
    path(`
      M ${xy(0.52, 0.18)}
      H ${round(x + boxW * 0.86)}
      V ${round(y + boxH * 0.86)}
      H ${round(x + boxW * 0.52)}
      C ${xy(0.66, 0.80)} ${xy(0.74, 0.68)} ${xy(0.74, 0.52)}
      C ${xy(0.74, 0.36)} ${xy(0.66, 0.24)} ${xy(0.52, 0.18)}
      Z
    `),
  ];
}

function heroSplitEmblem() {
  return [
    path(`
      M ${xy(0.12, 0.18)}
      H ${round(x + boxW * 0.48)}
      V ${round(y + boxH * 0.50)}
      C ${xy(0.32, 0.50)} ${xy(0.18, 0.38)} ${xy(0.12, 0.18)}
      Z
    `),
    path(`
      M ${xy(0.54, 0.12)}
      H ${round(x + boxW * 0.88)}
      V ${round(y + boxH * 0.50)}
      H ${round(x + boxW * 0.54)}
      Z
    `),
    path(`
      M ${xy(0.12, 0.56)}
      H ${round(x + boxW * 0.48)}
      V ${round(y + boxH * 0.88)}
      H ${round(x + boxW * 0.12)}
      Z
    `),
    path(`
      M ${xy(0.54, 0.56)}
      H ${round(x + boxW * 0.88)}
      C ${xy(0.88, 0.76)} ${xy(0.74, 0.88)} ${xy(0.54, 0.88)}
      Z
    `),
  ];
}

function heroRibbonGate() {
  return [
    path(`
      M ${xy(0.14, 0.26)}
      C ${xy(0.30, 0.12)} ${xy(0.62, 0.12)} ${xy(0.84, 0.20)}
      V ${round(y + boxH * 0.40)}
      H ${round(x + boxW * 0.52)}
      C ${xy(0.34, 0.40)} ${xy(0.22, 0.48)} ${xy(0.14, 0.62)}
      Z
    `),
    path(`
      M ${xy(0.18, 0.62)}
      H ${round(x + boxW * 0.84)}
      V ${round(y + boxH * 0.84)}
      C ${xy(0.58, 0.92)} ${xy(0.28, 0.82)} ${xy(0.18, 0.62)}
      Z
    `),
  ];
}

function heroBalancedBow() {
  return [
    path(`
      M ${xy(0.12, 0.18)}
      H ${round(x + boxW * 0.46)}
      C ${xy(0.46, 0.34)} ${xy(0.34, 0.46)} ${xy(0.18, 0.46)}
      H ${round(x + boxW * 0.12)}
      Z
    `),
    path(`
      M ${xy(0.54, 0.18)}
      H ${round(x + boxW * 0.88)}
      V ${round(y + boxH * 0.46)}
      H ${round(x + boxW * 0.82)}
      C ${xy(0.66, 0.46)} ${xy(0.54, 0.34)} ${xy(0.54, 0.18)}
      Z
    `),
    path(`
      M ${xy(0.12, 0.54)}
      H ${round(x + boxW * 0.18)}
      C ${xy(0.34, 0.54)} ${xy(0.46, 0.66)} ${xy(0.46, 0.82)}
      H ${round(x + boxW * 0.12)}
      Z
    `),
    path(`
      M ${xy(0.54, 0.54)}
      H ${round(x + boxW * 0.88)}
      V ${round(y + boxH * 0.82)}
      H ${round(x + boxW * 0.54)}
      Z
    `),
  ];
}

function heroOrbitArch() {
  return [
    path(`
      M ${xy(0.14, 0.88)}
      V ${round(y + boxH * 0.40)}
      C ${xy(0.14, 0.22)} ${xy(0.30, 0.12)} ${xy(0.50, 0.12)}
      C ${xy(0.70, 0.12)} ${xy(0.86, 0.22)} ${xy(0.86, 0.40)}
      V ${round(y + boxH * 0.54)}
      H ${round(x + boxW * 0.66)}
      V ${round(y + boxH * 0.44)}
      C ${xy(0.66, 0.34)} ${xy(0.60, 0.28)} ${xy(0.50, 0.28)}
      C ${xy(0.40, 0.28)} ${xy(0.34, 0.34)} ${xy(0.34, 0.44)}
      V ${round(y + boxH * 0.88)}
      Z
    `),
    circle(0.68, 0.68, 0.18),
  ];
}

function heroCapsuleWeave() {
  return [
    rect(0.12, 0.18, 0.62, 0.24, 0.12),
    rect(0.26, 0.38, 0.62, 0.24, 0.12),
    rect(0.12, 0.58, 0.62, 0.24, 0.12),
    path(`
      M ${xy(0.62, 0.18)}
      H ${round(x + boxW * 0.86)}
      V ${round(y + boxH * 0.82)}
      H ${round(x + boxW * 0.62)}
      C ${xy(0.72, 0.72)} ${xy(0.76, 0.62)} ${xy(0.76, 0.50)}
      C ${xy(0.76, 0.38)} ${xy(0.72, 0.28)} ${xy(0.62, 0.18)}
      Z
    `),
  ];
}

function heroDomeSlice() {
  return [
    path(`
      M ${xy(0.12, 0.88)}
      V ${round(y + boxH * 0.42)}
      C ${xy(0.12, 0.22)} ${xy(0.30, 0.12)} ${xy(0.54, 0.12)}
      H ${round(x + boxW * 0.88)}
      V ${round(y + boxH * 0.34)}
      H ${round(x + boxW * 0.58)}
      C ${xy(0.44, 0.34)} ${xy(0.34, 0.42)} ${xy(0.34, 0.54)}
      C ${xy(0.34, 0.66)} ${xy(0.44, 0.74)} ${xy(0.58, 0.74)}
      H ${round(x + boxW * 0.88)}
      V ${round(y + boxH * 0.88)}
      Z
    `),
  ];
}

const variants = {
  "hero-crescent-bite": heroCrescentBite,
  "hero-arched-window": heroArchedWindow,
  "hero-folded-leaf": heroFoldedLeaf,
  "hero-bridge-orb": heroBridgeOrb,
  "hero-offset-totem": heroOffsetTotem,
  "hero-soft-monogram": heroSoftMonogram,
  "hero-split-emblem": heroSplitEmblem,
  "hero-ribbon-gate": heroRibbonGate,
  "hero-balanced-bow": heroBalancedBow,
  "hero-orbit-arch": heroOrbitArch,
  "hero-capsule-weave": heroCapsuleWeave,
  "hero-dome-slice": heroDomeSlice,
  "leaf-blunt-cut": leafBluntCut,
  "arch-blunt": archCusp,
  "quadrant-blunt": quadrantCusp,
  "arrow-blunt": arrowCusp,
  "bar-circle-blunt": barCircleCusp,
  "stacked-arch-blunt": stackedArchBlunt,
  "split-dome-blunt": splitDomeBlunt,
  "offset-capsule-blunt": offsetCapsuleBlunt,
  "circle-gate-blunt": circleGateBlunt,
  "stepped-disc-blunt": steppedDiscBlunt,
  "double-dome-blunt": doubleDomeBlunt,
  "split-disc-blunt": splitDiscBlunt,
  "bracket-circle-blunt": bracketCircleBlunt,
  "stair-arc-blunt": stairArcBlunt,
  "window-arch-blunt": windowArchBlunt,
  "column-bridge-blunt": columnBridgeBlunt,
  "soft-plus-blunt": softPlusBlunt,
  "half-disc-stack-blunt": halfDiscStackBlunt,
  "domino-arc-blunt": dominoArcBlunt,
  "side-gate-blunt": sideGateBlunt,
  "tabbed-block-blunt": tabbedBlockBlunt,
  "arc-ladder-blunt": arcLadderBlunt,
  "pinwheel-block-blunt": pinwheelBlockBlunt,
  "block-bowl-blunt": blockBowlBlunt,
  "notched-column-blunt": notchedColumnBlunt,
  "wave-block-blunt": waveBlockBlunt,
  "twin-capsule-column-blunt": twinCapsuleColumnBlunt,
  "arch-grid-blunt": archGridBlunt,
  "crescent-block-blunt": crescentBlockBlunt,
  "slab-disc-blunt": slabDiscBlunt,
  "bridge-dome-blunt": bridgeDomeBlunt,
  "rounded-steps-blunt": roundedStepsBlunt,
  "gate-stack-blunt": gateStackBlunt,
  "offset-dome-blunt": offsetDomeBlunt,
  "bowl-column-blunt": bowlColumnBlunt,
  "side-arch-stack-blunt": sideArchStackBlunt,
  "split-bar-orbit-blunt": splitBarOrbitBlunt,
  "leaf-cusp": leafCusp,
  "arch-cusp": archCusp,
  "quadrant-cusp": quadrantCusp,
  "arrow-cusp": arrowCusp,
  "bar-circle-cusp": barCircleCusp,
};

if (!variants[variant]) {
  console.error(`未知形态：${variant}`);
  console.error(`可选形态：${Object.keys(variants).join(", ")}`);
  process.exit(1);
}

const body = variants[variant]().join("\n  ");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" ${bgAttr}/>
  <g shape-rendering="geometricPrecision">
  ${body}
  </g>
</svg>
`;

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, "utf8");
console.log(out);
if (randomMode) {
  console.log(`seed=${seed}`);
  if (contentMode) console.log(`profile=${contentProfile.name}`);
  console.log(`variant=${variant}`);
  console.log(`bg=${bg}`);
  console.log(`fg=${fg}`);
  console.log(`signature=${signature}`);
  console.log(`structure=${structureSignature}`);
  console.log(`color=${colorSignature}`);
  console.log(`dedupe=${dedupeStatus}`);
}

if (pngOut) {
  mkdirSync(dirname(pngOut), { recursive: true });
  const sharp = loadSharp();
  await sharp(Buffer.from(svg)).png().toFile(pngOut);
  console.log(pngOut);
}

recordHistory(selection);

function loadSharp() {
  const candidates = [
    ...String(process.env.NODE_PATH || "").split(":").filter(Boolean),
    join(process.env.HOME || "", ".cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"),
  ];

  for (const moduleDir of candidates) {
    if (!existsSync(moduleDir)) continue;
    try {
      return createRequire(join(moduleDir, "noop.js"))("sharp");
    } catch {
      // Try the next module directory.
    }
  }

  try {
    return createRequire(import.meta.url)("sharp");
  } catch {
    console.error("无法加载 sharp，无法导出 PNG。请使用 Codex bundled Node modules，或只输出 SVG。");
    process.exit(1);
  }
}

function parseBool(value) {
  return value === "true" || value === "1" || value === "yes";
}

function pick(items, random) {
  return items[Math.floor(random() * items.length)];
}

function chooseVisual() {
  const explicitVariant = args.get("--variant");
  const explicitBg = args.get("--bg");
  const explicitFg = args.get("--fg");

  if (!randomMode) {
    return buildSelection(explicitVariant || "hero-crescent-bite", explicitBg || palettes[0][0], explicitFg || palettes[0][1], "off");
  }

  if (explicitVariant || explicitBg || explicitFg) {
    const pickedPalette = pick(palettePool, rng);
    const forcedVariant = explicitVariant || pick(variantPool, rng);
    const forcedBg = explicitBg || pickedPalette[0];
    const forcedFg = explicitFg || pickedPalette[1];
    return buildSelection(forcedVariant, forcedBg, forcedFg, "off");
  }

  if (!historyEnabled) {
    const pickedPalette = pick(palettePool, rng);
    return buildSelection(pick(variantPool, rng), pickedPalette[0], pickedPalette[1], "off");
  }

  const history = loadHistory();
  const used = new Set(history.entries.map((entry) => entry.signature));
  const usedStructures = new Set(history.entries.map((entry) => entry.structureSignature || entry.variant));
  const usedColors = new Set(history.entries.map((entry) => entry.colorSignature || `${entry.bg}|${entry.fg}`));
  const profileCandidates = shuffledCandidates(variantPool, palettePool, createSeededRandom(`${seed}|profile-candidates`));
  const globalCandidates = shuffledCandidates(randomVariants, palettes, createSeededRandom(`${seed}|global-candidates`));
  const colorAwareSelection = firstUnusedStructureAndColor(profileCandidates, usedStructures, usedColors)
    || firstUnusedStructureAndColor(globalCandidates, usedStructures, usedColors);
  if (colorAwareSelection) {
    return colorAwareSelection;
  }

  const structureSelection = firstUnusedStructure(profileCandidates, usedStructures)
    || firstUnusedStructure(globalCandidates, usedStructures);
  if (structureSelection) {
    return structureSelection;
  }

  const visualSelection = firstUnusedVisual(globalCandidates, used);
  if (visualSelection) {
    return buildSelection(visualSelection.variant, visualSelection.bg, visualSelection.fg, "structure-exhausted");
  }

  const oldest = history.entries[0];
  const fallback = oldest
    ? buildSelection(oldest.variant, oldest.bg, oldest.fg, "exhausted")
    : buildSelection(profileCandidates[0].variant, profileCandidates[0].bg, profileCandidates[0].fg, "exhausted");
  return fallback;
}

function buildSelection(nextVariant, nextBg, nextFg, dedupeStatus) {
  return {
    variant: nextVariant,
    bg: nextBg,
    fg: nextFg,
    signature: `${nextVariant}|${nextBg}|${nextFg}`,
    structureSignature: nextVariant,
    colorSignature: `${nextBg}|${nextFg}`,
    dedupeStatus,
  };
}

function shuffledCandidates(variantsList, palettesList, random) {
  const candidates = [];
  const orderedVariants = orderedVariantsByQuality(variantsList, random);
  const orderedPalettes = shuffledCopy(palettesList, random);

  for (const nextVariant of orderedVariants) {
    for (const [nextBg, nextFg] of orderedPalettes) {
      candidates.push(buildSelection(nextVariant, nextBg, nextFg, "unique"));
    }
  }

  return candidates;
}

function orderedVariantsByQuality(variantsList, random) {
  const heroSet = new Set(heroVariants);
  const heroItems = variantsList.filter((item) => heroSet.has(item));
  const fallbackItems = variantsList.filter((item) => !heroSet.has(item));
  return [
    ...shuffledCopy(heroItems, random),
    ...shuffledCopy(fallbackItems, random),
  ];
}

function shuffledCopy(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

function firstUnusedStructure(candidates, usedStructures) {
  return candidates.find((candidate) => !usedStructures.has(candidate.structureSignature)) || null;
}

function firstUnusedStructureAndColor(candidates, usedStructures, usedColors) {
  return candidates.find((candidate) => !usedStructures.has(candidate.structureSignature) && !usedColors.has(candidate.colorSignature)) || null;
}

function firstUnusedVisual(candidates, used) {
  return candidates.find((candidate) => !used.has(candidate.signature)) || null;
}

function loadHistory() {
  if (resetHistory) {
    return { version: 1, entries: [] };
  }

  if (!existsSync(historyPath)) {
    return { version: 1, entries: [] };
  }

  try {
    const parsed = JSON.parse(readFileSync(historyPath, "utf8"));
    const entries = Array.isArray(parsed.entries) ? parsed.entries.filter(isHistoryEntry) : [];
    return { version: 1, entries };
  } catch {
    return { version: 1, entries: [] };
  }
}

function recordHistory(selection, existingHistory = null) {
  if (!historyEnabled) return;

  const history = existingHistory || loadHistory();
  history.entries.push({
    signature: selection.signature,
    structureSignature: selection.structureSignature,
    colorSignature: selection.colorSignature,
    variant: selection.variant,
    bg: selection.bg,
    fg: selection.fg,
    profile: contentProfile?.name || "none",
    seed,
    createdAt: new Date().toISOString(),
  });

  mkdirSync(dirname(historyPath), { recursive: true });
  writeFileSync(historyPath, `${JSON.stringify(history, null, 2)}\n`, "utf8");
}

function isHistoryEntry(entry) {
  return entry
    && typeof entry.signature === "string"
    && typeof entry.variant === "string"
    && typeof entry.bg === "string"
    && typeof entry.fg === "string";
}

function inferProfile(text) {
  const source = normalizeBrief(text);
  const safeDefault = {
    name: "general",
    variants: heroVariants,
    palettes: [palettes[0], palettes[1], palettes[3], palettes[4], palettes[6], palettes[10], palettes[12], palettes[17]],
  };

  const profiles = [
    {
      name: "ip-character",
      match: /(^|\s)(ip)(\s|$)|角色|形象|人设|潮玩|卡通|ip设计|ip 设计/i,
      variants: ["hero-folded-leaf", "hero-soft-monogram", "hero-arched-window", "hero-dome-slice", "hero-crescent-bite", "double-dome-blunt", "circle-gate-blunt"],
      palettes: [palettes[4], palettes[8], palettes[14], palettes[3], palettes[2], palettes[0], palettes[11]],
    },
    {
      name: "presentation",
      match: /(ppt|presentation|slide|keynote|deck|演示|幻灯|幻灯片|汇报|路演|课件)/i,
      variants: ["hero-arched-window", "hero-ribbon-gate", "hero-dome-slice", "hero-soft-monogram", "hero-offset-totem", "bar-circle-blunt", "column-bridge-blunt"],
      palettes: [palettes[1], palettes[6], palettes[13], palettes[3], palettes[0], palettes[17]],
    },
    {
      name: "motion-design",
      match: /(motion|animation|animate|interaction|microinteraction|动效|动画|转场|交互动效|微交互|motion design)/i,
      variants: ["hero-ribbon-gate", "hero-dome-slice", "hero-crescent-bite", "hero-folded-leaf", "hero-offset-totem", "pinwheel-block-blunt", "offset-capsule-blunt"],
      palettes: [palettes[1], palettes[6], palettes[13], palettes[3], palettes[5], palettes[14], palettes[16]],
    },
    {
      name: "ui-design",
      match: /(^|\s)(ui)(\s|$)|interface|app design|界面|界面设计|ui设计|ui 设计|组件|设计系统|移动端|web app/i,
      variants: ["hero-arched-window", "hero-soft-monogram", "hero-orbit-arch", "hero-dome-slice", "hero-ribbon-gate", "quadrant-blunt", "window-arch-blunt"],
      palettes: [palettes[1], palettes[0], palettes[10], palettes[17], palettes[3], palettes[6], palettes[15]],
    },
    {
      name: "japanese-web",
      match: /(japanese|japan|日系|日本|和风|网站设计|网页设计|web design|website design)/i,
      variants: ["hero-arched-window", "hero-dome-slice", "hero-folded-leaf", "hero-crescent-bite", "hero-orbit-arch", "window-arch-blunt", "half-disc-stack-blunt"],
      palettes: [palettes[0], palettes[10], palettes[12], palettes[3], palettes[4], palettes[8], palettes[17]],
    },
    {
      name: "user-research",
      match: /(user research|ux research|用户调研|用户研究|访谈|可用性|问卷|洞察|体验研究)/i,
      variants: ["hero-orbit-arch", "hero-arched-window", "hero-soft-monogram", "hero-dome-slice", "hero-folded-leaf", "circle-gate-blunt", "column-bridge-blunt"],
      palettes: [palettes[0], palettes[10], palettes[17], palettes[1], palettes[3], palettes[6], palettes[12]],
    },
    {
      name: "market-research",
      match: /(market research|market|市场调研|市场研究|竞品|行业研究|趋势|商业分析|消费者研究)/i,
      variants: ["hero-ribbon-gate", "hero-offset-totem", "hero-orbit-arch", "hero-dome-slice", "hero-soft-monogram", "split-disc-blunt", "arc-ladder-blunt"],
      palettes: [palettes[2], palettes[9], palettes[5], palettes[11], palettes[1], palettes[6], palettes[16]],
    },
    {
      name: "brand",
      match: /(brand|branding|logo|identity|visual identity|品牌|标志|logo|vi|视觉识别|品牌设计)/i,
      variants: ["hero-crescent-bite", "hero-folded-leaf", "hero-soft-monogram", "hero-dome-slice", "hero-arched-window", "hero-orbit-arch", "hero-ribbon-gate"],
      palettes: [palettes[3], palettes[12], palettes[14], palettes[1], palettes[0], palettes[4], palettes[8]],
    },
    {
      name: "ecommerce",
      match: /(amazon|亚马逊|详情页|电商|商品|listing|shop|store|卖点|转化|主图)/i,
      variants: ["hero-offset-totem", "hero-ribbon-gate", "hero-dome-slice", "hero-arched-window", "hero-soft-monogram", "tabbed-block-blunt", "side-gate-blunt"],
      palettes: [palettes[5], palettes[11], palettes[16], palettes[2], palettes[9], palettes[4], palettes[8]],
    },
    {
      name: "data",
      match: /(data|dashboard|analytics|metric|chart|数据|看板|分析|报表|指标|图表)/i,
      variants: ["hero-orbit-arch", "hero-soft-monogram", "hero-arched-window", "hero-dome-slice", "hero-ribbon-gate", "bar-circle-blunt", "split-disc-blunt"],
      palettes: [palettes[1], palettes[6], palettes[13], palettes[0], palettes[10], palettes[3], palettes[17]],
    },
    {
      name: "writing",
      match: /(write|writing|copy|doc|content|文案|写作|改写|润色|内容|文章|简历)/i,
      variants: ["hero-arched-window", "hero-dome-slice", "hero-folded-leaf", "hero-soft-monogram", "hero-crescent-bite", "window-arch-blunt", "half-disc-stack-blunt"],
      palettes: [palettes[3], palettes[12], palettes[14], palettes[4], palettes[8], palettes[0], palettes[17]],
    },
    {
      name: "technical",
      match: /(code|dev|api|agent|automation|plugin|tool|代码|开发|自动化|插件|工具|工作流|智能体)/i,
      variants: ["hero-ribbon-gate", "hero-offset-totem", "hero-orbit-arch", "hero-soft-monogram", "hero-dome-slice", "tabbed-block-blunt", "notched-column-blunt"],
      palettes: [palettes[1], palettes[6], palettes[10], palettes[0], palettes[3], palettes[13], palettes[15]],
    },
  ];

  return profiles.find((profile) => profile.match.test(source)) || safeDefault;
}

function normalizeBrief(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function createSeededRandom(seedValue) {
  let h = 1779033703 ^ String(seedValue).length;
  for (let i = 0; i < String(seedValue).length; i += 1) {
    h = Math.imul(h ^ String(seedValue).charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function random() {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
