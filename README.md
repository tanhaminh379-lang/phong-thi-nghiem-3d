# Phòng thí nghiệm 3D

Phòng thí nghiệm ảo Vật lí và Hóa học lớp 10, 11, 12 bằng tiếng Việt: 24 bài theo SGK Kết nối tri thức và 10 bàn sáng tạo tự do.

**Mở web:** https://tanhaminh379-lang.github.io/phong-thi-nghiem-3d/

## Kho này có gì

| Chỗ | Nội dung |
|---|---|
| `index.html`, `ma/`, `img/`, `fonts/` | Web đã đóng gói. GitHub Pages phát thẳng từ đây, đừng sửa tay. |
| `ma-nguon/` | Mã nguồn để sửa. |

## Sửa rồi đưa lên

```
cd ma-nguon
npm install
npm test
npm run build
```

Lệnh cuối tạo thư mục `ma-nguon/dist/`. Chép mọi thứ trong đó ra gốc kho (thay `index.html`, `ma/`, `img/`, `fonts/` cũ), rồi commit. Khoảng một phút sau web đổi theo.

Cần bản mở được khi không có mạng thì chạy `npm run mot-tep`: cả web nằm trong một tệp `ma-nguon/dist-mot-tep/phong-thi-nghiem-3d.html`, bấm đúp là chạy.

Cấu trúc mã, cách thêm bài, thêm phản ứng, nướng lại mô hình thu nhỏ: xem `ma-nguon/docs/thiet-ke.md`.

## Thư viện dùng

three.js, cannon-es, Preact, htm (giấy phép MIT). Phông Saira và Be Vietnam Pro (giấy phép OFL). Số liệu nguyên tố lấy từ gói mendeleev (MIT).
