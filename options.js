
const $ = id => document.getElementById(id);

const DEFAULTS = {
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
  const data = await chrome.storage.local.get("settings");

  return {
    ...DEFAULTS,
    ...(data.settings || {})
  };
}

async function saveSettings(changes) {
  const current = await getSettings();

  await chrome.storage.local.set({
    settings: {
      ...current,
      ...changes
    }
  });
}

function validChannelId(value) {
  return /^UC[A-Za-z0-9_-]{22}$/.test(value);
}

async function renderChannels() {
  const settings = await getSettings();

  const list = $("channelList");
  list.replaceChildren();

  settings.approvedChannels.forEach(id => {
    const item = document.createElement("div");
    item.className = "channel-item";

    const name = document.createElement("span");
    name.textContent = id;

    const remove = document.createElement("button");
    remove.className = "remove";
    remove.textContent = "Remove";

    remove.addEventListener("click", async () => {
      const current = await getSettings();

      await saveSettings({
        approvedChannels:
          current.approvedChannels.filter(
            channel => channel !== id
          )
      });

      renderChannels();
    });

    item.append(name, remove);
    list.appendChild(item);
  });
}

async function loadSettings() {
  const settings = await getSettings();

  $("youtubeEnabled").checked = settings.youtubeEnabled;
  $("blockShorts").checked = settings.blockShorts;
  $("blockHomepage").checked = settings.blockHomepage;
  $("blockRelated").checked = settings.blockRelated;

  renderChannels();
}

[
  "youtubeEnabled",
  "blockShorts",
  "blockHomepage",
  "blockRelated"
].forEach(id => {
  $(id).addEventListener("change", async event => {
    const key = id;

    await saveSettings({
      [key]: event.target.checked
    });
  });
});

$("channelForm").addEventListener("submit", async event => {
  event.preventDefault();

  const id = $("channelInput").value.trim();

  if (!validChannelId(id)) {
    $("message").textContent =
      "Invalid channel ID. It should start with UC and contain 24 characters.";

    $("message").style.color = "#b42318";
    return;
  }

  const settings = await getSettings();

  if (settings.approvedChannels.includes(id)) {
    $("message").textContent = "Channel already approved.";
    return;
  }

  if (settings.approvedChannels.length >= 500) {
    $("message").textContent = "Maximum of 500 channels.";
    return;
  }

  await saveSettings({
    approvedChannels: [
      ...settings.approvedChannels,
      id
    ]
  });

  $("channelInput").value = "";
  $("message").style.color = "#217a42";
  $("message").textContent = "Educational channel approved.";

  renderChannels();
});

loadSettings();
