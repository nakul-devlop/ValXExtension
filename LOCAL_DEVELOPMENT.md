# Chrome Extension — Local Development & Testing Guide

This guide covers how to set up, load, test, and debug a Chrome Extension (Manifest V3) locally.

---

## 1. Recommended Project Structure

```text
Extension/
├── manifest.json          # Extension configuration (Manifest V3)
├── background.js          # Service worker (runs in the background)
├── content.js             # Content script (runs on matching web pages)
├── popup/
│   ├── popup.html         # Extension popup UI
│   ├── popup.css
│   └── popup.js
├── options/
│   ├── options.html       # Optional settings page
│   └── options.js
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 2. Minimal `manifest.json` (Manifest V3)

```json
{
  "manifest_version": 3,
  "name": "My Local Extension",
  "version": "0.1.0",
  "description": "Local development Chrome extension.",
  "permissions": ["storage", "activeTab"],
  "action": {
    "default_popup": "popup/popup.html"
  },
  "background": {
    "service_worker": "background.js"
  },
  "content_scripts": [
    {
      "matches": ["https://*/*", "http://*/*"],
      "js": ["content.js"]
    }
  ]
}
```

---

## 3. Load the Extension Locally in Chrome

1. Open Chrome and navigate to:
   ```text
   chrome://extensions
   ```
2. Toggle **Developer mode** ON (top-right corner).
3. Click **Load unpacked**.
4. Select this project folder: `/Users/nakul/Work/Extension` (or the folder containing `manifest.json`).
5. Pin the extension from the puzzle-piece toolbar icon so the popup is easy to open while testing.

---

## 4. Local Testing & Reload Workflow

After editing files locally:

- **Popup / Options HTML, CSS, JS:** Usually updates on the next open, or click the **Reload** (circular arrow) icon on your extension card in `chrome://extensions`.
- **`manifest.json` or `background.js`:** You **must** click the **Reload** icon on the extension card in `chrome://extensions`.
- **`content.js`:** Click **Reload** on the extension card in `chrome://extensions`, **then refresh the target web page** so the updated script is injected.

---

## 5. Debugging Each Component

### Popup
1. Right-click the extension icon in the Chrome toolbar (or right-click inside the open popup).
2. Select **Inspect** to open DevTools dedicated to the popup.

### Background Service Worker (`background.js`)
1. Go to `chrome://extensions`.
2. On your extension card, click the **`service worker`** link (next to "Inspect views").
3. Use the Console, Network, and Application tabs in that DevTools window.
   - Note: MV3 service workers go inactive after ~30 seconds of idle time; clicking **service worker** wakes it up.

### Content Scripts (`content.js`)
1. Open DevTools (`Cmd + Option + I` on macOS) on the web page where the content script runs.
2. Check the **Console** tab. Use the execution-context dropdown (top of the Console, usually showing `top`) to switch to your extension's isolated context if needed.
3. In **Sources → Content scripts**, you can set breakpoints inside `content.js`.

### Errors & Warnings
- On `chrome://extensions`, an **Errors** button appears on your extension card whenever runtime or manifest errors occur. Click it to view stack traces and clear old errors.

---

## 6. Useful Local Testing Checks

- **Storage inspection:** In Popup or Service Worker DevTools, go to **Application → Extension Storage** (or run `chrome.storage.local.get(null, console.log)` in the console).
- **Incognito testing:** In `chrome://extensions` → **Details**, enable **Allow in Incognito** if you need a clean session.
- **Keep `manifest.json` valid:** JSON does not allow trailing commas or comments.
