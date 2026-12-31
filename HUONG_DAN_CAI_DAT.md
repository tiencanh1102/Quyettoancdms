# Quyết toán & Theo dõi Đào tạo — I OFFICE CDMS (V3.9.5)

Phiên bản **V3.9.5** chuẩn hoá mặc định vị trí con dấu đỏ theo đúng quy định văn thư (**chùm lên 1/3 chữ ký phía bên trái**) và nâng cấp cơ chế tạo khác biệt tự nhiên cho các chứng chỉ liền kề.

---

## Những nâng cấp trong V3.9.5

1. **Vị trí đóng dấu mặc định chuẩn quy định văn thư (`-21,0 mm` / `-2,5 mm` / `36 mm`):**
   - Đặt mặc định **`◀ Trái / Phải ▶ = -21,0 mm`**, **`▲ Lên / Xuống ▼ = -2,5 mm`**, **`Cỡ con dấu = 36 mm`** giúp con dấu đỏ chùm chính xác lên **1/3 bên trái chữ ký** và cân đối phía trên họ tên người ký.
   - Tự động nâng cấp nếu tài khoản đang lưu mốc mặc định cũ (`-11 mm`, `0 mm`) của V3.9.4 (giữ nguyên nếu bạn đã tinh chỉnh toạ độ riêng khác); bấm **`↺ Vị trí chuẩn (1/3 trái)`** bất cứ lúc nào để đưa nhanh về mốc chuẩn.

2. **Đảm bảo con dấu trên các chứng chỉ liền kề luôn khác nhau tự nhiên (kể cả khi chỉ dùng 1 con dấu):**
   - **Đổi ngẫu nhiên ảnh con dấu & chữ ký không trùng liền kề** (từ kho tối đa 10 chữ ký & 10 con dấu mỗi đơn vị).
   - **Tự động tạo vi biến đổi theo chuỗi (`buildStampVariationSequence`):** mỗi chứng chỉ liền kề tự động đảo hướng dịch trái/phải khoảng **±1 mm**, dịch lên/xuống **±0,5–0,8 mm**, hơi xoay nhẹ **theo/ngược chiều kim đồng hồ** (`±1,1°–3,6°`, tương đương xê dịch vành dấu `~0,4–1,1 mm`) và thay đổi nhẹ độ đậm mực (`0,90–0,98`) — luôn nằm gọn trong chuẩn đè 1/3 trái chữ ký.
   - Đồng bộ tuyệt đối **1-1** giữa bản xem trước A4 và file PDF xuất hàng loạt.

---

## Cách cập nhật lên V3.9.5
1. Giải nén **`quyet-toan-dao-tao-v3.9.5.zip`** và đẩy đè toàn bộ **22 tệp** lên GitHub → Cloudflare Pages tự triển khai (~30–60 giây), sau đó nhấn **`Ctrl + F5`** (máy tính) hoặc tải lại trang (điện thoại).
2. *(Nếu bạn đã cập nhật `Code.gs` ở V3.9.4 thì không bắt buộc phải thao tác lại trên Google Apps Script; nếu chưa cập nhật từ V3.9.4 thì hãy cập nhật `Code.gs` phiên bản mới để đồng bộ kho 10 chữ ký & 10 con dấu đỏ).*
