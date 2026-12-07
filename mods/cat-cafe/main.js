// The late-night cat cafe: props {view: "scene"} is the counter, otherwise the menu of staff.

import { View, div, image } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { agents, terminals, spaces, machines, run, theme, shared, setShared, setAgentOrder, openOverlay, props, hc, checking } from "herdr";
import { assignPets, nameOf, spriteOf, callOf, CAST_KEY, PETS, RANK, rankOf } from "./cast.js";
import { helpersOf, helperStatus } from "./tree.js";
import { parseContext } from "./agent-stats.js";
import { holdDone, HOLD_KEY } from "./hold.js";
import { paletteOf } from "./palette.js";
import { textOf, detectLang } from "./i18n.js";

// Scene art is 960x86 units; a cat frame is 30x21 and stands on the counter at y 64.
const ART_W = 960, ART_H = 86, COUNTER = 64, CAT_W = 30, CAT_H = 21;
const MIN_SLOT = 46, MAX_SLOT = 70;

// Staff sections, most urgent first.
const SECTIONS = ["blocked", "done", "working", "seen", "idle"];

// Each computer is a floor of the cafe; each space is a table on it.
const ICON_COUNT = 8;

const PERIOD = { blocked: 700, done: 1200, working: 440, idle: 2200 };
// Loops only ease; swinging far past 0..1 turns the crossfade into a crisp frame swap.
const LOW = -24, HIGH = 25;
const STATS_PERIOD = 15000;

// Two frames stacked; opacity loops swap them without redrawing the window.
function frames(first, second, w, h, period) {
  const layer = (path, from, to) => image(path).absolute().top(0).left(0).w(w).h(h)
    .loop("opacity", { from, to, period, easing: "linear" });
  return div().relative().w(w).h(h).flex_none()
    .child(layer(first, HIGH, LOW))
    .child(layer(second, LOW, HIGH));
}

const cat = (index, status, w, h) =>
  frames(spriteOf(index, status, 0), spriteOf(index, status, 1), w, h, PERIOD[status] ?? PERIOD.idle);

// A frame leaves room for hearts and Z's, so the pet isn't in its middle. These are the
// centres, in art units, of what each status actually draws.
const DRAWN_CENTRE = { blocked: [10, 15], done: [15.5, 12.5], working: [9.5, 13.5], idle: [12, 14] };
const PORTRAIT = 52, PORTRAIT_SCALE = 2;

function portrait(index, status, background) {
  const [x, y] = DRAWN_CENTRE[status] ?? DRAWN_CENTRE.idle;
  return div().size(PORTRAIT).flex_none().relative().overflow_hidden().rounded(10).bg(background)
    .child(div().absolute().left(PORTRAIT / 2 - x * PORTRAIT_SCALE).top(PORTRAIT / 2 - y * PORTRAIT_SCALE)
      .child(cat(index, status, CAT_W * PORTRAIT_SCALE, CAT_H * PORTRAIT_SCALE)));
}

/** agents(), with a just-seen "done" still shown as done (see hold.js). */
function staff() {
  const stored = shared(HOLD_KEY) ?? {};
  const { agents: list, records } = holdDone(stored, agents(), Date.now());
  if (JSON.stringify(records) !== JSON.stringify(stored)) setShared(HOLD_KEY, records);
  return list;
}

function casting() {
  const stored = shared(CAST_KEY) ?? {};
  const all = terminals();
  // Sub-agents without a pane aren't in agents(), but they need a pet too.
  const list = agents();
  const helpers = list.flatMap((a) => helpersOf(all, a.address)).map((h) => h.terminal);
  const cast = assignPets(stored, [...list, ...helpers], all);
  if (JSON.stringify(cast) !== JSON.stringify(stored)) setShared(CAST_KEY, cast);
  return cast;
}

export default class CatCafe extends View {
  init(_props, cx) {
    this.size = null;
    this.ctx = {};
    detectLang(cx);
    // Folded machine sections, kept across restarts.
    try { this.folded = new Set(JSON.parse(localStorage.getItem("folded") ?? "[]")); } catch { this.folded = new Set(); }
    if (checking()) return;
    // Nothing else redraws when a held "done" runs out.
    cx.timer.every(STATS_PERIOD, (cx) => cx.notify());
    if (props()?.view === "scene") return;
    cx.timer.every(STATS_PERIOD, (cx) => this.readStats(cx));
    this.readStats(cx);
  }

