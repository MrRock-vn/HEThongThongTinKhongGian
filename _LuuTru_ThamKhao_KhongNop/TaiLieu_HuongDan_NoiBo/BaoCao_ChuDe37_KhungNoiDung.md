# Đề Cương Chi Tiết Báo Cáo & Tài Liệu Hướng Dẫn (Chiếm 40% Điểm)

*(Phụ trách biên soạn chính: **Thành viên 5** — tổng hợp tư liệu & ảnh chụp từ TV1, TV2, TV3, TV4)*

---

## CHƯƠNG 1. GIỚI THIỆU & PHÂN TÍCH YÊU CẦU BÀI TOÁN
1. **Mục tiêu đề tài (Chủ đề 37):** Biên tập và xuất bản bản đồ lưới điện trung thế tỉnh Bắc Ninh lên môi trường WebGIS phục vụ tra cứu trực quan.
2. **Mô tả bộ dữ liệu thực tế Bắc Ninh sử dụng (Hệ tọa độ gốc `WGS 84 / UTM Zone 48N – EPSG:32648`):**
   - `TramBienApTrungThe.shp`: **32** trạm biến áp trung thế (`soHieu`, `ten`, `capDienAp`, `tongCSuat`, `diaChi`).
   - `TramBienApPhanPhoi.shp`: **3.423** trạm biến áp phân phối (`soHieu`, `ten`, `capDienAp`, `congSuat`, `taiSan`).
   - `CotDienTrungThe.shp`: **1.930** cột điện trung thế (`soHieu`, `capDienAp`, `vatLieuCT`, `chieuCao`).
   - `DuongDayTrungThe_Noi.shp`: **3.160** đoạn đường dây trung thế nổi (`soHieu`, `capDienAp`, `chungLoai`, `chieuDai` mét).
   - `DuongDayTrungThe_Ngam.shp`: **1.189** đoạn cáp ngầm trung thế (`soHieu`, `capDienAp`, `chungLoai`, `chieuDai` mét, `donViQL`).
   - `BacNinh2025_KhuVucQLDienLuc.shp` (lọc `"tentinh" = 'Tỉnh Bắc Ninh'`) & `BacNinh2025_Xa.shp` (lọc `"tentinh(cu" = 'Tỉnh Bắc Ninh'`) + Basemap *OpenStreetMap*.
3. **Phân công nhiệm vụ 5 thành viên:** Đưa bảng phân công chi tiết từ `README.md` vào đây.

---

## CHƯƠNG 2. NGHIÊN CỨU CHUYÊN SÂU VỀ PLUGIN `QGIS2WEB` *(Trọng tâm theo Ý 4 của giảng viên)*
1. **Tổng quan & Cơ chế chuyển đổi bản đồ của `QGIS2Web`:**
   - Sơ đồ quy trình chuyển đổi: Từ `QGIS Project (.qgz)` -> Tự động chuyển đổi hệ tọa độ các lớp từ *VN-2000* sang *WGS84 (`EPSG:4326`)* -> Đóng gói dữ liệu Vector thành biến đối tượng GeoJSON trong tệp `.js` (giúp chạy local không dính lỗi `CORS`) -> Chuyển đổi *QGIS Renderer* sang mã định kiểu CSS/JS của thư viện bản đồ Web (`Leaflet` / `OpenLayers`).
   - So sánh nhanh 2 nền tảng xuất bản trong `QGIS2Web`: **Leaflet** (nhẹ, plugin *MarkerCluster* mượt, mã nguồn đầu ra dễ đọc và dễ mở rộng) vs **OpenLayers** (mạnh về chuẩn OGC WMS/WFS và hệ tọa độ đặc thù nhưng cấu trúc code phức tạp hơn).
