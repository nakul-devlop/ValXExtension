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
const propertyTypeSelect = document.getElementById("propertyTypeSelect");
const valuationForm = document.getElementById("valuationForm");
const valuationLandEl = document.getElementById("valuationLand");
const valuationBungalowEl = document.getElementById("valuationBungalow");
const valuationOfficeEl = document.getElementById("valuationOffice");

const landClearBtn = document.getElementById("landClearBtn");
const landDownloadBtn = document.getElementById("landDownloadBtn");
const landDocGrossAreaInput = document.getElementById("landDocGrossArea");
const landDocGrossUnitSelect = document.getElementById("landDocGrossUnit");
const landDocGrossSqFtEl = document.getElementById("landDocGrossSqFt");
const landDocNetAreaInput = document.getElementById("landDocNetArea");
const landDocNetUnitSelect = document.getElementById("landDocNetUnit");
const landDocNetSqFtEl = document.getElementById("landDocNetSqFt");
const landVisitNetAreaInput = document.getElementById("landVisitNetArea");
const landVisitNetUnitSelect = document.getElementById("landVisitNetUnit");
const landVisitNetSqFtEl = document.getElementById("landVisitNetSqFt");
const landEnquiryRateInput = document.getElementById("landEnquiryRate");
const landEnquiryUnitSelect = document.getElementById("landEnquiryUnit");
const landEnquiryRateSqFtEl = document.getElementById("landEnquiryRateSqFt");
const landAdoptedRateInput = document.getElementById("landAdoptedRate");
const landAreaRadios = document.querySelectorAll('input[name="landAreaChoice"]');
const landFinalSelectedAreaEl = document.getElementById("landFinalSelectedArea");
const landFinalAdoptedRateEl = document.getElementById("landFinalAdoptedRate");
const landFinalValuationEl = document.getElementById("landFinalValuation");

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

const SQ_FT_PER_HECTARE = 107639.1042;

const VALUATION_AREA_UNITS = [
  { key: "sq_m", label: "Square Meter", factor: 10000 },
  { key: "sq_yd", label: "Square Yard", factor: 11959.9005 },
  { key: "sq_ft", label: "Square Feet", factor: SQ_FT_PER_HECTARE },
  { key: "acre", label: "Acre", factor: 2.4711 },
  { key: "hectare", label: "Hectare", factor: 1 }
];

const valuationUnitFactorMap = new Map(
  VALUATION_AREA_UNITS.map((unit) => [unit.key, unit.factor])
);

const landAreasSqFt = {
  docGross: 0,
  docNet: 0,
  visitNet: 0
};

function parseNonNegativeNumber(rawValue) {
  if (typeof rawValue !== "string" || rawValue.trim() === "") return 0;
  const parsed = parseFloat(rawValue);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function formatIndianCurrencyNumber(value) {
  const safeValue = Number.isFinite(value) ? value : 0;
  return safeValue.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function convertAreaToSqFt(area, unitKey) {
  const factor = valuationUnitFactorMap.get(unitKey) || SQ_FT_PER_HECTARE;
  return area * (SQ_FT_PER_HECTARE / factor);
}

function convertRateToSqFt(rate, unitKey) {
  const factor = valuationUnitFactorMap.get(unitKey) || SQ_FT_PER_HECTARE;
  return rate * (factor / SQ_FT_PER_HECTARE);
}

function populateValuationUnitSelect(selectEl, defaultUnit = "sq_ft") {
  selectEl.innerHTML = "";
  for (const unit of VALUATION_AREA_UNITS) {
    const option = document.createElement("option");
    option.value = unit.key;
    option.textContent = unit.label;
    if (unit.key === defaultUnit) option.selected = true;
    selectEl.appendChild(option);
  }
}

let landSelectedAreaKey = "";

function recalculateFinalLandValuation() {
  const selectedKey = landSelectedAreaKey;
  const selectedArea = selectedKey ? landAreasSqFt[selectedKey] || 0 : 0;
  const adoptedRate = parseNonNegativeNumber(landAdoptedRateInput.value);
  const finalValuation = selectedArea * adoptedRate;

  landFinalSelectedAreaEl.textContent = formatIndianCurrencyNumber(selectedArea);
  landFinalAdoptedRateEl.textContent = `₹ ${formatIndianCurrencyNumber(adoptedRate)}`;
  landFinalValuationEl.textContent = `₹ ${formatIndianCurrencyNumber(finalValuation)}`;
}

const landAreaFields = [
  {
    key: "docGross",
    areaInput: landDocGrossAreaInput,
    unitSelect: landDocGrossUnitSelect,
    outputEl: landDocGrossSqFtEl
  },
  {
    key: "docNet",
    areaInput: landDocNetAreaInput,
    unitSelect: landDocNetUnitSelect,
    outputEl: landDocNetSqFtEl
  },
  {
    key: "visitNet",
    areaInput: landVisitNetAreaInput,
    unitSelect: landVisitNetUnitSelect,
    outputEl: landVisitNetSqFtEl
  }
];

function updateLandAreaField(field) {
  const area = parseNonNegativeNumber(field.areaInput.value);
  const converted = convertAreaToSqFt(area, field.unitSelect.value);
  landAreasSqFt[field.key] = converted;
  field.outputEl.textContent = `${formatIndianCurrencyNumber(converted)} Sq. Ft.`;
  recalculateFinalLandValuation();
}

function updateLandEnquiryRate() {
  const rate = parseNonNegativeNumber(landEnquiryRateInput.value);
  const convertedRate = convertRateToSqFt(rate, landEnquiryUnitSelect.value);
  landEnquiryRateSqFtEl.textContent = `₹ ${formatIndianCurrencyNumber(convertedRate)} / Sq. Ft.`;
  landAdoptedRateInput.value = convertedRate > 0 ? String(Number(convertedRate.toFixed(2))) : "";
  recalculateFinalLandValuation();
}

function resetLandValuation() {
  for (const field of landAreaFields) {
    field.areaInput.value = "";
    field.unitSelect.value = "sq_ft";
    updateLandAreaField(field);
  }
  landEnquiryRateInput.value = "";
  landEnquiryUnitSelect.value = "sq_ft";
  landSelectedAreaKey = "";
  for (const radio of landAreaRadios) {
    radio.checked = false;
  }
  updateLandEnquiryRate();
}

function initLandValuation() {
  for (const field of landAreaFields) {
    populateValuationUnitSelect(field.unitSelect, "sq_ft");
    field.areaInput.addEventListener("input", () => updateLandAreaField(field));
    field.unitSelect.addEventListener("change", () => updateLandAreaField(field));
  }

  populateValuationUnitSelect(landEnquiryUnitSelect, "sq_ft");
  landEnquiryRateInput.addEventListener("input", updateLandEnquiryRate);
  landEnquiryUnitSelect.addEventListener("change", updateLandEnquiryRate);

  landAdoptedRateInput.addEventListener("input", recalculateFinalLandValuation);
  for (const radio of landAreaRadios) {
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      landSelectedAreaKey = radio.value;
      recalculateFinalLandValuation();
    });
  }
  landClearBtn.addEventListener("click", resetLandValuation);
  landDownloadBtn.addEventListener("click", downloadLandValuationJpg);

  resetLandValuation();
}

