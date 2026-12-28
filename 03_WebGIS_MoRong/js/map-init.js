/**
 * Khởi tạo Bản đồ Leaflet, 3 Basemap sạch không dính API Key, Symbology 8 lớp Bắc Ninh,
 * tối ưu Cluster theo mức phóng & Scale Visibility (Phụ trách chính: Thành viên 3)
 */

const DATASET = resolveDataset();

const BASEMAPS = {
  light: {
    label: "Bản đồ sáng",
    swatchClass: "light",
    // Dùng CartoDB Positron miễn phí 100% không cần API Key (khắc phục lỗi chữ "API KEY REQUIRED" của Esri Canvas)
    layer: L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
      subdomains: "abcd",
      maxZoom: 20
    })
  },
  osm: {
    label: "OpenStreetMap",
    swatchClass: "osm",
    layer: L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19
    })
  },
  satellite: {
    label: "Ảnh vệ tinh (Esri)",
    swatchClass: "satellite",
    layer: L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri",
        maxZoom: 19
      }
    )
  }
};

let activeBasemapKey = "light";

const map = L.map("map", {
  center: APP_CONFIG.center,
  zoom: APP_CONFIG.initialZoom,
  preferCanvas: true,
  layers: [BASEMAPS[activeBasemapKey].layer]
});

L.control.scale({ metric: true, imperial: false, position: "bottomright" }).addTo(map);

/**
 * Chuyển đổi qua lại giữa 3 Basemap và luôn giữ Basemap nằm dưới cùng các lớp lưới điện.
 */
function setBasemap(key) {
  if (!BASEMAPS[key] || key === activeBasemapKey) return;
  map.removeLayer(BASEMAPS[activeBasemapKey].layer);
  const nextLayer = BASEMAPS[key].layer;
  nextLayer.addTo(map);
  if (typeof nextLayer.bringToBack === "function") {
    nextLayer.bringToBack();
  }
  activeBasemapKey = key;

  document.querySelectorAll(".basemap-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.basemap === key);
  });
}

const BasemapSwitcherControl = L.Control.extend({
  options: { position: "topright" },
  onAdd() {
    const container = L.DomUtil.create("div", "basemap-switcher");
    L.DomEvent.disableClickPropagation(container);
    L.DomEvent.disableScrollPropagation(container);

    const title = L.DomUtil.create("div", "basemap-switcher-title", container);
    title.textContent = "Bản đồ nền (3 Basemap)";

    Object.entries(BASEMAPS).forEach(([key, cfg]) => {
      const btn = L.DomUtil.create("button", "basemap-btn", container);
      btn.type = "button";
      btn.dataset.basemap = key;
      if (key === activeBasemapKey) btn.classList.add("active");

      const swatch = L.DomUtil.create("span", `basemap-swatch ${cfg.swatchClass}`, btn);
      swatch.setAttribute("aria-hidden", "true");

      const label = L.DomUtil.create("span", "", btn);
      label.textContent = cfg.label;

      btn.addEventListener("click", () => setBasemap(key));
    });

    return container;
  }
});

new BasemapSwitcherControl().addTo(map);

// Nhóm 8 lớp chuyên đề Bắc Ninh: tối ưu bán kính Cluster động theo mức Zoom để toàn tỉnh thoáng mắt, không rối
const layerGroups = {
  adminBoundary: L.layerGroup().addTo(map),
  powerZones: L.layerGroup().addTo(map),
  powerOffices: L.layerGroup().addTo(map),
  linesUnderground: L.layerGroup().addTo(map),
  linesOverhead: L.layerGroup().addTo(map),
  polesCluster: L.markerClusterGroup({
    disableClusteringAtZoom: 17,
    maxClusterRadius: 50,
    showCoverageOnHover: false,
    chunkedLoading: true
  }).addTo(map),
  substationsDistCluster: L.markerClusterGroup({
    disableClusteringAtZoom: 16,
    maxClusterRadius: (zoom) => (zoom <= 11 ? 115 : zoom <= 13 ? 80 : 48),
    showCoverageOnHover: false,
    spiderfyOnMaxZoom: true,
    chunkedLoading: true
  }).addTo(map),
  substationsMVGroup: L.layerGroup().addTo(map)
};

let staticSearchItems = [];
let searchableItems = [];
let staticStats = { zonesCount: 0, officesCount: 0, adminCount: 0 };
let activePulseMarker = null;
let pulseTimer = null;

