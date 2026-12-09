# Late-Night Cat Cafe

A herdr-app layout that turns your agents into the staff of a pixel-art cafe. Cats and dogs stand behind a counter at the top, a seating chart and staff cards sit on the left, and your terminals fill the rest. Each pet animates by its agent's status. The interface is in English, or Traditional Chinese when the system language is Chinese.

![Late-Night Cat Cafe](preview.png)

## Installing the files

Besides `layouts/` (both `cat-cafe.json` and `cat-cafe.svg`) and `mods/` (`cat-cafe`, `cat-cafe-toast`), **copy `themes/cat-cafe.json` and `themes/cat-cafe-tokyo.json` into `themes/`**. The layout names the `cat-cafe` theme.

## What you see

The window has a `canvas` background, 10px padding and 10px gaps. Panels have a 14px radius.

- **Counter scene** (top, 180px, resizable 110 to 360): a 4px `#7a4a3a` frame around a 960x86-unit pixel room, scaled to the block's height and centred. Striped plum wall (`#6d3f55`), night windows with city lights and twinkling stars, a crescent moon, a chalkboard, hanging lamps and a wooden counter. Pets (30x21 units) stand on the counter with a name tag below each and steaming mugs between them.
- **Left column** (310px, resizable 240 to 480, `chrome` background, 2px `border`):
  - **座位區** (seating): one wooden sign per machine (40px), named 一樓大廳, 二樓包廂, 三樓露臺, 閣樓雅座, 地下酒窖 (repeating), with `本機` or the machine name, the table count, and a `＋ 開新桌` button. Below it, one 46px row per space: a coloured round icon, the name, a status note or git branch, and up to two pets (then `+N`).
  - **今晚的店員** (tonight's staff): agent cards grouped as 需要你, 已完成, 工作中, 待命, 休息中. Each card has a 52px portrait, the pet name and status, the pane name or title, the space name, and a context bar `☕ N%` when known.
  - The shipped sidebar footer (69px).
- **Work area**: shipped tabs (42px), then panes as cards with a 30px header, 8px gap, 2px `border`, 3px `accent` focus ring. Terminal padding is 14x12.
- **Right panel** (340px, hidden by default): shipped Files and Changes.

Two colour sets: `cat-cafe` (background `#1b1424`, accent `#e8965a`, cream cards `#f8ead2`) and `cat-cafe-tokyo` (Tokyo Night: background `#1a1b26`, accent `#7aa2f7`). The scene, cards and toasts switch to Tokyo colours when the theme background starts with `#1a1b26`.

## How it behaves

**Language.** Mods have no locale API, so on load `cat-cafe` runs one read-only system command: `reg query "HKCU\Control Panel\International" /v LocaleName` (Windows), `defaults read -g AppleLanguages` (macOS) or `sh -c` printing `LC_ALL`/`LC_MESSAGES`/`LANG` (Linux). A `zh` result shows Chinese; anything else, or a failure, shows English. To force one, add `"lang": "en"` or `"lang": "zh"` to the props of both `cat-cafe` blocks. The result is shared as `cat-cafe.lang` for the toast. The Chinese strings below have English equivalents in `i18n.js`.

Eight pets, cats and dogs alternating: 橘子, 柴柴, 墨墨, 阿哈, 麻糬, 豆豆, 可可, 布丁. A new agent gets a random free pet. Only agents on shift hold one: a pane whose agent has left keeps its pet for when the agent returns, but gives it up if a newcomer finds no other free. No pet repeats until all eight are on shift; then the pets come round again with a title: `見習橘子` (Trainee Mikan) in the second round, `資深橘子` (Senior Mikan) in the third, and a number after that (`橘子 4`). A titled pet takes the plain name once the first 橘子 leaves.

| Status | Text | Pet | Frame swap |
|---|---|---|---|
| blocked | 等你點頭 | raises a paw | 700ms |
| done | 上菜完成 | floating heart | 1200ms |
| working | 敲鍵盤中 | types on a keyboard | 440ms |
| idle | 打瞌睡 | curls up with a Z | 2200ms |

- The most urgent agents get counter seats first (blocked, done, working, idle). Idle pets sit apart.
- A done agent turns idle in Herdr as soon as you look at it, and one you are watching goes from working straight to idle. The cafe keeps showing it as done for 15 more minutes, in its own 待命 section just above 休息中 (`hold.js`, shared key `cat-cafe.hold`).
- A blocked pet gets a speech bubble (`喵！` for cats, `汪！` for dogs) saying it needs you, with a count of the others.
- With no agents, one random pet naps and a label says the cafe is quiet.
- Sub-agents (`parent` in `terminals()`) get no staff card of their own: they are rows under the agent that started them (`tree.js`), framed with its card and joined by tree lines. A card sits in the section of its most urgent member. Clicking a row focuses its pane, or peeks if it has none.
- Clicking a pet, bubble or card focuses its pane. Hovering a pet shows its name and space.
- Clicking a table selects the space; right-clicking opens Herdr's space menu.
- Clicking a sign folds that floor (remembered). A folded floor shows a dot if a table is blocked or done.
- An unready machine reads `開門中…` (loading) or `打烊中` (otherwise).
- The context bar turns red at 80% or more.
- Toasts are pet speech bubbles. Clicking one runs its action and closes it. A "needs login" toast copies the `hc machine login` command when clicked.

## Built from

Root `column`: `scene` block (mod `cat-cafe`, props `{ "view": "scene" }`), then row `work-body`:

- `sidebar` column: `menu` block (mod `cat-cafe`, props `{ "view": "menu" }`) and `workspace-chrome` (`{ "footer": true }`).
- `work` column: `tabs` block, and the active tab with `pane` headers.
- `panel` column (hidden): a `stack` of `files` and `changes`.

Root also sets `"toast": "cat-cafe-toast"`, `"theme": "cat-cafe"`, `"preview": "layouts/cat-cafe.svg"`.

**Mod `cat-cafe`**
- `main.js`: both views. `cast.js`: pet assignment, names, status text. `palette.js`: the two colour sets. `agent-stats.js`: context parsing. `hold.js`: keeps a seen "done" for 15 minutes. `i18n.js`: both languages and detection. `art/`: SVG frames, with a `tokyo/` room variant.
- Uses `agents`, `terminals`, `spaces`, `machines`, `theme`, `shared`, `setShared`, `setAgentOrder`, `openOverlay` (shipped `menu` mod), `localStorage`.
- Commands: `pane.focus`, `space.select`, `space.new`.
- **Runs a program:** every 15 seconds it runs `hc read <agent>` for each agent and reads the last 12 non-empty lines of the screen to find a context percentage. The text is only parsed in memory; the mod does not store or send it.

**Mod `cat-cafe-toast`**: reads shared key `cat-cafe.cast` to pick the right pet, runs the toast's action, and writes the login command to the clipboard on click.

Neither mod makes network requests.

**Art:** `node mods/cat-cafe/art/generate.mjs` (optional, needs Node) rebuilds the SVGs and `layouts/cat-cafe.svg`.

## Watch out

- Herdr does not report context use. It is parsed from the agent's statusline (`ctx N%`, a block-character bar, `N%/200k`, `剩餘: N%`, or "context left" messages). Other formats show no bar.
- `terminals()` is empty just after a start. Do not prune pet assignments then, or every pet changes.
- Animation is two stacked frames with opposite opacity loops from -24 to 25, which reads as a crisp swap without re-rendering.
- Sprites are not centred in their frames, so portraits offset them per status.
- Agent toasts are recognised by titles shaped `<program> finished` or `<program> needs you`. If Herdr changes the wording, they show as plain toasts.
- Pet names are duplicated in `cat-cafe-toast`; keep them in the same order as `i18n.js`.
- Narrow windows crop the sides of the room and seat fewer pets.
- Built on Windows; macOS and Linux are untested.

## Done when

- `herdr-app check` passes for `cat-cafe` and `cat-cafe-toast`.
- `layout.switch {name: "cat-cafe"}` shows the scene, seating, staff cards and terminals.
- Starting an agent seats a pet, and its animation follows the status.
- Clicking a pet or card focuses that agent's pane.
- Folding a floor survives a restart.
- A finished agent's toast shows its pet.
