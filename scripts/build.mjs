import { execFileSync } from "node:child_process";
import { rm, mkdir } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
execFileSync(process.platform === "win32" ? "tsc.cmd" : "tsc", ["--project", "tsconfig.build.json"], { stdio: "inherit" });
console.log("Lucy Lock ES module build written to dist/");
