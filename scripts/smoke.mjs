/** Run the Lucy runtime, optionally alongside another mod runtime in one page context. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import chalk from "chalk";

const primary = path.resolve("dist/main.js");
const paths = [primary, ...process.argv.slice(2).map((p) => path.resolve(p))];
const codes = paths.map((file) => {
    if (!fs.existsSync(file)) throw new Error(`Runtime bundle not found: ${file}`);
    return { file, code: fs.readFileSync(file, "utf8") };
});
const errors = [];
const noop = () => undefined;

const sandbox = {
    console: { log: noop, info: noop, debug: noop, warn: noop, error: (...args) => errors.push(args.map(String).join(" ")) },
    setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask,
    TextEncoder, TextDecoder, URL, URLSearchParams, crypto, atob, btoa, structuredClone,
    alert: (message) => errors.push(`alert: ${message}`),
    performance: { now: () => 0 },
    ImportBondageCollege: noop,
    GameVersion: "R134",
    GameKeyDown: noop,
    ChatRoomRegisterMessageHandler: noop,
    ServerAccountBeep: noop,
    CommonGetFontName: () => "Arial",
    ServerIsLoggedInAsync: () => new Promise(noop),
    ServerSend: noop,
    document: {
        head: { appendChild: noop },
        body: { append: noop },
        documentElement: { style: { setProperty: noop } },
        getElementById: () => null,
        createElement: () => ({ style: {}, dataset: {}, classList: { add: noop }, setAttribute: noop, append: noop, appendChild: noop, remove: noop })
    }
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
const context = vm.createContext(sandbox);

try {
    for (const entry of codes) vm.runInContext(entry.code, context, { filename: path.basename(entry.file) });
    await new Promise((resolve) => setTimeout(resolve, 150));
} catch (error) {
    errors.push(`uncaught ${error?.name ?? "error"}: ${String(error?.message ?? error).slice(0, 400)}`);
}

const mods = sandbox.bcModSdk?.getModsInfo?.() ?? [];
const count = (name) => mods.filter((mod) => mod.name === name).length;
if (count("Lucy Lock") !== 1) errors.push(`Lucy Lock registration count was ${count("Lucy Lock")} (registered: ${JSON.stringify(mods)})`);
if (codes.length > 1 && count("Divine Padlock") !== 1) errors.push(`Divine Padlock registration count was ${count("Divine Padlock")} (registered: ${JSON.stringify(mods)})`);

if (errors.length > 0) {
    console.error(chalk.red("Runtime smoke test failed:"));
    for (const error of errors) console.error(chalk.red(`  - ${error}`));
    process.exit(1);
}
console.log(chalk.green(codes.length > 1
    ? "Paired runtime smoke test passed: Lucy Lock and Divine Padlock registered in the same page context."
    : "Runtime smoke test passed: Lucy Lock registered with the mod SDK."));