const ZONE_PALETTE = ["#0d9488", "#0284c7", "#6366f1", "#d97706", "#059669", "#db2777", "#7c3aed", "#ea580c"];

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildPopupHtml(variantClass, typeLabel, title, rows) {
  const bodyRows = rows
    .filter(([, val]) => val !== undefined && val !== null && String(val).trim() !== "")
    .map(
      ([label, val]) =>
        `<span class="popup-key">${escapeHtml(label)}</span><span class="popup-val">${escapeHtml(val)}</span>`
    )
    .join("");

  return (
    `<div class="popup-card">` +
    `<div class="popup-header ${variantClass}">` +
    `<span class="popup-header-type">${escapeHtml(typeLabel)}</span>` +
    `<span>${escapeHtml(title)}</span>` +
    `</div>` +
    `<div class="popup-body">${bodyRows}</div>` +
    `</div>`
  );
}

function matchVoltage(rawVoltage, filterVal) {
  if (filterVal === "ALL") return true;
  const v = String(rawVoltage || "").toUpperCase().trim();
  if (filterVal === "35") return v.startsWith("35");
  if (filterVal === "22") return v.startsWith("22");
  if (filterVal === "6_10") return v.startsWith("6") || v.startsWith("10");
  return true;
}

function matchLineType(rawLoaiCap, filterLineType) {
  if (filterLineType === "ALL") return true;
  const norm = normalizeText(rawLoaiCap);
  if (filterLineType === "NOI") return norm.includes("noi");
  if (filterLineType === "NGAM") return norm.includes("ngam") || norm.includes("chim");
  return true;
}

function buildSearchEntry(entry) {
  const rawJoined = [entry.title, entry.soHieu, entry.subtitle, entry.extra].filter(Boolean).join(" ");
  return {
    ...entry,
    searchRaw: rawJoined.toLowerCase(),
    searchNorm: normalizeText(rawJoined)
  };
}

function showPulseAt(latLng) {
  if (!latLng) return;
  if (activePulseMarker) {
    map.removeLayer(activePulseMarker);
    activePulseMarker = null;
  }
  if (pulseTimer) clearTimeout(pulseTimer);

  activePulseMarker = L.marker(latLng, {
    interactive: false,
    icon: L.divIcon({
      className: "search-pulse-wrapper",
      html: '<div class="search-pulse-ring"></div>',
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    })
  }).addTo(map);

  pulseTimer = setTimeout(() => {
    if (activePulseMarker) {
      map.removeLayer(activePulseMarker);
      activePulseMarker = null;
    }
  }, 4200);
}

/**
 * Bay tới đối tượng tìm kiếm, tự động bật lớp (kể cả vượt ngưỡng Scale Zoom >= 14 của Cột điện),
 * bung cụm MarkerCluster / Spiderfy và mở Popup chính xác 100%.
 */
function flyToSearchItem(item) {
  if (!item) return;

  if (item.checkboxId) {
    const chk = document.getElementById(item.checkboxId);
    if (chk && !chk.checked) {
      chk.checked = true;
      chk.dispatchEvent(new Event("change"));
    }
  }

  if (item.clusterGroup && item.layer && item.latLng) {
    const targetZoom = Math.max(map.getZoom(), 17);
    map.flyTo(item.latLng, targetZoom, { duration: 0.8 });
    map.once("moveend", () => {
      syncPoleScaleVisibility();
      if (item.layer._map) {
        if (item.layer.openPopup) item.layer.openPopup();
        showPulseAt(item.latLng);
      } else {
        item.clusterGroup.zoomToShowLayer(item.layer, () => {
          if (item.layer.openPopup) item.layer.openPopup();
          showPulseAt(item.latLng);
        });
      }
    });
    return;
  }

  if (item.latLng) {
    map.flyTo(item.latLng, 16, { duration: 0.8 });
    map.once("moveend", () => {
      if (item.layer && item.layer.openPopup) item.layer.openPopup();
      showPulseAt(item.latLng);
    });
    return;
  }

  if (item.bounds && item.bounds.isValid()) {
    map.flyToBounds(item.bounds, { maxZoom: 16, padding: [45, 45], duration: 0.8 });
    map.once("moveend", () => {
      if (item.layer && item.layer.openPopup) item.layer.openPopup();
    });
  }
}

