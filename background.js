import { SETTINGS_KEY, loadSettings, saveSettings } from "./settings.js";
import {
  getRoutineById,
  getStretchById,
  pickNextStretch
} from "./stretches.js";

const ALARM_MICRO = "micro-break";
const ALARM_MORNING = "morning-routine";
const ALARM_NIGHT = "night-routine";
const SNOOZE_PREFIX = "snooze";
const NOTIFICATION_ICON = "icons/icon128.png";

chrome.runtime.onInstalled.addListener(async () => {
  const settings = await loadSettings();
  await saveSettings(settings);
  await scheduleAll(settings);
});

chrome.runtime.onStartup.addListener(async () => {
  const settings = await loadSettings();
  await scheduleAll(settings);
});

chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName !== "sync" || !changes[SETTINGS_KEY]) {
    return;
  }

  const { oldValue, newValue } = changes[SETTINGS_KEY];

  if (!didScheduleChange(oldValue, newValue)) {
    return;
  }

  await scheduleAll(newValue);
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  const settings = await loadSettings();

  if (alarm.name === ALARM_MICRO) {
    await triggerMicroBreak(settings);
    return;
  }

  if (alarm.name === ALARM_MORNING) {
    await triggerRoutine("morning-rounds");
    await scheduleMorning(settings);
    return;
  }

  if (alarm.name === ALARM_NIGHT) {
    await triggerRoutine("night-report");
    await scheduleNight(settings);
    return;
  }

  if (alarm.name.startsWith(`${SNOOZE_PREFIX}|`)) {
    await triggerSnoozedAlarm(alarm.name);
  }
});

chrome.notifications.onClicked.addListener(async (notificationId) => {
  await openTargetForNotification(notificationId);
  await chrome.notifications.clear(notificationId);
});