const bungalowClearBtn = document.getElementById("bungalowClearBtn");
const bungalowDownloadBtn = document.getElementById("bungalowDownloadBtn");
const bungalowMultBUAInput = document.getElementById("bungalowMultBUA");
const bungalowMultSBUAInput = document.getElementById("bungalowMultSBUA");
const bungalowDocLandAreaInput = document.getElementById("bungalowDocLandArea");
const bungalowDocLandUnitSelect = document.getElementById("bungalowDocLandUnit");
const bungalowDocLandSqFtEl = document.getElementById("bungalowDocLandSqFt");
const bungalowVisitLandAreaInput = document.getElementById("bungalowVisitLandArea");
const bungalowVisitLandUnitSelect = document.getElementById("bungalowVisitLandUnit");
const bungalowVisitLandSqFtEl = document.getElementById("bungalowVisitLandSqFt");
const bungalowDocAreaInput = document.getElementById("bungalowDocArea");
const bungalowDocUnitSelect = document.getElementById("bungalowDocUnit");
const bungalowDocAreaTypeSelect = document.getElementById("bungalowDocAreaType");
const bungalowDocCAEl = document.getElementById("bungalowDocCA");
const bungalowDocBUAEl = document.getElementById("bungalowDocBUA");
const bungalowDocSBUAEl = document.getElementById("bungalowDocSBUA");
const bungalowVisitAreaInput = document.getElementById("bungalowVisitArea");
const bungalowVisitAreaTypeSelect = document.getElementById("bungalowVisitAreaType");
const bungalowVisitCAEl = document.getElementById("bungalowVisitCA");
const bungalowVisitBUAEl = document.getElementById("bungalowVisitBUA");
const bungalowVisitSBUAEl = document.getElementById("bungalowVisitSBUA");
const bungalowConstructionRateInput = document.getElementById("bungalowConstructionRate");
const bungalowConstSelectedAreaEl = document.getElementById("bungalowConstSelectedArea");
const bungalowConstRateOutEl = document.getElementById("bungalowConstRateOut");
const bungalowConstValuationOutEl = document.getElementById("bungalowConstValuationOut");
const bungalowUnitValueInput = document.getElementById("bungalowUnitValueInput");
const bungalowOpt1ConstValEl = document.getElementById("bungalowOpt1ConstVal");
const bungalowOpt1UnitValEl = document.getElementById("bungalowOpt1UnitVal");
const bungalowOpt1LandAmountEl = document.getElementById("bungalowOpt1LandAmount");
const bungalowOpt1DerivedRateEl = document.getElementById("bungalowOpt1DerivedRate");
const bungalowLandRateInput = document.getElementById("bungalowLandRateInput");
const bungalowLandRateUnitSelect = document.getElementById("bungalowLandRateUnit");
const bungalowLandRateSqFtEl = document.getElementById("bungalowLandRateSqFt");
const bungalowRateAdoptedInput = document.getElementById("bungalowRateAdoptedInput");
const bungalowLandAreaRadios = document.querySelectorAll('input[name="bungalowLandAreaChoice"]');
const bungalowBuaRadios = document.querySelectorAll('input[name="bungalowBuaChoice"]');
const bungalowAmenitiesInput = document.getElementById("bungalowAmenitiesInput");
const bungalowTempAreaInput = document.getElementById("bungalowTempArea");
const bungalowTempRateInput = document.getElementById("bungalowTempRate");
const bungalowTempValueEl = document.getElementById("bungalowTempValue");
const bungalowFinalLandCalcEl = document.getElementById("bungalowFinalLandCalc");
const bungalowFinalConstCalcEl = document.getElementById("bungalowFinalConstCalc");
const bungalowFinalConstCostEl = document.getElementById("bungalowFinalConstCost");
const bungalowFinalTempCalcEl = document.getElementById("bungalowFinalTempCalc");
const bungalowFinalTempValEl = document.getElementById("bungalowFinalTempVal");
const bungalowFinalInquiryValEl = document.getElementById("bungalowFinalInquiryVal");
const bungalowFinalAmenitiesEl = document.getElementById("bungalowFinalAmenities");
const bungalowFinalTotalEl = document.getElementById("bungalowFinalTotal");

const AREA_BREAKDOWN_TYPES = [
  { key: "carpet", label: "Carpet Area (CA)" },
  { key: "builtup", label: "Built-up Area (BUA)" },
  { key: "superbuiltup", label: "Super Built-up Area (SBUA)" }
];

const bungalowState = {
  docLandArea: 0,
  visitLandArea: 0,
  docCA: 0,
  docBUA: 0,
  docSBUA: 0,
  visitCA: 0,
  visitBUA: 0,
  visitSBUA: 0,
  selectedConstructionAreaKey: "",
  selectedInquiryAreaKey: "",
  constructionValuation: 0,
  adoptedLandValue: 0
};

function populateSelectOptions(selectEl, options, defaultValue) {
  selectEl.innerHTML = "";
  for (const opt of options) {
    const optionEl = document.createElement("option");
    optionEl.value = opt.key;
    optionEl.textContent = opt.label;
    if (opt.key === defaultValue) optionEl.selected = true;
    selectEl.appendChild(optionEl);
  }
}

