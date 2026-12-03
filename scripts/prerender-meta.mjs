import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const SITE = "https://www.quietlyspoken.app";
const DIST = "dist";

// Keep these in sync with usePageMeta calls in the page components.
const routes = [
  {
    path: "/",
    title: "Quietly Spoken | ASMR Audio Cleanup in Your Browser",
    description:
      "Remove fridge hum, mouth clicks, and room hiss from ASMR audio and video without losing the whisper. Runs locally in your browser, so nothing is uploaded.",
  },
  {
    path: "/studio",
    title: "Studio: Clean ASMR Audio and Video | Quietly Spoken",
    description: "Drop in a camera video, remove hum, mouth clicks, and hiss, then export a clean MP4 or WAV. Your files never leave your browser.",
  },
];

const escape = (s) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function setContent(html, selector, value) {
  const re = new RegExp(`(<meta\\s+${selector}\\s+content=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`Missing meta tag: ${selector}`);
  return html.replace(re, `$1${escape(value)}$2`);
}

const base = readFileSync(join(DIST, "index.html"), "utf8");

for (const route of routes) {
  const url = `${SITE}${route.path === "/" ? "/" : route.path}`;
  let html = base;

  if (!/<title>[^<]*<\/title>/.test(html)) throw new Error("Missing <title>");
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escape(route.title)}</title>`);

  html = setContent(html, `name="description"`, route.description);
  html = setContent(html, `property="og:title"`, route.title);
  html = setContent(html, `property="og:description"`, route.description);
  html = setContent(html, `property="og:url"`, url);
  html = setContent(html, `name="twitter:title"`, route.title);
  html = setContent(html, `name="twitter:description"`, route.description);

  const outDir = route.path === "/" ? DIST : join(DIST, route.path);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), html);
  console.log(`Wrote ${join(outDir, "index.html")}`);
}
