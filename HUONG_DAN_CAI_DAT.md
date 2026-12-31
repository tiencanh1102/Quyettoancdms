# Quyết toán & Theo dõi Đào tạo — I OFFICE CDMS (V3.9.3)

Phiên bản **V3.9.3** xử lý triệt để lỗi tự nhảy cuộn ở mục **Chứng chỉ**, nâng cấp bộ **tự động tách nền trắng** cho Chữ ký và Con dấu đỏ, đồng thời bổ sung **7 font viết tay thư pháp tiếng Việt Unicode chuẩn** không lỗi dấu.

---

## Những nâng cấp & sửa lỗi trong V3.9.3

1. **Khắc phục triệt để lỗi tự nhảy cuộn lên đầu trang ở mục Chứng chỉ:**
   - Bảo toàn đồng thời `scrollTop` của cột trái (`#splitLeftPane`), cột xem trước A4 (`#extRightPreviewScroll`) và `window.scrollY` (trên màn hình nhỏ/điện thoại) ở mọi thao tác cập nhật, đổi font và đồng bộ.
   - Sửa `updateToolbarDomOnly()` cập nhật nội dung bên trong (`innerHTML`) thay vì phá và tạo lại thẻ `#certWordToolbar` ở đầu cột trái; giữ chiều cao tối thiểu tạm thời khi vẽ lại `#certLivePreviewHost` để không bị tụt thanh cuộn.
   - Cập nhật dữ liệu đồng bộ từ máy chủ hoàn toàn tại chỗ (`refreshAssetsInPlace`), chặn reflow thừa của thanh tiêu đề (`renderHeaderIdentity` / `syncHeaderHeightVar`) trong vòng lặp đồng bộ 10 giây và tắt tự nhảy neo cuộn (`overflow-anchor: none`).

2. **Nâng cấp tự động tách nền trắng cho Chữ ký & Con dấu đỏ:**
   - Tự động nhận diện màu giấy thực tế từ 4 cạnh ảnh (tách sạch cả ảnh scan trắng tinh lẫn ảnh chụp giấy hơi ngả vàng/xám dưới ánh đèn).
   - Bảo vệ tuyệt đối màu mực đỏ của con dấu (tách sạch cả phần nền trắng bên trong vòng tròn dấu) và nét mực xanh/đen của chữ ký, cắt sát viền trong suốt để đóng dấu đè 1/3 chữ ký chuẩn xác.

3. **Bổ sung 7 font viết tay thư pháp tiếng Việt Unicode chuẩn (tổng 11 font thư pháp/viết tay):**
   - **Imperial Script** *(Thư pháp nghiêng kiểu `.VnCommercial Script`)*
   - **Corinthia** *(Thư pháp thanh thoát)*
   - **MonteCarlo** *(Thư pháp giấy khen trang trọng)*
   - **Beau Rivage** *(Thư pháp bút máy nghiêng)*
   - **Allura** *(Thư pháp bay bổng mềm mại)*
   - **Style Script** *(Viết tay nghiêng rõ dấu)*
   - **Sriracha** *(Viết tay bút dạ rõ chữ)*
   - Cùng 4 font thư pháp/viết tay sẵn có (`Great Vibes / .VnCommercial Script`, `Dancing Script`, `Charm`, `Pacifico`) — tất cả đều có đầy đủ bộ dấu tiếng Việt Unicode, hiển thị giống hệt nhau trên cả bản xem trước lẫn file PDF xuất ra.

---

## Cách cập nhật lên V3.9.3
1. Giải nén **`quyet-toan-dao-tao-v3.9.3.zip`** và đẩy đè toàn bộ **22 tệp** lên GitHub → Cloudflare Pages tự triển khai (~30–60 giây).
2. Nhấn **`Ctrl + F5`** (máy tính) hoặc tải lại trang (điện thoại) để nạp ngay **V3.9.3**. *(Không cần cập nhật lại `Code.gs` nếu đã cập nhật từ V3.9.1).*