function getBungalowMultipliers() {
  const rawBUA = parseNonNegativeNumber(bungalowMultBUAInput.value);
  const rawSBUA = parseNonNegativeNumber(bungalowMultSBUAInput.value);
  return {
    carpet: 1,
    builtup: rawBUA > 0 ? rawBUA : 1.2,
    superbuiltup: rawSBUA > 0 ? rawSBUA : 1.5
  };
}

function computeAreaBreakdown(areaInSqFt, areaType, multipliers) {
  const multiplier = multipliers[areaType] || 0;
  const ca = multiplier > 0 ? areaInSqFt / multiplier : 0;
  return {
    ca,
    bua: ca * multipliers.builtup,
    sbua: ca * multipliers.superbuiltup
  };
}

function recalculateBungalowFinal() {
  const landAreaKey = bungalowState.selectedInquiryAreaKey;
  const selectedLandArea = landAreaKey ? bungalowState[landAreaKey] || 0 : 0;
  const adoptedRate = parseNonNegativeNumber(bungalowRateAdoptedInput.value);
  const landValue = bungalowState.adoptedLandValue;

  const constAreaKey = bungalowState.selectedConstructionAreaKey;
  const selectedConstArea = constAreaKey ? bungalowState[constAreaKey] || 0 : 0;
  const constRate = parseNonNegativeNumber(bungalowConstructionRateInput.value);
  const constructionCost = bungalowState.constructionValuation;

  const tempArea = parseNonNegativeNumber(bungalowTempAreaInput.value);
  const tempRate = parseNonNegativeNumber(bungalowTempRateInput.value);
  const tempValue = tempArea * tempRate;
  bungalowTempValueEl.textContent = `₹ ${formatIndianCurrencyNumber(tempValue)}`;

  const amenities = parseNonNegativeNumber(bungalowAmenitiesInput.value);
  const total = constructionCost + landValue + tempValue + amenities;

  bungalowFinalLandCalcEl.textContent = `(${formatIndianCurrencyNumber(selectedLandArea)} * ${formatIndianCurrencyNumber(adoptedRate)})`;
  bungalowFinalInquiryValEl.textContent = `₹ ${formatIndianCurrencyNumber(landValue)}`;
  bungalowFinalConstCalcEl.textContent = `(${formatIndianCurrencyNumber(selectedConstArea)} * ${formatIndianCurrencyNumber(constRate)})`;
  bungalowFinalConstCostEl.textContent = `₹ ${formatIndianCurrencyNumber(constructionCost)}`;
  bungalowFinalTempCalcEl.textContent = `(${formatIndianCurrencyNumber(tempArea)} * ${formatIndianCurrencyNumber(tempRate)})`;
  bungalowFinalTempValEl.textContent = `₹ ${formatIndianCurrencyNumber(tempValue)}`;
  bungalowFinalAmenitiesEl.textContent = `₹ ${formatIndianCurrencyNumber(amenities)}`;
  bungalowFinalTotalEl.textContent = `₹ ${formatIndianCurrencyNumber(total)}`;
}

function recalculateBungalowRateAdopted() {
  const areaKey = bungalowState.selectedInquiryAreaKey;
  const selectedArea = areaKey ? bungalowState[areaKey] || 0 : 0;
  const adoptedRate = parseNonNegativeNumber(bungalowRateAdoptedInput.value);
  const adoptedLandValue = selectedArea * adoptedRate;

  bungalowState.adoptedLandValue = adoptedLandValue;
  recalculateBungalowFinal();
}

function recalculateBungalowInquiry() {
  const areaKey = bungalowState.selectedInquiryAreaKey;
  const selectedArea = areaKey ? bungalowState[areaKey] || 0 : 0;

  const unitValue = parseNonNegativeNumber(bungalowUnitValueInput.value);
  const landAmount = unitValue - bungalowState.constructionValuation;
  const isNegative = landAmount < 0;
  bungalowOpt1ConstValEl.textContent = `₹ ${formatIndianCurrencyNumber(bungalowState.constructionValuation)}`;
  bungalowOpt1UnitValEl.textContent = `₹ ${formatIndianCurrencyNumber(unitValue)}`;
  bungalowOpt1LandAmountEl.textContent = isNegative
    ? "NA"
    : `₹ ${formatIndianCurrencyNumber(landAmount)}`;
  let derivedRate = 0;
  if (isNegative) {
    bungalowOpt1DerivedRateEl.textContent = "NA";
  } else {
    derivedRate = selectedArea > 0 ? landAmount / selectedArea : 0;
    bungalowOpt1DerivedRateEl.textContent = `₹ ${formatIndianCurrencyNumber(derivedRate)}`;
  }

  const rawLandRate = parseNonNegativeNumber(bungalowLandRateInput.value);
  const landRate = convertRateToSqFt(rawLandRate, bungalowLandRateUnitSelect.value);
  bungalowLandRateSqFtEl.textContent = `₹ ${formatIndianCurrencyNumber(landRate)} / Sq. Ft.`;

  recalculateBungalowRateAdopted();
}

function recalculateBungalowConstructionCost() {
  const areaKey = bungalowState.selectedConstructionAreaKey;
  const selectedArea = areaKey ? bungalowState[areaKey] || 0 : 0;
  const rate = parseNonNegativeNumber(bungalowConstructionRateInput.value);
  const valuation = selectedArea * rate;

  bungalowState.constructionValuation = valuation;
  bungalowConstSelectedAreaEl.textContent = formatIndianCurrencyNumber(selectedArea);
  bungalowConstRateOutEl.textContent = `₹ ${formatIndianCurrencyNumber(rate)}`;
  bungalowConstValuationOutEl.textContent = `₹ ${formatIndianCurrencyNumber(valuation)}`;

  recalculateBungalowInquiry();
}

function recalculateBungalowDocumentedArea() {
  const multipliers = getBungalowMultipliers();
  const enteredArea = parseNonNegativeNumber(bungalowDocAreaInput.value);
  const areaSqFt = convertAreaToSqFt(enteredArea, bungalowDocUnitSelect.value);
  const breakdown = computeAreaBreakdown(areaSqFt, bungalowDocAreaTypeSelect.value, multipliers);

  bungalowState.docCA = breakdown.ca;
  bungalowState.docBUA = breakdown.bua;
  bungalowState.docSBUA = breakdown.sbua;

  bungalowDocCAEl.textContent = `${formatIndianCurrencyNumber(breakdown.ca)} Sq. Ft.`;
  bungalowDocBUAEl.textContent = `${formatIndianCurrencyNumber(breakdown.bua)} Sq. Ft.`;
  bungalowDocSBUAEl.textContent = `${formatIndianCurrencyNumber(breakdown.sbua)} Sq. Ft.`;
}