function updateLayerCountBadges(counts) {
  const mappings = [
    ["chkSubstationsMV", counts.substationsMV, (DATASET.substationsMV.features || []).length],
    ["chkSubstationsDist", counts.substationsDist, (DATASET.substationsDist.features || []).length],
    ["chkPoles", counts.poles, (DATASET.poles.features || []).length],
    ["chkLinesOverhead", counts.linesOverhead, (DATASET.linesOverhead.features || []).length],
    ["chkLinesUnderground", counts.linesUnderground, (DATASET.linesUnderground.features || []).length],
    ["chkPowerOffices", counts.powerOffices, counts.powerOffices],
    ["chkPowerZones", counts.powerZones, counts.powerZones],
    ["chkAdminBoundary", counts.adminBoundary, counts.adminBoundary]
  ];

  mappings.forEach(([checkboxId, activeCount, totalCount]) => {
    const chk = document.getElementById(checkboxId);
    if (!chk) return;
    const row = chk.closest(".toggle-item");
    if (!row) return;

    let badge = row.querySelector(".layer-count-pill");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "layer-count-pill";
      row.appendChild(badge);
    }

    const fmtActive = activeCount.toLocaleString("vi-VN");
    const fmtTotal = totalCount.toLocaleString("vi-VN");
    badge.textContent = activeCount !== totalCount ? `${fmtActive} / ${fmtTotal}` : fmtActive;
    row.classList.toggle("is-filtered-empty", activeCount === 0);
  });
}

/**
 * Khởi tạo 3 lớp nền hành chính & quản lý điện lực:
 * - Địa phận phường xã: Nền trong suốt (No Fill) + viền đứt mảnh chống rối mắt.
 * - Phân vùng điện lực: Màu pastel Opacity 14% + chỉ gắn nhãn tên 8 khu vực (không bật nhãn cho 4.349 đoạn dây).
 */
function renderStaticReferenceLayers() {
  layerGroups.adminBoundary.clearLayers();
  layerGroups.powerZones.clearLayers();
  layerGroups.powerOffices.clearLayers();
  staticSearchItems = [];

  let adminCount = 0;
  L.geoJSON(DATASET.adminBoundary, {
    style: { color: "#64748b", weight: 1.1, dashArray: "5, 4", fillOpacity: 0 },
    onEachFeature: (f, layer) => {
      adminCount++;
      const xa = pickField(f.properties, ["tenxa"], "Xã/Phường");
      const huyen = pickField(f.properties, ["tenhuyen(c"], "");
      layer.bindPopup(
        buildPopupHtml("", "Địa giới hành chính", xa, [["Quận / Huyện", huyen || "Tỉnh Bắc Ninh"]])
      );
    }
  }).addTo(layerGroups.adminBoundary);

  let zoneIdx = 0;
  let zonesCount = 0;
  L.geoJSON(DATASET.powerZones, {
    style: () => {
      const c = ZONE_PALETTE[zoneIdx++ % ZONE_PALETTE.length];
      return { color: c, weight: 1.6, fillColor: c, fillOpacity: 0.14 };
    },
    onEachFeature: (f, layer) => {
      zonesCount++;
      const kv = pickField(f.properties, ["TenKVQLDL"], "Khu vực Điện lực");
      const huyen = pickField(f.properties, ["tenhuyen"], "");
      layer.bindTooltip(kv, { sticky: true });
      layer.bindPopup(
        buildPopupHtml("office", "Phân vùng quản lý điện lực", kv, [["Địa bàn", huyen || "Tỉnh Bắc Ninh"]])
      );
      layer.on("mouseover", () => layer.setStyle({ fillOpacity: 0.26, weight: 2.3 }));
      layer.on("mouseout", () => layer.setStyle({ fillOpacity: 0.14, weight: 1.6 }));

      // Gắn nhãn tâm vùng (có viền trắng sạch đẹp giống lớp Phân vùng trên QGIS, không đè rối lưới điện)
      const center = layer.getBounds().getCenter();
      L.marker(center, {
        interactive: false,
        icon: L.divIcon({
          className: "zone-label-wrapper",
          html: `<span class="zone-center-label">${escapeHtml(kv)}</span>`,
          iconSize: [100, 20],
          iconAnchor: [50, 10]
        })
      }).addTo(layerGroups.powerZones);

      staticSearchItems.push(
        buildSearchEntry({
          type: "zone",
          badge: "Phân vùng",
          priority: 3,
          soHieu: "",
          title: kv,
          subtitle: huyen || "Tỉnh Bắc Ninh",
          bounds: layer.getBounds(),
          layer,
          checkboxId: "chkPowerZones"
        })
      );
    }
  }).addTo(layerGroups.powerZones);

  let officesCount = 0;
  (DATASET.powerOffices.features || []).forEach((f) => {
    if (!f.geometry || f.geometry.type !== "Point") return;
    officesCount++;
    const p = f.properties || {};
    const name = pickField(p, ["ten"], "Đơn vị Điện lực");
    const code = pickField(p, ["maCoQuan"], "");
    const area = pickField(p, ["diaBanQL"], "");
    const addr = pickField(p, ["diaChi"], "");
    const phone = pickField(p, ["SDT"], "");
    const kh = pickField(p, ["soLuongKH"], "");
    const [lng, lat] = f.geometry.coordinates;

    const officeMarker = L.circleMarker([lat, lng], {
      radius: 7.5,
      fillColor: "#10b981",
      color: "#064e3b",
      weight: 2,
      fillOpacity: 0.95
    })
      .bindTooltip(name)
      .bindPopup(
        buildPopupHtml("office", "Đơn vị quản lý điện lực", name, [
          ["Mã cơ quan", code],
          ["Địa bàn QL", area],
          ["Số khách hàng", kh ? Number(kh).toLocaleString("vi-VN") : ""],
          ["Địa chỉ", addr],
          ["Điện thoại", phone]
        ])
      );

    layerGroups.powerOffices.addLayer(officeMarker);
    staticSearchItems.push(
      buildSearchEntry({
        type: "office",
        badge: "Đơn vị ĐL",
        priority: 3,
        soHieu: code,
        title: name,
        subtitle: area || addr,
        latLng: [lat, lng],
        layer: officeMarker,
        checkboxId: "chkPowerOffices"
      })
    );
  });

  staticStats = { zonesCount, officesCount, adminCount };
}

