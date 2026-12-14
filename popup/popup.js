const SQ_YD_TO_SQ_M = 0.83612736;

const REGION_CONFIG = {
  ahmedabad_central: { vighaInVaar: 1935.95, gunthaPerVigha: 16, biswaPerVigha: 20 },
  surat_south_gujarat: { vighaInVaar: 2854.83, gunthaPerVigha: 23.5, biswaPerVigha: 20 },
  saurashtra: { vighaInVaar: 1913.58, gunthaPerVigha: 16, biswaPerVigha: 20 },
  north_gujarat: { vighaInVaar: 2419.49, gunthaPerVigha: 20, biswaPerVigha: 20 },
  standard_govt: { vighaInVaar: 4840.17, gunthaPerVigha: 39.5, biswaPerVigha: 20 }
};

const UNITS = [
  { key: "sq_m", label: "Square Meter", sqM: 1 },
  { key: "sq_yd", label: "Square Yard", sqM: SQ_YD_TO_SQ_M },
  { key: "sq_ft", label: "Square Feet", sqM: 0.09290304 },
  { key: "acre", label: "Acre", sqM: 4046.8564224 },
  { key: "hectare", label: "Hectare", sqM: 10000 },
  { key: "vigha", label: "Vigha", sqM: 0, regional: true },
  { key: "guntha", label: "Guntha", sqM: 0, regional: true },
  { key: "biswa", label: "Biswa", sqM: 0, regional: true },
  { key: "vaar", label: "Vaar", sqM: SQ_YD_TO_SQ_M, regional: true }
];

const unitByKey = new Map(UNITS.map((unit) => [unit.key, unit]));

const tabButtons = document.querySelectorAll(".tab");
const panelAreaPrice = document.getElementById("panelAreaPrice");
const panelValuation = document.getElementById("panelValuation");
const panelFloorArea = document.getElementById("panelFloorArea");
const resultsBody = document.getElementById("resultsBody");
const regionSelect = document.getElementById("regionSelect");
const clearBtn = document.getElementById("clearBtn");
const floorRowsContainer = document.getElementById("floorRows");
const floorAreaResultEl = document.getElementById("floorAreaResult");
const floorClearBtn = document.getElementById("floorClearBtn");

const areaInputs = new Map();
const priceInputs = new Map();

let currentAreaSqM = null;
let currentPricePerSqM = null;
let lastAreaSourceKey = null;
let lastPriceSourceKey = null;

function formatInputNumber(value, maxDecimals) {
  if (!Number.isFinite(value)) return "";
  return String(Number(value.toFixed(maxDecimals)));
}

function syncAreaInputs(sourceKey) {
  for (const unit of UNITS) {
    if (unit.key === sourceKey) continue;
    const input = areaInputs.get(unit.key);
    input.value = currentAreaSqM !== null ? formatInputNumber(currentAreaSqM / unit.sqM, 4) : "";
  }
}

function syncPriceInputs(sourceKey) {
  for (const unit of UNITS) {
    if (unit.key === sourceKey) continue;
    const input = priceInputs.get(unit.key);
    input.value =
      currentPricePerSqM !== null ? formatInputNumber(currentPricePerSqM * unit.sqM, 2) : "";
  }
}

