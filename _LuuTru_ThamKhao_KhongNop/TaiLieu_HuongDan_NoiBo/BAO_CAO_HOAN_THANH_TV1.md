# Biên Bản Hoàn Thành Công Việc – Thành Viên 1 (Nhóm Trưởng)

Thư mục **`01_QGIS_Project/`** đã được hoàn thiện 100% và sẵn sàng bàn giao cho **Thành viên 2** xuất bản qua `QGIS2Web`.

---

## 1. Sản phẩm đã hoàn thành trong `01_QGIS_Project/`

1. **File Project QGIS hoàn chỉnh:**
   - Đường dẫn: `01_QGIS_Project/WebGIS_LuoiDienTrungThe_BacNinh.qgz`
   - Hệ tọa độ dự án: `WGS 84 / UTM zone 48N (EPSG:32648)`
   - Chế độ lưu đường dẫn: **Tương đối (`Relative paths`)** — copy cả thư mục dự án sang bất kỳ máy tính nào mở lên cũng nhận đủ dữ liệu ngay lập tức.

2. **Bộ 8 tệp định kiểu chuẩn (`.qml`) lưu tại `01_QGIS_Project/styles/`:**
   - `01_TramBienApTrungThe.qml`: Phân loại theo cấp điện áp (`35kV`, `35/6kV`, `22kV`) bằng ký hiệu hình học chuẩn (`SimpleMarker`), loại bỏ lỗi mất đường dẫn ảnh `RasterMarker`.
   - `02_TramBienApPhanPhoi.qml`: Chuyển từ `Point Cluster` nội bộ của QGIS sang `SimpleMarker` và bật sẵn thuộc tính **`qgis2web/Cluster = true`** để xuất đủ **3.423 trạm** lên Leaflet mượt mà.
   - `03_CotDienTrungThe.qml`: Thiết lập sẵn **Scale Dependent Visibility (`1:25.000`)** kết hợp **`qgis2web/Cluster = true`** cho **1.930 cột điện**.
   - `04_DuongDayTrungThe_Noi.qml`: Phân loại theo cấp điện áp (`35kV` đỏ cam dày `0.75 mm`, `22kV` xanh dương `0.55 mm`, `6kV` xanh nhạt `0.45 mm`), **Nét liền**, đã tắt nhãn chữ (`No Labels`) tránh đè kín màn hình (**3.160 đoạn**).
   - `05_DuongDayTrungThe_Ngam.qml`: Phân loại theo cấp điện áp (`35kV`, `22kV`, `10kV`, `6kV`), **Nét đứt (`Dash Line`)**, đã tắt nhãn chữ (**1.189 đoạn**).
   - `06_DonViQuanLyDienLucBacNinh.qml`: Ký hiệu ngôi sao xanh nổi bật cho trụ sở các Đội Quản lý điện lực khu vực.
   - `07_PhanVungQuanLyDienLucBacNinh.qml`: Giữ phân vùng màu theo `TenKVQLDL` với độ mờ **`Opacity = 22%`** dịu mắt, bổ sung đầy đủ *Alias* tiếng Việt và giữ nhãn tên khu vực có viền đệm trắng.
   - `08_DiaPhanPhuongXa.qml`: Đổi sang **Nền trong suốt (`No Brush`)** + viền nét đứt mảnh xám `#64748b`, bổ sung *Alias* tiếng Việt, giúp xem ranh giới xã/phường mà không gây rối mắt lưới điện.
   - Kèm lớp nền trực tuyến **`OpenStreetMap (Bản đồ nền)`** đã tinh chỉnh giảm độ chói để tôn màu mạng lưới điện trung thế.

---

## 2. Hướng dẫn 2 phút cho Thành viên 2 (Bước tiếp theo)

1. Mở phần mềm **QGIS**, chọn `Project -> Open...` mở file:
   `01_QGIS_Project/WebGIS_LuoiDienTrungThe_BacNinh.qgz`
2. Mở plugin **`Web -> qgis2web -> Create web map`**:
   - Chọn nền tảng **`Leaflet`** ở góc dưới.
   - Kiểm tra tab *Layers and Groups* (các ô `Cluster` cho *Trạm biến áp phân phối* & *Cột điện trung thế* đã được cấu hình sẵn; chọn kiểu nhãn Popup là `inline label - always visible`).
   - Tab *Appearance*: Bật `Add layers list: Expanded`, `Highlight on hover`, `Measure tool: Metric`, `Template: full-screen`.
   - Tab *Export*: Chọn thư mục xuất là `02_WebGIS_Goc_QGIS2Web` -> Bấm **`Export`**.
3. Sau khi xuất xong, copy toàn bộ file `.js` trong `02_WebGIS_Goc_QGIS2Web/data/` sang `03_WebGIS_MoRong/data/` cho **Thành viên 3 & 4**!
