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
const landSelectedAreaTypeSelect = document.getElementById("landSelectedAreaType");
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

function recalculateFinalLandValuation() {
  const selectedKey = landSelectedAreaTypeSelect.value;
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
  landSelectedAreaTypeSelect.value = "";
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
  landSelectedAreaTypeSelect.addEventListener("change", recalculateFinalLandValuation);
  landClearBtn.addEventListener("click", resetLandValuation);

  resetLandValuation();
}

const bungalowClearBtn = document.getElementById("bungalowClearBtn");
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

  resetBungalowValuation();
}

const officeClearBtn = document.getElementById("officeClearBtn");
const officeMultBUAInput = document.getElementById("officeMultBUA");
const officeMultSBUAInput = document.getElementById("officeMultSBUA");
const officeDocAreaInput = document.getElementById("officeDocArea");
const officeDocUnitSelect = document.getElementById("officeDocUnit");
const officeDocCAEl = document.getElementById("officeDocCA");
const officeDocBUAEl = document.getElementById("officeDocBUA");
const officeDocSBUAEl = document.getElementById("officeDocSBUA");
const officeVisitAreaInput = document.getElementById("officeVisitArea");
const officeVisitCAEl = document.getElementById("officeVisitCA");
const officeInquiryOptionSelect = document.getElementById("officeInquiryOption");
const officeInquiryOpt1El = document.getElementById("officeInquiryOpt1");
const officeInquiryOpt2El = document.getElementById("officeInquiryOpt2");
const officeUnitValueInput = document.getElementById("officeUnitValueInput");
const officeInquiryAreaSelect = document.getElementById("officeInquiryAreaSelect");
const officeOpt1UnitValEl = document.getElementById("officeOpt1UnitVal");
const officeOpt1SelectedAreaEl = document.getElementById("officeOpt1SelectedArea");
const officeOpt1AmountEl = document.getElementById("officeOpt1Amount");
const officeRatePerSqFtInput = document.getElementById("officeRatePerSqFtInput");
const officeOpt2AmountEl = document.getElementById("officeOpt2Amount");
const officeSelectedInquiryAmountEl = document.getElementById("officeSelectedInquiryAmount");
const officeCostAreaSelect = document.getElementById("officeCostAreaSelect");
const officeCostSelectedAreaEl = document.getElementById("officeCostSelectedArea");
const officeCostInquiryAmountEl = document.getElementById("officeCostInquiryAmount");
const officeCostOutEl = document.getElementById("officeCostOut");
const officeAmenitiesInput = document.getElementById("officeAmenitiesInput");
const officeFinalCostEl = document.getElementById("officeFinalCost");
const officeFinalAmenitiesEl = document.getElementById("officeFinalAmenities");
const officeFinalTotalEl = document.getElementById("officeFinalTotal");

const OFFICE_AREA_OPTIONS = [
  { key: "", label: "-- Select Area --" },
  { key: "docCA", label: "Documented CA" },
  { key: "docBUA", label: "Documented BUA" },
  { key: "docSBUA", label: "Documented SBUA" },
  { key: "visitCA", label: "Visited CA" }
];

const officeState = {
  docCA: 0,
  docBUA: 0,
  docSBUA: 0,
  visitCA: 0,
  selectedInquiryAmount: 0,
  cost: 0
};

function recalculateOfficeFinal() {
  const cost = officeState.cost;
  const amenities = parseNonNegativeNumber(officeAmenitiesInput.value);
  const finalTotal = cost + amenities;

  officeFinalCostEl.textContent = `₹ ${formatIndianCurrencyNumber(cost)}`;
  officeFinalAmenitiesEl.textContent = `₹ ${formatIndianCurrencyNumber(amenities)}`;
  officeFinalTotalEl.textContent = `₹ ${formatIndianCurrencyNumber(finalTotal)}`;
}

function recalculateOfficeCost() {
  const areaKey = officeCostAreaSelect.value;
  const selectedArea = areaKey ? officeState[areaKey] || 0 : 0;
  const inquiryAmount = officeState.selectedInquiryAmount;
  const cost = selectedArea * inquiryAmount;

  officeState.cost = cost;
  officeCostSelectedAreaEl.textContent = formatIndianCurrencyNumber(selectedArea);
  officeCostInquiryAmountEl.textContent = `₹ ${formatIndianCurrencyNumber(inquiryAmount)}`;
  officeCostOutEl.textContent = `₹ ${formatIndianCurrencyNumber(cost)}`;

  recalculateOfficeFinal();
}

