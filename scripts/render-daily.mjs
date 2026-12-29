// Đọc content/daily.json và render ra out/daily-YYYY-MM-DD.mp4
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const chrome =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

try {
  const content = JSON.parse(readFileSync("content/daily.json", "utf8"));
  if (
    typeof content.title !== "string" ||
    !Array.isArray(content.lines) ||
    content.lines.length === 0 ||
    !content.lines.every((line) => typeof line === "string")
  ) {
    throw new Error(
      'content/daily.json cần "title" (chuỗi) và "lines" (mảng chuỗi, không rỗng)',
    );
  }

  const now = new Date();
  const day = now.toLocaleDateString("en-CA"); // YYYY-MM-DD, giờ địa phương
  const output = `out/daily-${day}.mp4`;

  mkdirSync("out", { recursive: true });
  writeFileSync(
    "out/props.json",
    JSON.stringify({ ...content, date: now.toLocaleDateString("vi-VN") }),
  );

  const args = [
    "node_modules/@remotion/cli/remotion-cli.js",
    "render",
    "DailyVideo",
    output,
    "--props=out/props.json",
  ];
  if (existsSync(chrome)) {
    args.push(
      `--browser-executable=${chrome}`,
      "--chrome-mode=chrome-for-testing",
    );
  }

  // Cho máy ít RAM: render từng khung hình và không encode song song
  if (process.env.LOW_MEMORY === "1") {
    args.push("--concurrency=1", "--disallow-parallel-encoding");
  }

  console.log(`[${now.toISOString()}] Bắt đầu render ${output}`);
  execFileSync(process.execPath, args, { stdio: "inherit" });
  console.log(`[${new Date().toISOString()}] Xong: ${output}`);
} catch (error) {
  console.error(`[${new Date().toISOString()}] Lỗi: ${error.message}`);
  if (process.platform === "darwin") {
    execFileSync("osascript", [
      "-e",
      'display notification "Xem logs/render.log" with title "Render video thất bại"',
    ]);
  }
  process.exitCode = 1;
}