  saveFolded() {
    localStorage.setItem("folded", JSON.stringify([...this.folded]));
  }

  readStats(cx) {
    cx.spawn(async (cx) => {
      const list = agents();
      const reads = await Promise.allSettled(list.map((a) => hc(["read", a.address])));
      const next = {};
      reads.forEach((r, i) => {
        const address = list[i].address;
        if (r.status === "rejected" || r.value.code !== 0) {
          console.warn(`cat-cafe: hc read ${address} failed: ${r.reason ?? r.value.stderr.trim()}`);
          next[address] = this.ctx[address] ?? null;
        } else next[address] = parseContext(r.value.stdout);
      });
      if (JSON.stringify(next) === JSON.stringify(this.ctx)) return;
      this.ctx = next;
      cx.notify();
    });
  }

  render(cx) {
    return props()?.view === "scene" ? this.scene() : this.menu();
  }

  scene() {
    const s_ = textOf();
    const c = paletteOf(theme());
    const root = div().id("root").size_full().relative().overflow_hidden().bg(c.wall)
      .on_size_change((size, cx) => { this.size = size; cx.notify(); });
    const size = this.size ?? { width: 1200, height: 180 };
    const s = size.height / ART_H;
    const left = (size.width - ART_W * s) / 2;
    const visible = Math.min(ART_W, size.width / s);
    const art = (path) => image(path).absolute().top(0).left(left).w(ART_W * s).h(ART_H * s);
    const swap = (path, from, to) => art(path).loop("opacity", { from, to, period: 1800, easing: "linear" });

    const list = staff();
    const cast = casting();
    const fits = Math.max(1, Math.floor(visible / MIN_SLOT));
    // When the counter is full, the most urgent pets get the seats.
    const seated = [...list]
      .sort((a, b) => (rankOf(b) ?? 0) - (rankOf(a) ?? 0) || cast[a.address] - cast[b.address])
      .slice(0, fits);
    const count = Math.max(1, seated.length);
    // Resting pets sit apart from the rest, with an empty stretch between them.
    const firstIdle = seated.findIndex((a) => a.status === "idle");
    const gap = firstIdle > 0 ? 0.6 : 0;
    const slot = Math.min(MAX_SLOT, visible / (count + gap));
    // Art x of seat i's centre.
    const centre = (i) => ART_W / 2 - (slot * (count + gap)) / 2 + slot * (i + 0.5 + (gap && i >= firstIdle ? gap : 0));
    const at = (x) => left + x * s;
    const top = (COUNTER - CAT_H) * s;

    root.child(art(`${c.art}/wall.svg`))
      .child(swap(`${c.art}/stars-0.svg`, 1, 0.2))
      .child(swap(`${c.art}/stars-1.svg`, 0.2, 1));

    // A different pet naps each time the cafe empties.
    if (seated.length) this.napper = null;
    else this.napper ??= Math.floor(Math.random() * PETS);
    if (!seated.length) {
      root.child(div().absolute().top(top).left(at(centre(0) - CAT_W / 2)).child(cat(this.napper, "idle", CAT_W * s, CAT_H * s)))
        .child(this.label(c, s_.quiet, at(centre(0)), (COUNTER + 6) * s));
    }
    seated.forEach((a, i) => {
      root.child(div().id(`seat-${a.address}`).absolute().top(top).left(at(centre(i) - CAT_W / 2))
        .cursor_pointer()
        .tooltip(s_.who(nameOf(cast[a.address]), a.space_name))
        .on_click(() => run("pane.focus", { pane: a.pane }))
        .child(cat(cast[a.address], a.status, CAT_W * s, CAT_H * s)))
        .child(this.label(c, nameOf(cast[a.address]), at(centre(i)), (COUNTER + 7) * s));
    });
    // Mugs sit between neighbouring seats, and one at each end.
    for (let i = 0; i <= count; i++) {
      const x = centre(i) - slot / 2 - 4;
      const color = i % 3;
      root.child(div().absolute().top((COUNTER - 16) * s).left(at(x))
        .child(frames(`${c.art}/mug${color}-0.svg`, `${c.art}/mug${color}-1.svg`, 10 * s, 18 * s, 900 + i * 130)));
    }
    const asking = seated.findIndex((a) => a.status === "blocked");
    if (asking >= 0) {
      const a = seated[asking];
      const others = list.filter((b) => b.status === "blocked").length - 1;
      root.child(h_flex().id("bubble").absolute().top(Math.max(4, top - 22)).left(Math.max(4, at(centre(asking) - 14)))
        .px(14).py(6).rounded(14).bg(c.bubble).shadow_md().text_size(13.5).font_semibold().text_color(c.bubbleInk)
        .whitespace_nowrap().cursor_pointer()
        .on_click(() => run("pane.focus", { pane: a.pane }))
        .child(`${callOf(cast[a.address])}${s_.ask(nameOf(cast[a.address]), others)}`));
    }
    return div().size_full().rounded(14).border(4).border_color(c.frame).overflow_hidden().child(root);
  }