function renderLineBatch({
  features,
  targetGroup,
  color,
  weight,
  dashArray,
  headerClass,
  typeLabel,
  badgeClass,
  badgeText,
  checkboxId,
  gridSearchItems
}) {
  if (!features.length) return;
  L.geoJSON(
    { type: "FeatureCollection", features },
    {
      style: { color, weight, dashArray: dashArray || null, opacity: 0.92 },
      onEachFeature: (f, lyr) => {
        const p = f.properties || {};
        const code = pickField(p, APP_CONFIG.fieldMap.code, typeLabel);
        const name = pickField(p, ["ten"], "");
        const voltage = pickField(p, APP_CONFIG.fieldMap.voltage, "22kV");
        const loaiCap = pickField(p, APP_CONFIG.fieldMap.lineType, dashArray ? "Ngầm" : "Nổi");
        const spec = pickField(p, APP_CONFIG.fieldMap.cableSpec, "Đang cập nhật");
        const tram = pickField(p, ["tramCDien"], "");
        const dv = pickField(p, ["donViQL"], "");
        const lenM = pickField(p, APP_CONFIG.fieldMap.lengthMeters, "");
        const status = pickField(p, APP_CONFIG.fieldMap.status, "");

        lyr.bindTooltip(`${code} (${voltage} • ${loaiCap})`, { sticky: true });
        lyr.bindPopup(
          buildPopupHtml(headerClass, typeLabel, code, [
            ["Tên tuyến", name],
            ["Cấp điện áp", voltage],
            ["Kết cấu cáp", loaiCap],
            ["Chủng loại", spec],
            ["Chiều dài", lenM ? `${Number(lenM).toLocaleString("vi-VN")} m` : ""],
            ["Trạm cấp điện", tram],
            ["Đơn vị QL", dv],
            ["Tình trạng", status]
          ])
        );

        lyr.on("mouseover", () => lyr.setStyle({ weight: weight + 2.4, opacity: 1 }));
        lyr.on("mouseout", () => lyr.setStyle({ weight, opacity: 0.92 }));

        gridSearchItems.push(
          buildSearchEntry({
            type: badgeClass,
            badge: badgeText,
            priority: 4,
            soHieu: code,
            title: name || code,
            subtitle: `${voltage} • ${loaiCap}${lenM ? " • " + lenM + " m" : ""}`,
            extra: `${tram} ${spec}`,
            bounds: lyr.getBounds(),
            layer: lyr,
            checkboxId
          })
        );
      }
    }
  ).addTo(targetGroup);
}

