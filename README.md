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
npx remotion render
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

## Tự động tạo và xuất video (macOS)

Video `DailyVideo` lấy nội dung từ `content/daily.json` và được xuất ra `out/daily-YYYY-MM-DD.mp4`.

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

Để lấy nội dung từ API, Google Sheet hoặc AI, hãy tạo bước ghi `content/daily.json` trước khi render. Việc đăng video lên YouTube, Drive... chưa được tích hợp.

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
