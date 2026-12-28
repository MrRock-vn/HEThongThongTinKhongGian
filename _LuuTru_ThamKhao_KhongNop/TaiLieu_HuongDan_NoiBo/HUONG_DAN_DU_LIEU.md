# Hướng Dẫn Chuẩn Bị Dữ Liệu Thực Tế Bắc Ninh (`01_QGIS_Project`)

*(Phụ trách chính: **Thành viên 1**)*

Bộ dữ liệu **`Bo du lieu thuc hanh QGIS nganh dien++ Bac Ninh`** đã được giải nén thành công trong `01_QGIS_Project/data/`! Qua kiểm tra cấu trúc dữ liệu gốc và Project mẫu của thầy, dưới đây là cách làm nhanh và chuẩn xác nhất cho **Thành viên 1**:

---

## 1. Mẹo làm cực nhanh từ Template có sẵn của giảng viên
1. Mở QGIS, vào `Project -> Open...` mở file mẫu của thầy tại:
   `01_QGIS_Project/data/Bo du lieu thuc hanh QGIS nganh dien++ Bac Ninh/SanPhamMau/Template/QGIS Project/BanDoLuoiDien_BacNinh.qgz`
2. Chọn ngay **`Project -> Save As...`** và lưu ra thư mục ngoài:
   `01_QGIS_Project/WebGIS_LuoiDienTrungThe_BacNinh.qgz`
   *(Nhớ kiểm tra `Project -> Properties -> General -> Save paths: Relative`)*.
3. **Xóa bớt các lớp không thuộc Chủ đề 37** (như `DEM Bắc Ninh`, `Nhà, Khối nhà` 201.493 đối tượng rất nặng, `Sử dụng đất`, các lớp `Cao thế`, `Dân số`...), chỉ giữ lại **7 lớp chuẩn dưới đây** + thêm **Basemap OpenStreetMap** từ *XYZ Tiles*.

---

## 2. Danh mục 7 lớp dữ liệu thực tế cho Chủ đề 37 (Sắp xếp từ Trên xuống Dưới)

Toàn bộ các lớp dữ liệu gốc đang ở hệ tọa độ phẳng **`WGS 84 / UTM Zone 48N (EPSG:32648)`**:

| Thứ tự | Tên lớp trong QGIS | File nguồn (`.shp`) | Số đối tượng | Các trường thuộc tính quan trọng (`.dbf`) |
| :---: | :--- | :--- | :---: | :--- |
| **1** | **Trạm biến áp trung thế** | `.../LuoiDienTrungThe/TramBienApTrungThe.shp` | **32** điểm | `soHieu`, `ten`, `loCapDien`, `capDienAp`, `tongCSuat`, `diaChi`, `donViQL` |
| **2** | **Trạm biến áp phân phối** | `.../LuoiDienTrungThe/TramBienApPhanPhoi.shp` | **3.423** điểm | `soHieu`, `ten`, `loCapDien`, `capDienAp` (`22/0.4kV`), `congSuat` (kVA), `taiSan`, `diaChi` |
| **3** | **Cột điện trung thế** | `.../LuoiDienTrungThe/CotDienTrungThe.shp` | **1.930** điểm | `soHieu`, `ten`, `loCapDien`, `capDienAp`, `vatLieuCT`, `chieuCao`, `diaChi` |
| **4** | **Đường dây trung thế nổi** | `.../LuoiDienTrungThe/DuongDayTrungThe_Noi.shp` | **3.160** đoạn | `soHieu`, `ten`, `tramCDien`, `capDienAp` (`35kV`, `22kV`), `chungLoai`, `chieuDai` (m), `loaiCap` (`Nổi`), `tinhTrang` |
| **5** | **Đường dây trung thế ngầm** | `.../LuoiDienTrungThe/DuongDayTrungThe_Ngam.shp` | **1.189** đoạn | `soHieu`, `ten`, `tramCDien`, `capDienAp`, `chungLoai`, `chieuDai` (m), `loaiCap` (`Ngầm`), `donViQL`, `tinhTrang` |
| **6** | **Phân vùng quản lý điện Bắc Ninh** | `.../DonViQuanLyDienLuc/BacNinh2025_KhuVucQLDienLuc.shp` | Lọc `"tentinh" = 'Tỉnh Bắc Ninh'` | `TenKVQLDL` (Tên khu vực QLĐL), `tenhuyen`, `tentinh` |
| **7** | **Địa phận phường xã** | `.../BienGioiDiaGioi/BacNinh2025_Xa.shp` | Lọc `"tentinh(cu" = 'Tỉnh Bắc Ninh'` | `tenxa`, `tenhuyen(c`, `maxa` |
| **8** | **OpenStreetMap (Basemap)** | *XYZ Tiles* trong QGIS | Bản đồ nền | Làm nền địa lý trực tuyến |

*(Có thể giữ thêm lớp điểm `Đơn vị quản lý điện lực Bắc Ninh` - `DonViQuanLyDienLucBacNinh.shp` nếu muốn hiển thị trụ sở các Đội QLĐL).*

---

## 3. Đọc tiếp ngay file `styles/HUONG_DAN_STYLE.md`!
Trong file mẫu `BanDoLuoiDien_BacNinh.qgz` của thầy có **3 thiết lập Symbology/Label dành cho bản đồ in giấy** sẽ gây lỗi hoặc rối mắt nếu xuất thẳng sang `QGIS2Web` — **Thành viên 1** bắt buộc chỉnh lại theo hướng dẫn trong `styles/HUONG_DAN_STYLE.md` trước khi bàn giao cho **Thành viên 2**!
