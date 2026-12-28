/**
 * Cấu hình dữ liệu kết nối trực tiếp 8 file GeoJSON .js xuất từ QGIS2Web
 * (Phụ trách chính: Thành viên 4)
 */

const APP_CONFIG = {
  center: [21.125, 106.10],
  initialZoom: 11,
  poleMinZoom: 14, // Scale-based visibility cho 1.930 cột điện trung thế

  // Khớp chính xác 8 biến toàn cục trong 03_WebGIS_MoRong/data/*.js do QGIS2Web xuất ra
  qgis2webVars: {
    adminBoundary: "json_aphnphngx_1",           // 41 xã/phường Bắc Ninh
    powerZones: "json_PhnvngqunlinBcNinh_2",     // 8 phân vùng quản lý điện lực
    powerOffices: "json_nvqunlinlcBcNinh_3",     // 12 đơn vị quản lý điện lực
    linesUnderground: "json_ngdytrungthngm_4",   // 1.189 đoạn cáp ngầm trung thế
    linesOverhead: "json_ngdytrungthni_5",       // 3.160 đoạn đường dây trung thế nổi
    poles: "json_Ctintrungth_6",                 // 1.930 cột điện trung thế
    substationsDist: "json_Trmbinpphnphi_7",     // 3.423 trạm biến áp phân phối
    substationsMV: "json_Trmbinptrungth_8"       // 32 trạm biến áp trung thế
  },

  fieldMap: {
    code: ["soHieu", "maTram", "maCoQuan", "maDoiTuong"],
    name: ["ten", "TenKVQLDL", "tenxa", "soHieu"],
    voltage: ["capDienAp", "dienApDM"],
    lineType: ["loaiCap"],
    powerUnit: ["TenKVQLDL", "donViQL", "tenHuyen", "tenhuyen"],
    capacity: ["congSuat", "tongCSuat"],
    lengthMeters: ["chieuDai"],
    cableSpec: ["chungLoai"],
    address: ["diaChi", "diaBanQL", "tenXa", "tenxa"],
    status: ["tinhTrang"]
  }
};

function pickField(props, candidates, fallback = "") {
  if (!props) return fallback;
  for (const key of candidates) {
    if (props[key] !== undefined && props[key] !== null) {
      const val = String(props[key]).trim();
      if (val !== "" && val !== "00000000" && !val.startsWith("***")) return val;
    }
  }
  return fallback;
}

function findGeoJsonVar(explicitName, keywords) {
  if (explicitName && window[explicitName] && Array.isArray(window[explicitName].features)) {
    return window[explicitName];
  }
  const winKeys = Object.keys(window).filter((k) => k.startsWith("json_"));
  for (const key of winKeys) {
    const norm = key.toLowerCase();
    if (keywords.some((kw) => norm.includes(kw))) {
      const candidate = window[key];
      if (candidate && Array.isArray(candidate.features)) return candidate;
    }
  }
  return null;
}

function emptyFC() {
  return { type: "FeatureCollection", features: [] };
}

function resolveDataset() {
  const realOverhead = findGeoJsonVar(APP_CONFIG.qgis2webVars.linesOverhead, ["ngdytrungthni", "noi"]);
  const realUnderground = findGeoJsonVar(APP_CONFIG.qgis2webVars.linesUnderground, ["ngdytrungthngm", "ngam"]);
  const resolved = {
    adminBoundary: findGeoJsonVar(APP_CONFIG.qgis2webVars.adminBoundary, ["aphnphngx", "xa"]),
    powerZones: findGeoJsonVar(APP_CONFIG.qgis2webVars.powerZones, ["phnvng", "khuvuc"]),
    powerOffices: findGeoJsonVar(APP_CONFIG.qgis2webVars.powerOffices, ["nvqunlinlc", "donvi"]),
    linesOverhead: realOverhead,
    linesUnderground: realUnderground,
    poles: findGeoJsonVar(APP_CONFIG.qgis2webVars.poles, ["ctintrungth", "cotdien"]),
    substationsDist: findGeoJsonVar(APP_CONFIG.qgis2webVars.substationsDist, ["trmbinpphnphi", "phanphoi"]),
    substationsMV: findGeoJsonVar(APP_CONFIG.qgis2webVars.substationsMV, ["trmbinptrungth", "trungthe"])
  };

  const totalLayers = Object.keys(resolved).length;
  const loadedCount = Object.values(resolved).filter(Boolean).length;
  const isReal = loadedCount > 0;

  const badge = document.getElementById("dataModeBadge");
  if (badge) {
    badge.textContent = isReal
      ? `Dữ liệu thực tế Bắc Ninh (${loadedCount}/${totalLayers} lớp – QGIS2Web)`
      : "Chế độ: Chưa tìm thấy file data/*.js";
    badge.className = "status-pill " + (isReal ? "real" : "demo");
  }

  return {
    adminBoundary: resolved.adminBoundary || emptyFC(),
    powerZones: resolved.powerZones || emptyFC(),
    powerOffices: resolved.powerOffices || emptyFC(),
    linesOverhead: resolved.linesOverhead || emptyFC(),
    linesUnderground: resolved.linesUnderground || emptyFC(),
    poles: resolved.poles || emptyFC(),
    substationsDist: resolved.substationsDist || emptyFC(),
    substationsMV: resolved.substationsMV || emptyFC()
  };
}