function recalculateBungalowVisitedArea() {
  const multipliers = getBungalowMultipliers();
  const enteredSqFt = parseNonNegativeNumber(bungalowVisitAreaInput.value);
  const breakdown = computeAreaBreakdown(
    enteredSqFt,
    bungalowVisitAreaTypeSelect.value,
    multipliers
  );

  bungalowState.visitCA = breakdown.ca;
  bungalowState.visitBUA = breakdown.bua;
  bungalowState.visitSBUA = breakdown.sbua;

  bungalowVisitCAEl.textContent = `${formatIndianCurrencyNumber(breakdown.ca)} Sq. Ft.`;
  bungalowVisitBUAEl.textContent = `${formatIndianCurrencyNumber(breakdown.bua)} Sq. Ft.`;
  bungalowVisitSBUAEl.textContent = `${formatIndianCurrencyNumber(breakdown.sbua)} Sq. Ft.`;
}

const bungalowLandAreaFields = [
  {
    key: "docLandArea",
    areaInput: bungalowDocLandAreaInput,
    unitSelect: bungalowDocLandUnitSelect,
    outputEl: bungalowDocLandSqFtEl
  },
  {
    key: "visitLandArea",
    areaInput: bungalowVisitLandAreaInput,
    unitSelect: bungalowVisitLandUnitSelect,
    outputEl: bungalowVisitLandSqFtEl
  }
];

function updateBungalowLandAreaField(field) {
  const area = parseNonNegativeNumber(field.areaInput.value);
  const converted = convertAreaToSqFt(area, field.unitSelect.value);
  bungalowState[field.key] = converted;
  field.outputEl.textContent = `${formatIndianCurrencyNumber(converted)} Sq. Ft.`;
  recalculateBungalowInquiry();
}

function recalculateAllBungalowAreas() {
  for (const field of bungalowLandAreaFields) {
    updateBungalowLandAreaField(field);
  }
  recalculateBungalowDocumentedArea();
  recalculateBungalowVisitedArea();
  recalculateBungalowConstructionCost();
}

function resetBungalowValuation() {
  bungalowMultBUAInput.value = "1.2";
  bungalowMultSBUAInput.value = "1.5";
  for (const field of bungalowLandAreaFields) {
    field.areaInput.value = "";
    field.unitSelect.value = "sq_ft";
  }
  bungalowDocAreaInput.value = "";
  bungalowDocUnitSelect.value = "sq_ft";
  bungalowDocAreaTypeSelect.value = "carpet";
  bungalowVisitAreaInput.value = "";
  bungalowVisitAreaTypeSelect.value = "builtup";
  bungalowConstructionRateInput.value = "";
  bungalowState.selectedConstructionAreaKey = "";
  bungalowUnitValueInput.value = "";
  bungalowLandRateInput.value = "";
  bungalowLandRateUnitSelect.value = "sq_ft";
  bungalowState.selectedInquiryAreaKey = "";
  bungalowRateAdoptedInput.value = "";
  bungalowTempAreaInput.value = "";
  bungalowTempRateInput.value = "";
  for (const radio of [...bungalowLandAreaRadios, ...bungalowBuaRadios]) {
    radio.checked = false;
  }
  bungalowAmenitiesInput.value = "";

  recalculateAllBungalowAreas();
}

function initBungalowValuation() {
  for (const field of bungalowLandAreaFields) {
    populateValuationUnitSelect(field.unitSelect, "sq_ft");
    field.areaInput.addEventListener("input", () => updateBungalowLandAreaField(field));
    field.unitSelect.addEventListener("change", () => updateBungalowLandAreaField(field));
  }
  populateValuationUnitSelect(bungalowDocUnitSelect, "sq_ft");
  populateValuationUnitSelect(bungalowLandRateUnitSelect, "sq_ft");
  populateSelectOptions(bungalowDocAreaTypeSelect, AREA_BREAKDOWN_TYPES, "carpet");
  populateSelectOptions(bungalowVisitAreaTypeSelect, AREA_BREAKDOWN_TYPES, "builtup");

  bungalowMultBUAInput.addEventListener("input", recalculateAllBungalowAreas);
  bungalowMultSBUAInput.addEventListener("input", recalculateAllBungalowAreas);

  const onDocChange = () => {
    recalculateBungalowDocumentedArea();
    recalculateBungalowConstructionCost();
  };
  bungalowDocAreaInput.addEventListener("input", onDocChange);
  bungalowDocUnitSelect.addEventListener("change", onDocChange);
  bungalowDocAreaTypeSelect.addEventListener("change", onDocChange);

  const onVisitChange = () => {
    recalculateBungalowVisitedArea();
    recalculateBungalowConstructionCost();
  };
  bungalowVisitAreaInput.addEventListener("input", onVisitChange);
  bungalowVisitAreaTypeSelect.addEventListener("change", onVisitChange);

  bungalowConstructionRateInput.addEventListener("input", recalculateBungalowConstructionCost);

  for (const radio of bungalowBuaRadios) {
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      bungalowState.selectedConstructionAreaKey = radio.value;
      recalculateBungalowConstructionCost();
    });
  }

  bungalowUnitValueInput.addEventListener("input", recalculateBungalowInquiry);
  bungalowLandRateInput.addEventListener("input", recalculateBungalowInquiry);
  bungalowLandRateUnitSelect.addEventListener("change", recalculateBungalowInquiry);

  for (const radio of bungalowLandAreaRadios) {
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      bungalowState.selectedInquiryAreaKey = radio.value;
      recalculateBungalowInquiry();
    });
  }

  bungalowRateAdoptedInput.addEventListener("input", recalculateBungalowRateAdopted);

  bungalowAmenitiesInput.addEventListener("input", recalculateBungalowFinal);
  bungalowTempAreaInput.addEventListener("input", recalculateBungalowFinal);
  bungalowTempRateInput.addEventListener("input", recalculateBungalowFinal);
  bungalowClearBtn.addEventListener("click", resetBungalowValuation);
  bungalowDownloadBtn.addEventListener("click", downloadBungalowValuationJpg);

  resetBungalowValuation();
}