chrome.notifications.onButtonClicked.addListener(async (notificationId, buttonIndex) => {
  if (buttonIndex === 0) {
    await openTargetForNotification(notificationId);
    await chrome.notifications.clear(notificationId);
    return;
  }

  if (buttonIndex === 1) {
    await snoozeNotification(notificationId);
    await chrome.notifications.clear(notificationId);
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "send-test-notification") {
    loadSettings()
      .then(sendTestNotification)
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message?.type === "open-guide") {
    openGuidePage()
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  return false;
});

async function scheduleAll(settingsInput) {
  const settings = settingsInput ?? await loadSettings();
  await clearManagedAlarms();

  if (!settings.enabled) {
    return;
  }

  await Promise.all([
    scheduleMicroBreak(settings),
    scheduleMorning(settings),
    scheduleNight(settings)
  ]);
}

async function clearManagedAlarms() {
  const alarms = await chrome.alarms.getAll();
  const managedNames = alarms
    .map((alarm) => alarm.name)
    .filter((name) => {
      return name === ALARM_MICRO ||
        name === ALARM_MORNING ||
        name === ALARM_NIGHT ||
        name.startsWith(`${SNOOZE_PREFIX}|`);
    });

  await Promise.all(managedNames.map((name) => chrome.alarms.clear(name)));
}

async function triggerMicroBreak(settings) {
  if (!settings.enabled) {
    return;
  }

  const stretch = pickNextStretch(settings.lastStretchId);

  await createStretchNotification(stretch, "Stretch now. That's an order.");

  await saveSettings({
    ...settings,
    lastStretchId: stretch.id
  });

  const nextSettings = {
    ...settings,
    lastStretchId: stretch.id
  };

  await scheduleMicroBreak(nextSettings);
}

async function triggerRoutine(routineId) {
  const routine = getRoutineById(routineId);

  if (!routine) {
    return;
  }

  await chrome.notifications.create(buildNotificationId("routine", routine.id), {
    type: "basic",
    iconUrl: NOTIFICATION_ICON,
    title: "WRIST POLICE",
    message: `${routine.notification} You're now in wrist jail.`,
    buttons: [
      { title: "Show me" },
      { title: "Snooze 10 min" }
    ],
    priority: 2,
    requireInteraction: true
  });
}

async function triggerSnoozedAlarm(alarmName) {
  const parts = alarmName.split("|");
  const kind = parts[1];
  const targetId = parts[2];

  if (kind === "stretch") {
    const stretch = getStretchById(targetId);

    if (!stretch) {
      return;
    }

    await createStretchNotification(stretch, "You're now in wrist jail.");

    return;
  }

  if (kind === "routine") {
    await triggerRoutine(targetId);
  }
}

async function scheduleMicroBreak(settings) {
  const nextTime = getNextMicroBreakTime(settings, new Date());

  if (!nextTime) {
    return;
  }

  await chrome.alarms.create(ALARM_MICRO, {
    when: nextTime.getTime()
  });
}

async function scheduleMorning(settings) {
  const nextTime = getNextDailyTime(settings.morningTime, settings, new Date());
  await chrome.alarms.create(ALARM_MORNING, {
    when: nextTime.getTime()
  });
}

async function scheduleNight(settings) {
  const nextTime = getNextDailyTime(settings.nightTime, settings, new Date());
  await chrome.alarms.create(ALARM_NIGHT, {
    when: nextTime.getTime()
  });
}

function getNextMicroBreakTime(settings, now) {
  const startMinutes = parseTime(settings.activeStart);
  const endMinutes = parseTime(settings.activeEnd);

  if (endMinutes <= startMinutes) {
    return null;
  }

  let day = new Date(now);

  for (let attempt = 0; attempt < 14; attempt += 1) {
    day = moveToEligibleDay(day, settings);

    const dayStart = withMinutes(day, startMinutes);
    const dayEnd = withMinutes(day, endMinutes);

    if (dayStart > now) {
      return dayStart;
    }

    if (sameDay(day, now) && now < dayEnd) {
      const elapsed = minutesBetween(dayStart, now);
      const nextSlotMinutes = startMinutes + (Math.floor(elapsed / 30) + 1) * 30;

      if (nextSlotMinutes < endMinutes) {
        return withMinutes(day, nextSlotMinutes);
      }
    }

    day = addDays(day, 1);
  }

  return null;
}

function getNextDailyTime(timeString, settings, now) {
  const minutes = parseTime(timeString);
  let day = new Date(now);

  for (let attempt = 0; attempt < 14; attempt += 1) {
    day = moveToEligibleDay(day, settings);
    const candidate = withMinutes(day, minutes);

    if (candidate > now) {
      return candidate;
    }

    day = addDays(day, 1);
  }

  return addDays(now, 1);
}

function moveToEligibleDay(day, settings) {
  let candidate = new Date(day);

  while (!settings.includeWeekends && isWeekend(candidate)) {
    candidate = addDays(candidate, 1);
  }

  return candidate;
}

function parseTime(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return (hours * 60) + minutes;
}

function withMinutes(day, totalMinutes) {
  const candidate = new Date(day);
  candidate.setHours(Math.floor(totalMinutes / 60), totalMinutes % 60, 0, 0);
  return candidate;
}

function minutesBetween(start, end) {
  return Math.floor((end.getTime() - start.getTime()) / 60000);
}

function addDays(day, count) {
  const next = new Date(day);
  next.setDate(next.getDate() + count);
  return next;
}

function sameDay(left, right) {
  return left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate();
}

function isWeekend(day) {
  return day.getDay() === 0 || day.getDay() === 6;
}

function buildNotificationId(kind, targetId) {
  return `${kind}|${targetId}|${Date.now()}`;
}

async function openTargetForNotification(notificationId) {
  const parts = notificationId.split("|");
  const kind = parts[0];
  const targetId = parts[1];

  if (kind === "stretch") {
    await openGuidePage(`stretch=${encodeURIComponent(targetId)}`);
    return;
  }

  if (kind === "routine") {
    await openGuidePage(`routine=${encodeURIComponent(targetId)}`);
  }
}

async function snoozeNotification(notificationId) {
  const parts = notificationId.split("|");
  const kind = parts[0];
  const targetId = parts[1];

  await chrome.alarms.create(
    `${SNOOZE_PREFIX}|${kind}|${targetId}|${Date.now()}`,
    { when: Date.now() + (10 * 60 * 1000) }
  );
}

async function openGuidePage(query = "") {
  const path = query ? `guide.html?${query}` : "guide.html";
  await chrome.tabs.create({
    url: chrome.runtime.getURL(path)
  });
}

function didScheduleChange(previous = {}, next = {}) {
  return previous.enabled !== next.enabled ||
    previous.activeStart !== next.activeStart ||
    previous.activeEnd !== next.activeEnd ||
    previous.morningTime !== next.morningTime ||
    previous.nightTime !== next.nightTime ||
    previous.includeWeekends !== next.includeWeekends;
}

async function sendTestNotification(settings) {
  const stretch = pickNextStretch(settings.lastStretchId);
  await createStretchNotification(stretch, "Test ping. Stretch now. That's an order.");
}

async function createStretchNotification(stretch, suffix) {
  await chrome.notifications.create(buildNotificationId("stretch", stretch.id), {
    type: "basic",
    iconUrl: NOTIFICATION_ICON,
    title: "WRIST POLICE",
    message: `${stretch.notification} ${suffix}`,
    buttons: [
      { title: "Show me" },
      { title: "Snooze 10 min" }
    ],
    priority: 2,
    requireInteraction: true
  });
}
