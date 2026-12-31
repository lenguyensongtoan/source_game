# DeAI · Một năm cùng nhau

Phần **Trao giải cá nhân & Performance** bắt đầu lúc 19:30. Từ 19:50, bấm **Trò chơi giao lưu** trong [lịch trình](src/data/agenda.json) và nhập mã của menu **Luật chơi** để mở danh sách trò chơi. MC chủ động chọn thứ tự và thời lượng từng trò, công bố kết quả và trao giải ngay sau mỗi trò.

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

Bấm **Luật chơi** trên thanh điều hướng, nhập mật khẩu 4 số rồi nhấn **Enter** để mở trang trong tab mới. Mã chỉ được kiểm tra ở menu trên trình duyệt. Các đường dẫn trực tiếp vẫn mở được. Chọn tên trò hoặc dùng phím **←** và **→** để chuyển giữa Bingo, Quiz tại bàn, Nói tiếp nào!, Đoán chữ và Đua vịt.

- **Bingo** dùng thẻ mẫu số 01. Bấm **Bắt đầu Bingo** để phát lặp nhạc lô tô. MC có thể tạm dừng và tiếp tục nhạc. Chuyển sang trò khác sẽ dừng nhạc lô tô. Chọn **Hàng ngang**, **Hàng dọc** hoặc **Đường chéo** để minh họa 5 ô thắng. Nếu nhiều người cùng thắng một lượt và chỉ có một phần quà, MC bốc thăm giữa những người có đường thắng hợp lệ.
- **Quiz tại bàn** mở Quiz.com để MC tạo phòng và chiếu mã QR của phiên chơi. Mỗi người tham gia bằng điện thoại riêng. Ba người cao điểm nhất nhận quà.
- [**Đoán chữ**](http://localhost:3000/game#doan-chu) có 3 đội, mỗi đội 2 người và 3 phút cho 10 từ khóa. Người đoán quay lưng với màn hình. Người diễn nhìn từ khóa và chỉ dùng cử chỉ, nét mặt.

## Âm thanh khi chơi

**Nói tiếp nào!** và **Đoán chữ** tự phát lặp nhạc nền và tiếng tích tắc khi bắt đầu tính giờ. Dùng nút loa để tắt hoặc bật cả hai mà không làm gián đoạn đồng hồ. Tạm dừng hoặc hết giờ sẽ dừng âm thanh. Nếu trình duyệt chặn phát âm thanh, bấm nút thử lại.

## Điều khiển Đoán chữ

Chọn đội rồi bấm **Bắt đầu**. Mỗi đội nhận 4 câu dễ, 4 câu vừa và 2 câu khó từ [kho 300 từ khóa](src/data/doan-chu.json). Câu đầu luôn dễ và mỗi nửa lượt có một câu khó. Ba đội không trùng từ khóa.

- **Đúng +1** cộng 1 điểm, **Bỏ qua** không cộng điểm. Cả hai nút đều chuyển câu. **Hoàn tác** cho phép chấm lại câu gần nhất khi vẫn còn thời gian.
- **Tạm dừng** ẩn từ khóa và cho phép đổi đội. **Tiếp tục** hiện lại đúng từ đang chơi. Đồng hồ chuyển đỏ trong 10 giây cuối. Khi hết giờ hoặc hết 10 câu, chọn đội tiếp theo.
- Khi cả ba đội chơi xong, màn hình hiện điểm từng đội và đội thắng. Nếu bằng điểm cao nhất, các đội đồng hạng nhất. **Chơi ván mới** trộn lại đề và tránh 30 từ của ván vừa xong.
- **Đặt lại** xóa điểm, thời gian và bộ từ của riêng đội đang chọn. Chuyển mục luật chơi vẫn giữ đồng hồ chạy và tạm ngắt âm thanh của Đoán chữ cho đến khi quay lại. Tải lại trang sẽ xóa tiến độ cả ba đội.

## Nói tiếp nào!

Trong **Luật chơi**, chọn **Nói tiếp nào!** rồi bấm **Mở Nói tiếp nào!** hoặc mở trực tiếp [Nói tiếp nào!](http://localhost:3000/noi-tiep). Đường dẫn cũ `/hat-tiep` chuyển sang trò mới. Nhập tên 3 người chơi theo thứ tự thi hoặc giữ tên mặc định, rồi chọn **Trộn câu và bắt đầu**.

Mỗi người chơi riêng một lượt 15 câu liên tiếp, gồm 5 câu ca dao, 5 câu tục ngữ, 3 câu Đuổi hình bắt chữ và 2 câu Nhìn hình đoán ý. Trong 45 câu của ván không có câu trùng. Mỗi câu đúng được 1 điểm. Game xếp hạng theo tổng điểm, những người cùng đạt điểm cao nhất đồng hạng nhất.

- **Space** mở đáp án. MC nghe câu trả lời, nhấn **D** nếu đúng hoặc **S** nếu sai để chấm và chuyển câu. Với ca dao và tục ngữ có nhiều dị bản, MC quyết định chấp nhận cách nói tương đương.
- **←** quay lại chấm câu trước, kể cả ở màn chuyển lượt hoặc màn kết quả.
- Đồng hồ tự đếm 15 giây ngay khi bắt đầu lượt và mỗi khi sang câu mới. Bấm **Tạm dừng** hoặc **Tiếp tục** để điều khiển đồng hồ. Hết giờ, MC có thể bấm **Chạy lại** hoặc mở đáp án. Khi hiện đáp án trước khi hết giờ, tiếng tích tắc dừng và nhạc nền tiếp tục trong lúc chấm điểm.
- Sau mỗi lượt, nhấn **Bắt đầu lượt** hoặc **Space** khi người tiếp theo đã sẵn sàng. Chọn **Chơi ván mới** để giữ tên và trộn bộ câu khác.
- **Đuổi hình bắt chữ** có 2 tranh gợi ý gián tiếp và 1 tranh che ô trong mỗi lượt. Đoán trọn câu theo tranh. MC có thể mở tranh minh họa rõ hơn hoặc bỏ các ô che.
- **Nhìn hình đoán ý** có câu hỏi riêng cho từng ảnh cũ. Các bản sao của cùng một ảnh không xuất hiện chung trong một ván.

Kho câu hỏi gồm [40 câu ca dao và 70 câu tục ngữ](src/data/noi-tiep.json), [36 câu đố bằng tranh](src/data/duoi-hinh.json) và [23 câu hỏi ảnh](src/data/nhin-hinh.json). Đặt phần cần đoán của câu chữ trong ngoặc vuông. Câu hình dùng đáp án đầy đủ. [Ảnh dùng khi chơi](public/noi-tiep) gồm bản WebP của các ảnh cũ và [tranh tạo bằng ImageGen](docs/noi-tiep-prompts.md).

## Đua vịt và trao giải Top 3

Trong **Luật chơi**, chọn **Đua vịt** rồi bấm **Mở đường đua** để mở [Random Duck Race](https://randomduckrace.com/vi/) trong tab mới. MC kiểm tra tên người chơi, cho xuất phát rồi trao giải cho ba người về đích đầu tiên ngay sau cuộc đua.

Nếu muốn chiếu riêng Top 3 trên màn chào mừng trong lúc đua, làm theo các bước sau.

1. Dùng Chrome trên máy tính. Khi đua, giữ bảng xếp hạng của game ở vị trí đầu danh sách.
2. Tại **Chào mừng**, nhấn **Shift + F4** hoặc biểu tượng bục xếp hạng. Bấm **Chọn tab game** và chỉ chia sẻ tab đua vịt. Trình duyệt sẽ yêu cầu cấp quyền. Bản xem trước hiện cả tab trong lúc chọn vùng.
3. Kéo khoanh đúng ba dòng đầu, gồm thứ hạng và tên. Bấm **Hiện Top 3**. Vùng hình ảnh này cập nhật theo tab game ở góc trên bên phải, giờ tiệc nằm bên dưới. Trang không thu âm, ghi hình ra tệp hay gửi hình ảnh đến máy chủ.
4. Tránh cuộn, đổi mức thu phóng hoặc chuyển trang trên tab đang chia sẻ. Nếu bố cục game thay đổi, nhấn **Shift + F4** và khoanh lại. Bảng tạm ẩn khi chuyển qua Lịch trình hoặc Video. Bấm **Shift + F6** hoặc dừng chia sẻ trong Chrome khi kết thúc.

## Chạy ứng dụng

Dùng Node.js 22.18+ hoặc 24. Cài đặt bằng `npm ci`, sau đó chạy `npm run dev` và mở [màn chiếu](http://localhost:3000).

Để kiểm tra và chạy bản production, dùng `npm test`, `npm run lint`, `npm run build` rồi `npm start`.