const officeClearBtn = document.getElementById("officeClearBtn");
const officeDownloadBtn = document.getElementById("officeDownloadBtn");
const officeMultBUAInput = document.getElementById("officeMultBUA");
const officeMultSBUAInput = document.getElementById("officeMultSBUA");
const officeDocAreaInput = document.getElementById("officeDocArea");
const officeDocUnitSelect = document.getElementById("officeDocUnit");
const officeDocAreaTypeSelect = document.getElementById("officeDocAreaType");
const officeDocCAEl = document.getElementById("officeDocCA");
const officeDocBUAEl = document.getElementById("officeDocBUA");
const officeDocSBUAEl = document.getElementById("officeDocSBUA");
const officeVisitAreaInput = document.getElementById("officeVisitArea");
const officeVisitAreaTypeSelect = document.getElementById("officeVisitAreaType");
const officeVisitCAEl = document.getElementById("officeVisitCA");
const officeVisitBUAEl = document.getElementById("officeVisitBUA");
const officeVisitSBUAEl = document.getElementById("officeVisitSBUA");
const officeUnitValueInput = document.getElementById("officeUnitValueInput");
const officeInquiryAreaRadios = document.querySelectorAll(
  'input[name="officeInquiryAreaChoice"]'
);
const officeOpt1UnitValEl = document.getElementById("officeOpt1UnitVal");
const officeOpt1SelectedAreaEl = document.getElementById("officeOpt1SelectedArea");
const officeOpt1AmountEl = document.getElementById("officeOpt1Amount");
const officeRatePerSqFtInput = document.getElementById("officeRatePerSqFtInput");
const officeRateUnitSelect = document.getElementById("officeRateUnit");
const officeRateAreaTypeSelect = document.getElementById("officeRateAreaType");
const officeOpt2RateCAEl = document.getElementById("officeOpt2RateCA");
const officeOpt2RateBUAEl = document.getElementById("officeOpt2RateBUA");
const officeOpt2RateSBUAEl = document.getElementById("officeOpt2RateSBUA");
const officeOpt2AmountEl = document.getElementById("officeOpt2Amount");
const officeCostRateInput = document.getElementById("officeCostRateInput");
const officeAmenitiesInput = document.getElementById("officeAmenitiesInput");
const officeFinalCostCalcEl = document.getElementById("officeFinalCostCalc");
const officeFinalCostEl = document.getElementById("officeFinalCost");
const officeFinalAmenitiesEl = document.getElementById("officeFinalAmenities");
const officeFinalTotalEl = document.getElementById("officeFinalTotal");

const officeState = {
  docCA: 0,
  docBUA: 0,
  docSBUA: 0,
  visitCA: 0,
  visitBUA: 0,
  visitSBUA: 0,
  selectedInquiryAreaKey: "",
  cost: 0
};

function recalculateOfficeFinal() {
  const areaKey = officeState.selectedInquiryAreaKey;
  const selectedArea = areaKey ? officeState[areaKey] || 0 : 0;
  const rate = parseNonNegativeNumber(officeCostRateInput.value);
  const cost = officeState.cost;
  const amenities = parseNonNegativeNumber(officeAmenitiesInput.value);
  const finalTotal = cost + amenities;

  officeFinalCostCalcEl.textContent = `(${formatIndianCurrencyNumber(selectedArea)} * ${formatIndianCurrencyNumber(rate)})`;
  officeFinalCostEl.textContent = `₹ ${formatIndianCurrencyNumber(cost)}`;
  officeFinalAmenitiesEl.textContent = `₹ ${formatIndianCurrencyNumber(amenities)}`;
  officeFinalTotalEl.textContent = `₹ ${formatIndianCurrencyNumber(finalTotal)}`;
}

function recalculateOfficeCost() {
  const areaKey = officeState.selectedInquiryAreaKey;
  const selectedArea = areaKey ? officeState[areaKey] || 0 : 0;
  const rate = parseNonNegativeNumber(officeCostRateInput.value);
  const cost = selectedArea * rate;

  officeState.cost = cost;

  recalculateOfficeFinal();
}

function recalculateOfficeInquiry() {
  const unitValue = parseNonNegativeNumber(officeUnitValueInput.value);
  const areaKey = officeState.selectedInquiryAreaKey;
  const selectedArea = areaKey ? officeState[areaKey] || 0 : 0;
  const opt1Amount = selectedArea > 0 ? unitValue / selectedArea : 0;

  officeOpt1UnitValEl.textContent = `₹ ${formatIndianCurrencyNumber(unitValue)}`;
  officeOpt1SelectedAreaEl.textContent = formatIndianCurrencyNumber(selectedArea);
  officeOpt1AmountEl.textContent = `₹ ${formatIndianCurrencyNumber(opt1Amount)}`;

  const rawOpt2Rate = parseNonNegativeNumber(officeRatePerSqFtInput.value);
  const opt2RateSqFt = convertRateToSqFt(rawOpt2Rate, officeRateUnitSelect.value);
  const multipliers = getOfficeMultipliers();
  const rateTypeMult = multipliers[officeRateAreaTypeSelect.value] || 1;
  const rateCA = opt2RateSqFt * rateTypeMult;
  const rateBUA = multipliers.builtup > 0 ? rateCA / multipliers.builtup : 0;
  const rateSBUA = multipliers.superbuiltup > 0 ? rateCA / multipliers.superbuiltup : 0;

  officeOpt2RateCAEl.textContent = `₹ ${formatIndianCurrencyNumber(rateCA)}`;
  officeOpt2RateBUAEl.textContent = `₹ ${formatIndianCurrencyNumber(rateBUA)}`;
  officeOpt2RateSBUAEl.textContent = `₹ ${formatIndianCurrencyNumber(rateSBUA)}`;

  let opt2Amount = opt2RateSqFt;
  if (areaKey === "docCA" || areaKey === "visitCA") {
    opt2Amount = rateCA;
  } else if (areaKey === "docBUA" || areaKey === "visitBUA") {
    opt2Amount = rateBUA;
  } else if (areaKey === "docSBUA" || areaKey === "visitSBUA") {
    opt2Amount = rateSBUA;
  }
  officeOpt2AmountEl.textContent = `₹ ${formatIndianCurrencyNumber(opt2Amount)}`;

  recalculateOfficeCost();
}

