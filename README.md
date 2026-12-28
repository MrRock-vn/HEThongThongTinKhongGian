# Hồ Sơ Nộp Bài Tập Nhóm – Môn Hệ Thống Thông Tin Không Gian (000958)

- **Trường / Khoa:** Trường Đại học Điện lực (EPU) – Khoa Điện toán và Công nghệ số Năng lượng
- **Lớp học phần:** D18CNPM2 (Chuyên ngành Công nghệ phần mềm)
- **Giảng viên hướng dẫn:** TS. Đỗ Đức Hạnh
- **Chủ đề thực hiện:** Chủ đề số 37 – *Sử dụng QGIS2Web Plugin để xuất bản bản đồ lưới điện trung thế tỉnh Bắc Ninh dạng WebGIS*
- **Nhóm sinh viên thực hiện (5 thành viên):**
  1. Nguyễn Công Sơn
  2. Nguyễn Văn Quang
  3. Nguyễn Văn Danh
  4. Nguyễn Văn Phương
  5. Nguyễn Bá Tuấn Anh
- **Địa chỉ triển khai trực tuyến:** https://webgis-luoi-dien-bac-ninh.vercel.app/

---

## 1. Cấu trúc bộ hồ sơ nộp bài

Bộ hồ sơ được tổ chức chuẩn hóa thành 4 thư mục tương ứng với đầy đủ yêu cầu của đề bài và hướng dẫn của giảng viên:

```text
NopBai_HTTTKG_D18CNPM2_ChuDe37/
├── README.md                                                      # Tổng quan hồ sơ nộp bài & hướng dẫn mở nhanh
│
├── 01_QGIS_Project/                                               # 1. Project QGIS đã biên tập (.qgz + dữ liệu + style)
│   ├── WebGIS_LuoiDienTrungThe_BacNinh.qgz                        # Tệp dự án QGIS (đã cấu hình đường dẫn tương đối)
│   ├── data/
│   │   ├── LuoiDienTrungThe/                                      # 5 lớp lưới điện trung thế (Dây nổi, Cáp ngầm, Cột, 2 lớp TBA)
│   │   ├── QuanLyDienLuc/                                         # 2 lớp Phân vùng quản lý & Đơn vị quản lý điện lực
│   │   └── HanhChinh/                                             # Lớp Địa phận phường/xã tỉnh Bắc Ninh
│   └── styles/                                                    # Bộ 8 tệp định kiểu chuẩn (.qml)
│
├── 02_WebGIS_Goc_QGIS2Web/                                        # 2. Bản WebGIS xuất bản từ plugin QGIS2Web (Leaflet)
│   ├── index.html                                                 # Trang bản đồ gốc (Cluster, Scale visibility, Layer Tree, Measure)
│   └── css/, js/, data/, layers/, legend/...                      # Tài nguyên & dữ liệu GeoJSON (.js) xuất từ QGIS2Web
│
├── 03_WebGIS_MoRong/                                              # 3. Bản WebGIS mở rộng nâng cấp giao diện & Dashboard
│   ├── index.html                                                 # Giao diện Dashboard điều khiển, Bộ lọc, Tìm kiếm & Biểu đồ
│   ├── css/app.css                                                # Định kiểu giao diện hiện đại (hỗ trợ Desktop & Mobile)
│   ├── data/                                                      # 8 tệp dữ liệu thực tế Bắc Ninh kế thừa từ QGIS2Web
│   └── js/                                                        # Các mô-đun bản đồ, bộ lọc đa tiêu chí & thống kê Chart.js
│
└── 04_BaoCao_Va_Slide/                                            # 4. Báo cáo chuyên đề, Hướng dẫn sử dụng & Slide trình bày
    ├── BaoCao_ChuyenDe37_WebGIS_BacNinh_EPU_BanDayDu.docx         # Báo cáo chuyên đề đầy đủ (kèm HDSD & Phân công nhóm)
    ├── Slide_BaoCao_ChuyenDe37_WebGIS_BacNinh_BanDayDu.pptx       # Bộ 19 Slide báo cáo chuyên đề cuối kỳ
    └── QR_WebGIS_BacNinh.png                                      # Mã QR truy cập trực tiếp phiên bản WebGIS trực tuyến
```

---

## 2. Hướng dẫn chạy và kiểm tra nhanh dành cho Giảng viên

1. **Kiểm tra Project biên tập trên QGIS:**
   - Mở phần mềm **QGIS Desktop** (khuyến nghị bản 3.28 / 3.40 LTR), chọn `Project -> Open...` và mở tệp `01_QGIS_Project/WebGIS_LuoiDienTrungThe_BacNinh.qgz`.
   - Dự án sử dụng đường dẫn tương đối (`Relative paths`) nên tự động nạp đầy đủ 8 lớp dữ liệu chuyên đề tỉnh Bắc Ninh và bản đồ nền OpenStreetMap ngay trên mọi máy tính.
2. **Kiểm tra Bản WebGIS xuất gốc (`QGIS2Web`):**
   - Mở trực tiếp tệp `02_WebGIS_Goc_QGIS2Web/index.html` trên trình duyệt Web (Chrome, Edge, Firefox) mà không cần cài đặt Web Server cục bộ.
3. **Kiểm tra Bản WebGIS Mở rộng (Desktop & Mobile):**
   - Mở trực tiếp tệp `03_WebGIS_MoRong/index.html` trên trình duyệt có kết nối Internet, hoặc truy cập trực tiếp qua đường dẫn: https://webgis-luoi-dien-bac-ninh.vercel.app/ (hoặc quét mã `04_BaoCao_Va_Slide/QR_WebGIS_BacNinh.png`).
