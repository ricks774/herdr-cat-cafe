# 毛孩深夜咖啡廳（herdr-app 版面）

[English](README.md) | 繁體中文

把代理人變成咖啡廳店員的 herdr-app 版面：貓狗像素角色，依狀態播放不同動畫。

![實際畫面](screenshots/cat-cafe.png)

*畫面中的專案名稱、路徑與主機資訊已換成示範文字。*

## 功能

- 櫃台場景：每個代理人是一位店員，點一下就跳到它的窗格
- 8 位店員隨機上班，全部上班前不重複；店裡沒人時隨機一隻打瞌睡
- 狀態動畫：等你點頭、上菜完成、敲鍵盤中、打瞌睡
- 子代理會和啟動它的代理框在同一組，以樹狀線相連；沒有窗格的點一下可預覽
- 座位區：每台電腦是一層樓，每個空間是一張桌子
- 店員卡片顯示 context 用量（從代理人畫面的狀態列讀取，讀不到就不顯示）
- 毛孩風格的通知框
- 兩套配色：`cat-cafe`（原版）、`cat-cafe-tokyo`（Tokyo Night）

## 語言

系統語系是中文時顯示繁體中文，其他語系顯示英文。要手動指定，在 `layouts/cat-cafe.json` 兩個 `cat-cafe` 區塊的 `props` 加上 `"lang": "en"` 或 `"lang": "zh"`。

## 安裝

需要先安裝 herdr-app 並開啟過一次。

Windows（PowerShell）：

```powershell
pwsh -ExecutionPolicy Bypass -File install.ps1
```

macOS / Linux：

```sh
sh install.sh
```

安裝後按 `Ctrl+Shift+L` 切換到 `cat-cafe` 版面。同名的既有檔案會移到 `cat-cafe-backup-<時間>` 資料夾。
如果 herdr-app 的設定不在 `~/.config/herdr-app`，請設定環境變數 `HERDR_APP_HOME`。

## 解除安裝

先切換到其他版面，再刪除 `layouts/cat-cafe.*`、`themes/cat-cafe*.json`、`mods/cat-cafe`、`mods/cat-cafe-toast`。

## 修改像素圖

```sh
node mods/cat-cafe/art/generate.mjs
```

會重新產生 `mods/cat-cafe/art/` 內的圖與 `layouts/cat-cafe.svg`。

## 相容性

在 Windows 上製作；macOS / Linux 尚未測試。版面另外使用 herdr-app 內建的 `tabs`、`pane`、`workspace-chrome`、`files`、`changes`。

## 授權

[MIT License](LICENSE)