2. **Hệ thống tham số cấu hình quan trọng trong `QGIS2Web`:**
   - Nhóm tham số lớp (`Layers and Groups`): *Visible*, *Popups* (`no label` / `inline label` / `header label`), **Cluster** (gom cụm điểm).
   - Nhóm tham số giao diện & công cụ (`Appearance`): *Add layers list* (bật/tắt lớp), *Measure tool*, *Layer search*, *Address search*, *Highlight on hover*, *Extent / Zoom levels*.
   - Nhóm tham số xuất bản (`Export`): *Precision* (làm tròn số thập phân tọa độ để giảm dung lượng file `.js`), *Minify GeoJSON files*.
3. **Các lưu ý thực tế, ưu/nhược điểm & cách nhóm xử lý khi xuất lên Web:**
   - **Về Symbology (Ký hiệu bản đồ):** `QGIS2Web` chuyển rất chuẩn các nét cơ bản (`Simple Marker`, `Simple Line` nét liền/nét đứt, `Categorized`), nhưng hạn chế với *SVG phức tạp, Geometry Generator, hiệu ứng đổ bóng (Drop Shadow)*. -> *Giải pháp của nhóm:* Thiết kế ký hiệu chuẩn hóa, dùng màu pastel độ trong suốt cao cho vùng quản lý để không rối mắt.
   - **Về Label (Nhãn chữ) & Bảng mã tiếng Việt:** Nhãn chữ nếu bật cho toàn bộ trạm/cột sẽ bị chồng chéo dày đặc trên Web; dữ liệu `.shp` nếu không chuẩn `UTF-8` sẽ lỗi hiển thị dấu tiếng Việt. -> *Giải pháp:* Chuẩn hóa `UTF-8`, chỉ gắn Label cho phân vùng lớn và đưa thông tin chi tiết vào *Popup*.
   - **Về Hiệu năng với lớp dữ liệu lớn (Hàng vạn cột điện):** Nếu vẽ đồng loạt toàn bộ điểm lên DOM/Canvas ở mức thu nhỏ sẽ gây giật lag trình duyệt. -> *Giải pháp ăn điểm cộng:* Kết hợp **Scale-dependent visibility** và **Marker Cluster**.

---

## CHƯƠNG 3. QUY TRÌNH BIÊN TẬP TRÊN QGIS & BẢN XUẤT GỐC (`02_WebGIS_Goc_QGIS2Web`)
1. Các bước biên tập bản đồ trên QGIS (kèm ảnh chụp giao diện thực tế của TV1).
2. Thiết lập cấu hình chi tiết trên `QGIS2Web` và kết quả kiểm thử bản Web gốc (kèm ảnh chụp của TV2).

---

## CHƯƠNG 4. PHÁT TRIỂN PHIÊN BẢN WEBGIS MỞ RỘNG (`03_WebGIS_MoRong`)
1. **Động lực mở rộng:** Bản gốc của `QGIS2Web` mới dừng ở mức xem bản đồ và tra cứu đơn lẻ, chưa có bộ lọc kết hợp chuyên ngành điện và bảng thống kê tổng hợp.
2. **Kiến trúc & Giải thuật các chức năng mở rộng (TV3 & TV4):**
   - Giao diện điều khiển tập trung (Sidebar bật/tắt lớp, đổi 3 loại Basemap).
   - Giải thuật lọc đa tiêu chí theo *Đơn vị điện lực + Cấp điện áp (`22kV`/`35kV`) + Kết cấu đường dây (`Nổi`/`Chìm`)*.
   - Giải thuật tính tổng chiều dài tuyến dây, đếm trạm/cột theo thời gian thực và vẽ biểu đồ `Chart.js`.
   - Triển khai trực tuyến (Hosting & QR Code).

---

## CHƯƠNG 5. HƯỚNG DẪN CÀI ĐẶT VÀ SỬ DỤNG
1. Hướng dẫn mở Project QGIS (`01_QGIS_Project`) và cài đặt plugin `QGIS2Web`.
2. Hướng dẫn chạy kiểm tra `02_WebGIS_Goc_QGIS2Web` và `03_WebGIS_MoRong` (chạy trực tiếp file `index.html` trên mọi trình duyệt Chrome/Edge hoặc truy cập qua đường dẫn Online / Mã QR).
