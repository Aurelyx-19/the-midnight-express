# The Midnight Express

*Some journeys are meant for just one person.*

A desktop point-and-click adventure on a winter sleeper, told across six carriages and a sunrise platform. The game is self-contained. It needs no account, backend, API key or remote music service.

## Play and share privately

Open **The Midnight Express.html** in a desktop browser. This single file includes the paintings, typography, mechanics, sound engine and downloadable ticket. Copy that one file to share the game privately. A mail or chat preview may block scripts, so save the file locally and open it in a full browser. Keep this guide and the developer walkthrough separate from the gift.

The existing project directory and package name are preserved for continuity. The birthday edition is the current release. The display title, letter and station are controlled by the personalisation file.

## Personalise the gift

1. Open `personalise.js` in a text editor. Change `recipient` and `sender` near the top. Leave the quotation marks in place. The bracketed names inside the letter, greeting and signature follow those two fields automatically.
2. Optionally enter the day and month in `birthdayDate` as ordinary text. The station will use those words. With a blank date it reads **A NEW CHAPTER**, and the souvenir shows **One Special Night** under its validity. Set `birthdayAge` only if you want it on the letter and souvenir. There is no calendar lock.
3. Edit the desired copy below. Save the file as UTF-8. Inside a quoted string use `\n` for a new line and `\"` for a literal double quote.
4. Open a terminal in the project directory with Node.js 22 or newer installed. Run `node build.mjs --gift`. It updates the standalone HTML and the static site in `dist`. Reopen the new HTML to check the result. You can test before the birthday.

| Field | Where it appears |
| --- | --- |
| `title`, `subtitle`, `introduction` | Title screen, browser title, credits and arrival of the train |
| `ticket` | Operator, number, time, destination, class, carriage, journey, validity and reverse. An empty reverse hides the flip option. |
| `openingNote` | Handwritten page and journal |
| `keepsakeMessages` | Five optional inscriptions in the inventory. Mechanical clues stay separate. |
| `fragments` | Exactly three short sentences, in reading order. The torn edges determine the solution. |
| `hiddenMessages`, `references` | The book margin, origami flower and one optional discovery per carriage |
| `station.sign`, `station.fallback`, `station.line` | Sign override, undated sign and station motto. Leave the override blank to use the birthday. |
| `greeting`, `finalLetter`, `signature` | The envelope reveal, paragraph array and sign-off |
| `souvenir` | Engraved title, edition, destination, journey status, issuer and message |
| `photos` | Optional album in the journal and letter |

For a photograph, put a local JPEG, PNG, WebP, GIF or AVIF file in `assets`. Replace the empty array in the configuration with entries like the following, then rebuild. Captions are optional. Use only images you are comfortable sharing with the player.

```js
photos: [
  { file: "assets/window.jpg", caption: "A view from the window" }
],
```

The single-file edition embeds the configured pictures. The static build copies the assets directory, so remove unused private files from the assets you publish and check the final output before sharing. Anyone who receives the game can inspect the embedded text and images. It contains no analytics or external requests.

## Explore the train

Hover over a glint to see its name, then click to inspect it. The eye lists each room's objects. Click the carriage name to bring up the route. The five keepsakes retain their inscriptions, and the journal records the clues you uncover. Three levels of help are available without penalty. Reset reopens the current mechanism. Replaying a completed mechanism leaves earned progress intact.

| Key | Action |
| --- | --- |
| Tab, Shift + Tab | Move between controls |
| Enter, Space | Activate the focused control |
| J, I, H, L | Journal, inventory, hint, look around |
| Left or right arrow | Previous carriage or forward door |
| Escape | Close the current page, skip the opening or arrival, or pause |
| Mouse wheel or Read on | Continue a long letter |

Settings includes volume controls, mute, reduced motion, object glints, fullscreen where supported and restart confirmation. Audio starts on the first interaction. Every sound clue has a visible counterpart. The ending stays on the platform. You can save a 2700 × 1215 PNG, read the letter again, view the credits or return to the train.

## Developer setup

