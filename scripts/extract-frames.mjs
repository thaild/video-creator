// Tách frame mẫu: node scripts/extract-frames.mjs <video> [tên]
// Kết quả: data/<tên>/ref_frames/ (ảnh frame_XXXX.jpg và meta.json)
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [video, givenName] = process.argv.slice(2);
if (!video) {
  console.error("Dùng: node scripts/extract-frames.mjs <video> [tên]");
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const input = path.resolve(video);
const name = (givenName ?? path.parse(input).name)
  .toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, "-");
const folder = path.join(root, "data", name);
const frames = path.join(folder, "ref_frames");
const cli = path.join(root, "node_modules/@remotion/cli/remotion-cli.js");

const run = (tool, args) =>
  execFileSync(process.execPath, [cli, tool, "-v", "error", ...args], {
    cwd: root,
    maxBuffer: 1 << 28,
  });

const info = JSON.parse(
  run("ffprobe", [
    "-show_entries",
    "stream=codec_type,width,height,r_frame_rate:format=duration",
    "-of",
    "json",
    input,
  ]),
);
const stream = info.streams.find((s) => s.codec_type === "video");
const [num, den] = stream.r_frame_rate.split("/").map(Number);

// Ảnh thu nhỏ của mọi frame để dò điểm chuyển cảnh
const temp = mkdtempSync(path.join(tmpdir(), "frames-"));
const W = 36;
const H = 64;
run("ffmpeg", [
  "-i",
  input,
  "-vf",
  `scale=${W}:${H}`,
  "-pix_fmt",
  "rgb24",
  "-c:v",
  "rawvideo",
  "-f",
  "image2",
  path.join(temp, "%05d.raw"),
]);
const files = readdirSync(temp).sort();
const cuts = [];
let previous;
files.forEach((file, i) => {
  const pixels = readFileSync(path.join(temp, file));
  if (previous) {
    let sum = 0;
    for (let p = 0; p < pixels.length; p++) {
      sum += Math.abs(pixels[p] - previous[p]);
    }
    if (sum / pixels.length > 12) cuts.push(i);
  }
  previous = pixels;
});
rmSync(temp, { recursive: true, force: true });

// Lưu 5 frame mỗi giây và frame ngay trước, ngay sau mỗi điểm cắt
const full = mkdtempSync(path.join(tmpdir(), "full-"));
run("ffmpeg", ["-i", input, "-q:v", "3", path.join(full, "%05d.jpg")]);
const fps = num / den;
const step = Math.max(1, Math.round(fps / 5));
const keep = new Set([...cuts, ...cuts.map((c) => c - 1), files.length - 1]);
for (let i = 0; i < files.length; i += step) keep.add(i);

rmSync(frames, { recursive: true, force: true });
mkdirSync(frames, { recursive: true });
for (const i of keep) {
  copyFileSync(
    path.join(full, `${String(i + 1).padStart(5, "0")}.jpg`),
    path.join(frames, `frame_${String(i).padStart(4, "0")}.jpg`),
  );
}
rmSync(full, { recursive: true, force: true });
copyFileSync(input, path.join(folder, `source${path.extname(input)}`));

const starts = [0, ...cuts];
writeFileSync(
  path.join(frames, "meta.json"),
  JSON.stringify(
    {
      source: path.basename(input),
      width: stream.width,
      height: stream.height,
      fps,
      totalFrames: files.length,
      duration: Number(info.format.duration),
      hasAudio: info.streams.some((s) => s.codec_type === "audio"),
      scenes: starts.map((from, i) => ({
        from,
        durationInFrames: (starts[i + 1] ?? files.length) - from,
      })),
    },
    null,
    2,
  ) + "\n",
);
console.log(`data/${name}/ref_frames: ${keep.size} ảnh, ${starts.length} cảnh`);
