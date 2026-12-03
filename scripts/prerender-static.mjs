import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PORT = 4173;
const URL = `http://localhost:${PORT}/`;
const OUT = join("dist", "index.html");
const PLACEHOLDER = '<div id="root"></div>';

const server = spawn(
  "npx",
  ["vite", "preview", "--port", String(PORT), "--strictPort"],
  { stdio: "ignore" }
);

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(URL);
      if (res.ok) return;
    } catch {
      // Not up yet
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("vite preview did not start");
}

try {
  await waitForServer();

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.waitForSelector("#root > *");
  const rendered = await page.evaluate(() => document.getElementById("root").innerHTML);
  await browser.close();

  const base = readFileSync(OUT, "utf8");
  if (!base.includes(PLACEHOLDER)) {
    throw new Error(`Could not find ${PLACEHOLDER} in ${OUT}`);
  }

  writeFileSync(OUT, base.replace(PLACEHOLDER, `<div id="root">${rendered}</div>`));
  console.log(`Prerendered / into ${OUT}`);
} finally {
  server.kill();
}
