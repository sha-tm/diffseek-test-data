# DiffSeek store screenshots

This tool makes four 1280 × 800 PNGs for the Chrome Web Store from the **Files changed** tab of the [Acme demo pull request](https://github.com/sha-tm/diffseek-test-data/pull/2). No LLM or agent is needed.

| Shot | File | Caption |
| --- | --- | --- |
| 1. Default | `01-default.png` | Hidden by default, and generated files viewed for you. |
| 2. Filter | `02-filter.png` | Before and after “only”: the tree keeps what is left. |
| 3. Action | `03-action.png` | Tree badges and menu badges. |
| 4. Configuration | `04-configuration.png` | Categories come from CODEOWNERS and .gitattributes. |

## Set up

You’ll need Node.js 24, pnpm 10, and a built copy of the DiffSeek Chrome extension. From the root of this repository, run these commands to install the tool and the browser it uses.

```sh
cd store-screenshots
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
```

Set `EXTENSION_PATH` to the built `.output/chrome-mv3` folder in your DiffSeek checkout. The default is `.output/chrome-mv3` relative to the folder you run from.

```sh
export EXTENSION_PATH=/path/to/diffseek/.output/chrome-mv3
```

Live screenshots and baseline restore need a saved GitHub session. Use an account that can view the demo pull request.

1. Open a browser that can save your session to a Playwright storage-state JSON file.

   ```sh
   pnpm exec playwright codegen --save-storage="$HOME/diffseek-github-state.json" https://github.com/login
   ```

2. Sign in to GitHub in the browser that opens. Open the demo pull request’s **Files changed** tab to check that you can see it, then close the browser to save the session.
3. Keep the saved file private and out of Git. It contains your sign-in cookies. Point `STORAGE_STATE` at the file.

   ```sh
   export STORAGE_STATE="$HOME/diffseek-github-state.json"
   ```

## Run

Run these commands from `store-screenshots/`.

**Shot 1 changes the Viewed checkboxes on GitHub for the signed-in account.** The script restores the demo’s usual 12 of 82 viewed files afterwards.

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

Restore the demo’s 12 of 82 viewed files and verify them one by one without taking screenshots.

```sh
BASELINE=1 pnpm store-screenshots
```

The PNGs and capture JSON files land in `store-screenshots/screenshots/store/`. Set `SHOT_DIR` to use a different folder for both capture and replay.
