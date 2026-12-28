/**
 * Module Tương tác UI: Bộ lọc capDienAp / loaiCap, Bật/Tắt nhanh 8 lớp & Tìm kiếm bay tới vị trí
 * (Phụ trách chính: Thành viên 3)
 */

(function initControls() {
  const searchInput = document.getElementById("searchInput");
  const searchResultsEl = document.getElementById("searchResults");
  const filterVoltageEl = document.getElementById("filterVoltage");
  const filterLineTypeEl = document.getElementById("filterLineType");
  const btnSearch = document.getElementById("btnSearch");
  const btnResetFilters = document.getElementById("btnResetFilters");

  let activeResultIndex = -1;
  let currentMatches = [];
  let searchDebounceTimer = null;

  function enhanceSidebarUI() {
    // 1. Bọc input tìm kiếm để thêm nút xóa nhanh (×)
    const searchRow = searchInput.closest(".search-row");
    if (searchRow && !searchRow.querySelector(".search-input-wrap")) {
      const wrap = document.createElement("div");
      wrap.className = "search-input-wrap";
      searchInput.parentNode.insertBefore(wrap, searchInput);
      wrap.appendChild(searchInput);

      const clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.id = "btnClearSearch";
      clearBtn.className = "btn-clear-search";
      clearBtn.title = "Xóa từ khóa tìm kiếm";
      clearBtn.innerHTML = "&times;";
      clearBtn.addEventListener("click", () => {
        searchInput.value = "";
        clearBtn.classList.remove("visible");
        clearSearchResults();
        searchInput.focus();
      });
      wrap.appendChild(clearBtn);
    }

    // 2. Thanh tóm tắt trạng thái bộ lọc hiện tại
    if (!document.getElementById("filterSummaryBar")) {
      const summaryBar = document.createElement("div");
      summaryBar.id = "filterSummaryBar";
      summaryBar.className = "filter-summary-bar hidden";
      btnResetFilters.parentNode.insertBefore(summaryBar, btnResetFilters);
    }

    // 3. Nút bật hết / tắt hết / chỉ xem lưới điện + chú giải cấp điện áp
    const togglesContainer = document.querySelector(".layer-toggles");
    if (togglesContainer) {
      const section = togglesContainer.closest(".panel-section");
      const titleEl = section?.querySelector(".section-title");
      if (titleEl && !titleEl.querySelector(".layer-quick-actions")) {
        const actions = document.createElement("div");
        actions.className = "layer-quick-actions";

        const btnAll = document.createElement("button");
        btnAll.type = "button";
        btnAll.className = "layer-quick-btn";
        btnAll.textContent = "Bật hết";
        btnAll.addEventListener("click", () => setAllLayerChecks(true));

        const btnNone = document.createElement("button");
        btnNone.type = "button";
        btnNone.className = "layer-quick-btn";
        btnNone.textContent = "Tắt hết";
        btnNone.addEventListener("click", () => setAllLayerChecks(false));

        const btnGridOnly = document.createElement("button");
        btnGridOnly.type = "button";
        btnGridOnly.className = "layer-quick-btn";
        btnGridOnly.textContent = "Chỉ lưới điện";
        btnGridOnly.title = "Ẩn lớp địa phận xã & phân vùng nền để xem rõ lưới điện";
        btnGridOnly.addEventListener("click", () => {
          setLayerCheck("chkSubstationsMV", true);
          setLayerCheck("chkSubstationsDist", true);
          setLayerCheck("chkPoles", true);
          setLayerCheck("chkLinesOverhead", true);
          setLayerCheck("chkLinesUnderground", true);
          setLayerCheck("chkPowerOffices", true);
          setLayerCheck("chkPowerZones", false);
          setLayerCheck("chkAdminBoundary", false);
        });

        actions.appendChild(btnAll);
        actions.appendChild(btnNone);
        actions.appendChild(btnGridOnly);
        titleEl.appendChild(actions);
      }

      if (!section?.querySelector(".voltage-legend")) {
        const vLegend = document.createElement("div");
        vLegend.className = "voltage-legend";
        vLegend.innerHTML =
          `<span class="voltage-legend-item"><span class="v-swatch" style="background:#e11d48"></span>35kV nổi</span>` +
          `<span class="voltage-legend-item"><span class="v-swatch" style="background:#0284c7"></span>22kV nổi</span>` +
          `<span class="voltage-legend-item"><span class="v-swatch" style="border-top:3px dashed #7c3aed;height:0;background:none"></span>Cáp ngầm</span>` +
          `<span class="voltage-legend-item"><span class="v-swatch" style="background:#0ea5e9"></span>6–10kV</span>`;
        togglesContainer.parentNode.appendChild(vLegend);
      }
    }
  }

  function setLayerCheck(checkboxId, checked) {
    const chk = document.getElementById(checkboxId);
    if (!chk || chk.checked === checked) return;
    chk.checked = checked;
    chk.dispatchEvent(new Event("change"));
  }

  function setAllLayerChecks(checked) {
    [
      "chkSubstationsMV",
      "chkSubstationsDist",
      "chkPoles",
      "chkLinesOverhead",
      "chkLinesUnderground",
      "chkPowerOffices",
      "chkPowerZones",
      "chkAdminBoundary"
    ].forEach((id) => setLayerCheck(id, checked));
  }

  function updateFilterSummary(voltage, lineType) {
    const bar = document.getElementById("filterSummaryBar");
    if (!bar) return;

    const parts = [];
    if (voltage !== "ALL") {
      const vLabel = filterVoltageEl.options[filterVoltageEl.selectedIndex]?.text || voltage;
      parts.push(`Điện áp: ${vLabel}`);
    }
    if (lineType !== "ALL") {
      const lLabel = filterLineTypeEl.options[filterLineTypeEl.selectedIndex]?.text || lineType;
      parts.push(`Cáp: ${lLabel}`);
    }

    if (parts.length === 0) {
      bar.classList.add("hidden");
      bar.textContent = "";
    } else {
      bar.classList.remove("hidden");
      bar.textContent = `Đang lọc • ${parts.join(" | ")}`;
    }
  }

  function applyFilters() {
    const voltage = filterVoltageEl.value;
    const lineType = filterLineTypeEl.value;
    renderLayersWithFilter({ voltage, lineType });
    updateFilterSummary(voltage, lineType);

    if (searchInput.value.trim() && searchResultsEl.children.length > 0) {
      runSearch();
    }
  }

  filterVoltageEl.addEventListener("change", applyFilters);
  filterLineTypeEl.addEventListener("change", applyFilters);

  btnResetFilters.addEventListener("click", () => {
    filterVoltageEl.value = "ALL";
    filterLineTypeEl.value = "ALL";
    searchInput.value = "";
    document.getElementById("btnClearSearch")?.classList.remove("visible");
    clearSearchResults();
    applyFilters();
  });

  const toggleMappings = [
    ["chkSubstationsMV", layerGroups.substationsMVGroup],
    ["chkSubstationsDist", layerGroups.substationsDistCluster],
    ["chkLinesOverhead", layerGroups.linesOverhead],
    ["chkLinesUnderground", layerGroups.linesUnderground],
    ["chkPowerOffices", layerGroups.powerOffices],
    ["chkPowerZones", layerGroups.powerZones],
    ["chkAdminBoundary", layerGroups.adminBoundary]
  ];

  toggleMappings.forEach(([checkboxId, group]) => {
    const el = document.getElementById(checkboxId);
    if (!el) return;
    el.addEventListener("change", (e) => {
      if (e.target.checked) map.addLayer(group);
      else map.removeLayer(group);
    });
  });

  document.getElementById("chkPoles")?.addEventListener("change", syncPoleScaleVisibility);

  function clearSearchResults() {
    searchResultsEl.innerHTML = "";
    currentMatches = [];
    activeResultIndex = -1;
  }

  function scoreMatch(item, rawKw, normKw) {
    const codeNorm = normalizeText(item.soHieu || "");
    const titleNorm = normalizeText(item.title || "");
    let score = item.priority * 100;

    if (codeNorm && codeNorm === normKw) score -= 90;
    else if (codeNorm && codeNorm.startsWith(normKw)) score -= 70;
    else if (codeNorm && codeNorm.includes(normKw)) score -= 50;
    else if (titleNorm.startsWith(normKw)) score -= 35;
    else if (item.searchRaw.includes(rawKw)) score -= 15;

    return score;
  }

  function highlightActiveItem() {
    const items = searchResultsEl.querySelectorAll("li[data-idx]");
    items.forEach((li, idx) => {
      const isActive = idx === activeResultIndex;
      li.classList.toggle("active", isActive);
      if (isActive) li.scrollIntoView({ block: "nearest" });
    });
  }

  const sidebarEl = document.getElementById("sidebar");
  const backdropEl = document.getElementById("sidebarBackdrop");

  function isMobileViewport() {
    return window.innerWidth <= 860;
  }

  function setSidebarOpen(open) {
    if (!sidebarEl) return;
    sidebarEl.classList.toggle("collapsed", !open);
    if (backdropEl) {
      backdropEl.classList.toggle("active", open && isMobileViewport());
    }
    setTimeout(() => map.invalidateSize(), 280);
  }

  function selectMatch(item) {
    if (!item) return;
    clearSearchResults();
    if (isMobileViewport()) {
      setSidebarOpen(false);
    }
    flyToSearchItem(item);
  }

  function runSearch() {
    const rawKw = searchInput.value.trim().toLowerCase();
    const normKw = normalizeText(rawKw);
    document.getElementById("btnClearSearch")?.classList.toggle("visible", rawKw.length > 0);

    clearSearchResults();
    if (!rawKw) return;

    const matches = searchableItems
      .filter((item) => item.searchRaw.includes(rawKw) || item.searchNorm.includes(normKw))
      .sort((a, b) => scoreMatch(a, rawKw, normKw) - scoreMatch(b, rawKw, normKw))
      .slice(0, 25);

    if (matches.length === 0) {
      const li = document.createElement("li");
      li.className = "sr-empty";
      li.textContent = "Không tìm thấy trạm biến áp, cột, tuyến dây hoặc đơn vị phù hợp.";
      searchResultsEl.appendChild(li);
      return;
    }

    currentMatches = matches;
    matches.forEach((item, idx) => {
      const li = document.createElement("li");
      li.dataset.idx = String(idx);

      const topRow = document.createElement("div");
      topRow.className = "sr-item-top";

      const badge = document.createElement("span");
      badge.className = `sr-badge ${item.type}`;
      badge.textContent = item.badge;
      topRow.appendChild(badge);

      if (item.soHieu) {
        const codeSpan = document.createElement("span");
        codeSpan.className = "sr-code";
        codeSpan.textContent = item.soHieu;
        topRow.appendChild(codeSpan);
      }

      const titleDiv = document.createElement("div");
      titleDiv.className = "sr-title";
      titleDiv.textContent = item.title;

      const subDiv = document.createElement("div");
      subDiv.className = "sr-sub";
      subDiv.textContent = item.subtitle;

      li.appendChild(topRow);
      li.appendChild(titleDiv);
      if (item.subtitle) li.appendChild(subDiv);

      li.addEventListener("click", () => {
        selectMatch(item);
      });

      searchResultsEl.appendChild(li);
    });
  }

  // Click lại vào ô tìm kiếm sẽ mở lại danh sách kết quả nếu đã có từ khóa
  searchInput.addEventListener("focus", () => {
    if (searchInput.value.trim() && searchResultsEl.children.length === 0) {
      runSearch();
    }
  });

  btnSearch.addEventListener("click", () => {
    runSearch();
    if (currentMatches.length === 1) {
      selectMatch(currentMatches[0]);
    }
  });

  searchInput.addEventListener("input", () => {
    const val = searchInput.value.trim();
    document.getElementById("btnClearSearch")?.classList.toggle("visible", val.length > 0);
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(runSearch, 160);
  });

  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && currentMatches.length > 0) {
      e.preventDefault();
      activeResultIndex = (activeResultIndex + 1) % currentMatches.length;
      highlightActiveItem();
    } else if (e.key === "ArrowUp" && currentMatches.length > 0) {
      e.preventDefault();
      activeResultIndex = activeResultIndex <= 0 ? currentMatches.length - 1 : activeResultIndex - 1;
      highlightActiveItem();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeResultIndex >= 0 && currentMatches[activeResultIndex]) {
        selectMatch(currentMatches[activeResultIndex]);
      } else {
        runSearch();
        if (currentMatches.length > 0) {
          selectMatch(currentMatches[0]);
        }
      }
    } else if (e.key === "Escape") {
      clearSearchResults();
    }
  });

  document.getElementById("btnResetView").addEventListener("click", () => {
    map.flyTo(APP_CONFIG.center, APP_CONFIG.initialZoom, { duration: 0.7 });
  });

  document.getElementById("btnToggleSidebar").addEventListener("click", () => {
    const currentlyCollapsed = sidebarEl.classList.contains("collapsed");
    setSidebarOpen(currentlyCollapsed);
  });

  backdropEl?.addEventListener("click", () => {
    setSidebarOpen(false);
  });

  window.addEventListener("resize", () => {
    if (!isMobileViewport() && backdropEl) {
      backdropEl.classList.remove("active");
    } else if (isMobileViewport() && backdropEl) {
      backdropEl.classList.toggle("active", !sidebarEl.classList.contains("collapsed"));
    }
  });

  // Trên màn hình điện thoại (<= 860px), mặc định đóng bảng điều khiển để người dùng quét QR thấy trọn bản đồ ngay
  if (isMobileViewport()) {
    sidebarEl.classList.add("collapsed");
  }

  enhanceSidebarUI();
  applyFilters();
})();
