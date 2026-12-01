const storageKey = 'buynsell-listing-keys';
const oldHost = 'buynsell-six.vercel.app';
const newHost = 'buynsell-34fz.netlify.app';
const status = document.querySelector('#status');
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const token = /^(?:[a-f0-9]{32,}|(?:[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}){2})$/i;

function listingKeys(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([id, key]) =>
    uuid.test(id) && typeof key === 'string' && token.test(key)));
}

function readKeys() {
  return listingKeys(JSON.parse(localStorage.getItem(storageKey) || '{}'));
}

if (location.hostname === oldHost) {
  document.querySelector('#export').hidden = false;
  document.querySelector('#download').addEventListener('click', () => {
    try {
      const keys = readKeys();
      if (!Object.keys(keys).length) {
        status.textContent = 'No listing keys were found in this browser.';
        return;
      }
      const url = URL.createObjectURL(new Blob([JSON.stringify(keys)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'buynsell-listing-keys.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = 'Your listing keys are ready to import on the new site.';
    } catch {
      status.textContent = 'Could not read listing keys from this browser.';
    }
  });
}

if (location.hostname === newHost) {
  document.querySelector('#import').hidden = false;
  document.querySelector('#keys-file').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      if (file.size > 1_000_000) throw new Error('File is too large');
      const imported = listingKeys(JSON.parse(await file.text()));
      const count = Object.keys(imported).length;
      if (!count) throw new Error('No valid keys');
      localStorage.setItem(storageKey, JSON.stringify({ ...imported, ...readKeys() }));
      status.textContent = `Listing keys merged with this browser's existing access (${count} in the file).`;
    } catch {
      status.textContent = 'Could not import this file. Choose the listing keys file from the old site and check that browser storage is enabled.';
    } finally {
      event.target.value = '';
    }
  });
}