function buildTable() {
  resultsBody.innerHTML = "";

  for (const unit of UNITS) {
    const tr = document.createElement("tr");

    const tdLabel = document.createElement("td");
    if (unit.regional) {
      const labelWrap = document.createElement("span");
      labelWrap.className = "unit-label-wrap";
      const labelText = document.createElement("span");
      labelText.textContent = unit.label;
      const badge = document.createElement("span");
      badge.className = "unit-badge";
      badge.textContent = "Regional";
      badge.title = "Changes based on selected region";
      labelWrap.append(labelText, badge);
      tdLabel.appendChild(labelWrap);
    } else {
      tdLabel.textContent = unit.label;
    }

    const tdArea = document.createElement("td");
    const areaInput = document.createElement("input");
    areaInput.type = "number";
    areaInput.min = "0";
    areaInput.step = "any";
    areaInput.placeholder = "0";
    areaInput.className = "cell-input";
    areaInput.setAttribute("aria-label", `${unit.label} area`);
    areaInput.addEventListener("input", () => {
      const val = parseFloat(areaInput.value);
      if (areaInput.value.trim() !== "" && Number.isFinite(val) && val >= 0) {
        currentAreaSqM = val * unit.sqM;
        lastAreaSourceKey = unit.key;
      } else {
        currentAreaSqM = null;
        lastAreaSourceKey = null;
      }
      syncAreaInputs(unit.key);
    });
    tdArea.appendChild(areaInput);
    areaInputs.set(unit.key, areaInput);

    const tdPrice = document.createElement("td");
    const priceWrap = document.createElement("div");
    priceWrap.className = "price-input-wrap";
    const currencyPrefix = document.createElement("span");
    currencyPrefix.className = "currency-prefix";
    currencyPrefix.textContent = "₹";
    const priceInput = document.createElement("input");
    priceInput.type = "number";
    priceInput.min = "0";
    priceInput.step = "any";
    priceInput.placeholder = "0";
    priceInput.className = "cell-input";
    priceInput.setAttribute("aria-label", `Price per ${unit.label}`);
    priceInput.addEventListener("input", () => {
      const val = parseFloat(priceInput.value);
      if (priceInput.value.trim() !== "" && Number.isFinite(val) && val >= 0) {
        currentPricePerSqM = val / unit.sqM;
        lastPriceSourceKey = unit.key;
      } else {
        currentPricePerSqM = null;
        lastPriceSourceKey = null;
      }
      syncPriceInputs(unit.key);
    });
    priceWrap.append(currencyPrefix, priceInput);
    tdPrice.appendChild(priceWrap);
    priceInputs.set(unit.key, priceInput);

    tr.append(tdLabel, tdArea, tdPrice);
    resultsBody.appendChild(tr);
  }
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.tab;
    tabButtons.forEach((b) => {
      const isActive = b === btn;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-selected", String(isActive));
    });
    panelAreaPrice.classList.toggle("active", target === "areaPrice");
    panelValuation.classList.toggle("active", target === "valuation");
    panelFloorArea.classList.toggle("active", target === "floorArea");
  });
});

function applyRegion(regionKey) {
  const config = REGION_CONFIG[regionKey] || REGION_CONFIG.ahmedabad_central;
  const vighaSqM = config.vighaInVaar * SQ_YD_TO_SQ_M;

  unitByKey.get("vigha").sqM = vighaSqM;
  unitByKey.get("guntha").sqM = vighaSqM / config.gunthaPerVigha;
  unitByKey.get("biswa").sqM = vighaSqM / config.biswaPerVigha;

  if (lastAreaSourceKey) {
    const sourceInput = areaInputs.get(lastAreaSourceKey);
    const val = parseFloat(sourceInput.value);
    if (sourceInput.value.trim() !== "" && Number.isFinite(val) && val >= 0) {
      currentAreaSqM = val * unitByKey.get(lastAreaSourceKey).sqM;
      syncAreaInputs(lastAreaSourceKey);
    }
  } else {
    syncAreaInputs(null);
  }

  if (lastPriceSourceKey) {
    const sourceInput = priceInputs.get(lastPriceSourceKey);
    const val = parseFloat(sourceInput.value);
    if (sourceInput.value.trim() !== "" && Number.isFinite(val) && val >= 0) {
      currentPricePerSqM = val / unitByKey.get(lastPriceSourceKey).sqM;
      syncPriceInputs(lastPriceSourceKey);
    }
  } else {
    syncPriceInputs(null);
  }
}

regionSelect.addEventListener("change", () => {
  applyRegion(regionSelect.value);
});

clearBtn.addEventListener("click", () => {
  currentAreaSqM = null;
  currentPricePerSqM = null;
  lastAreaSourceKey = null;
  lastPriceSourceKey = null;
  syncAreaInputs(null);
  syncPriceInputs(null);
});

