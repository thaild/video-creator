---
name: video-cloner
description: Phân tích chuỗi frame video mẫu để trích xuất template chuyển động và sinh file JSON props cho Remotion.
---

Khi người dùng yêu cầu phân tích video mẫu và tạo video mới từ input:

0. **Tách frame**: nếu chưa có `data/<tên-video>/ref_frames/`, chạy `npm run frames -- <video>`.
1. **Đọc cấu trúc**: đọc `ref_frames/meta.json` và xem lần lượt các ảnh `ref_frames/frame_XXXX.jpg` (XXXX là số frame) để nhận diện:
   - Thời lượng từng cảnh (số frame theo FPS chuẩn).
   - Bố cục, bảng màu (mã HEX), cỡ chữ, vị trí xuất hiện.
   - Kiểu hiệu ứng (fade, slide, spring nảy, zoom, highlight chữ).
2. **Dựng/cập nhật component Remotion**: toàn bộ nội dung động (text, màu, đường dẫn ảnh/audio, thời lượng cảnh) nhận qua `props`, không hardcode. Template ảnh trượt cảnh có sẵn: `src/compositions/SlideshowVideo.tsx`.
3. **Sinh file props** `data/videos/yyyymmdd_video.json`: map input của người dùng vào cấu trúc cảnh đã phân tích. Không tự đổi nhịp điệu trừ khi nội dung mới dài hơn đáng kể.
4. **Kiểm tra**: chạy `npx remotion still` ở các mốc chuyển cảnh quan trọng để xác nhận chữ không tràn khung và không che nội dung ảnh.
5. **Render**: `npm run render:video -- data/videos/yyyymmdd_video.json` ra `out/yyyymmdd_video.mp4`.
