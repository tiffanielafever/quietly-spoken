import * as esbuild from "esbuild";
import { loadEnv } from "vite";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";

const OUT = join("dist", "index.html");
const TMP = join("dist-ssr");
const ENTRY_OUT = join(TMP, "entry-server.cjs");
const PLACEHOLDER = '<div id="root"></div>';

// Reads VITE_* values from .env files and from Vercel's environment variables
const env = {
  ...loadEnv("production", process.cwd(), "VITE_"),
  ...Object.fromEntries(
    Object.entries(process.env).filter(([k]) => k.startsWith("VITE_"))
  ),
};
const missing = ["VITE_SUPABASE_URL", "VITE_SUPABASE_ANON_KEY"].filter((k) => !env[k]);
console.log("VITE keys found at build:", Object.keys(env).sort().join(", ") || "(none)");
if (missing.length) throw new Error(`Missing build variables: ${missing.join(", ")}`);
const define = {
  "import.meta.env.MODE": "production",
  "import.meta.env.PROD": "true",
  "import.meta.env.DEV": "false",
  "import.meta.env.SSR": "true",
};
for (const [key, value] of Object.entries(env)) {
  define[`import.meta.env.${key}`] = JSON.stringify(value);
}

await esbuild.build({
  entryPoints: ["src/entry-server.tsx"],
  bundle: true,
  platform: "node",
  format: "cjs",
  jsx: "automatic",
  outfile: ENTRY_OUT,
  define,
  loader: { ".css": "empty" },
  logLevel: "warning",
});

try {
  const require = createRequire(import.meta.url);
  const { render } = require(join(process.cwd(), ENTRY_OUT));
  const rendered = render("/");

  const base = readFileSync(OUT, "utf8");
  if (!base.includes(PLACEHOLDER)) {
    throw new Error(`Could not find ${PLACEHOLDER} in ${OUT}`);
  }

  writeFileSync(OUT, base.replace(PLACEHOLDER, `<div id="root">${rendered}</div>`));
  console.log(`Prerendered / into ${OUT}`);
} finally {
  rmSync(TMP, { recursive: true, force: true });
}
