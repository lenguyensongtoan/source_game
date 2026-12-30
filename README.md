# DeAI · Một năm cùng nhau

Trong [lịch trình](src/data/agenda.json), bấm **Quiz tại bàn** lúc 19:20 để mở [Quiz.com](https://quiz.com/) trong tab mới. Màn chào mừng có thể chiếu trực tiếp ba hạng đầu của cuộc đua vịt.

| Phím tắt | Màn hình |
| --- | --- |
| Shift + F1 | Chào mừng |
| Shift + F2 | Lịch trình từ 18:00 đến 22:00 |
| Shift + F3 | Video tổng kết |
| Shift + F4 | Chọn hoặc chỉnh vùng Top 3 trên màn chào mừng |
| Shift + F6 | Dừng chia sẻ và gỡ bảng Top 3 |

Bấm **Video** hoặc **Shift + F3** để mở màn hình chờ. Khi có hiệu lệnh, bấm **Phát video** để bắt đầu [phim tổng kết V4](public/videos/deai-2026-web.mp4) có âm thanh. Phim dài 6 phút 26 giây trong khung 18:33–18:41. Hết phim, trang tự về Chào mừng. Chuyển sang mục khác sẽ dừng phim và đưa về đầu. Khi mở lại mục Video, màn hình chờ sẽ hiện lại.

Trang dùng bản MP4 đã nén để triển khai trên Vercel. Bản gốc `DeAI_2026_Mot-nam-co-nhau_V4.mp4` chỉ lưu trên máy và được loại khỏi Git cùng gói tải lên Vercel. Người có quyền truy cập trang có thể tải bản trình chiếu.

Nhấn nút toàn màn hình để ẩn thanh điều hướng. Di chuột lên mép trên để hiện lại hoặc nhấn Esc để thoát.

## Luật chơi

Bấm **Luật chơi** trên thanh điều hướng để mở [trang luật chơi](http://localhost:3000/game) trong tab mới. Chọn tên trò hoặc dùng phím **←** và **→** để chuyển giữa Bingo, Đua vịt, Quiz tại bàn, Hát tiếp nào! và Đoán chữ. Có thể mở thẳng từng trò bằng địa chỉ trên thanh trình duyệt, ví dụ `/game#quiz`.

- **Bingo** dùng thẻ mẫu số 01. Chọn **Hàng ngang**, **Hàng dọc** hoặc **Đường chéo** để minh họa 5 ô thắng. Nếu nhiều người cùng thắng một lượt và chỉ có một phần quà, MC bốc thăm giữa những người có đường thắng hợp lệ.
- **Quiz tại bàn** mở Quiz.com để MC tạo phòng và chiếu mã QR của phiên chơi. Mỗi người tham gia bằng điện thoại riêng. Ba người cao điểm nhất nhận quà.
- **Đoán chữ** có 3 đội, mỗi đội 2 người. Đội đoán đúng nhiều từ nhất thắng.

## Hát tiếp nào!

Trong Lịch trình, bấm **Trao giải đua vịt & đố nhạc** lúc 20:00 hoặc mở trực tiếp [Hát tiếp nào!](https://source-game-kohl.vercel.app/hat-tiep). Chọn **Bắt đầu** hoặc **Trộn bài và chơi**. Mỗi dấu hỏi thay cho một từ. Người chơi hát trọn câu, MC nghe và chấm điểm. Game không thu âm.

- **Space** bắt đầu, hiện đáp án rồi chuyển câu. Phần bị che hiện màu vàng khi mở đáp án.
- **G** bật hoặc tắt gợi ý tên bài và ca sĩ. **←** và **→** chuyển câu. **Chọn câu** mở bảng số.
- **Đếm giờ** chạy 15 giây, có thể tạm dừng. Hết giờ, MC vẫn chủ động mở đáp án.
- **♫ Nhạc nền** phát nhạc chung từ `public/sounds/gaming.mp3` trong 45 giây, độc lập với đếm giờ. Nhấn lại để tạm dừng hoặc tiếp tục. **↺** phát lại đoạn đó. Mở đáp án vẫn giữ nhạc, chuyển câu sẽ dừng nhạc.

Trước khi chiếu, mở **♫ Nhạc** để chọn 30, 45, 60 giây hoặc cả bài. MC có thể chọn bản beat riêng cho từng câu và đặt giây bắt đầu. Khi đã gắn tệp, bấm **♫ Phát bài** trong câu tương ứng. Để ghép hàng loạt, đặt tên theo tên bài hoặc số thứ tự ban đầu như `01.mp3`, `02.mp3`. Trộn câu vẫn giữ đúng tệp theo bài. Tệp phát trên máy của MC, không gửi lên máy chủ. Tải lại trang hoặc đóng tab sẽ xóa các lựa chọn này.

20 bài được chọn từ [bảng xếp hạng Spotify Việt Nam do Kworb tổng hợp](https://kworb.net/spotify/country/vn_daily.html) ngày 26/12/2026. [Dữ liệu trò chơi](src/data/hat-tiep.json) ghi thứ hạng ngày đó và liên kết nguồn lời cho từng bài. Trong trường `line`, đặt 2–3 từ cần che trong một cặp ngoặc vuông và dùng `\n` để ngắt dòng.

## Chiếu Top 3 đua vịt

1. Mở [Random Duck Race](https://randomduckrace.com/vi/) trong một tab Chrome riêng trên máy tính. Khi đua, giữ bảng xếp hạng của game ở vị trí đầu danh sách.
2. Tại **Chào mừng**, nhấn **Shift + F4** hoặc biểu tượng bục xếp hạng. Bấm **Chọn tab game** và chỉ chia sẻ tab đua vịt. Trình duyệt sẽ yêu cầu cấp quyền. Bản xem trước hiện cả tab trong lúc chọn vùng.
3. Kéo khoanh đúng ba dòng đầu, gồm thứ hạng và tên. Bấm **Hiện Top 3**. Vùng hình ảnh này cập nhật theo tab game ở góc trên bên phải, giờ tiệc nằm bên dưới. Trang không thu âm, ghi hình ra tệp hay gửi hình ảnh đến máy chủ.
4. Tránh cuộn, đổi mức thu phóng hoặc chuyển trang trên tab đang chia sẻ. Nếu bố cục game thay đổi, nhấn **Shift + F4** và khoanh lại. Bảng tạm ẩn khi chuyển qua Lịch trình hoặc Video. Bấm **Shift + F6** hoặc dừng chia sẻ trong Chrome khi kết thúc.

## Chạy ứng dụng

Dùng Node.js 22.18+ hoặc 24. Cài đặt bằng `npm ci`, sau đó chạy `npm run dev` và mở [màn chiếu](http://localhost:3000).

Để kiểm tra và chạy bản production, dùng `npm test`, `npm run lint`, `npm run build` rồi `npm start`.
