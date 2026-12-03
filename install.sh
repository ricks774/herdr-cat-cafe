#!/bin/sh
# Copies the cat cafe layout into herdr-app. Existing files are backed up first.
set -eu
if [ "$(uname)" = Darwin ]; then
  locale_name=$(defaults read -g AppleLanguages 2>/dev/null | tr -d '()" 
' || true)
else
  locale_name=${LC_ALL:-${LC_MESSAGES:-${LANG:-}}}
fi
# say <chinese> <english>
say() { case $locale_name in zh*) echo "$1" ;; *) echo "$2" ;; esac; }
src=$(cd "$(dirname "$0")" && pwd)
target=${HERDR_APP_HOME:-$HOME/.config/herdr-app}
[ -d "$target" ] || { say "找不到 $target，請先安裝並開啟一次 herdr-app。" "$target not found. Install herdr-app and open it once first." >&2; exit 1; }
backup="$target/cat-cafe-backup-$(date +%Y%m%d-%H%M%S)"
for item in layouts/cat-cafe.json layouts/cat-cafe.svg themes/cat-cafe.json themes/cat-cafe-tokyo.json mods/cat-cafe mods/cat-cafe-toast; do
  if [ -e "$target/$item" ]; then
    mkdir -p "$(dirname "$backup/$item")"
    mv "$target/$item" "$backup/$item"
  fi
  mkdir -p "$(dirname "$target/$item")"
  cp -R "$src/$item" "$target/$item"
done
[ -d "$backup" ] && say "原有檔案已備份到 $backup" "Existing files backed up to $backup"
say "安裝完成。在 herdr-app 按 Ctrl+Shift+L 切換到 cat-cafe 版面。" "Installed. Press Ctrl+Shift+L in herdr-app to switch to the cat-cafe layout."
