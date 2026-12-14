const enabledCheckbox = document.getElementById("enabledCheckbox");
const saveBtn = document.getElementById("saveBtn");
const savedMsg = document.getElementById("savedMsg");

chrome.storage.local.get({ enabled: true }, ({ enabled }) => {
  enabledCheckbox.checked = enabled;
});

saveBtn.addEventListener("click", () => {
  chrome.storage.local.set({ enabled: enabledCheckbox.checked }, () => {
    savedMsg.textContent = "Saved!";
    setTimeout(() => {
      savedMsg.textContent = "";
    }, 1500);
  });
});
