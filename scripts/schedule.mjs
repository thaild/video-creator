// Cài hoặc gỡ lịch launchd: node scripts/schedule.mjs install [HH:MM] | remove | print [HH:MM]
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LABEL = "local.video-creator.daily";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const plistPath = path.join(
  homedir(),
  "Library/LaunchAgents",
  `${LABEL}.plist`,
);
const domain = `gui/${process.getuid()}`;
const [command, time = "08:00"] = process.argv.slice(2);

const escape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const buildPlist = () => {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) {
    throw new Error(`Giờ không hợp lệ: ${time} (dùng HH:MM)`);
  }
  const log = escape(path.join(root, "logs/render.log"));
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${escape(process.execPath)}</string>
    <string>${escape(path.join(root, "scripts/render-daily.mjs"))}</string>
  </array>
  <key>StartCalendarInterval</key>
  <dict>
    <key>Hour</key><integer>${Number(match[1])}</integer>
    <key>Minute</key><integer>${Number(match[2])}</integer>
  </dict>
  <key>StandardOutPath</key><string>${log}</string>
  <key>StandardErrorPath</key><string>${log}</string>
</dict>
</plist>
`;
};

const unload = () => {
  try {
    execFileSync("launchctl", ["bootout", `${domain}/${LABEL}`], {
      stdio: "ignore",
    });
  } catch {
    // Lịch chưa được nạp
  }
};

if (command === "print") {
  process.stdout.write(buildPlist());
} else if (command === "install") {
  const plist = buildPlist();
  mkdirSync(path.join(root, "logs"), { recursive: true });
  mkdirSync(path.dirname(plistPath), { recursive: true });
  writeFileSync(plistPath, plist);
  unload();
  execFileSync("launchctl", ["bootstrap", domain, plistPath], {
    stdio: "inherit",
  });
  console.log(`Đã đặt lịch render hằng ngày lúc ${time}`);
} else if (command === "remove") {
  unload();
  rmSync(plistPath, { force: true });
  console.log("Đã gỡ lịch");
} else {
  console.error("Dùng: schedule.mjs install [HH:MM] | remove | print [HH:MM]");
  process.exitCode = 1;
}
