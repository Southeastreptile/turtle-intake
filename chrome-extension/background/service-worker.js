// Background service worker
// Handles tab creation and backend API calls on behalf of content scripts,
// which cannot make cross-origin requests to the backend directly.

const DEFAULT_BACKEND = 'https://serc-intake-api-4d3j3nugya-uk.a.run.app';

function getBackendUrl() {
  return new Promise(resolve => {
    chrome.storage.sync.get({ backendUrl: DEFAULT_BACKEND }, ({ backendUrl }) => {
      resolve(backendUrl.replace(/\/$/, ''));
    });
  });
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === 'MARK_PROCESSED') {
    (async () => {
      try {
        const backendUrl = await getBackendUrl();
        const resp = await fetch(`${backendUrl}/api/intake/mark-processed`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ row_index: msg.rowIndex }),
        });
        if (!resp.ok) throw new Error(`Server returned ${resp.status}`);
        sendResponse({ ok: true });
      } catch (err) {
        sendResponse({ ok: false, error: err.message });
      }
    })();
    return true; // keep channel open for async response
  }
});
