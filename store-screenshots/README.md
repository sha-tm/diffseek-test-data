# DiffSeek store screenshots

This tool makes four 1280 × 800 PNGs for the Chrome Web Store from the **Files changed** tab of the [Acme demo pull request](https://github.com/sha-tm/diffseek-test-data/pull/2).

| Shot | File | Caption |
| --- | --- | --- |
| 1. Default | `01-default.png` | Hidden by default, and generated files viewed for you. |
| 2. Filter | `02-filter.png` | Before and after “only”: the tree keeps what is left. |
| 3. Action | `03-action.png` | Tree badges and menu badges. |
| 4. Configuration | `04-configuration.png` | Categories come from CODEOWNERS and .gitattributes. |

## Set up

You’ll need Node.js 24 and pnpm 10. Run these commands in your [DiffSeek source checkout](https://github.com/n8v-guy/diffseek) to build the Chrome extension.

```sh
pnpm install --frozen-lockfile
pnpm build
```

Set `EXTENSION_PATH` to the `.output/chrome-mv3` folder in that checkout. Replace the example path with yours.

```sh
export EXTENSION_PATH="/path/to/DiffSeek source/.output/chrome-mv3"
```

From the root of this demo repository, install the screenshot tool and its browser.

```sh
cd store-screenshots
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
```

On a fresh Linux machine, use `pnpm exec playwright install --with-deps chromium` instead, so the system libraries Chromium needs come along.

Live screenshots and baseline restore need a saved GitHub session. Use an account that can view the demo pull request.

1. Open a browser that saves your GitHub session in a private temporary folder.

   ```sh
   session_dir=$(mktemp -d) &&
     export STORAGE_STATE="$session_dir/github-state.json" &&
     (umask 077 && DEBUG= pnpm exec playwright open --save-storage="$STORAGE_STATE" https://github.com/login)
   ```

2. Sign in to GitHub in the browser that opens. Open the demo pull request’s **Files changed** tab to check that you can see it, then close the browser to save the session. The saved file contains your sign-in cookies. Keep it private and out of Git.

## Run

Run these commands from `store-screenshots/`.

Before your first capture, set up the demo’s starting state. **This resets the signed-in account’s Viewed checkboxes on the Acme demo pull request.** It marks 12 of the 82 files as viewed and clears the rest.

```sh
BASELINE=1 pnpm store-screenshots
```

Shot 1 also changes those checkboxes. The script restores the starting state afterwards.

Take all four shots.

```sh
pnpm store-screenshots
```

Take just Default and Action.

```sh
SHOTS=1,3 pnpm store-screenshots
```

Redraw the screenshots from the `capture-1.json` through `capture-4.json` files saved by a previous run. Replay uses Chromium and works without opening GitHub or loading `STORAGE_STATE`. Use `SHOTS` to redraw only selected captures.

```sh
REPLAY=1 pnpm store-screenshots
```

The PNGs and capture JSON files land in `store-screenshots/screenshots/store/`. Set `SHOT_DIR` to use a different folder for both capture and replay.