function formatFloorNumber(value) {
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4
  });
}

function getFloorRowValue(input) {
  const val = parseFloat(input.value);
  return input.value.trim() !== "" && Number.isFinite(val) && val >= 0 ? val : null;
}

function refreshFloorRowMetadata() {
  const rows = [...floorRowsContainer.querySelectorAll(".floor-row")];
  rows.forEach((row, index) => {
    row.querySelector(".floor-room-num").textContent = `R${index + 1}`;
    const removeBtn = row.querySelector(".floor-remove-btn");
    const isOnlyEmptyLast = rows.length === 1;
    removeBtn.classList.toggle("hidden", isOnlyEmptyLast);
  });
}

function updateFloorArea() {
  const rows = [...floorRowsContainer.querySelectorAll(".floor-row")];
  let total = 0;
  let hasValidRoom = false;

  for (const row of rows) {
    const lengthInput = row.querySelector(".floor-length");
    const breadthInput = row.querySelector(".floor-breadth");
    const rowAreaEl = row.querySelector(".floor-row-area");

    const length = getFloorRowValue(lengthInput);
    const breadth = getFloorRowValue(breadthInput);

    if (length !== null && breadth !== null) {
      const area = length * breadth;
      rowAreaEl.textContent = formatFloorNumber(area);
      total += area;
      hasValidRoom = true;
    } else {
      rowAreaEl.textContent = "—";
    }
  }

  floorAreaResultEl.textContent = hasValidRoom ? formatFloorNumber(total) : "—";

  const lastRow = rows[rows.length - 1];
  if (lastRow) {
    const lastLength = getFloorRowValue(lastRow.querySelector(".floor-length"));
    const lastBreadth = getFloorRowValue(lastRow.querySelector(".floor-breadth"));
    if (lastLength !== null && lastBreadth !== null) {
      addFloorRow();
    }
  }
}

function addFloorRow() {
  const row = document.createElement("div");
  row.className = "floor-row";

  const roomBadge = document.createElement("span");
  roomBadge.className = "floor-room-num";

  const lengthInput = document.createElement("input");
  lengthInput.type = "number";
  lengthInput.min = "0";
  lengthInput.step = "any";
  lengthInput.placeholder = "0";
  lengthInput.className = "cell-input floor-input floor-length";
  lengthInput.setAttribute("aria-label", "Room length");

  const timesSign = document.createElement("span");
  timesSign.className = "multiply-sign";
  timesSign.setAttribute("aria-hidden", "true");
  timesSign.textContent = "×";

  const breadthInput = document.createElement("input");
  breadthInput.type = "number";
  breadthInput.min = "0";
  breadthInput.step = "any";
  breadthInput.placeholder = "0";
  breadthInput.className = "cell-input floor-input floor-breadth";
  breadthInput.setAttribute("aria-label", "Room breadth");

  const rowAreaEl = document.createElement("span");
  rowAreaEl.className = "floor-row-area";
  rowAreaEl.textContent = "—";

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "floor-remove-btn";
  removeBtn.title = "Remove room";
  removeBtn.setAttribute("aria-label", "Remove room");
  removeBtn.textContent = "×";
  removeBtn.addEventListener("click", () => {
    row.remove();
    if (floorRowsContainer.children.length === 0) {
      addFloorRow();
    }
    refreshFloorRowMetadata();
    updateFloorArea();
  });

  lengthInput.addEventListener("input", updateFloorArea);
  breadthInput.addEventListener("input", updateFloorArea);

  row.append(roomBadge, lengthInput, timesSign, breadthInput, rowAreaEl, removeBtn);
  floorRowsContainer.appendChild(row);
  refreshFloorRowMetadata();
}

function resetFloorRows() {
  floorRowsContainer.innerHTML = "";
  addFloorRow();
  updateFloorArea();
}

floorClearBtn.addEventListener("click", resetFloorRows);

buildTable();
applyRegion(regionSelect.value);
resetFloorRows();
