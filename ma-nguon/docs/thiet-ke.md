# Phòng thí nghiệm 3D: ghi chú thiết kế

Web tĩnh, tiếng Việt, cho học sinh lớp 10, 11, 12. Không đăng nhập, không máy chủ. Mọi thứ em làm được lưu trong trình duyệt (`localStorage`, khóa `ptn3d`).

## Ba khu

- **Vật lí, Hóa học theo SGK Kết nối tri thức:** 24 bài, mỗi khối 4 bài Vật lí và 4 bài Hóa học. Mỗi bài mở đầu bằng một câu dự đoán, rồi năm thẻ: Làm, Số liệu, Kết luận, Câu hỏi, Báo cáo. Thẻ Kết luận nối ba mắt xích: em vừa thấy gì, kiến thức nào giải thích, dùng cho câu hỏi nào; cuối thẻ so điều em đoán với kết quả. Lời giải câu hỏi cũng đi theo ba mắt xích đó.
- **Khu sáng tạo:** 10 bàn tự do: pha hóa chất, lắp mạch điện, xưởng cơ học, lắp phân tử, bảng tuần hoàn, hộp khí, bàn quang học, bể sóng, điện trường và từ trường, quỹ đạo vũ trụ. Các bàn lắp ráp có mẫu sẵn, thử thách, hoàn tác, lưu tác phẩm, chia sẻ bằng mã.

## Hình thức

- Trang chủ là một sảnh 3D: mỗi bài là một mô hình thu nhỏ trên bệ tròn, vuốt để xoay vòng bệ, chạm để vào. Bàn cần nhìn ánh sáng thì mặt bệ tối.
- Trong bài: phòng sáng kiểu tương lai, bàn trắng khắc lưới, tường có khe đèn, màn hình kính. Phím, thẻ, bảng là khối nổi có bề dày, bấm thì lún. Công tắc đèn phòng đổi cả giao diện lẫn cảnh 3D sang tối.
- Ba màu nhận diện là ba vạch phổ: đỏ cam `#ff5a26` cho Vật lí, xanh lam `#00b8f0` cho Hóa học, xanh lục `#35d46a` cho khu sáng tạo.
- Chữ: Saira cho tiêu đề và con số, Be Vietnam Pro cho nội dung. Phông nằm trong `fonts/`.
- Trên giao diện chỉ có tên, số liệu và nút, không có dòng hướng dẫn dài. Mỗi bàn sáng tạo hiện một câu mách trong vài giây ở đúng lần mở đầu tiên.

## Chuyển cảnh

Cả web dùng một khung vẽ duy nhất nằm trong `#nen`, không bao giờ bị tháo ra. Có hai cảnh: sảnh (`js/lab/sanh.js`) và phòng (`js/lab/room.js`), mỗi lúc chỉ vẽ một cảnh. `js/chuyen.js` lo việc nối:

1. Bấm vào bài: bài được dựng sẵn ở phía sau, vẽ thử một lần để biên dịch hết vật liệu.
2. Máy quay bay từ sảnh vào đúng tư thế của bài (`stage.tuThe()`), các bệ khác thu xuống.
3. Chụp khung hình cuối của sảnh, đổi sang cảnh phòng rồi cho ảnh chụp mờ dần.

Về sảnh thì làm ngược lại. Vì vậy mô hình thu nhỏ phải trùng với cảnh thật lúc mới mở bài. Máy đặt "giảm chuyển động" thì chỉ mờ dần, không bay.

## Mô hình thu nhỏ

`js/mo-hinh/<mã>.js` là tệp sinh ra, đừng sửa tay. Đổi hình của một bài thì chạy lại:

```
node tests/nen-mo-hinh.mjs <mã bài>   # nướng mô hình cho sảnh
node tests/anh-bia.mjs <mã bài>       # ảnh trong mục lục
node tests/anh-bia.mjs sanh           # ảnh nền hiện lúc mở web
```

Cảnh dùng để chụp và nướng khai trong `tests/canh-dep.mjs`.

## Canh khung hình

`lab.look({ c, w, h, az, el })` đặt khung nhìn vừa đủ chứa `w × h` quanh điểm `c`. Khung trang báo phần đang bị che bằng `stage.le({ che, lech, tren, duoi, dau })`, nên cùng một khung dùng được cho điện thoại dọc, ngang và máy tính.

Chữ trên màn hình kính (`lab.room.board([{ t, s, x, c }])`) tự dời vào phần còn trông thấy. `x` là vị trí ngang từ 0 đến 1, chọn sao cho chữ không khuất sau dụng cụ.

## Mã nguồn

| Thư mục | Nội dung |
|---|---|
| `js/lab/` | Sân khấu 3D dùng chung (`stage.js`), sảnh, căn phòng, bộ dụng cụ, hiệu ứng |
| `js/bai/` | Mỗi bài một tệp: bước làm, bảng số liệu, đồ thị, kết luận, câu hỏi, phần 3D. `du-doan.js` giữ câu dự đoán |
| `js/tudo/` | Các bàn sáng tạo. `hoa-chat.js`, `cau-truc.js`, `khi.js`, `nguyen-to.js` chỉ có phần tính và số liệu, không đụng tới 3D. `thu-thach.js` lo thử thách |
| `js/ui/` | Khung trang, sảnh, đồ thị, câu hỏi, phiếu PDF |
| `js/mo-hinh/` | Mô hình thu nhỏ đã nướng |
| `tests/` | Kiểm thử và công cụ |

Viết bằng ES module thuần, dùng three.js, Preact, htm, cannon-es. Mở `index.html` qua một máy chủ tĩnh là chạy, không cần bước dựng.

- `npm test`: phương trình cân bằng, pH, góc liên kết, định luật khúc xạ, quỹ đạo, khí lí tưởng, 118 nguyên tố, câu đố, dữ liệu 24 bài.
- `npm run duyet`: mở mọi trang trên trình duyệt thật, làm trọn 24 bài, dùng thử 10 bàn, giải mọi thử thách, đi mọi đường chuyển cảnh. Thêm `DIST=1` phía trước để thử bản đã đóng gói.
- `npm run build`: đóng gói vào `dist/`. Mã chia mảnh, tên có mã băm, bài nào cần mới tải.
- `npm run mot-tep`: cả web trong một tệp `dist-mot-tep/phong-thi-nghiem-3d.html`, mở thẳng từ máy khi không có mạng.

Địa chỉ web thêm `?tay` để chạy từng bước bằng tay (kiểm thử dùng), `?song` để chạy thật mà vẫn có `window.__lab`.

## Thêm một phản ứng vào bàn pha chế

Thêm một dòng `P('ma', 'a + b = c + d', { ten, hien, vi })` vào `PU` trong `js/tudo/hoa-chat.js` rồi chạy `npm test`. Phương trình chưa cân bằng thì kiểm thử báo ngay.

Giữ ở mức sách giáo khoa: không thêm chất nổ, vũ khí hay cách điều chế chất cấm. Chất độc thì kèm lời cảnh báo.

## Hiệu năng

- Chỉ vẽ lại khi có gì đó thay đổi. Bóng đổ chỉ tính lại khi vật dời chỗ. Phần khung vẽ nằm dưới bảng điều khiển thì không vẽ.
- Máy yếu tự giảm độ nét rồi tắt bóng đổ; mức hợp với máy được nhớ cho lần sau.
- `CHAM=4 node tests/do-muot.mjs` đo phần việc của bộ xử lý cho mỗi khung hình trên máy giả lập chậm 4 lần. Giữ mọi trang dưới 16 ms.
