# Checklist Xuất Bản Bằng Plugin `QGIS2Web` (`02_WebGIS_Goc_QGIS2Web`)

*(Phụ trách chính: **Thành viên 2** — nhớ chụp ảnh màn hình từng tab cấu hình để gửi cho **Thành viên 5** đưa vào Báo cáo!)*

## Bước 1: Cài đặt Plugin
Trong QGIS, vào `Plugins -> Manage and Install Plugins...` -> tìm **`qgis2web`** -> bấm **Install Plugin**.

## Bước 2: Chuẩn bị thuộc tính hiển thị Popup (Trước khi mở `QGIS2Web`)
Vào `Layer Properties -> Attributes Form` của từng lớp:
- Đặt **Alias** tiếng Việt có dấu dễ hiểu cho các cột quan trọng (ví dụ: `TEN_TBA` -> `Tên trạm biến áp`, `CAP_DA` -> `Cấp điện áp`, `DON_VI` -> `Đơn vị quản lý`).
- Với các cột kỹ thuật thừa (như `OBJECTID`, `Shape_Leng`...) có thể ẩn đi để Popup trên Web gọn đẹp.

## Bước 3: Thiết lập các Tab trong cửa sổ `Create web map (qgis2web)`

### 1. Chọn nền tảng (Góc dưới cùng cửa sổ)
- Chọn radio button: **`Leaflet`** (hỗ trợ *Cluster* mượt và xuất file `.js` dễ tích hợp sang bản mở rộng).

### 2. Tab `Layers and Groups`
- Tích chọn **Visible** cho các lớp cần xuất; với lớp *Cột điện* có thể bỏ tích *Visible* mặc định lúc mới mở trang (hoặc giữ *Scale visibility* + *Cluster*) để lúc mới vào bản đồ toàn tỉnh nhìn cực thoáng.
- Tích chọn **Popups** cho các lớp Lưới điện và Phân vùng điện lực; chọn kiểu hiển thị nhãn trường thuộc tính là **`inline label - always visible`** (hiện rõ dạng `Tên trường: Giá trị`).
- **Điểm cộng quan trọng (Ý 2 của thầy):** Tích chọn ô **`Cluster`** cho lớp **Cột điện** và lớp **Trạm biến áp**!

### 3. Tab `Appearance`
- **Add address search:** Tích chọn (hỗ trợ tìm địa danh nhanh).
- **Add layers list:** Chọn **`Expanded`** hoặc **`Collapsed`** (bắt buộc bật để người dùng **bật/tắt từng lớp** theo đúng Ý 3 của thầy!).
- **Geolocate user:** Tích chọn.
- **Highlight on hover:** Tích chọn (rê chuột vào tuyến đường dây / vùng điện lực tự sáng lên rất trực quan).
- **Layer search:** Chọn tìm kiếm theo trường *Tên trạm biến áp* hoặc *Tên tuyến đường dây*.
- **Measure tool:** Chọn **`Metric`** (đo khoảng cách mét/km thực địa).
- **Template:** Chọn **`full-screen`** (hiển thị toàn màn hình trình duyệt).

### 4. Tab `Export`
- **Export to folder:** Trỏ đường dẫn trực tiếp vào thư mục `f:\HeThongThingTinKHongGian\02_WebGIS_Goc_QGIS2Web`.
- **Precision:** Chọn `maintain` (hoặc `6` chữ số thập phân để giảm dung lượng file `.js` giúp tải Web nhanh hơn — ghi chú chi tiết này vào Báo cáo!).
- Bấm **`Update preview`** để kiểm tra trước -> Bấm **`Export`**.

## Bước 4: Bàn giao cho nhóm Web Mở rộng
Sau khi xuất thành công và mở `index.html` trong `02_WebGIS_Goc_QGIS2Web` kiểm tra mượt mà:
- Copy toàn bộ các file `.js` bên trong `02_WebGIS_Goc_QGIS2Web/data/` sang thư mục `03_WebGIS_MoRong/data/` để **Thành viên 3 & 4** gắn vào giao diện WebGIS mở rộng!
