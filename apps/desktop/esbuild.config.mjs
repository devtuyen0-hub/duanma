import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

const distDir = path.resolve("dist");
fs.mkdirSync(distDir, { recursive: true });
fs.copyFileSync(path.resolve("renderer.html"), path.join(distDir, "renderer.html"));

await Promise.all([
  build({
    entryPoints: ["src/main.ts"],
    outfile: "dist/main.cjs",
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node20",
    external: ["electron"],
  }),
  build({
    entryPoints: ["src/preload.ts"],
    outfile: "dist/preload.cjs",
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node20",
    external: ["electron"],
  }),
  build({
    entryPoints: ["src/renderer.ts"],
    outfile: "dist/renderer.js",
    bundle: true,
    platform: "browser",
    format: "iife",
    target: "chrome130",
  }),
]);

console.log("Built @mochimate/desktop -> dist/{main.cjs,preload.cjs,renderer.js}");
