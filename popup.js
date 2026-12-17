
const $ = id => document.getElementById(id);

let timerInterval = null;

async function getSettings() {
  const data = await chrome.storage.local.get("settings");
  return data.settings;
}

async function saveSettings(changes) {
  const settings = await getSettings();

  await chrome.storage.local.set({
    settings: {
      ...settings,
      ...changes
    }
  });
}

function updateTimer(focusUntil) {
  clearInterval(timerInterval);

  function render() {
    if (!focusUntil || Date.now() >= focusUntil) {
      $("timer").textContent = "00:00:00";
      $("focusText").textContent = "Ready to focus?";
      $("focusButton").textContent = "Start focus session";
      clearInterval(timerInterval);
      return;
    }

    const seconds = Math.ceil(
      (focusUntil - Date.now()) / 1000
    );

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remaining = seconds % 60;

    $("timer").textContent = [
      hours,
      minutes,
      remaining
    ].map(n => String(n).padStart(2, "0")).join(":");

    $("focusText").textContent = "Stay focused. You've got this.";
    $("focusButton").textContent = "End focus session";
  }

  render();
  timerInterval = setInterval(render, 1000);
}

async function loadSettings() {
  const settings = await getSettings();

  $("enabled").checked = settings.enabled;
  $("entertainment").checked = settings.entertainment;
  $("adult").checked = settings.adult;

  $("status").textContent =
    settings.enabled ? "ACTIVE" : "OFF";

  $("status").classList.toggle(
    "off",
    !settings.enabled
  );

  updateTimer(settings.focusUntil);
}

$("enabled").addEventListener("change", async e => {
  await saveSettings({
    enabled: e.target.checked
  });

  loadSettings();
});

$("entertainment").addEventListener("change", async e => {
  await saveSettings({
    entertainment: e.target.checked
  });
});

$("adult").addEventListener("change", async e => {
  await saveSettings({
    adult: e.target.checked
  });
});

$("focusButton").addEventListener("click", async () => {
  const settings = await getSettings();

  if (settings.focusUntil) {
    await chrome.alarms.clear("focus-session");

    await saveSettings({
      focusUntil: null
    });
  } else {
    const minutes = Number($("duration").value);
    const focusUntil = Date.now() + minutes * 60 * 1000;

    await saveSettings({
      enabled: true,
      focusUntil
    });

    await chrome.alarms.create("focus-session", {
      when: focusUntil
    });
  }

  await loadSettings();
});

$("settingsButton").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

loadSettings();
