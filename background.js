
const ENTERTAINMENT = [
  "netflix.com",
  "instagram.com",
  "facebook.com",
  "tiktok.com",
  "reddit.com",
  "twitch.tv",
  "pinterest.com",
  "x.com",
  "twitter.com",
  "snapchat.com",
  "9gag.com",
  "disneyplus.com",
  "primevideo.com",
  "hotstar.com",
  "spotify.com"
];

const ADULT = [
  "pornhub.com",
  "xvideos.com",
  "xnxx.com",
  "xhamster.com",
  "redtube.com",
  "onlyfans.com",
  "chaturbate.com",
  "spankbang.com",
  "eporner.com",
  "rule34.xxx"
];

const DEFAULT_SETTINGS = {
  enabled: true,
  entertainment: true,
  adult: true,
  customSites: [],
  focusUntil: null,
  youtubeEnabled: true,
  youtubeMode: "allowlist",
  approvedChannels: [],
  blockShorts: true,
  blockHomepage: true,
  blockRelated: true
};

async function getSettings() {
  const result = await chrome.storage.local.get("settings");

  return {
    ...DEFAULT_SETTINGS,
    ...(result.settings || {})
  };
}

async function updateRules() {
  const settings = await getSettings();

  const domains = new Set();

  if (settings.enabled) {
    if (settings.entertainment) {
      ENTERTAINMENT.forEach(domain => domains.add(domain));
    }

    if (settings.adult) {
      ADULT.forEach(domain => domains.add(domain));
    }

    settings.customSites.forEach(domain => {
      if (typeof domain === "string" && domain.trim()) {
        domains.add(domain.trim().toLowerCase());
      }
    });
  }

  // Never block YouTube's domain.
for (const domain of [...domains]) {
  if (
    domain === "youtube.com" ||
    domain.endsWith(".youtube.com")
  ) {
    domains.delete(domain);
  }
}
  const rules = [...domains].map((domain, index) => ({
    id: index + 1,
    priority: 1,
    action: { type: "block" },
    condition: {
      urlFilter: `||${domain}^`,
      resourceTypes: ["main_frame"]
    }
  }));

  const existing =
    await chrome.declarativeNetRequest.getDynamicRules();

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existing.map(rule => rule.id),
    addRules: rules
  });
}

async function initialize() {
  const result = await chrome.storage.local.get("settings");

  if (!result.settings) {
    await chrome.storage.local.set({
      settings: DEFAULT_SETTINGS
    });
  } else {
    await chrome.storage.local.set({
      settings: {
        ...DEFAULT_SETTINGS,
        ...result.settings
      }
    });
  }

  await updateRules();
}

chrome.runtime.onInstalled.addListener(initialize);
chrome.runtime.onStartup.addListener(updateRules);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.settings) {
    updateRules();
  }
});

chrome.alarms.onAlarm.addListener(async alarm => {
  if (alarm.name !== "focus-session") return;

  const settings = await getSettings();

  if (
    settings.focusUntil &&
    Date.now() >= settings.focusUntil
  ) {
    await chrome.storage.local.set({
      settings: {
        ...settings,
        focusUntil: null
      }
    });
  }
});

initialize();
