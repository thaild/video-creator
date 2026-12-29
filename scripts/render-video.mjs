// Render một video: node scripts/render-video.mjs data/videos/<tên>.json
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [file] = process.argv.slice(2);
if (!file) {
  console.error("Dùng: node scripts/render-video.mjs data/videos/<tên>.json");
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const props = path.resolve(file);
const output = `out/${path.parse(props).name}.mp4`;
const chrome =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const args = [
  "node_modules/@remotion/cli/remotion-cli.js",
  "render",
  "SlideshowVideo",
  output,
  `--props=${props}`,
];
if (existsSync(chrome)) {
  args.push(
    `--browser-executable=${chrome}`,
    "--chrome-mode=chrome-for-testing",
  );
}
if (process.env.LOW_MEMORY === "1") {
  args.push("--concurrency=1", "--disallow-parallel-encoding");
}
execFileSync(process.execPath, args, { cwd: root, stdio: "inherit" });