function renderLayersWithFilter(criteria = { voltage: "ALL", lineType: "ALL" }) {
  layerGroups.linesOverhead.clearLayers();
  layerGroups.linesUnderground.clearLayers();
  layerGroups.substationsMVGroup.clearLayers();
  layerGroups.substationsDistCluster.clearLayers();
  layerGroups.polesCluster.clearLayers();

  const gridSearchItems = [];

  // 1. Đường dây trung thế nổi (3.160 đoạn - Nét liền, tắt nhãn tĩnh chống đè chữ)
  const matchedOverhead = [];
  const overheadByCap = { "35": [], "22": [], OTHER: [] };
  (DATASET.linesOverhead.features || []).forEach((f) => {
    const p = f.properties || {};
    const voltage = pickField(p, APP_CONFIG.fieldMap.voltage, "22kV");
    const loaiCap = pickField(p, APP_CONFIG.fieldMap.lineType, "Nổi");
    if (!matchVoltage(voltage, criteria.voltage) || !matchLineType(loaiCap, criteria.lineType)) return;

    matchedOverhead.push(f);
    const vu = voltage.toUpperCase();
    if (vu.startsWith("35")) overheadByCap["35"].push(f);
    else if (vu.startsWith("22")) overheadByCap["22"].push(f);
    else overheadByCap.OTHER.push(f);
  });

  [
    ["OTHER", "#0ea5e9", 2.0],
    ["22", "#0284c7", 2.4],
    ["35", "#e11d48", 3.1]
  ].forEach(([capKey, color, weight]) => {
    renderLineBatch({
      features: overheadByCap[capKey],
      targetGroup: layerGroups.linesOverhead,
      color,
      weight,
      dashArray: null,
      headerClass: "line-noi",
      typeLabel: "Đường dây trung thế nổi",
      badgeClass: "line-noi",
      badgeText: "Dây nổi",
      checkboxId: "chkLinesOverhead",
      gridSearchItems
    });
  });

  // 2. Đường dây trung thế ngầm (1.189 đoạn - Nét đứt, tắt nhãn tĩnh chống đè chữ)
  const matchedUnderground = [];
  const ugByCap = { "35": [], "22": [], OTHER: [] };
  (DATASET.linesUnderground.features || []).forEach((f) => {
    const p = f.properties || {};
    const voltage = pickField(p, APP_CONFIG.fieldMap.voltage, "22kV");
    const loaiCap = pickField(p, APP_CONFIG.fieldMap.lineType, "Ngầm");
    if (!matchVoltage(voltage, criteria.voltage) || !matchLineType(loaiCap, criteria.lineType)) return;

    matchedUnderground.push(f);
    const vu = voltage.toUpperCase();
    if (vu.startsWith("35")) ugByCap["35"].push(f);
    else if (vu.startsWith("22")) ugByCap["22"].push(f);
    else ugByCap.OTHER.push(f);
  });

  [
    ["OTHER", "#a855f7", 2.0],
    ["22", "#7c3aed", 2.4],
    ["35", "#be185d", 3.1]
  ].forEach(([capKey, color, weight]) => {
    renderLineBatch({
      features: ugByCap[capKey],
      targetGroup: layerGroups.linesUnderground,
      color,
      weight,
      dashArray: "7, 5",
      headerClass: "line-ngam",
      typeLabel: "Cáp ngầm trung thế",
      badgeClass: "line-ngam",
      badgeText: "Cáp ngầm",
      checkboxId: "chkLinesUnderground",
      gridSearchItems
    });
  });

  // 3. Trạm biến áp Trung thế (32 trạm - Phân màu theo cấp điện áp 35kV, 35/6kV, 22kV đồng bộ QGIS)
  let subsMVCount = 0;
  (DATASET.substationsMV.features || []).forEach((f) => {
    if (!f.geometry || f.geometry.type !== "Point") return;
    const p = f.properties || {};
    const voltage = pickField(p, APP_CONFIG.fieldMap.voltage, "35kV");
    if (!matchVoltage(voltage, criteria.voltage)) return;

    subsMVCount++;
    const code = pickField(p, ["soHieu"], "");
    const title = pickField(p, ["ten"], "") || code || "TBA Trung thế";
    const lo = pickField(p, ["loCapDien"], "");
    const cap = pickField(p, ["tongCSuat", "congSuat"], "");
    const addr = pickField(p, APP_CONFIG.fieldMap.address, "Bắc Ninh");
    const [lng, lat] = f.geometry.coordinates;

    const vu = voltage.toUpperCase();
    const mvFill = vu.includes("35/6") ? "#e11d48" : vu.startsWith("22") ? "#0284c7" : "#ea580c";

    const marker = L.circleMarker([lat, lng], {
      radius: 8,
      fillColor: mvFill,
      color: "#0f172a",
      weight: 2.2,
      fillOpacity: 0.96
    })
      .bindTooltip(`${title}${code && code !== title ? " [" + code + "]" : ""} (${voltage})`)
      .bindPopup(
        buildPopupHtml("mv", "TBA Trung thế", title, [
          ["Số hiệu", code],
          ["Cấp điện áp", voltage],
          ["Lộ cấp điện", lo],
          ["Tổng công suất", cap],
          ["Địa chỉ", addr]
        ])
      );

    layerGroups.substationsMVGroup.addLayer(marker);
    gridSearchItems.push(
      buildSearchEntry({
        type: "tba-mv",
        badge: "TBA Trung thế",
        priority: 1,
        soHieu: code,
        title,
        subtitle: `${voltage}${cap ? " • " + cap : ""} • ${addr}`,
        extra: lo,
        latLng: [lat, lng],
        layer: marker,
        checkboxId: "chkSubstationsMV"
      })
    );
  });

  // 4. Trạm biến áp Phân phối (3.423 trạm - Leaflet MarkerCluster thay cho Point Cluster nội bộ QGIS)
  let subsDistCount = 0;
  const distMarkers = [];
  (DATASET.substationsDist.features || []).forEach((f) => {
    if (!f.geometry || f.geometry.type !== "Point") return;
    const p = f.properties || {};
    const voltage = pickField(p, APP_CONFIG.fieldMap.voltage, "22/0.4kV");
    if (!matchVoltage(voltage, criteria.voltage)) return;

    subsDistCount++;
    const code = pickField(p, ["soHieu"], "");
    const name = pickField(p, ["ten"], "") || code || "TBA Phân phối";
    const lo = pickField(p, ["loCapDien"], "");
    const cap = pickField(p, ["congSuat"], "");
    const owner = pickField(p, ["taiSan"], "");
    const addr = pickField(p, APP_CONFIG.fieldMap.address, "Bắc Ninh");
    const [lng, lat] = f.geometry.coordinates;

    const marker = L.circleMarker([lat, lng], {
      radius: 5.5,
      fillColor: "#f59e0b",
      color: "#1e293b",
      weight: 1.4,
      fillOpacity: 0.92
    })
      .bindTooltip(`${name}${code && code !== name ? " [" + code + "]" : ""}`)
      .bindPopup(
        buildPopupHtml("dist", "TBA Phân phối", name, [
          ["Số hiệu", code],
          ["Cấp điện áp", voltage],
          ["Công suất", cap ? `${cap} kVA` : ""],
          ["Lộ cấp điện", lo],
          ["Tài sản", owner],
          ["Địa chỉ", addr]
        ])
      );

    distMarkers.push(marker);
    gridSearchItems.push(
      buildSearchEntry({
        type: "tba-dist",
        badge: "TBA Phân phối",
        priority: 2,
        soHieu: code,
        title: name,
        subtitle: `${voltage}${cap ? " • " + cap + " kVA" : ""} • ${addr}`,
        extra: lo,
        latLng: [lat, lng],
        layer: marker,
        clusterGroup: layerGroups.substationsDistCluster,
        checkboxId: "chkSubstationsDist"
      })
    );
  });
  layerGroups.substationsDistCluster.addLayers(distMarkers);

  // 5. Cột điện trung thế (1.930 cột - Scale Visibility Zoom >= 14 + Cluster + Hỗ trợ tìm kiếm mã cột)
  let polesCount = 0;
  const poleMarkers = [];
  (DATASET.poles.features || []).forEach((f) => {
    if (!f.geometry || f.geometry.type !== "Point") return;
    const p = f.properties || {};
    const voltage = pickField(p, APP_CONFIG.fieldMap.voltage, "22kV");
    if (!matchVoltage(voltage, criteria.voltage)) return;

    polesCount++;
    const code = pickField(p, ["soHieu", "ten"], "Cột trung thế");
    const lo = pickField(p, ["loCapDien"], "");
    const mat = pickField(p, ["vatLieuCT"], "");
    const height = pickField(p, ["chieuCao"], "");
    const addr = pickField(p, ["diaChi"], "");
    const [lng, lat] = f.geometry.coordinates;

    const poleMarker = L.circleMarker([lat, lng], {
      radius: 4.2,
      fillColor: "#475569",
      color: "#ffffff",
      weight: 1.3,
      fillOpacity: 0.92
    })
      .bindTooltip(`${code} (${voltage})`)
      .bindPopup(
        buildPopupHtml("", "Cột điện trung thế", code, [
          ["Số hiệu cột", code],
          ["Cấp điện áp", voltage],
          ["Lộ cấp điện", lo],
          ["Vật liệu", mat],
          ["Chiều cao", height ? `${height} m` : ""],
          ["Địa chỉ", addr]
        ])
      );

    poleMarkers.push(poleMarker);
    gridSearchItems.push(
      buildSearchEntry({
        type: "pole",
        badge: "Cột điện",
        priority: 5,
        soHieu: code,
        title: code,
        subtitle: `${voltage}${addr ? " • " + addr : ""}`,
        extra: lo,
        latLng: [lat, lng],
        layer: poleMarker,
        clusterGroup: layerGroups.polesCluster,
        checkboxId: "chkPoles"
      })
    );
  });
  layerGroups.polesCluster.addLayers(poleMarkers);

  searchableItems = [...gridSearchItems, ...staticSearchItems];
  syncPoleScaleVisibility();

  updateLayerCountBadges({
    substationsMV: subsMVCount,
    substationsDist: subsDistCount,
    poles: polesCount,
    linesOverhead: matchedOverhead.length,
    linesUnderground: matchedUnderground.length,
    powerOffices: staticStats.officesCount,
    powerZones: staticStats.zonesCount,
    adminBoundary: staticStats.adminCount
  });

  updateDashboardStats({
    overheadLines: matchedOverhead,
    undergroundLines: matchedUnderground,
    substationsMVCount: subsMVCount,
    substationsDistCount: subsDistCount,
    polesCount,
    zonesCount: staticStats.zonesCount,
    officesCount: staticStats.officesCount
  });
}