function getOfficeMultipliers() {
  const rawBUA = parseNonNegativeNumber(officeMultBUAInput.value);
  const rawSBUA = parseNonNegativeNumber(officeMultSBUAInput.value);
  return {
    carpet: 1,
    builtup: rawBUA > 0 ? rawBUA : 1.2,
    superbuiltup: rawSBUA > 0 ? rawSBUA : 1.5
  };
}

function recalculateOfficeDocumentedArea() {
  const multipliers = getOfficeMultipliers();
  const enteredArea = parseNonNegativeNumber(officeDocAreaInput.value);
  const areaSqFt = convertAreaToSqFt(enteredArea, officeDocUnitSelect.value);
  const breakdown = computeAreaBreakdown(areaSqFt, officeDocAreaTypeSelect.value, multipliers);

  officeState.docCA = breakdown.ca;
  officeState.docBUA = breakdown.bua;
  officeState.docSBUA = breakdown.sbua;

  officeDocCAEl.textContent = `${formatIndianCurrencyNumber(breakdown.ca)} Sq. Ft.`;
  officeDocBUAEl.textContent = `${formatIndianCurrencyNumber(breakdown.bua)} Sq. Ft.`;
  officeDocSBUAEl.textContent = `${formatIndianCurrencyNumber(breakdown.sbua)} Sq. Ft.`;

  recalculateOfficeInquiry();
}

function recalculateOfficeVisitedArea() {
  const multipliers = getOfficeMultipliers();
  const enteredSqFt = parseNonNegativeNumber(officeVisitAreaInput.value);
  const breakdown = computeAreaBreakdown(enteredSqFt, officeVisitAreaTypeSelect.value, multipliers);

  officeState.visitCA = breakdown.ca;
  officeState.visitBUA = breakdown.bua;
  officeState.visitSBUA = breakdown.sbua;

  officeVisitCAEl.textContent = `${formatIndianCurrencyNumber(breakdown.ca)} Sq. Ft.`;
  officeVisitBUAEl.textContent = `${formatIndianCurrencyNumber(breakdown.bua)} Sq. Ft.`;
  officeVisitSBUAEl.textContent = `${formatIndianCurrencyNumber(breakdown.sbua)} Sq. Ft.`;

  recalculateOfficeInquiry();
}

function resetOfficeValuation() {
  officeMultBUAInput.value = "1.2";
  officeMultSBUAInput.value = "1.5";
  officeDocAreaInput.value = "";
  officeDocUnitSelect.value = "sq_ft";
  officeDocAreaTypeSelect.value = "carpet";
  officeVisitAreaInput.value = "";
  officeVisitAreaTypeSelect.value = "carpet";
  officeState.selectedInquiryAreaKey = "";
  for (const radio of officeInquiryAreaRadios) {
    radio.checked = false;
  }
  officeUnitValueInput.value = "";
  officeRatePerSqFtInput.value = "";
  officeRateUnitSelect.value = "sq_ft";
  officeRateAreaTypeSelect.value = "carpet";
  officeCostRateInput.value = "";
  officeAmenitiesInput.value = "";

  recalculateOfficeDocumentedArea();
  recalculateOfficeVisitedArea();
}

function initOfficeValuation() {
  populateValuationUnitSelect(officeDocUnitSelect, "sq_ft");
  populateValuationUnitSelect(officeRateUnitSelect, "sq_ft");
  populateSelectOptions(officeDocAreaTypeSelect, AREA_BREAKDOWN_TYPES, "carpet");
  populateSelectOptions(officeVisitAreaTypeSelect, AREA_BREAKDOWN_TYPES, "carpet");
  populateSelectOptions(officeRateAreaTypeSelect, AREA_BREAKDOWN_TYPES, "carpet");

  const onOfficeMultChange = () => {
    recalculateOfficeDocumentedArea();
    recalculateOfficeVisitedArea();
  };
  officeMultBUAInput.addEventListener("input", onOfficeMultChange);
  officeMultSBUAInput.addEventListener("input", onOfficeMultChange);
  officeDocAreaInput.addEventListener("input", recalculateOfficeDocumentedArea);
  officeDocUnitSelect.addEventListener("change", recalculateOfficeDocumentedArea);
  officeDocAreaTypeSelect.addEventListener("change", recalculateOfficeDocumentedArea);

  officeVisitAreaInput.addEventListener("input", recalculateOfficeVisitedArea);
  officeVisitAreaTypeSelect.addEventListener("change", recalculateOfficeVisitedArea);

  officeUnitValueInput.addEventListener("input", recalculateOfficeInquiry);
  for (const radio of officeInquiryAreaRadios) {
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      officeState.selectedInquiryAreaKey = radio.value;
      recalculateOfficeInquiry();
    });
  }
  officeRatePerSqFtInput.addEventListener("input", recalculateOfficeInquiry);
  officeRateUnitSelect.addEventListener("change", recalculateOfficeInquiry);
  officeRateAreaTypeSelect.addEventListener("change", recalculateOfficeInquiry);

  officeCostRateInput.addEventListener("input", recalculateOfficeCost);
  officeAmenitiesInput.addEventListener("input", recalculateOfficeFinal);
  officeClearBtn.addEventListener("click", resetOfficeValuation);
  officeDownloadBtn.addEventListener("click", downloadOfficeValuationJpg);

  resetOfficeValuation();
}

function getSelectedOptionText(selectEl) {
  const opt = selectEl.options[selectEl.selectedIndex];
  return opt ? opt.textContent : "";
}

function formatInputWithUnit(inputEl, selectEl) {
  const val = parseNonNegativeNumber(inputEl.value);
  return `${formatIndianCurrencyNumber(val)} ${getSelectedOptionText(selectEl)}`;
}

