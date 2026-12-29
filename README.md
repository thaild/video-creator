# Remotion video

<p align="center">
  <a href="https://github.com/remotion-dev/logo">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-dark.apng">
      <img alt="Animated Remotion Logo" src="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-light.gif">
    </picture>
  </a>
</p>

Welcome to your Remotion project!

## Cấu trúc thư mục

```
src/compositions/   template video (DailyVideo, SlideshowVideo)
scripts/            tách frame, render, đặt lịch
data/               dữ liệu: daily.json, video mẫu, ảnh, JSON từng video
out/                video đã render (không đưa vào git)
```

## Commands

**Install Dependencies**

```console
npm i --loglevel=error
```

**Start Preview**

```console
npm run dev
```

**Render video**

```console
npm run render:daily
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

## Tự động tạo và xuất video (macOS)

Video `DailyVideo` lấy nội dung từ `data/daily.json` và được xuất ra `out/daily-YYYY-MM-DD.mp4`.

### Yêu cầu

- Node.js (xem `engines` trong `package.json`) và đã chạy `npm i`
- Google Chrome. Nếu cài ở chỗ khác, đặt biến `CHROME_PATH` khi chạy tay. Không tìm thấy Chrome thì Remotion tự tải Chrome Headless Shell.

### 1. Sửa nội dung

```json
{
  "title": "Bản tin hôm nay",
  "lines": ["Dòng 1", "Dòng 2"]
}
```

Phần mở đầu dài 2 giây, mỗi dòng 3 giây. Ngày được điền tự động.

### 2. Chạy thử

```console
npm run render:daily
```

### 3. Đặt lịch

```console
npm run schedule:install            # hằng ngày lúc 08:00
npm run schedule:install -- 18:30   # đổi giờ
npm run schedule:remove             # gỡ lịch
```

Lịch dùng `launchd`, file cấu hình nằm ở `~/Library/LaunchAgents/local.video-creator.daily.plist`.

Chạy ngay một lần để kiểm tra lịch:

```console
launchctl kickstart gui/$(id -u)/local.video-creator.daily
tail -f logs/render.log
```

### Lưu ý

- Máy đang ngủ đến giờ chạy: chạy bù khi máy thức. Máy tắt: bỏ qua lần đó.
- Cần đăng nhập vào tài khoản macOS thì lịch mới chạy.
- Sau khi đổi phiên bản Node (`nvm`) hoặc di chuyển thư mục project, chạy lại `npm run schedule:install`.
- Render lại trong cùng ngày sẽ ghi đè file của ngày đó.
- Lỗi được ghi vào `logs/render.log` và hiện thông báo trên macOS.

### Mở rộng

Để lấy nội dung từ API, Google Sheet hoặc AI, hãy tạo bước ghi `data/daily.json` trước khi render. Việc đăng video lên YouTube, Drive... chưa được tích hợp.

## Cài đặt trên VPS (Ubuntu, 2 CPU, 2 GB RAM)

Dành cho Ubuntu 22.04 hoặc 24.04, x64 hoặc arm64 (Remotion cần glibc 2.35 trở lên, không hỗ trợ Alpine). Trên Linux dùng `cron`, không dùng `npm run schedule:install` (chỉ dành cho macOS).

### 1. Tạo swap 2 GB

Giúp render không bị dừng vì hết RAM. Bỏ qua nếu `swapon --show` đã có swap.

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### 2. Cài thư viện hệ thống, font và Node.js 22

Ubuntu 24.04:

```bash
sudo apt update
sudo apt install -y git curl libnss3 libdbus-1-3 libatk1.0-0 libasound2t64 libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libgbm-dev libcups2 libcairo2 libpango-1.0-0 libatk-bridge2.0-0 fonts-noto-core fonts-noto-color-emoji
```

Ubuntu 22.04: dùng lệnh trên nhưng thay `libasound2t64` bằng `libasound2`.

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

Font trên VPS khác trên Mac nên chữ có thể hiển thị hơi khác.

### 3. Lấy mã nguồn và cài đặt

```bash
git clone https://github.com/thaild/video-creator.git
cd video-creator
npm ci
npx remotion browser ensure   # tải Chrome Headless Shell
```

Repo ở chế độ private thì cần SSH key hoặc token để clone. Chạy lại `browser ensure` sau mỗi lần cài lại `node_modules`.

### 4. Render thử

```bash
LOW_MEMORY=1 npm run render:daily
```

`LOW_MEMORY=1` render từng khung hình một (`--concurrency=1`) và không encode song song: chậm hơn nhưng tốn ít RAM hơn. Theo dõi RAM bằng `free -h` ở cửa sổ khác.

### 5. Đặt lịch bằng cron

Đặt múi giờ (cron chạy theo giờ của server):

```bash
sudo timedatectl set-timezone Asia/Ho_Chi_Minh
sudo systemctl restart cron
mkdir -p logs
crontab -e
```

Thêm dòng sau để chạy lúc 08:00 hằng ngày. Sửa `/home/USER/video-creator` thành đường dẫn thật:

```cron
0 8 * * * cd /home/USER/video-creator && LOW_MEMORY=1 flock -n /tmp/video-render.lock timeout 30m /usr/bin/node scripts/render-daily.mjs >> logs/render.log 2>&1
```

`flock` chặn hai lần render chạy chồng nhau, `timeout` dừng lần render bị treo quá 30 phút.

### 6. Vận hành

- Xem log: `tail -n 50 logs/render.log`
- Lấy video về máy: `scp USER@SERVER:video-creator/out/daily-YYYY-MM-DD.mp4 .`
- Video cũ không tự xoá, kiểm tra dung lượng bằng `du -sh out`.
- Lỗi chỉ được ghi vào log, server không gửi thông báo.
- `data/daily.json` được git theo dõi: nếu sửa trực tiếp trên server, `git pull` có thể báo xung đột.
- Không nên chạy Remotion Studio (`npm run dev`) trên VPS 2 GB; chỉnh giao diện ở máy cá nhân.

## Tạo video theo video mẫu

```
data/
  <tên-video-mẫu>/source.mp4      video mẫu
  <tên-video-mẫu>/ref_frames/     frame và meta.json để Claude phân tích
  images/<yyyymmdd>/              ảnh đầu vào
  videos/<yyyymmdd>_video.json    nội dung từng video
```

1. Tách frame: `npm run frames -- duong/dan/video.mp4`
2. Trong Claude Code, yêu cầu: "Dùng skill video-cloner, phân tích data/<tên>/ref_frames/ và tạo video từ ảnh trong data/images/<yyyymmdd>/"
3. Render: `npm run render:video -- data/videos/<yyyymmdd>_video.json`, kết quả ở `out/<yyyymmdd>_video.mp4`

Hiệu ứng kiểu TikTok (tuỳ chọn): thêm `"bpm"` để ảnh nảy theo beat, và `"effect"` cho từng cảnh là `"punch"`, `"shake"` hoặc `"flash"`. Thời lượng cảnh nên là bội số của số frame mỗi beat (fps × 60 / BPM). Xem `data/videos/20261229_beat_video.json`.

Đường dẫn ảnh và nhạc trong JSON tính từ thư mục `data/`. Đặt `"audio"` thành đường dẫn file (ví dụ `"download/source.mp4"`) để có nhạc; chỉ dùng nhạc bạn có quyền sử dụng. Font được tải từ Google Fonts khi render nên cần có mạng.

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
