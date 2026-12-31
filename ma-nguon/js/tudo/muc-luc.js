// Các bàn sáng tạo. Mã của mỗi bàn chỉ tải khi sắp mở bàn đó.
export const TUDO = [
  { id: 'pha-che', ten: 'Pha hóa chất', mo: '94 hóa chất, 250 hiện tượng', tai: () => import('./pha-che.js').then(m => m.PhaChe) },
  { id: 'mach-dien', ten: 'Lắp mạch điện', mo: '16 linh kiện, 7 mạch mẫu', phu: 'Kéo cực này sang cực kia để nối dây', tai: () => import('./mach-dien.js').then(m => m.MachDien) },
  { id: 'co-hoc', ten: 'Xưởng cơ học', mo: '14 đồ vật, trọng lực 7 nơi', phu: 'Lắp xong thì bấm Chạy', tai: () => import('./co-hoc.js').then(m => m.CoHoc) },
  { id: 'phan-tu', ten: 'Lắp phân tử', mo: '10 nguyên tố, 110 phân tử', tai: () => import('./phan-tu.js').then(m => m.PhanTu) },
  { id: 'tuan-hoan', ten: 'Bảng tuần hoàn', mo: '118 nguyên tố, 5 tính chất dựng thành cột', tai: () => import('./tuan-hoan.js').then(m => m.TuanHoan) },
  { id: 'hop-khi', ten: 'Hộp khí', mo: '2 loại khí, 5 thí nghiệm mẫu', tai: () => import('./hop-khi.js').then(m => m.HopKhi) },
  { id: 'quang-hoc', ten: 'Bàn quang học', mo: '15 dụng cụ, 8 thí nghiệm mẫu', phu: 'Kéo để dời, chạm rồi xoay để đổi góc', tai: () => import('./quang-hoc.js').then(m => m.QuangHoc) },
  { id: 'be-song', ten: 'Bể sóng', mo: '8 dụng cụ, 7 thí nghiệm mẫu', phu: 'Chạm mặt nước để thả một giọt', tai: () => import('./be-song.js').then(m => m.BeSong) },
  { id: 'dien-tu-truong', ten: 'Điện trường, từ trường', mo: '7 dụng cụ, 8 thí nghiệm mẫu', phu: 'Kéo điện tích để đường sức vẽ lại', tai: () => import('./dien-tu-truong.js').then(m => m.DienTuTruong) },
  { id: 'quy-dao', ten: 'Quỹ đạo vũ trụ', mo: '6 hệ sao mẫu', phu: 'Kéo mũi tên để đặt vận tốc', tai: () => import('./quy-dao.js').then(m => m.QuyDao) },
];
