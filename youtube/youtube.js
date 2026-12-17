
(() => {
  if (window.__focusGuardInstalled) return;
  window.__focusGuardInstalled = true;

  let settings = {
    enabled: true,
    youtubeEnabled: true,
    youtubeMode: "allowlist",
    approvedChannels: [],
    blockShorts: true,
    blockHomepage: true,
    blockRelated: true
  };

  let overlay = null;
  let checkTimer = null;
  let previousUrl = location.href;
  let navigationTimer = null;

  const CHANNEL_SELECTORS = [
    'ytd-video-owner-renderer a[href*="/channel/"]',
    'ytd-channel-name a[href*="/channel/"]',
    '#owner a[href*="/channel/"]',
    'ytd-video-owner-renderer a[href*="/@"]'
  ];

  function isProtectionActive() {
    return settings.enabled && settings.youtubeEnabled;
  }

  function isShortsPage() {
    return /^\/shorts(\/|$)/i.test(location.pathname);
  }

  function isHomepage() {
    return (
      location.pathname === "/" ||
      location.pathname === "/feed/trending" ||
      location.pathname === "/feed/explore"
    );
  }

  function isApprovedChannel() {
    const approved = settings.approvedChannels || [];

    // Check channel metadata.
    const metadata = document.querySelector(
      'meta[itemprop="channelId"]'
    );

    if (metadata?.content) {
      return approved.includes(metadata.content.trim());
    }

    // Check channel links.
    for (const selector of CHANNEL_SELECTORS) {
      const links = document.querySelectorAll(selector);

      for (const link of links) {
        const match = link.href.match(
          /\/channel\/(UC[\w-]+)/
        );

        if (match && approved.includes(match[1])) {
          return true;
        }
      }
    }

    return false;
  }

  function removeOverlay() {
    if (overlay) {
      overlay.remove();
      overlay = null;
    }
  }

  function showBlockedScreen(message) {
    if (overlay) {
      overlay.querySelector("p").textContent = message;
      return;
    }

    const video = document.querySelector("video");

    if (video) {
      video.pause();
    }

    overlay = document.createElement("div");
    overlay.id = "focusguard-overlay";

    Object.assign(overlay.style, {
      position: "fixed",
      inset: "0",
      zIndex: "2147483647",
      background: "#111",
      color: "#fff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      fontFamily: "Arial, sans-serif",
      padding: "20px"
    });

    const content = document.createElement("div");

    const heading = document.createElement("h1");
    heading.textContent = "Stay focused.";

    const description = document.createElement("p");
    description.textContent = message;

    const button = document.createElement("button");
    button.textContent = "Back to YouTube";

    button.style.cssText = `
      margin-top: 20px;
      padding: 12px 22px;
      border: none;
      border-radius: 8px;
      background: white;
      color: #111;
      font-weight: bold;
      cursor: pointer;
    `;

    button.addEventListener("click", () => {
      location.href = "https://www.youtube.com/";
    });

    content.append(heading, description, button);
    overlay.appendChild(content);
    document.documentElement.appendChild(overlay);
  }

  function handleRoute() {
    // Activate CSS only while protection is enabled.
    document.documentElement.classList.toggle(
      "focusguard-active",
      isProtectionActive()
    );

    removeOverlay();
    clearInterval(checkTimer);

    if (!isProtectionActive()) return;

    // 1. Block Shorts pages.
    if (settings.blockShorts && isShortsPage()) {
      showBlockedScreen(
        "YouTube Shorts are blocked by FocusGuard."
      );
      return;
    }

    // 2. Block homepage and trending.
    if (settings.blockHomepage && isHomepage()) {
      showBlockedScreen(
        "YouTube homepage is blocked. Search for educational content instead."
      );
      return;
    }

    // 3. Only allow approved channels.
    if (location.pathname === "/watch") {
      if (!settings.approvedChannels.length) {
        showBlockedScreen(
          "No educational channels approved. Add channels in FocusGuard settings."
        );
        return;
      }

      let attempts = 0;

      checkTimer = setInterval(() => {
        attempts++;

        if (!isProtectionActive()) {
          clearInterval(checkTimer);
          removeOverlay();
          return;
        }

        if (location.pathname !== "/watch") {
          clearInterval(checkTimer);
          return;
        }

        if (isApprovedChannel()) {
          clearInterval(checkTimer);
          removeOverlay();
          return;
        }

        if (attempts >= 12) {
          clearInterval(checkTimer);

          showBlockedScreen(
            "This video is not from an approved educational channel."
          );
        }
      }, 500);
    }
  }

  function observeNavigation() {
    // YouTube SPA navigation.
    document.addEventListener(
      "yt-navigate-finish",
      handleRoute
    );

    window.addEventListener(
      "popstate",
      handleRoute
    );

    // Detect URL changes even when YouTube events are missed.
    navigationTimer = setInterval(() => {
      if (location.href !== previousUrl) {
        previousUrl = location.href;
        handleRoute();
      }
    }, 300);

    // Pause video while blocked.
    const observer = new MutationObserver(() => {
      if (overlay && location.pathname === "/watch") {
        const video = document.querySelector("video");

        if (video) video.pause();
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  // Load saved settings.
  chrome.storage.local.get("settings", result => {
    if (result.settings) {
      settings = {
        ...settings,
        ...result.settings
      };
    }

    handleRoute();
  });

  // Listen for settings changes.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.settings) {
      settings = {
        ...settings,
        ...changes.settings.newValue
      };

      handleRoute();
    }
  });

  observeNavigation();
})();