Node.js 22 or newer is sufficient for local preview, the build and the logic tests. No install step is needed for those commands. Run the following from the project directory.

```sh
node serve.mjs
```

Open [the local preview](http://127.0.0.1:4173/). Stop the preview with Ctrl+C. Run `node build.mjs` for the static release alone or `node build.mjs --gift` for both formats. Use `node serve.mjs --dist` to preview the static release. The source entry point uses ES modules and needs the local server. The standalone file can be opened directly.

### Why this architecture

Native ES modules, accessible HTML controls, detailed SVG mechanisms and a Canvas effects layer suit the existing fixed-camera environments. They let the same code run as a single local file and as a static site. The small local build script gives each module its own scope and bundles only named local imports. The game has no runtime dependencies. Web Audio synthesises the score, train ambience and effects on the device.

| Location | Responsibility |
| --- | --- |
| `src/state.js` | Progression, validation, preferences and versioned saves |
| `src/main.js`, `src/scenes.js`, `src/panels.js` | Interaction, navigation, scenes and dialogs |
| `src/story.js`, `src/inventory.js`, `src/ticket.js` | Carriage writing, objects, journal and boarding pass |
| `src/mysteries.js`, `src/mechanisms.js` | Six deterministic puzzle implementations and their SVG artwork |
| `src/atmosphere.js`, `src/audio.js` | Parallax scenery, weather, lights, original score and foley |
| `src/souvenir.js` | Printable commemorative ticket |
| `assets`, `ART-DIRECTION.md` | Eight original ImageGen paintings, generation prompts and two local typefaces with their licenses |
| `SOLUTIONS.md`, `CHECKLIST.md` | Developer-only solutions and verification record |

### Saves

The original localStorage keys remain `meridian.sleeper.v1` and `meridian.preferences.v1`. Version 1 stores the current room, individual puzzle positions, journal discoveries, hint levels, progress, platform arrival time and letter status. Automatic saves occur after moves and navigation. Invalid or inconsistent data is ignored, and a fresh journey is offered. Restart replaces progress after confirmation and retains settings.

Use the same browser profile and site origin to continue. A different port, domain, browser or local file path can have separate storage. When replacing a previously played local HTML, keeping the previous file's path gives the browser its best chance to reuse the save. Private browsing and blocked storage can make progress temporary. Personal content is read from the release itself, so revisiting a room after a content update uses the new text.

### Tests

```sh
node --test tests/*.test.js
node build.mjs --gift
npm install
npx playwright install chromium
node tests/playthrough.cjs --gift
node tests/desktop.cjs
node tests/comfort.cjs
node tests/personalised.cjs
```

The last four checks use Playwright. Windows defaults to installed Microsoft Edge. Set `BROWSER_CHANNEL=chromium` to select the installed Playwright browser instead. Set `QA_DIR` to redirect screenshots from the default `qa` directory. To test compatibility against another version, set `OLD_PROJECT` to its unpacked project directory. Without it the checks use the current v1 serializer. The personalisation check uses synthetic values in one isolated browser session. Its expectations refer to the supplied greeting and letter template.

### Optional static hosting

The game has not been published. Keep it local if the gift is private.

- **Netlify**. Build, then drag the **dist** directory into [Netlify Drop](https://app.netlify.com/drop). Open the generated URL, check it in a fresh browser profile and copy that URL. See the [manual deployment instructions](https://docs.netlify.com/deploy/create-deploys/).
- **GitHub Pages**. Place the contents of **dist** at the root of a dedicated publishing branch with `index.html` at the top level. In repository Settings, open Pages and choose **Deploy from a branch**. Select that branch and its root folder, save, and use the site link shown when deployment completes. Check the [publishing source and visibility guidance](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) before uploading personal material.

### Remaining limitations

This release targets desktop and laptop browsers. Browser testing used Microsoft Edge on Windows. Other browser engines were not independently exercised. The effects scheduler targets 60 updates per second, and actual frame delivery depends on the computer and display. On 16:10 screens, the background extends into soft margins so the 16:9 illustration stays intact. The intended 20–30 minute duration has not been timed with first-time players.
