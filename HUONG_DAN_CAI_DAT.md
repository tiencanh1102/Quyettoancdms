# Quyết toán & Theo dõi Đào tạo — I OFFICE CDMS (V3.9.4)

Phiên bản **V3.9.4** nâng cấp toàn diện công cụ **Chứng chỉ chiêu sinh** với kho 10 chữ ký & 10 con dấu đỏ cho mỗi đơn vị ngay trong Cài đặt, tuỳ chọn số lượng ngẫu nhiên độc lập, thanh kéo căn chỉnh vị trí con dấu Trái ↔ Phải / Lên ↔ Xuống và tính năng **di chuột xem trước Font chữ trực tiếp như Microsoft Word**.

---

## Những nâng cấp mới trong V3.9.4

1. **Thanh kéo căn vị trí con dấu Trái ↔ Phải & Lên ↔ Xuống:**
   - Ngay trong ô **Chữ ký & Con dấu đỏ** của mục Chứng chỉ, bổ sung thanh kéo **`◀ Trái / Phải ▶`** (`-35 mm` đến `+25 mm`) và **`▲ Lên / Xuống ▼`** (`-15 mm` đến `+15 mm`) cùng nút **`↺ Vị trí chuẩn`**, cập nhật tức thì trên bản xem trước A4 và áp dụng chính xác khi xuất PDF; bấm **Lưu & Đồng bộ** để ghi nhớ vị trí chuẩn riêng cho từng đơn vị.

2. **Kho 10 Chữ ký & 10 Con dấu đỏ cho mỗi đơn vị trong `Cài đặt → 4. Mục chức vụ (CDMS & AMSCT)`:**
   - Hỗ trợ tải lên (chọn nhiều ảnh cùng lúc) tối đa **10 chữ ký** và **10 con dấu đỏ** riêng cho từng đơn vị **CDMS** và **AMSCT**, tự động tách nền trắng giữ nguyên màu mực gốc.
   - Bấm **`💾 Lưu chức vụ, chữ ký & con dấu`** để lưu và đồng bộ lên Google Sheets (`Code.gs` tách từng ảnh thành từng dòng `sig_0..sig_9` & `stamp_0..stamp_9`, không bao giờ vượt giới hạn ô).
   - Khi chọn đơn vị ở mục **Chứng chỉ**, hệ thống tự động nhận diện và nạp ngay kho chữ ký, con dấu đỏ và tên Giám đốc đã lưu trong Cài đặt.

3. **Tuỳ chọn số lượng ngẫu nhiên Chữ ký & Con dấu độc lập (2 chứng chỉ liền kề luôn khác nhau):**
   - Trong ô **Chữ ký & Con dấu đỏ** ở mục Chứng chỉ, bạn có thể chọn riêng cho Chữ ký và Con dấu: **`Cố định (1 mẫu)`** (có ô chọn đích danh `Mẫu #1..#10`) hoặc **`Ngẫu nhiên 2..10 mẫu`** — ví dụ cố định 1 chữ ký và chỉ ngẫu nhiên 5 con dấu.
   - Thuật toán chia túi ngẫu nhiên đảm bảo **2 chứng chỉ liền kề không bao giờ trùng chữ ký hay trùng con dấu**, hiển thị khớp 1-1 giữa bản xem trước từng trang và file PDF xuất hàng loạt.

4. **Xem trước Font chữ trực tiếp khi di chuột (như Microsoft Word) & Gọn giao diện:**
   - Đã xoá ô hướng dẫn dài ở đầu mục Chứng chỉ.
   - Danh sách chọn font chữ (cả trên thanh *Định dạng chữ* lẫn ô chọn nhanh tên học viên) hỗ trợ **di chuột tới font nào là biểu mẫu A4 bên phải tự đổi ngay sang font đó** (kèm ô tìm nhanh và phím mũi tên `↑ / ↓`); di chuột ra ngoài hoặc nhấn `Esc` sẽ trả về font cũ, bấm chuột để chốt chọn.

---

## Cách cập nhật lên V3.9.4
1. Giải nén **`quyet-toan-dao-tao-v3.9.4.zip`** và đẩy đè toàn bộ **22 tệp** lên GitHub → Cloudflare Pages tự triển khai (~30–60 giây).
2. **Cập nhật tệp `google-apps-script/Code.gs`** lên Google Apps Script (*Triển khai → Quản lý các lần triển khai → Chỉnh sửa → Phiên bản mới → Triển khai*) để kích hoạt lưu & đồng bộ trọn bộ 10 chữ ký + 10 con dấu đỏ cho mỗi đơn vị qua bảng `CertAssets`.
