# Khung Slide & Kịch Bản Thuyết Trình Cuối Kỳ (Chiếm 60% Điểm!)

*(Phụ trách thiết kế chính: **Thành viên 5** — Cả nhóm phối hợp trình bày & Demo trực tiếp)*

> **Lưu ý vàng:** Điểm Slide + Trình bày chiếm tới **60% điểm thi cuối kỳ**. Tránh nhồi chữ dài lên slide; ưu tiên **hình ảnh chụp bản đồ sắc nét, sơ đồ luồng chuyển đổi, bảng so sánh trực quan và Demo trực tiếp + Mã QR**.

---

## Cấu trúc 12 Slide chuẩn (Thời lượng trình bày ~ 12–15 phút)

| Slide | Tiêu đề Slide | Nội dung cốt lõi hiển thị trên Slide | Người nói gợi ý |
| :---: | :--- | :--- | :---: |
| **1** | Trang bìa | Tên đề tài (Chủ đề 37), danh sách 5 thành viên lớp D18CNPM2 + chèn ảnh **`QR_WebGIS_BacNinh.png`** (`https://webgis-luoi-dien-bac-ninh.vercel.app/`). | TV1 |
| **2** | Đặt vấn đề & Mục tiêu | Nhu cầu trực quan hóa lưới điện trung thế Bắc Ninh trên nền tảng Web; mục tiêu kép của nhóm: **Chuẩn hóa bản xuất `QGIS2Web`** + **Xây dựng Dashboard WebGIS mở rộng**. | TV1 |
| **3** | Khảo sát & Tổ chức dữ liệu Bắc Ninh | Sơ đồ 6 lớp dữ liệu đưa vào bản đồ (từ nền Basemap -> Ranh giới -> Phân vùng ĐL -> Đường dây nổi/chìm -> Trạm BA -> Cột điện) và chuẩn hóa tiếng Việt `UTF-8`. | TV1 |
| **4** | Biên tập Bản đồ trên QGIS (Chống rối mắt) | Ảnh chụp so sánh **Trước và Sau khi biên tập Symbology**: cách dùng nền trong suốt/pastel cho phân vùng, nét liền vs nét đứt cho đường dây nổi/chìm, ẩn nhãn dư thừa. | TV1 |
| **5** | Nghiên cứu cơ chế hoạt động của `QGIS2Web` | Sơ đồ luồng chuyển đổi: `.qgz` (VN-2000) -> Reproject `EPSG:4326` -> Biến GeoJSON `.js` (chống lỗi CORS) -> Mã giao diện `Leaflet`. So sánh nhanh `Leaflet` vs `OpenLayers`. | TV2 |
| **6** | Cấu hình tham số & Tối ưu hiệu năng | Ảnh chụp cấu hình `QGIS2Web` của nhóm; nhấn mạnh giải pháp xử lý hàng vạn cột điện bằng **Cluster (gom cụm điểm)** + **Scale visibility** giúp Web mượt tức thì. | TV2 |
| **7** | Các lưu ý thực tế & Hạn chế của `QGIS2Web` | Bảng tổng kết thực nghiệm của nhóm: những gì `QGIS2Web` chuyển tốt và những điểm cần lưu ý về *Symbology phức tạp, đè Label, làm tròn tọa độ (`Precision`)*. | TV5 |
| **8** | Giới thiệu Phiên bản WebGIS Mở rộng | Vì sao cần mở rộng? Kiến trúc ghép nối dữ liệu từ `QGIS2Web` sang giao diện Dashboard của nhóm (Sidebar lọc đa điều kiện, Tìm kiếm `flyTo`, Biểu đồ `Chart.js`). | TV3 |
| **9** | **DEMO TRỰC TIẾP (Phần ăn điểm nhất!)** | Mở song song 2 tab trình duyệt:<br>1. **Bản gốc `QGIS2Web`** (test bật/tắt lớp, Cluster bung ra khi zoom, đo khoảng cách, click Popup).<br>2. **Bản WebGIS Mở rộng** (lọc thử 1 Điện lực + cấp 22kV cáp ngầm -> biểu đồ tự nhảy số -> gõ tìm 1 Trạm biến áp bay tới tận nơi). | TV3 & TV4 |
| **10** | Bảng phân công & Quy trình làm việc nhóm | Sơ đồ phối hợp 5 thành viên trên cấu trúc dự án 4 thư mục rõ ràng. | TV4 |
| **11** | Kết luận & Hướng phát triển | Tổng kết kết quả đạt được; hướng mở rộng tương lai (kết nối CSDL thời gian thực PostGIS + GeoServer). | TV5 |
| **12** | Cảm ơn & Hỏi đáp (Q&A) | Hiển thị lại **Mã QR lớn** để thầy và các bạn trong lớp quét trải nghiệm ngay trên điện thoại. *(Lưu ý: Luôn chuẩn bị sẵn 1 video quay màn hình demo dài 2 phút phòng trường hợp máy chiếu/mạng phòng thi gặp sự cố!)* | Cả nhóm |