function recalculateOfficeInquiry() {
  const option = officeInquiryOptionSelect.value;
  officeInquiryOpt1El.classList.toggle("hidden", option !== "unit_value");
  officeInquiryOpt2El.classList.toggle("hidden", option !== "sqft_value");

  let selectedInquiryAmount = 0;

  if (option === "unit_value") {
    const unitValue = parseNonNegativeNumber(officeUnitValueInput.value);
    const areaKey = officeInquiryAreaSelect.value;
    const selectedArea = areaKey ? officeState[areaKey] || 0 : 0;
    const amount = selectedArea > 0 ? unitValue / selectedArea : 0;

    officeOpt1UnitValEl.textContent = `₹ ${formatIndianCurrencyNumber(unitValue)}`;
    officeOpt1SelectedAreaEl.textContent = formatIndianCurrencyNumber(selectedArea);
    officeOpt1AmountEl.textContent = `₹ ${formatIndianCurrencyNumber(amount)}`;
    selectedInquiryAmount = amount;
  } else if (option === "sqft_value") {
    const rate = parseNonNegativeNumber(officeRatePerSqFtInput.value);
    officeOpt2AmountEl.textContent = `₹ ${formatIndianCurrencyNumber(rate)}`;
    selectedInquiryAmount = rate;
  }

  officeState.selectedInquiryAmount = selectedInquiryAmount;
  officeSelectedInquiryAmountEl.textContent = `₹ ${formatIndianCurrencyNumber(selectedInquiryAmount)}`;
  recalculateOfficeCost();
}

function recalculateOfficeDocumentedArea() {
  const buaMult = parseNonNegativeNumber(officeMultBUAInput.value);
  const sbuaMult = parseNonNegativeNumber(officeMultSBUAInput.value);
  const enteredArea = parseNonNegativeNumber(officeDocAreaInput.value);

  const docCA = convertAreaToSqFt(enteredArea, officeDocUnitSelect.value);
  const docBUA = docCA * buaMult;
  const docSBUA = docCA * sbuaMult;

  officeState.docCA = docCA;
  officeState.docBUA = docBUA;
  officeState.docSBUA = docSBUA;

  officeDocCAEl.textContent = `${formatIndianCurrencyNumber(docCA)} Sq. Ft.`;
  officeDocBUAEl.textContent = `${formatIndianCurrencyNumber(docBUA)} Sq. Ft.`;
  officeDocSBUAEl.textContent = `${formatIndianCurrencyNumber(docSBUA)} Sq. Ft.`;

  recalculateOfficeInquiry();
}

function recalculateOfficeVisitedArea() {
  const visitCA = parseNonNegativeNumber(officeVisitAreaInput.value);
  officeState.visitCA = visitCA;
  officeVisitCAEl.textContent = `${formatIndianCurrencyNumber(visitCA)} Sq. Ft.`;

  recalculateOfficeInquiry();
}

function resetOfficeValuation() {
  officeMultBUAInput.value = "1.2";
  officeMultSBUAInput.value = "1.5";
  officeDocAreaInput.value = "";
  officeDocUnitSelect.value = "sq_ft";
  officeVisitAreaInput.value = "";
  officeInquiryOptionSelect.value = "";
  officeUnitValueInput.value = "";
  officeInquiryAreaSelect.value = "";
  officeRatePerSqFtInput.value = "";
  officeCostAreaSelect.value = "";
  officeAmenitiesInput.value = "";

  recalculateOfficeDocumentedArea();
  recalculateOfficeVisitedArea();
}

function initOfficeValuation() {
  populateValuationUnitSelect(officeDocUnitSelect, "sq_ft");
  populateSelectOptions(officeInquiryAreaSelect, OFFICE_AREA_OPTIONS, "");
  populateSelectOptions(officeCostAreaSelect, OFFICE_AREA_OPTIONS, "");

  officeMultBUAInput.addEventListener("input", recalculateOfficeDocumentedArea);
  officeMultSBUAInput.addEventListener("input", recalculateOfficeDocumentedArea);
  officeDocAreaInput.addEventListener("input", recalculateOfficeDocumentedArea);
  officeDocUnitSelect.addEventListener("change", recalculateOfficeDocumentedArea);

  officeVisitAreaInput.addEventListener("input", recalculateOfficeVisitedArea);

  officeInquiryOptionSelect.addEventListener("change", recalculateOfficeInquiry);
  officeUnitValueInput.addEventListener("input", recalculateOfficeInquiry);
  officeInquiryAreaSelect.addEventListener("change", recalculateOfficeInquiry);
  officeRatePerSqFtInput.addEventListener("input", recalculateOfficeInquiry);

  officeCostAreaSelect.addEventListener("change", recalculateOfficeCost);
  officeAmenitiesInput.addEventListener("input", recalculateOfficeFinal);
  officeClearBtn.addEventListener("click", resetOfficeValuation);

  resetOfficeValuation();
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