function exportValuationReportJpg({ title, filename, sections }) {
  const width = 760;
  const padX = 28;
  const headerH = 74;
  const sectionHeaderH = 30;
  const rowH = 26;
  const sectionGap = 14;

  let totalHeight = headerH + 22;
  for (const section of sections) {
    totalHeight += sectionHeaderH + section.rows.length * rowH + sectionGap;
  }
  totalHeight += 24;

  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = totalHeight * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.scale(scale, scale);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, totalHeight);

  ctx.fillStyle = "#1e3a8a";
  ctx.fillRect(0, 0, width, headerH);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 20px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillText("Nexus Technology", padX, 32);

  ctx.fillStyle = "#dbeafe";
  ctx.font = "600 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillText(title, padX, 54);

  const dateText = new Date().toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });
  ctx.textAlign = "right";
  ctx.fillStyle = "#bfdbfe";
  ctx.font = "500 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillText(dateText, width - padX, 54);
  ctx.textAlign = "left";

  let y = headerH + 18;
  const contentW = width - padX * 2;

  for (const section of sections) {
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(padX, y, contentW, sectionHeaderH);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.strokeRect(padX, y, contentW, sectionHeaderH);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.fillText(section.title.toUpperCase(), padX + 10, y + 19);
    y += sectionHeaderH;

    section.rows.forEach((row, idx) => {
      if (row.highlight) {
        ctx.fillStyle = "#eff6ff";
      } else {
        ctx.fillStyle = idx % 2 === 0 ? "#ffffff" : "#f8fafc";
      }
      ctx.fillRect(padX, y, contentW, rowH);
      ctx.strokeStyle = "#e2e8f0";
      ctx.strokeRect(padX, y, contentW, rowH);

      ctx.fillStyle = row.highlight ? "#1e40af" : "#475569";
      ctx.font = `${row.highlight ? "bold" : "500"} 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`;
      ctx.fillText(row.label, padX + 10, y + 17);

      ctx.textAlign = "right";
      ctx.fillStyle = row.highlight ? "#1d4ed8" : "#0f172a";
      ctx.font = `bold 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`;
      ctx.fillText(row.value, width - padX - 10, y + 17);
      ctx.textAlign = "left";

      y += rowH;
    });

    y += sectionGap;
  }

  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/jpeg", 0.95);
  link.click();
}

function downloadLandValuationJpg() {
  const areaLabels = {
    docGross: "Document Gross Area",
    docNet: "Document Net Area",
    visitNet: "Visit Net Area"
  };
  const selectedLabel = landSelectedAreaKey ? areaLabels[landSelectedAreaKey] : "None";
  exportValuationReportJpg({
    title: "Land Valuation Report",
    filename: "land-valuation.jpg",
    sections: [
      {
        title: "1. Document Area",
        rows: [
          {
            label: "Document Gross Area (Entered)",
            value: formatInputWithUnit(landDocGrossAreaInput, landDocGrossUnitSelect)
          },
          { label: "Document Gross Area (Sq. Ft.)", value: landDocGrossSqFtEl.textContent },
          {
            label: "Document Net Area (Entered)",
            value: formatInputWithUnit(landDocNetAreaInput, landDocNetUnitSelect)
          },
          { label: "Document Net Area (Sq. Ft.)", value: landDocNetSqFtEl.textContent }
        ]
      },
      {
        title: "2. Visit Area",
        rows: [
          {
            label: "Visit Net Area (Entered)",
            value: formatInputWithUnit(landVisitNetAreaInput, landVisitNetUnitSelect)
          },
          { label: "Visit Net Area (Sq. Ft.)", value: landVisitNetSqFtEl.textContent }
        ]
      },
      {
        title: "3. Enquiry Rate",
        rows: [
          {
            label: "Enquiry Rate (Entered)",
            value: `₹ ${formatInputWithUnit(landEnquiryRateInput, landEnquiryUnitSelect)}`
          },
          { label: "Converted Enquiry Rate", value: landEnquiryRateSqFtEl.textContent }
        ]
      },
      {
        title: "4. Final Valuation",
        rows: [
          { label: "Selected Area Type", value: selectedLabel },
          { label: "Selected Area (Sq. Ft.)", value: landFinalSelectedAreaEl.textContent },
          { label: "Adopted Rate (₹ / Sq. Ft.)", value: landFinalAdoptedRateEl.textContent },
          { label: "Final Valuation", value: landFinalValuationEl.textContent, highlight: true }
        ]
      }
    ]
  });
}

function downloadBungalowValuationJpg() {
  const mult = getBungalowMultipliers();
  const landLabels = { docLandArea: "Documented Land Area", visitLandArea: "Visited Land Area" };
  const buaLabels = { docBUA: "Document BUA", visitBUA: "Visited BUA" };
  exportValuationReportJpg({
    title: "Residential Bunglow Valuation Report",
    filename: "residential-bunglow-valuation.jpg",
    sections: [
      {
        title: "1. Multipliers",
        rows: [
          { label: "CA / BUA / SBUA", value: `1 / ${mult.builtup} / ${mult.superbuiltup}` }
        ]
      },
      {
        title: "2. Documented Area",
        rows: [
          {
            label: "Documented Land Area",
            value: `${formatInputWithUnit(bungalowDocLandAreaInput, bungalowDocLandUnitSelect)} (${bungalowDocLandSqFtEl.textContent})`
          },
          {
            label: "Doc Construction Area",
            value: `${formatInputWithUnit(bungalowDocAreaInput, bungalowDocUnitSelect)} (${getSelectedOptionText(bungalowDocAreaTypeSelect)})`
          },
          { label: "Doc CA / BUA / SBUA", value: `${bungalowDocCAEl.textContent} | ${bungalowDocBUAEl.textContent} | ${bungalowDocSBUAEl.textContent}` }
        ]
      },
      {
        title: "3. Visited Area",
        rows: [
          {
            label: "Visited Land Area",
            value: `${formatInputWithUnit(bungalowVisitLandAreaInput, bungalowVisitLandUnitSelect)} (${bungalowVisitLandSqFtEl.textContent})`
          },
          {
            label: "Visited Construction Area",
            value: `${formatIndianCurrencyNumber(parseNonNegativeNumber(bungalowVisitAreaInput.value))} Sq. Ft. (${getSelectedOptionText(bungalowVisitAreaTypeSelect)})`
          },
          { label: "Visited CA / BUA / SBUA", value: `${bungalowVisitCAEl.textContent} | ${bungalowVisitBUAEl.textContent} | ${bungalowVisitSBUAEl.textContent}` }
        ]
      },
      {
        title: "4. Construction Cost",
        rows: [
          {
            label: "Selected BUA",
            value: bungalowState.selectedConstructionAreaKey
              ? buaLabels[bungalowState.selectedConstructionAreaKey]
              : "None"
          },
          { label: "Selected Area (Sq. Ft.)", value: bungalowConstSelectedAreaEl.textContent },
          { label: "Construction Rate", value: bungalowConstRateOutEl.textContent },
          { label: "Construction Valuation", value: bungalowConstValuationOutEl.textContent }
        ]
      },
      {
        title: "5. Inquiry",
        rows: [
          {
            label: "Selected Land Area",
            value: bungalowState.selectedInquiryAreaKey
              ? landLabels[bungalowState.selectedInquiryAreaKey]
              : "None"
          },
          { label: "Unit Value", value: bungalowOpt1UnitValEl.textContent },
          { label: "Land Value (Unit Value)", value: bungalowOpt1LandAmountEl.textContent },
          { label: "Derived Land Rate (₹ / Sq. Ft.)", value: bungalowOpt1DerivedRateEl.textContent },
          {
            label: "Enquiry Land Rate",
            value: `₹ ${formatInputWithUnit(bungalowLandRateInput, bungalowLandRateUnitSelect)} (${bungalowLandRateSqFtEl.textContent})`
          }
        ]
      },
      {
        title: "6-8. Adopted Rate, Amenities & Temp. Structure",
        rows: [
          {
            label: "Adopted Land Rate (₹ / Sq. Ft.)",
            value: `₹ ${formatIndianCurrencyNumber(parseNonNegativeNumber(bungalowRateAdoptedInput.value))}`
          },
          { label: "Amenities", value: bungalowFinalAmenitiesEl.textContent },
          {
            label: "Temporary Structure",
            value: `${bungalowFinalTempCalcEl.textContent} = ${bungalowTempValueEl.textContent}`
          }
        ]
      },
      {
        title: "9. Final Valuation",
        rows: [
          { label: `Land ${bungalowFinalLandCalcEl.textContent}`, value: bungalowFinalInquiryValEl.textContent },
          { label: `Const. ${bungalowFinalConstCalcEl.textContent}`, value: bungalowFinalConstCostEl.textContent },
          { label: `Temp. Structure ${bungalowFinalTempCalcEl.textContent}`, value: bungalowFinalTempValEl.textContent },
          { label: "Amenities", value: bungalowFinalAmenitiesEl.textContent },
          { label: "Total Residential Valuation", value: bungalowFinalTotalEl.textContent, highlight: true }
        ]
      }
    ]
  });
}

