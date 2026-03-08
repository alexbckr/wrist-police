export const SETTINGS_KEY = "wristPoliceSettings";

export const DEFAULT_SETTINGS = {
  enabled: true,
  activeStart: "09:00",
  activeEnd: "18:00",
  morningTime: "08:30",
  nightTime: "21:00",
  includeWeekends: false,
  lastStretchId: null
};

export function normalizeSettings(raw = {}) {
  return {
    ...DEFAULT_SETTINGS,
    ...raw,
    enabled: raw.enabled ?? DEFAULT_SETTINGS.enabled,
    includeWeekends: raw.includeWeekends ?? DEFAULT_SETTINGS.includeWeekends,
    lastStretchId: raw.lastStretchId ?? DEFAULT_SETTINGS.lastStretchId
  };
}

export async function loadSettings() {
  const stored = await chrome.storage.sync.get(SETTINGS_KEY);
  return normalizeSettings(stored[SETTINGS_KEY]);
}

export async function saveSettings(nextSettings) {
  const normalized = normalizeSettings(nextSettings);
  await chrome.storage.sync.set({
    [SETTINGS_KEY]: normalized
  });
  return normalized;
}
