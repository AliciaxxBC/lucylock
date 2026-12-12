import { build } from "esbuild";
import { rm, mkdir } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });

await build({
  entryPoints: ["src/index.ts"],
  outfile: "dist/bundle.js",
  bundle: true,
  platform: "browser",
  format: "iife",
  target: ["es2022"],
  loader: { ".svg": "dataurl" },
  sourcemap: true,
  legalComments: "none",
  logLevel: "info"
});

console.log("Lucy Lock browser bundle written to dist/bundle.js");
