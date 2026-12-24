# Feed Keyword Filter

<a href="https://antiripple.github.io/apps/feed-keyword-filter.html"><img src="docs/cover.jpg" alt="Feed Keyword Filter" width="100%"></a>

Hides posts and videos in your **Reddit** and **YouTube** feeds that mention keywords you choose (spoilers, a celebrity, a team, a topic you're tired of). Everything runs locally in your browser.

**⭐ Pro ($2.99 once, yours forever):** hides AI slop posts and comments, and filters **X** and **LinkedIn** too.

## Demo

<a href="https://antiripple.github.io/apps/feed-keyword-filter.html"><img src="https://antiripple.github.io/assets/video/FeedKeywordFilter_demo.jpg" width="240" alt="Watch the 26-second demo"></a>

▶ [Watch the 26-second demo](https://antiripple.github.io/assets/video/FeedKeywordFilter_demo.mp4)

## Status

Feed Keyword Filter is live. Install it with one click, and it updates by itself:

- **Chrome, Edge, Brave, Opera, Vivaldi:** [Chrome Web Store](https://chromewebstore.google.com/detail/mmocdogggbciockbooliifneojaoilmb)
- **Firefox:** [Firefox Add-ons](https://addons.mozilla.org/addon/feed-keyword-filter/)

The steps below are only for installing from this page instead, for example to try the newest version before the stores have it.

## Supported browsers and sites

**Sites:** Reddit and YouTube.

**Operating systems:** Windows, macOS and Linux. The extension is plain JavaScript, HTML and CSS with nothing specific to one operating system, so the same package should run on all three (tested on Windows and Linux). See [Linux](#linux) and [macOS](#macos) below.

| Browser | Support |
|---|---|
| Google Chrome | Supported (tested) |
| Brave | Supported (tested) |
| Mozilla Firefox 140+ (desktop) | Supported (tested on Firefox Developer Edition on Windows) |
| Chromium (Linux) | Supported (automated checks pass: keyword filtering on Reddit and YouTube pages, popup, blur mode, on/off switch) |
| Microsoft Edge (Windows, macOS, Linux) | Should work (Chromium, same package) |
| Opera, Vivaldi | Should work (Chromium, same package) |
| Chrome, Brave, Edge, Opera, Vivaldi, Firefox on macOS | Should work (same package, not tested on a Mac) |
| Safari (macOS and iOS) | Not supported (it needs a separate conversion through Apple's tools) |
| Chrome, Edge, Brave on Android or iOS | Not supported (these mobile browsers don't run extensions) |
| Firefox for Android | Not yet tested |

## Install from GitHub (until the store versions are live)

This route uses your browser's developer mode, which is how people run extensions that aren't installed from a store.

### Chrome, Brave, Edge, Opera and Vivaldi

1. On this page click **Code → Download ZIP**, then unzip it. Keep the folder, because the browser reads the extension from it. The folder must contain `manifest.json` directly.
2. Open the extensions page:
   - Chrome: `chrome://extensions`
   - Brave: `brave://extensions`
   - Edge: `edge://extensions`
   - Opera: `opera://extensions`
   - Vivaldi: `vivaldi://extensions`
3. Turn on **Developer mode** (a toggle in the top right, or in the left menu on Edge).
4. Click **Load unpacked** and select the unzipped folder.
5. Pin the extension from the puzzle-piece menu so the icon is easy to reach.

Chrome may show a "Disable developer mode extensions" notice when it starts. Choose to keep the extension. The store version won't have this notice.

### Firefox

Regular Firefox only runs extensions signed by Mozilla, so there are two options:

- **Quick test (any Firefox):**
  1. Open `about:debugging#/runtime/this-firefox`.
  2. Click **Load Temporary Add-on...** and choose `manifest.json` from the unzipped folder.
  3. This lasts until Firefox restarts, then you must load it again.
- **Permanent unsigned install (Firefox Developer Edition, Nightly or ESR only):**
  1. Open `about:config` and set `xpinstall.signatures.required` to `false`.
  2. Zip the files themselves (select everything inside the folder, with `manifest.json` at the top level of the zip, not inside a subfolder).
  3. Open `about:addons`, click the gear icon, and choose **Install Add-on From File...**.

If nothing gets filtered in Firefox, open `about:addons`, click Feed Keyword Filter, then **Permissions**, and allow access to reddit.com and youtube.com.

### Linux

The steps above work the same on Linux, since the package is identical. Here is what is specific to Linux.

**Get the files**

```bash
unzip feed-keyword-filter.zip -d feed-keyword-filter
```

You can also use your file manager's "Extract" option. Make sure `manifest.json` sits directly inside the folder you load, and keep that folder in place, because the browser reads the extension from it.

**Chrome, Chromium, Brave, Edge, Opera and Vivaldi**

Follow the Chromium steps above: open the extensions page, turn on **Developer mode**, click **Load unpacked** and pick the folder. The address-bar links (`chrome://extensions`, `brave://extensions` and so on) are the same on Linux.

If the folder picker can't see your folder, the browser is probably sandboxed (Snap and Flatpak packages often are). Move the extension folder somewhere visible inside your home directory, such as `~/Documents/feed-keyword-filter`, not a hidden folder, `/opt` or `/tmp`.

**Firefox**

- **Quick test:** `about:debugging#/runtime/this-firefox` then **Load Temporary Add-on...** works on any Firefox, until you restart it.
- **Permanent unsigned install:** only on Firefox Developer Edition, Nightly or ESR (steps in the Firefox section above). Some distributions, including Ubuntu with its Snap package, ship the regular release build of Firefox, which cannot turn signature checking off. There, use the temporary install, or install Developer Edition or ESR from Mozilla.
- Firefox must be version 140 or newer. Older packages from a distribution's repository may be too old.

### macOS

The steps above work the same on a Mac, since the package is identical. This has not been tested on macOS, so tell me on GitHub if something here doesn't match what you see.

**Get the files**

Double-click the downloaded ZIP in Finder to extract it, or run this in Terminal:

```bash
unzip feed-keyword-filter.zip -d feed-keyword-filter
```

Make sure `manifest.json` sits directly inside the folder you load, and keep that folder in place, because the browser reads the extension from it. Don't leave it in a folder you clear out regularly, such as Downloads.

**Chrome, Brave, Edge, Opera and Vivaldi**

Follow the Chromium steps above: open the extensions page, turn on **Developer mode**, click **Load unpacked** and pick the folder.

**Firefox**

- **Quick test:** `about:debugging#/runtime/this-firefox` then **Load Temporary Add-on...** works on any Firefox, until you restart it.
- **Permanent unsigned install:** only on Firefox Developer Edition or Nightly (steps in the Firefox section above). The regular Firefox download can't turn signature checking off.
- Firefox must be version 140 or newer.

**Safari**

Not supported. Safari only runs extensions packaged as Mac apps, which would need a separate conversion with Apple's developer tools.

## Use

1. Click the toolbar icon.
2. Type a keyword (separate several with commas) and press Enter.
3. Matching posts and videos are hidden right away.

Options in the popup:
- **When matched:** hide completely, or blur and click to reveal.
- **Match whole words only:** stops short keywords from hiding unrelated posts.
- **On/off switch:** turns filtering on or off.
- **Check for updates:** shows your version and checks GitHub for a newer release. Store installs update by themselves; this is mainly for copies installed from GitHub.

### ⭐ Pro

One payment of $2.99. No subscription. Click **Unlock Pro** in the popup.

- **Hide AI slop:** hides posts and comments that read like AI-written filler ("In today's fast-paced world…", "Let's dive in", emoji lists, "Agree? 🚀"). Checked on your own computer, no AI service is used. Pick **Relaxed**, **Balanced** or **Strict**.
- **Check comments too:** Reddit and YouTube comments.
- **Also filter X and LinkedIn:** your keywords and the AI slop filter work there too.
- **Copy my list / Paste a list:** back up your keywords or move them to another browser.

Already paid on another browser or computer? Click **Already paid?** and use the same email.

Matching is not case-sensitive. A multi-word keyword like "taylor swift" also matches "taylor-swift" and "taylorswift". With whole-word matching on, a keyword still matches when followed by a number or roman numeral, and when it starts a subreddit name.

## Support

If you find Feed Keyword Filter useful, you can support development:

- ☕ [Buy Me a Coffee](https://buymeacoffee.com/skydev1975n)
- 💳 [Donate by card (Square)](https://square.link/u/V0XEInQx)
- ₿ Bitcoin: `3KTYCLkBbWiJEiszsNtQheNNH8Gmxtk2LE`

Bug reports and ideas are welcome as a [GitHub issue](https://github.com/skydev1975-coder/FeedKeywordFilter/issues).

## Privacy

No data is collected, sold or shared. Your keywords and settings stay in your browser. The Pro unlock asks extensionpay.com whether you paid; nothing else is sent. See [PRIVACY.md](PRIVACY.md).

## For developers: add more sites

Add the URL pattern to `content_scripts.matches` in `manifest.json` and, if needed, a selector for one feed item in the `SITES` map at the top of `content.js`. Set the developer links in the `CONFIG` block at the top of `popup.js`.

## Changelog

- **1.5.0:** ⭐ Pro unlock ($2.99 once): hide AI slop posts and comments (Relaxed / Balanced / Strict), filter X and LinkedIn, copy and paste your keyword list.
- **1.4.8:** "Check for updates" button in the popup; "Send a suggestion" now opens GitHub Issues instead of email.
- **1.4.7:** manifest description no longer uses a specific game as its example; removed a built-in keyword shortcut.
- **1.4.6:** donation section simplified: removed the QR code, Cash App and Lightning links; added Buy Me a Coffee.
- **1.4.5:** Firefox minimum version raised to 140 (needed for the no-data-collection declaration), which clears the two Mozilla validation warnings.
- **1.4.4:** suggestions email and privacy contact added.
- **1.4.3:** Firefox add-on ID set.
- **1.4.2:** Lightning donation row.
- **1.4.1:** GitHub link in the popup and as the manifest homepage.
- **1.4.0:** support section in the popup (QR code, card donation, Bitcoin via Cash App, Bitcoin address copy button); new example keywords.
- **1.3.1:** fixed a layout glitch on reload in Firefox: wait for the page to finish loading before hiding, leave the site's navigation alone, and tell the page to re-measure after hiding.
- **1.3.0:** limited to Reddit and YouTube.
- **1.2.0:** "Send a suggestion" email link and Bitcoin address with a copy button; Firefox data-collection declaration.
- **1.1.0:** whole-word matching improved (keywords followed by numbers or roman numerals, subreddit names); Reddit matching also checks post links and the "Recent posts" sidebar.

## Anti Ripple has moved

The Anti Ripple website moved from Wix to GitHub Pages. Its new home is **[antiripple.github.io](https://antiripple.github.io)**, where you'll find every skyDev app, project pages and support links. The old Wix address forwards there.

---

<sub>Made by **skyDev** · [Anti Ripple](https://antiripple.github.io) · [Project page](https://antiripple.github.io/apps/feed-keyword-filter.html) · [Support skyDev](https://antiripple.github.io/support.html)</sub>

**[Get more apps on App Hub](https://antiripple.github.io/hub/)**
