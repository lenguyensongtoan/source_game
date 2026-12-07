# Year End Party 2026

Ứng dụng Next.js để MC điều khiển màn hình sân khấu trong tiệc cuối năm. Từ trang chủ, MC có thể mở lịch chương trình, chọn trò chơi, quay thưởng và phát âm thanh bằng phím tắt.

## Chạy trên máy

Cài Node.js từ 20.9.0 trở lên và chạy các lệnh sau trong thư mục project. Lệnh cài đặt dùng `--legacy-peer-deps` vì thư viện vòng quay khai báo React 18, còn project dùng React 19.

```sh
npm ci --legacy-peer-deps
npm run dev
```

Mở [màn hình sân khấu](http://localhost:3000). Để quét mã QR, mở [trang check-in](http://localhost:3000/checkin) và cho phép trình duyệt dùng camera. Danh sách mã đã quét được lưu trong trình duyệt trên thiết bị check-in.

Để chạy bản production, dùng `npm run build` rồi `npm start`.

## Điều khiển sân khấu

| Phím trên trang chủ | Chức năng |
| --- | --- |
| `Shift + F1` | Về màn hình chào |
| `Shift + F2` | Mở lịch chương trình |
| `Shift + F3` | Chọn trò chơi |
| `Shift + F4` | Mở vòng quay may mắn |
| `Shift + F5` | Mở Memory Wall |

Nhấn `M` để phát nhạc mở màn, `C` để chào MC, `V` để phát tiếng vỗ tay và `G` để phát nhạc trò chơi. Phím `T` và `R` bật hai nhóm nhạc của chương trình, còn `E` bật nhạc lô tô. Nhấn lại cùng phím để dừng âm thanh tương ứng.

## Cập nhật nội dung

| Nội dung | Vị trí trong project |
| --- | --- |
| Lịch chương trình | [components/Agenda.tsx](components/Agenda.tsx) |
| Vua tiếng Việt | [Bộ câu hỏi](public/quiz/scramble.json) |
| Nhìn hình đoán tên | [Bộ câu hỏi](src/data/game2.json) và [thư mục ảnh](public/assets/game2/) |
| Guess the Logo | [components/GuessLogoGame.tsx](components/GuessLogoGame.tsx) |
| Liên kết Quiz bên ngoài | [components/MiniGameHub.tsx](components/MiniGameHub.tsx) |
| Nhạc và hiệu ứng âm thanh | [public/sounds/](public/sounds/) |