  label(c, text, centreX, y) {
    return h_flex().absolute().top(y).left(centreX - 160).w(320).justify_center()
      .child(div().px(8).py(1).rounded(8).bg(c.tag).text_size(12).text_color(c.tagInk).whitespace_nowrap().child(text));
  }

  menu() {
    const s_ = textOf();
    const t = theme();
    const c = paletteOf(t);
    const cast = casting();
    const terms = terminals();
    const everyone = staff();
    const listed = new Map(everyone.map((a) => [a.address, a.status]));
    // A sub-agent with a pane is in agents() too: it gets no card of its own.
    const nested = new Set(everyone.flatMap((a) => helpersOf(terms, a.address)).map((h) => h.terminal.address));
    const helpers = new Map(everyone.map((a) => [a.address, helpersOf(terms, a.address)]));
    // A card sits in its most urgent member's section; a helper's done doesn't count.
    const urgency = new Map(everyone.map((a) => [a.address, Math.max(rankOf(a) ?? RANK.idle,
      ...helpers.get(a.address).map((h) => {
        const status = helperStatus(h.terminal, listed);
        return RANK[status === "done" ? "idle" : status] ?? 0;
      }))]));
    const list = everyone.filter((a) => !nested.has(a.address))
      .sort((a, b) => urgency.get(b.address) - urgency.get(a.address) || b.seq - a.seq);
    setAgentOrder(list.flatMap((a) => [a.address, ...helpers.get(a.address).map((h) => h.terminal.address).filter((x) => listed.has(x))]));

    // A table with a held "done" says so too.
    const all = spaces().map((p) => (p.status === "idle" && everyone.some((a) => a.space === p.id && a.status === "done")
      ? { ...p, status: "done" } : p));
    const table = (p) => {
      const guests = everyone.filter((a) => a.space === p.id);
      const note = s_.tableNote[p.status];
      const detail = note ?? (p.branch ? `⎇ ${p.branch}` : p.tabs.length > 1 ? s_.tabs(p.tabs.length) : guests.length ? s_.napping : s_.emptyTable);
      const seat = all.indexOf(p);
      return h_flex().id(`space-${p.id}`)
        .h(46).pl(6).pr(6).gap(9).rounded(14).items_center().flex_none()
        .bg(p.active ? c.paper : t.surface)
        .border(2).border_color(p.active ? t.accent : p.status === "blocked" ? t.blocked : t.surface)
        .cursor_pointer().hover((s) => s.bg(p.active ? c.paperHover : t.hover))
        .tooltip(p.folder || p.name)
        .on_click(() => run("space.select", { id: p.id }))
        // Right-click: Herdr's own space menu (rename, close, ...).
        .on_mouse_down("right", () => openOverlay({ mod: "menu", kind: "popup", width: 200, height: 260, props: { tab: "space", target: { id: p.id } } }))
        .child(div().size(32).flex_none().rounded(16).bg(c.tiles[seat % c.tiles.length]).flex().items_center().justify_center()
          .child(image(`mods/cat-cafe/art/icon${seat % ICON_COUNT}.svg`).size(21)))
        .child(v_flex().flex_1().min_w(0)
          .child(div().truncate().text_size(12.5).font_bold().text_color(p.active ? c.ink : t.foreground).child(p.name))
          .child(div().truncate().text_size(10.5)
            .text_color(p.active ? c.inkSoft : note ? t[p.status] : t.dim).child(detail)))
        // The pets working at this table.
        .children(guests.slice(0, 2).map((a) => image(spriteOf(cast[a.address], a.status, 0)).w(44).h(31).flex_none()))
        .when(guests.length > 2, (el) => el.child(div().flex_none().text_size(10).text_color(p.active ? c.inkSoft : t.dim).child(`+${guests.length - 2}`)));
    };

    // One floor per machine, this computer first; a floor folds from its sign.
    const sections = machines().flatMap(({ name, layout }, floor) => {
      const key = name ?? "";
      const members = all.filter((p) => (p.machine ?? "") === key);
      const open = !this.folded.has(key);
      const ready = layout === "ready";
      // Folded, the sign still says when a table needs attention.
      const urgent = ["blocked", "done"].find((status) => members.some((p) => p.status === status));
      const sign = h_flex().id(`machine-${key || "local"}`)
        .h(40).pl(10).pr(6).gap(8).mt(floor ? 6 : 0).rounded(12).items_center().flex_none().cursor_pointer()
        .bg(c.sign).border_b(4).border_color(c.signEdge)
        .hover((s) => s.bg(c.signHover))
        .on_click((_e, cx) => { open ? this.folded.add(key) : this.folded.delete(key); this.saveFolded(); cx.notify(); })
        .child(div().w(10).flex_none().text_size(10).text_color(c.heading).child(open ? "▼" : "▶"))
        .child(v_flex().flex_1().min_w(0)
          .child(div().truncate().text_size(13).font_bold().text_color(c.signInk).child(s_.floors[floor % s_.floors.length]))
          .child(div().truncate().text_size(10).text_color(c.signSoft)
            .child(s_.who(name ?? s_.local, ready ? s_.tables(members.length) : layout === "loading" ? s_.opening : s_.closed))))
        .when(!open && Boolean(urgent), (el) => el.child(div().size(9).flex_none().rounded(5).bg(t[urgent])))
        .when(ready, (el) => el.child(div().id(`space-new-${key || "local"}`)
          .flex_none().px(9).py(3).rounded(10).bg(c.button).text_size(11.5).font_bold().text_color(c.buttonInk)
          .cursor_pointer().hover((s) => s.bg(c.buttonHover))
          .tooltip(s_.newTableOn(name ?? s_.local))
          .on_click((_e, cx) => { cx.stop_propagation(); run("space.new", { machine: key }); })
          .child(s_.newTable)));
      return [sign, ...(open ? members.map(table) : [])];
    });

    const heading = (text) => div().text_size(16).font_bold().text_color(c.heading).child(text);

    const card = (a) => {
      const used = this.ctx[a.address];
      const detail = a.pane_name || a.title || a.program?.name || "";
      const resting = a.status === "idle";
      const paper = resting ? c.resting : c.paper;
      const act = a.seen ? "seen" : a.status;
      return h_flex().id(`card-${a.address}`)
        .px(10).py(7).gap(8).rounded(14).flex_none().items_center()
        .bg(paper).border(3).border_color(a.focused ? t.accent : paper).shadow_sm()
        .cursor_pointer().hover((s) => s.bg(resting ? c.restingHover : c.paperHover))
        .on_click(() => run("pane.focus", { pane: a.pane }))
        .child(portrait(cast[a.address], a.status, c.portrait))
        .child(v_flex().flex_1().min_w(0).gap(2)
          .child(div().truncate().text_size(13.5).font_bold().text_color(c.ink).child(a.space_name))
          .child(div().truncate().text_size(11.5).text_color(c.ink).child(detail))
          // The pet and what it's doing, the doing in its status color.
          .child(h_flex().min_w(0).text_size(11)
            .child(div().truncate().text_color(resting ? c.ink : c.inkSoft).child(`${nameOf(cast[a.address])}${s_.sep}`))
            .child(div().flex_none().font_bold().text_color(c.act[act] ?? c.ink)
              .child(`${a.status === "blocked" ? callOf(cast[a.address]) : ""}${s_.status[act] ?? ""}`)))
          .when(used != null, (el) => el.child(h_flex().gap(6).items_center()
            .child(div().flex_1().h(7).rounded(4).bg(c.track)
              .child(div().h_full().rounded(4).w(`${used}%`).bg(used >= 80 ? c.alarm : c.fill)))
            .child(div().flex_none().text_size(10).text_color(c.inkSoft).child(`☕ ${used}%`)))));
    };

    // The tree lines left of a helper's row: one column per level, drawn to join up between rows.
    const branches = (rows, i, color) => Array.from({ length: rows[i].depth }, (_, n) => {
      const level = n + 1;
      const own = level === rows[i].depth;
      // Whether a later row still hangs from this column's line.
      const next = rows.slice(i + 1).find((h) => h.depth <= level);
      const more = next?.depth === level;
      return div().w(16).h(40).flex_none().relative()
        .when(own || more, (el) => el.child(div().absolute().top(0).left(6).w(2).h(more ? 40 : 23).bg(color)))
        .when(own, (el) => el.child(div().absolute().top(21).left(6).w(10).h(2).bg(color)));
    });

    // A helper's row under the card of the agent that started it.
    const helper = (rows, i) => {
      const k = rows[i].terminal;
      const status = helperStatus(k, listed);
      const alarm = status === "blocked";
      return h_flex().h(40).flex_none()
        .children(branches(rows, i, c.signSoft))
        .child(h_flex().id(`helper-${k.address}`)
          .flex_1().min_w(0).mt(4).h(36).px(8).gap(6).rounded(10).items_center()
          .bg(c.resting).cursor_pointer().hover((s) => s.bg(c.restingHover))
          .tooltip(nameOf(cast[k.address]))
          // Without a pane there is nothing to focus: peek at it instead.
          .on_click(() => listed.has(k.address) ? run("pane.focus", { terminal: k.address }) : run("terminal.peek", { terminal: k.address }))
          .child(image(spriteOf(cast[k.address], status, 0)).w(36).h(25).flex_none())
          .child(div().flex_1().min_w(0).truncate().text_size(11.5).text_color(c.ink)
            .child(k.name || k.template || k.program?.name || k.address))
          .child(div().flex_none().text_size(10.5).text_color(alarm ? c.alarm : c.ink).child(s_.status[status] ?? "")));
    };

    // An agent with helpers is framed together with them, so teams don't run into each other.
    const team = (a) => {
      const rows = helpers.get(a.address);
      if (!rows.length) return card(a);
      return v_flex().flex_none().p(5).rounded(18).bg(c.sign).border(2).border_color(c.signEdge)
        .child(card(a))
        .children(rows.map((_, i) => helper(rows, i)));
    };

    const pane = (list) => div().flex_1().min_h(0).overflow_hidden().child(list);

    return v_flex().size_full().min_h(0).p(10).gap(8).bg(t.chrome)
      .child(div().flex_none().child(heading(s_.seating)))
      .child(pane(v_flex().id("spaces").size_full().gap(4).pr(10).overflow_y_scrollbar().mode("scrolling").children(sections)))
      .child(div().flex_none().pt(6).border_t(1).border_color(t.border).child(heading(s_.staff)))
      .child(pane(v_flex().id("staff").size_full().gap(7).pr(10).overflow_y_scrollbar().mode("scrolling")
        .when(!list.length, (el) => el.child(div().text_size(12).text_color(t.muted)
          .child(s_.noStaff)))
        .children(SECTIONS.flatMap((status) => {
          const members = list.filter((a) => urgency.get(a.address) === RANK[status]);
          if (!members.length) return [];
          const color = status === "idle" ? t.dim : status === "seen" ? t.done : t[status];
          return [
            h_flex().flex_none().pt(3).px(4).gap(6).items_center()
              .child(div().size(8).flex_none().rounded(4).bg(color))
              .child(div().text_size(12.5).font_bold().text_color(color).child(s_.sections[status]))
              .child(div().text_size(11).text_color(t.dim).child(String(members.length)))
              .child(div().flex_1().h(1).bg(t.border)),
            ...members.map(team),
          ];
        }))));
  }
}