function syncPoleScaleVisibility() {
  const zoom = map.getZoom();
  const userChecked = document.getElementById("chkPoles").checked;
  const requireZoomGate = (DATASET.poles.features || []).length > 300;
  const isZoomReady = !requireZoomGate || zoom >= APP_CONFIG.poleMinZoom;
  const shouldShow = userChecked && isZoomReady;

  if (shouldShow && !map.hasLayer(layerGroups.polesCluster)) {
    map.addLayer(layerGroups.polesCluster);
  } else if (!shouldShow && map.hasLayer(layerGroups.polesCluster)) {
    map.removeLayer(layerGroups.polesCluster);
  }

  const hintEl = document.getElementById("zoomScaleHint");
  if (hintEl) {
    const statusText = !userChecked
      ? "Lớp cột điện đang tắt"
      : isZoomReady
      ? "Đang hiển thị chi tiết cột điện"
      : `Phóng to (&ge; ${APP_CONFIG.poleMinZoom}) để hiện 1.930 cột điện`;
    const dotClass = shouldShow ? "visible" : "gated";
    const coordsText = document.getElementById("mapCoords")?.textContent || "21.1250, 106.1000";

    hintEl.innerHTML =
      `<span class="zoom-status-dot ${dotClass}"></span>` +
      `<span>Zoom: <strong id="lblZoomLevel">${zoom}</strong> — ${statusText}</span>` +
      `<span id="mapCoords" class="map-coords-chip">${coordsText}</span>`;
  }
}

map.on("zoomend", syncPoleScaleVisibility);
map.on("mousemove", (e) => {
  const coordsEl = document.getElementById("mapCoords");
  if (coordsEl) {
    coordsEl.textContent = `${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)}`;
  }
});

renderStaticReferenceLayers();
