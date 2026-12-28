/**
 * Module thống kê số liệu & vẽ biểu đồ Dashboard từ dữ liệu thực tế Bắc Ninh
 * (Phụ trách chính: Thành viên 4)
 */

let gridChartInstance = null;

function computeLineLengthKm(feature) {
  const rawMeters = pickField(feature.properties, APP_CONFIG.fieldMap.lengthMeters, "");
  const parsedMeters = parseFloat(rawMeters);
  if (rawMeters !== "" && !isNaN(parsedMeters) && parsedMeters > 0) {
    return parsedMeters / 1000.0; // Cột chieuDai trong DBF Bắc Ninh tính bằng mét (m)
  }
  const geom = feature.geometry;
  if (!geom) return 0;
  const segments =
    geom.type === "MultiLineString"
      ? geom.coordinates
      : geom.type === "LineString"
        ? [geom.coordinates]
        : [];
  let meters = 0;
  segments.forEach((coords) => {
    for (let i = 1; i < coords.length; i++) {
      meters += L.latLng(coords[i - 1][1], coords[i - 1][0]).distanceTo(L.latLng(coords[i][1], coords[i][0]));
    }
  });
  return meters / 1000.0;
}

function updateDashboardStats(statsInput) {
  let km22Overhead = 0;
  let km22Underground = 0;
  let km35Overhead = 0;
  let km35Underground = 0;
  let kmOther = 0;

  statsInput.overheadLines.forEach((f) => {
    const km = computeLineLengthKm(f);
    const v = pickField(f.properties, APP_CONFIG.fieldMap.voltage, "22kV").toUpperCase();
    if (v.startsWith("35")) km35Overhead += km;
    else if (v.startsWith("22")) km22Overhead += km;
    else kmOther += km;
  });

  statsInput.undergroundLines.forEach((f) => {
    const km = computeLineLengthKm(f);
    const v = pickField(f.properties, APP_CONFIG.fieldMap.voltage, "22kV").toUpperCase();
    if (v.startsWith("35")) km35Underground += km;
    else if (v.startsWith("22")) km22Underground += km;
    else kmOther += km;
  });

  const totalKm = km22Overhead + km22Underground + km35Overhead + km35Underground + kmOther;

  document.getElementById("kpiLineKm").textContent =
    `${totalKm.toLocaleString("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;
  document.getElementById("kpiSubstationCount").textContent =
    `${statsInput.substationsMVCount} TT / ${statsInput.substationsDistCount.toLocaleString("vi-VN")} PP`;
  document.getElementById("kpiPoleCount").textContent = statsInput.polesCount.toLocaleString("vi-VN");
  document.getElementById("kpiZoneCount").textContent =
    `${statsInput.zonesCount} vùng / ${statsInput.officesCount} đội`;

  const ctx = document.getElementById("gridChart");
  if (!ctx || typeof Chart === "undefined") return;

  const chartData = [
    Number(km22Overhead.toFixed(2)),
    Number(km22Underground.toFixed(2)),
    Number(km35Overhead.toFixed(2)),
    Number(km35Underground.toFixed(2)),
    Number(kmOther.toFixed(2))
  ];

  if (gridChartInstance) {
    gridChartInstance.data.datasets[0].data = chartData;
    gridChartInstance.update();
    return;
  }

  gridChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["22kV Nổi", "22kV Ngầm", "35kV Nổi", "35kV Ngầm", "6-10kV"],
      datasets: [
        {
          label: "Chiều dài (km)",
          data: chartData,
          backgroundColor: ["#0284c7", "#7c3aed", "#e11d48", "#be185d", "#0ea5e9"],
          borderRadius: 5
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => {
              const val = Number(context.raw) || 0;
              const sum = context.dataset.data.reduce((a, b) => a + (Number(b) || 0), 0);
              const pct = sum > 0 ? ((val / sum) * 100).toFixed(1) : "0.0";
              return `${val.toLocaleString("vi-VN", {
                minimumFractionDigits: 2,

                maximumFractionDigits: 2
              })} km (${pct}%)`;
            }
          }
        }
      },
      scales: { y: { beginAtZero: true, title: { display: true, text: "km" } } }
    }
  });
}
