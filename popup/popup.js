const SQ_YD_TO_SQ_M = 0.83612736;
const VIGHA_IN_SQ_YD = 1935.95;

const UNITS = [
  { key: "sq_m", label: "Square Meter", sqM: 1 },
  { key: "sq_yd", label: "Square Yard", sqM: SQ_YD_TO_SQ_M },
  { key: "sq_ft", label: "Square Feet", sqM: 0.09290304 },
  { key: "acre", label: "Acre", sqM: 4046.8564224 },
  { key: "hectare", label: "Hectare", sqM: 10000 },
  { key: "vigha", label: "Vigha", sqM: VIGHA_IN_SQ_YD * SQ_YD_TO_SQ_M },
  { key: "guntha", label: "Guntha", sqM: (VIGHA_IN_SQ_YD / 16) * SQ_YD_TO_SQ_M },
  { key: "biswa", label: "Biswa", sqM: (VIGHA_IN_SQ_YD / 20) * SQ_YD_TO_SQ_M },
  { key: "vaar", label: "Vaar", sqM: SQ_YD_TO_SQ_M }
];

const tabButtons = document.querySelectorAll(".tab");
const panelAreaPrice = document.getElementById("panelAreaPrice");
const panelValuation = document.getElementById("panelValuation");
const totalBox = document.getElementById("totalBox");
const totalValueEl = document.getElementById("totalValue");
const resultsBody = document.getElementById("resultsBody");
const clearBtn = document.getElementById("clearBtn");

const areaInputs = new Map();
const priceInputs = new Map();

let currentAreaSqM = null;
let currentPricePerSqM = null;

function formatInputNumber(value, maxDecimals) {
  if (!Number.isFinite(value)) return "";
  return String(Number(value.toFixed(maxDecimals)));
}

function formatDisplayCurrency(value) {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
}

function updateTotalValue() {
  if (currentAreaSqM !== null && currentPricePerSqM !== null) {
    totalBox.classList.remove("hidden");
    totalValueEl.textContent = formatDisplayCurrency(currentAreaSqM * currentPricePerSqM);
  } else {
    totalBox.classList.add("hidden");
  }
}

function syncAreaInputs(sourceKey) {
  for (const unit of UNITS) {
    if (unit.key === sourceKey) continue;
    const input = areaInputs.get(unit.key);
    input.value = currentAreaSqM !== null ? formatInputNumber(currentAreaSqM / unit.sqM, 4) : "";
  }
  updateTotalValue();
}

function syncPriceInputs(sourceKey) {
  for (const unit of UNITS) {
    if (unit.key === sourceKey) continue;
    const input = priceInputs.get(unit.key);
    input.value =
      currentPricePerSqM !== null ? formatInputNumber(currentPricePerSqM * unit.sqM, 2) : "";
  }
  updateTotalValue();
}

function buildTable() {
  resultsBody.innerHTML = "";

  for (const unit of UNITS) {
    const tr = document.createElement("tr");

    const tdLabel = document.createElement("td");
    tdLabel.textContent = unit.label;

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
      currentAreaSqM = areaInput.value.trim() !== "" && Number.isFinite(val) && val >= 0
        ? val * unit.sqM
        : null;
      syncAreaInputs(unit.key);
    });
    tdArea.appendChild(areaInput);
    areaInputs.set(unit.key, areaInput);

    const tdPrice = document.createElement("td");
    const priceInput = document.createElement("input");
    priceInput.type = "number";
    priceInput.min = "0";
    priceInput.step = "any";
    priceInput.placeholder = "0";
    priceInput.className = "cell-input";
    priceInput.setAttribute("aria-label", `Price per ${unit.label}`);
    priceInput.addEventListener("input", () => {
      const val = parseFloat(priceInput.value);
      currentPricePerSqM = priceInput.value.trim() !== "" && Number.isFinite(val) && val >= 0
        ? val / unit.sqM
        : null;
      syncPriceInputs(unit.key);
    });
    tdPrice.appendChild(priceInput);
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
  });
});

clearBtn.addEventListener("click", () => {
  currentAreaSqM = null;
  currentPricePerSqM = null;
  syncAreaInputs(null);
  syncPriceInputs(null);
});

buildTable();
