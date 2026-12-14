// Preferência de liga/desliga, guardada no chrome.storage.sync.
const KEY = "enabled";

export async function getEnabled(): Promise<boolean> {
  const data = await chrome.storage.sync.get({ [KEY]: true });
  return data[KEY] !== false;
}

export async function setEnabled(value: boolean): Promise<void> {
  await chrome.storage.sync.set({ [KEY]: value });
}

export function onEnabledChange(cb: (value: boolean) => void): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && KEY in changes) cb(changes[KEY].newValue !== false);
  });
}
