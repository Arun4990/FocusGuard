FocusGuard 🛡️

FocusGuard is a minimal Chrome extension designed to reduce digital distractions by blocking entertainment and adult websites while allowing educational YouTube content.

Built using HTML, CSS, JavaScript, and Chrome Extension Manifest V3.
![image alt](https://github.com/Arun4990/FocusGuard/blob/main/1.png)
![image alt](https://github.com/Arun4990/FocusGuard/blob/main/2.png)


✨ Features
Website Blocking
Block entertainment websites.
Block selected adult websites.
Add custom websites to the blocklist.
Enable or disable protection.
YouTube Educational Mode
Allow videos from approved YouTube channels.
Block unapproved channels.
Hide YouTube Shorts.
Hide homepage recommendations.
Hide related video recommendations.
Maintain an educational channel allowlist.
Focus Mode
Start timed focus sessions.
Choose session durations.
Automatically end sessions when the timer expires.
Minimal Design
Clean black-and-white interface.
Simple settings dashboard.
Lightweight implementation.
No external JavaScript frameworks.
📁 Project Structure
text
focusguard/
│
├── manifest.json
├── background.js
│
├── popup.html
├── popup.css
├── popup.js
│
├── options.html
├── options.css
├── options.js
│
├── youtube/
│   ├── youtube.js
│   └── youtube.css
│
└── rules/
    └── blocked-sites.json

🚀 Installation
Requirements
Google Chrome
A computer
FocusGuard source code
Install Locally
Download or clone this project.
Extract the project folder.
Open Google Chrome.
Navigate to chrome://extensions.
Enable Developer mode.
Click Load unpacked.
Select the FocusGuard project folder.
Pin FocusGuard to your Chrome toolbar.

Your extension is now installed.

🎓 YouTube Educational Mode

FocusGuard uses an educational channel allowlist.

Only approved YouTube channels are intended to be accessible in strict mode.

How to whitelist a YouTube channel
Open the YouTube channel.
Visit its About section.
Find its channel ID.
Copy the complete ID.
Open FocusGuard settings.
Find Approved Educational Channels.
Paste the channel ID.
Click Add Channel.

Example educational channels:

freeCodeCamp
Khan Academy
3Blue1Brown
Fireship

Channel IDs usually begin with UC.

YouTube restrictions
Feature	Status
Approved channels	Allowed
Unapproved channels	Blocked
YouTube Shorts	Blocked
Homepage recommendations	Hidden
Related videos	Hidden
Trending section	Blocked

Note: YouTube frequently changes its website structure. The current channel verification and blocking implementation is a prototype and may require maintenance. It is not guaranteed to prevent all playback before channel verification.

⚙️ Configuration

Open FocusGuard settings to manage:

Overall protection.
Entertainment blocking.
Adult-content blocking.
YouTube filtering.
Approved educational channels.
Shorts blocking.
Homepage recommendations.
Related video recommendations.
Custom blocked websites.
🛠️ Technologies
Technology	Usage
HTML5	Interface
CSS3	Styling
JavaScript	Application logic
Chrome Manifest V3	Extension architecture
Chrome Storage API	Persistent settings
Declarative Net Request API	Website blocking
Chrome Alarms API	Focus sessions
🔒 Privacy

FocusGuard is designed to work locally in the browser.

No user account required.
No external backend required.
Settings are stored using Chrome local storage.
No analytics or tracking service is included.

The extension requests permissions for website blocking and settings management. Review its source code before installation.

⚠️ Limitations
Adult-content blocking depends on the maintained domain list.
It cannot identify every explicit image or video on otherwise allowed websites.
YouTube filtering depends on changing page elements and channel metadata.
Approved channels may also publish entertainment content.
The extension is not tamper-proof parental control.
CSS hiding is not equivalent to network-level blocking.
🔄 Updating

After changing source files:

Open chrome://extensions.
Find FocusGuard.
Click Reload.
Refresh the affected website.
🗺️ Future Improvements
Add YouTube channel URL support.
Improve channel verification.
Add more comprehensive adult-domain filtering.
Add PIN-protected settings.
Add daily distraction statistics.
Add website usage reports.
Add scheduled blocking.
Add stronger focus-session protection.
📜 License

MIT License.

You are free to use, modify, and distribute this project under the terms of the MIT License.

FocusGuard — Less distraction. More focus.
