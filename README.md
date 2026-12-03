# Late-Night Cat Cafe (herdr-app layout)

English | [繁體中文](README.zh-TW.md)

A herdr-app layout that turns your agents into the staff of a cafe: pixel-art cats and dogs, animated by agent status.

![Screenshot](preview.png)

*Project names, paths and host details in the screenshot are replaced with sample text.*

## Features

- Counter scene: each agent is a staff member; click one to jump to its pane
- 8 pets clock in at random, with no repeats until all are in; when the cafe is empty, one of them naps
- Status animations: needs a nod, order up, typing away, napping
- Sub-agents are framed together with the agent that started them, joined by tree lines; click one without a pane to peek at it
- Seating: each computer is a floor of the cafe, each space a table
- Staff cards show context usage (read from the agent's on-screen statusline; hidden when unavailable)
- Pet-themed notifications
- Two color themes: `cat-cafe` (original) and `cat-cafe-tokyo` (Tokyo Night)

## Language

The interface is in Traditional Chinese when the system locale is Chinese, and in English otherwise. To force one, add `"lang": "en"` or `"lang": "zh"` to the `props` of both `cat-cafe` blocks in `layouts/cat-cafe.json`.

## Install

Install herdr-app and open it once first.

Windows (PowerShell):

```powershell
pwsh -ExecutionPolicy Bypass -File install.ps1
```

macOS / Linux:

```sh
sh install.sh
```

Then press `Ctrl+Shift+L` to switch to the `cat-cafe` layout. Existing files with the same names are moved to a `cat-cafe-backup-<time>` folder. If your herdr-app config is not in `~/.config/herdr-app`, set the `HERDR_APP_HOME` environment variable. The installer's messages follow the same language rule.

## Uninstall

Switch to another layout, then delete `layouts/cat-cafe.*`, `themes/cat-cafe*.json`, `mods/cat-cafe` and `mods/cat-cafe-toast`.

## Editing the pixel art

```sh
node mods/cat-cafe/art/generate.mjs
```

This regenerates the images in `mods/cat-cafe/art/` and `layouts/cat-cafe.svg`.

## Compatibility

Made on Windows; macOS and Linux are untested. The layout also uses herdr-app's built-in `tabs`, `pane`, `workspace-chrome`, `files` and `changes`.

## License

[MIT License](LICENSE)
