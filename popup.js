import { loadSettings, saveSettings } from "./settings.js";

const form = document.getElementById("settings-form");
const enabledInput = document.getElementById("enabled");
const activeStartInput = document.getElementById("activeStart");
const activeEndInput = document.getElementById("activeEnd");
const morningTimeInput = document.getElementById("morningTime");
const nightTimeInput = document.getElementById("nightTime");
const includeWeekendsInput = document.getElementById("includeWeekends");
const statusElement = document.getElementById("status");
const toggleLabel = document.getElementById("toggle-label");
const testButton = document.getElementById("test-button");
const guideButton = document.getElementById("guide-button");

let currentSettings = null;

initialize();

form.addEventListener("change", saveFromForm);
enabledInput.addEventListener("change", saveFromForm);
testButton.addEventListener("click", sendTestNotification);
guideButton.addEventListener("click", openGuide);

async function initialize() {
  currentSettings = await loadSettings();
  render(currentSettings);
  await renderStatus();
}

async function saveFromForm() {
  currentSettings = await saveSettings({
    ...currentSettings,
    enabled: enabledInput.checked,
    activeStart: activeStartInput.value,
    activeEnd: activeEndInput.value,
    morningTime: morningTimeInput.value,
    nightTime: nightTimeInput.value,
    includeWeekends: includeWeekendsInput.checked
  });

  render(currentSettings);
  await renderStatus();
}

function render(settings) {
  enabledInput.checked = settings.enabled;
  activeStartInput.value = settings.activeStart;
  activeEndInput.value = settings.activeEnd;
  morningTimeInput.value = settings.morningTime;
  nightTimeInput.value = settings.nightTime;
  includeWeekendsInput.checked = settings.includeWeekends;

  toggleLabel.textContent = settings.enabled ? "Patrol active" : "Patrol off";
  document.body.dataset.enabled = String(settings.enabled);
}

async function renderStatus() {
  if (!currentSettings.enabled) {
    statusElement.textContent = "Patrol is off.";
    return;
  }

  const alarms = await chrome.alarms.getAll();

  if (alarms.length === 0) {
    statusElement.textContent = "Waiting for the next order.";
    return;
  }

  const nextAlarm = [...alarms].sort((left, right) => left.scheduledTime - right.scheduledTime)[0];
  const label = getAlarmLabel(nextAlarm.name);
  const time = new Date(nextAlarm.scheduledTime).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });

  statusElement.textContent = `Next order: ${label} at ${time}.`;
}

function getAlarmLabel(name) {
  if (name === "micro-break") {
    return "micro break";
  }

  if (name === "morning-routine") {
    return "morning rounds";
  }

  if (name === "night-routine") {
    return "night report";
  }

  if (name.startsWith("snooze|")) {
    return "snoozed reminder";
  }

  return "reminder";
}

async function sendTestNotification() {
  statusElement.textContent = "Dispatching officer.";
  const response = await chrome.runtime.sendMessage({ type: "send-test-notification" });

  if (response?.ok === false) {
    statusElement.textContent = `Dispatch failed: ${response.error}`;
    return;
  }

  statusElement.textContent = "Test sent. The law is on the way.";
}

async function openGuide() {
  await chrome.runtime.sendMessage({ type: "open-guide" });
}
