# Kết Nối Dữ Liệu Thật Từ `QGIS2Web` Sang `03_WebGIS_MoRong`

*(Phụ trách chính: **Thành viên 4** phối hợp cùng **Thành viên 2**)*

Khi `QGIS2Web` (chế độ **Leaflet**) xuất bản đồ ra thư mục `02_WebGIS_Goc_QGIS2Web/`, nó sẽ tự động chuyển đổi toàn bộ các lớp `.shp` (kể cả ở hệ tọa độ VN-2000) sang hệ tọa độ Web **`WGS84 (EPSG:4326)`** dưới dạng các tệp JavaScript nằm trong `02_WebGIS_Goc_QGIS2Web/data/` (mỗi tệp khai báo một biến toàn cục dạng `var json_TenLop_1 = {...}`).

Nhờ cơ chế này, trang Web có thể mở chạy trực tiếp bằng trình duyệt (`file:///...`) mà **không bị lỗi chặn bảo mật `CORS`** như khi đọc file `.geojson` rời!

## 3 bước tích hợp cực nhanh:
1. Copy toàn bộ các file `.js` trong `02_WebGIS_Goc_QGIS2Web/data/` dán vào thư mục `03_WebGIS_MoRong/data/` này.
2. Mở file `03_WebGIS_MoRong/index.html`, bỏ comment phần thẻ `<script src="data/...js"></script>` ở cuối trang và điền đúng tên các file `.js` vừa copy.
3. Mở file `03_WebGIS_MoRong/js/config.js`, sửa `qgis2webVars` và `fieldMap` khớp với tên biến và tên cột thực tế trong file `.js`. Mở lại `index.html` trên trình duyệt — nhãn trạng thái trên góc phải sẽ tự chuyển sang màu xanh **"Chế độ: Dữ liệu thực tế Bắc Ninh (QGIS2Web)"**!