function downloadOfficeValuationJpg() {
  const mult = getOfficeMultipliers();
  const areaLabels = {
    docCA: "Doc CA",
    docBUA: "Doc BUA",
    docSBUA: "Doc SBUA",
    visitCA: "Visited CA",
    visitBUA: "Visited BUA",
    visitSBUA: "Visited SBUA"
  };
  exportValuationReportJpg({
    title: "Residential Flat / Office Valuation Report",
    filename: "residential-flat-office-valuation.jpg",
    sections: [
      {
        title: "1. Multipliers",
        rows: [
          { label: "CA / BUA / SBUA", value: `1 / ${mult.builtup} / ${mult.superbuiltup}` }
        ]
      },
      {
        title: "2. Documented Area",
        rows: [
          {
            label: "Entered Area",
            value: `${formatInputWithUnit(officeDocAreaInput, officeDocUnitSelect)} (${getSelectedOptionText(officeDocAreaTypeSelect)})`
          },
          { label: "Doc CA / BUA / SBUA", value: `${officeDocCAEl.textContent} | ${officeDocBUAEl.textContent} | ${officeDocSBUAEl.textContent}` }
        ]
      },
      {
        title: "3. Visited Area",
        rows: [
          {
            label: "Entered Area",
            value: `${formatIndianCurrencyNumber(parseNonNegativeNumber(officeVisitAreaInput.value))} Sq. Ft. (${getSelectedOptionText(officeVisitAreaTypeSelect)})`
          },
          { label: "Visited CA / BUA / SBUA", value: `${officeVisitCAEl.textContent} | ${officeVisitBUAEl.textContent} | ${officeVisitSBUAEl.textContent}` }
        ]
      },
      {
        title: "4. Inquiry",
        rows: [
          {
            label: "Selected Area",
            value: officeState.selectedInquiryAreaKey
              ? areaLabels[officeState.selectedInquiryAreaKey]
              : "None"
          },
          { label: "Unit Value / Item Rate", value: `${officeOpt1UnitValEl.textContent} -> ${officeOpt1AmountEl.textContent}` },
          {
            label: "Entered Rate",
            value: `₹ ${formatInputWithUnit(officeRatePerSqFtInput, officeRateUnitSelect)} (${getSelectedOptionText(officeRateAreaTypeSelect)})`
          },
          {
            label: "Rate CA / BUA / SBUA",
            value: `${officeOpt2RateCAEl.textContent} | ${officeOpt2RateBUAEl.textContent} | ${officeOpt2RateSBUAEl.textContent}`
          },
          { label: "Item Rate (₹ / Sq. Ft.)", value: officeOpt2AmountEl.textContent }
        ]
      },
      {
        title: "5-6. Rate Adopted & Amenities",
        rows: [
          {
            label: "Adopted Rate (₹ / Sq. Ft.)",
            value: `₹ ${formatIndianCurrencyNumber(parseNonNegativeNumber(officeCostRateInput.value))}`
          },
          { label: "Amenities", value: officeFinalAmenitiesEl.textContent }
        ]
      },
      {
        title: "7. Final Valuation",
        rows: [
          { label: `Value ${officeFinalCostCalcEl.textContent}`, value: officeFinalCostEl.textContent },
          { label: "Amenities", value: officeFinalAmenitiesEl.textContent },
          { label: "Final Office Valuation", value: officeFinalTotalEl.textContent, highlight: true }
        ]
      }
    ]
  });
}

function updateValuationView() {
  const propertyType = propertyTypeSelect.value;
  valuationForm.dataset.propertyType = propertyType;
  valuationLandEl.classList.toggle("hidden", propertyType !== "land");
  valuationBungalowEl.classList.toggle("hidden", propertyType !== "residential_bunglow");
  valuationOfficeEl.classList.toggle("hidden", propertyType !== "residential_flat_office");
}

propertyTypeSelect.addEventListener("change", updateValuationView);

buildTable();
applyRegion(regionSelect.value);
resetFloorRows();
initLandValuation();
initBungalowValuation();
initOfficeValuation();
updateValuationView();
