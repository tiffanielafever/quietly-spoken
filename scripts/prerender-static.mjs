import { build } from "vite";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const OUT = join("dist", "index.html");
const SSR_DIR = join("dist-ssr");
const PLACEHOLDER = '<div id="root"></div>';

await build({
  logLevel: "error",
  build: { ssr: "src/entry-server.tsx", outDir: SSR_DIR, emptyOutDir: true },
  ssr: { noExternal: true },
});

try {
  const { render } = await import(pathToFileURL(join(SSR_DIR, "entry-server.js")).href);
  const rendered = render("/");

  const base = readFileSync(OUT, "utf8");
  if (!base.includes(PLACEHOLDER)) {
    throw new Error(`Could not find ${PLACEHOLDER} in ${OUT}`);
  }

  writeFileSync(OUT, base.replace(PLACEHOLDER, `<div id="root">${rendered}</div>`));
  console.log(`Prerendered / into ${OUT}`);
} finally {
  rmSync(SSR_DIR, { recursive: true, force: true });
}
