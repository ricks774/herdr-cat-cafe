// Notifications as a pet's speech bubble.

import { View, div, image } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { props, closeOverlay, run, shared, theme } from "herdr";

// Written by the cat-cafe mod: terminal address to cat number.
const CAST_KEY = "cat-cafe.cast";
// Published by the cat-cafe mod (see cat-cafe/i18n.js).
const LANG_KEY = "cat-cafe.lang";
// Names in the order of cat-cafe/i18n.js: even numbers are cats, odd ones dogs.
const STRINGS = {
  zh: {
    names: ["橘子", "柴柴", "墨墨", "阿哈", "麻糬", "豆豆", "可可", "布丁"],
    titled: (name, round) => ({ 2: `見習${name}`, 3: `資深${name}` })[round] ?? `${name} ${round}`,
    done: (name) => `${name}：上菜完成！`,
    blocked: (name, index) => `${index % 2 ? "汪" : "喵"}！${name}要你確認`,
    login: (host) => `${host} 需要登入`,
    copied: "已複製指令",
    copy: (command) => `點此複製：${command}`,
  },
  en: {
    names: ["Mikan", "Shiba", "Inky", "Husky", "Mochi", "Bean", "Cocoa", "Pudding"],
    titled: (name, round) => ({ 2: `Trainee ${name}`, 3: `Senior ${name}` })[round] ?? `${name} ${round}`,
    done: (name) => `${name}: order up!`,
    blocked: (name, index) => `${index % 2 ? "Woof" : "Meow"}! ${name} needs you`,
    login: (host) => `${host} needs login`,
    copied: "Command copied",
    copy: (command) => `Click to copy: ${command}`,
  },
};
const textOf = () => STRINGS[shared(LANG_KEY) === "zh" ? "zh" : "en"];
// Herdr's own agent toasts read "<program> finished" or "<program> needs you".
const AGENT_TOAST = /^(.+) (finished|needs you)$/;

function catOf(p) {
  const event = AGENT_TOAST.exec(p.title ?? "");
  const terminal = p.action?.name === "agent.focus" ? p.action.args?.terminal : null;
  const index = terminal ? shared(CAST_KEY)?.[terminal] : undefined;
  if (!event || index === undefined) return null;
  const done = event[2] === "finished";
  const s = textOf();
  const pets = s.names.length, base = s.names[index % pets];
  // Same names as cat-cafe/cast.js nameOf.
  const name = index < pets ? base : s.titled(base, Math.floor(index / pets) + 1);
  return {
    title: done ? s.done(name) : s.blocked(name, index),
    body: p.body ? `${event[1]} · ${p.body}` : event[1],
    icon: `mods/cat-cafe/art/pet${index % s.names.length}-${done ? "done" : "blocked"}-0.svg`,
    status: done ? "done" : "blocked",
  };
}

// Matches cat-cafe/palette.js.
const colorsOf = (t) => (String(t.background).toLowerCase().startsWith("#1a1b26")
  ? { portrait: "#414868", paper: "#292e42", hover: "#343b58", ink: "#c0caf5", soft: "#9aa5ce", link: "#7aa2f7" }
  : { portrait: "#8a5a6a", paper: "#fff8ea", hover: "#fff1d8", ink: "#3b2630", soft: "#7a5a60", link: "#a8502a" });

// As in cat-cafe/main.js: the centre, in art units, of what a 30x21 frame actually draws.
const DRAWN_CENTRE = { blocked: [10, 15], done: [15.5, 12.5] };
const PORTRAIT = 52, SCALE = 2;
// Herdr's toast frame has rounded corners; a square background would poke out of them.
const RADIUS = 7;

function portrait(path, status, background) {
  const [x, y] = DRAWN_CENTRE[status];
  return div().size(PORTRAIT).flex_none().relative().overflow_hidden().rounded(10).bg(background)
    .child(div().absolute().left(PORTRAIT / 2 - x * SCALE).top(PORTRAIT / 2 - y * SCALE).w(30 * SCALE).h(21 * SCALE)
      .child(image(path).w(30 * SCALE).h(21 * SCALE)));
}

export default class CatToast extends View {
  render() {
    const c = colorsOf(theme());
    const s = textOf();
    const raw = props() ?? {};
    const cat = catOf(raw);
    const p = { ...raw, ...cat };
    const login = /^([a-z0-9][a-z0-9_.-]{0,31}) needs login; run hc machine login \1$/.exec(p.body ?? "");
    const command = login ? `hc machine login ${login[1]}` : null;
    const line = (value) => div().truncate().child(String(value).split("\n", 1)[0]);
    return h_flex().id("toast")
      .when(p.fitHeight, (el) => el.w_full().min_h(70).flex_none().py(12))
      .when(!p.fitHeight, (el) => el.size_full())
      .px(14).gap(12).items_center().bg(c.paper).rounded(RADIUS).cursor_pointer()
      .hover((s) => s.bg(c.hover))
      .on_click(() => {
        if (p.action?.name) run(p.action.name, p.action.args ?? {});
        closeOverlay(p.overlay);
      })
      .child(cat ? portrait(cat.icon, cat.status, c.portrait)
        : p.icon ? image(p.icon).w(20).h(20).flex_none()
        : portrait("mods/cat-cafe/art/pet0-done-0.svg", "done", c.portrait))
      .child(v_flex().flex_1().min_w(0).overflow_hidden()
        .child(line(login ? s.login(login[1]) : p.title ?? "").font_bold().text_size(13.5).text_color(c.ink))
        .when(!login && Boolean(p.body), (el) => el.child(
          (p.fitHeight ? div().child(p.body) : line(p.body)).text_size(12).text_color(c.soft)))
        .when(Boolean(login), (el) => el.child(div().id("toast-login-copy").text_size(12).text_color(c.link)
          .on_click((_e, cx) => { cx.stop_propagation(); cx.write_to_clipboard(command); this.copied = true; cx.notify(); })
          .child(this.copied ? s.copied : s.copy(command)))));
  }
}
