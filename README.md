# Feed Keyword Filter

Hides posts and videos in your **Reddit** and **YouTube** feeds that mention keywords you choose (spoilers, a celebrity, a team, a topic you're tired of). Everything runs locally in your browser. Nothing is collected or sent anywhere.

## Status

Feed Keyword Filter is being submitted to the **Chrome Web Store** and **Firefox Add-ons**, with approval expected soon. Once it is approved, install it from the store with one click and it will update automatically. Until then, you can install it from this page using the steps below.

## Supported browsers and sites

**Sites:** Reddit and YouTube.

| Browser | Support |
|---|---|
| Google Chrome | Supported (tested) |
| Brave | Supported (tested) |
| Mozilla Firefox 140+ (desktop) | Supported (tested on Firefox Developer Edition) |
| Microsoft Edge | Should work (Chromium, same package) |
| Opera, Vivaldi | Should work (Chromium, same package) |
| Safari | Not supported |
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

## Use

1. Click the toolbar icon.
2. Type a keyword (separate several with commas) and press Enter.
3. Matching posts and videos are hidden right away.

Options in the popup:
- **When matched:** hide completely, or blur and click to reveal.
- **Match whole words only:** stops short keywords from hiding unrelated posts.
- **On/off switch:** turns filtering on or off.

Matching is not case-sensitive. A multi-word keyword like "taylor swift" also matches "taylor-swift" and "taylorswift". With whole-word matching on, a keyword still matches when followed by a number or roman numeral, and when it starts a subreddit name.

## Support and feedback

Free to use. If it helps you, the popup has optional donation links (card, Buy Me a Coffee and Bitcoin). Suggestions and bug reports are welcome by email at skyDev (see antiripple.github.io) or as a GitHub issue on this repository.

## Privacy

No data is collected, sold or shared. Your keywords and settings stay in your browser. See [PRIVACY.md](PRIVACY.md).

## For developers: add more sites

Add the URL pattern to `content_scripts.matches` in `manifest.json` and, if needed, a selector for one feed item in the `SITES` map at the top of `content.js`. Set the developer links in the `CONFIG` block at the top of `popup.js`.

## License

Released under the [MIT License](LICENSE).

## Changelog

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
