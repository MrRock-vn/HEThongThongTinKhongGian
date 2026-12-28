# Quy Chuẩn Symbology & 3 "Bẫy" Cần Sửa Trong File Mẫu Của Giảng Viên

*(Phụ trách chính: **Thành viên 1 & Thành viên 2** — **Thành viên 5** ghi chú kỹ mục 1 để viết vào Báo cáo!)*

---

## 1. PHÁT HIỆN QUAN TRỌNG TỪ FILE MẪU `BanDoLuoiDien_BacNinh.qgz` (Ăn điểm tuyệt đối Ý 4 của thầy!)

Khi kiểm tra các file `.qml` và `.qgz` mẫu trong `SanPhamMau/`, có **3 cấu hình dành cho bản đồ in tĩnh** mà nếu để nguyên xuất qua `QGIS2Web` sẽ gặp lỗi hoặc lag nặng:

1. **Bẫy 1 – Lớp `Trạm biến áp phân phối` (3.423 trạm) đang dùng `Point Cluster` của QGIS + `RasterMarker`/`FontMarker`:**
   - *Vấn đề:* Plugin `QGIS2Web` **không hỗ trợ kiểu renderer `Point Cluster` nội bộ của QGIS** và dễ lỗi đường dẫn ảnh `RasterMarker` (`.png`). Nếu để nguyên, lớp 3.423 trạm biến áp phân phối sẽ không hiển thị đúng trên Web!
   - *Cách xử lý chuẩn:* Trong QGIS (`Layer Properties -> Symbology`), đổi cả `Trạm biến áp phân phối` và `Trạm biến áp trung thế` sang **`Single Symbol`** (hoặc `Categorized` theo `capDienAp`) và dùng **`Simple Marker`** cơ bản. Sau đó sang cửa sổ **`QGIS2Web` mới tích chọn ô `Cluster`**!
2. **Bẫy 2 – Hai lớp `Đường dây trung thế nổi` (3.160 đoạn) & `Đường dây trung thế ngầm` (1.189 đoạn) đang bật `Labels`:**
   - *Vấn đề:* Tổng cộng **4.349 đoạn đường dây** cùng hiện nhãn chữ sẽ phủ đen bản đồ Web và làm trình duyệt khựng khi kéo bản đồ.
   - *Cách xử lý chuẩn:* Vào `Layer Properties -> Labels` của 2 lớp đường dây chọn **`No Labels`**. Toàn bộ thông tin `soHieu`, `capDienAp`, `chieuDai`, `chungLoai` sẽ hiển thị sạch đẹp trong **Popup** khi người dùng click chuột! Chỉ bật Label tên khu vực (`TenKVQLDL`) cho lớp `Phân vùng quản lý điện Bắc Ninh` (cỡ chữ `10pt`, Buffer trắng `1 mm`).
3. **Bẫy 3 – Lớp `Cột điện trung thế` (1.930 cột) đang để `Scale visibility = tắt`:**
   - *Cách xử lý chuẩn:* Vào `Layer Properties -> Rendering`, tích chọn **`Scale Dependent Visibility`**, đặt **`Minimum (exclusive) = 1:25000`** (chỉ hiện cột khi phóng to) kết hợp tích **`Cluster`** trong `QGIS2Web`.

---

## 2. Bảng thiết lập Symbology chuẩn "Không rối mắt" cho 7 lớp

Sau khi chỉnh xong mỗi lớp trên QGIS, bấm `Style -> Save Style...` lưu file `.qml` vào thư mục `01_QGIS_Project/styles/` này:

| Lớp dữ liệu | Kiểu Symbology trên QGIS | Thiết lập màu sắc & kích thước khuyên dùng |
| :--- | :--- | :--- |
| **1. Trạm biến áp trung thế** (32 trạm) | `Single Symbol` (`Simple Marker` hình vuông/tam giác) | Màu đỏ cam nổi bật (`#ea580c`), viền đen `0.4 mm`, kích thước **`3.6 mm`**. |
| **2. Trạm biến áp phân phối** (3.423 trạm) | `Single Symbol` (`Simple Marker` hình tròn/vuông nhỏ) | Màu vàng hổ phách (`#f59e0b`), viền đậm `#1e293b`, kích thước **`2.4 mm`** (+ bật *Cluster* trong `QGIS2Web`). |
| **3. Cột điện trung thế** (1.930 cột) | `Single Symbol` (`Simple Marker` hình tròn) | Màu xám xanh (`#475569`), viền trắng mảnh, kích thước **`1.6 mm`** (+ bật *Scale `1:25.000`* & *Cluster*). |
| **4. Đường dây trung thế nổi** (3.160 đoạn) | `Categorized` theo cột **`capDienAp`** (`Simple Line` **Nét liền**) | `35kV`: Đỏ hồng (`#e11d48`), dày `0.75 mm`.<br>`22kV` (và cấp khác): Xanh dương đậm (`#0284c7`), dày `0.55 mm`. |
| **5. Đường dây trung thế ngầm** (1.189 đoạn) | `Categorized` theo cột **`capDienAp`** (`Simple Line` **Nét đứt `Dash Line`**) | `35kV`: Tím hồng đậm (`#be185d`), nét đứt, dày `0.75 mm`.<br>`22kV` (và cấp khác): Tím đậm (`#7c3aed`), nét đứt, dày `0.55 mm`. |
| **6. Phân vùng quản lý điện Bắc Ninh** | `Categorized` theo cột **`TenKVQLDL`** (`Simple Fill`) | Bộ màu Pastel dịu, chỉnh **Layer Opacity = `18%`**, viền liền mảnh `0.35 mm`. |
| **7. Địa phận phường xã** | `Simple Fill` -> **`Fill style: No Brush`** (Trong suốt) | Không tô nền, chỉ vẽ viền nét đứt mảnh `0.25 mm` màu xám `#64748b`. |
