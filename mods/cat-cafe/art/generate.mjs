// Rebuilds the cat cafe pixel art: node mods/cat-cafe/art/generate.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = dirname(fileURLToPath(import.meta.url));
mkdirSync(out, { recursive: true });

let shapes = [];
let alpha = 1;
const R = (x, y, w, h, c) => shapes.push(`<rect x="${Math.round(x)}" y="${Math.round(y)}" width="${Math.round(w)}" height="${Math.round(h)}" fill="${c}"${alpha < 1 ? ` fill-opacity="${alpha}"` : ""}/>`);
const disc = (x, y, r, c) => { for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)); R(x - w, y + j, w * 2 + 1, 1, c); } };
const sprite = (rows, x, y, palette) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (palette[ch]) R(x + i, y + j, 1, 1, palette[ch]); }));
const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
// The Tokyo Night room: the same drawing with these colors swapped.
const TOKYO = {
  "#6d3f55": "#24283b", "#633850": "#1f2335", "#3d2130": "#15161e", "#141a45": "#101426",
  "#1d2660": "#292e56", "#0b0e28": "#0a0b14", "#ffcf5c": "#e0af68", "#ffeeb0": "#c0caf5",
  "#2b1b22": "#15161e", "#2f4038": "#1f3a3f", "#dfeadb": "#a9b1d6", "#222222": "#0f0f14",
  "#e8965a": "#7aa2f7", "#ffd98a": "#7dcfff", "#a86a45": "#3b4261", "#d89a68": "#565f89",
  "#7c4a30": "#292e42", "#fff6c8": "#c0caf5", "#fff1dc": "#c0caf5", "#8fd0c0": "#73daca", "#ff9a8a": "#f7768e",
};
mkdirSync(join(out, "tokyo"), { recursive: true });
const ROOM = /^(wall|stars|mug)/;

function save(name, width, height, scale, paint) {
  shapes = [];
  paint();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * scale}" height="${height * scale}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${shapes.join("")}</svg>`;
  writeFileSync(join(out, `${name}.svg`), svg);
  if (ROOM.test(name)) writeFileSync(join(out, "tokyo", `${name}.svg`), svg.replace(/#[0-9a-f]{6}/g, (c) => TOKYO[c] ?? c));
}

const CAT = ["..o......o......", "..oo....oo......", "..oooooooo......", ".oooooooooo.....", ".ooeooooeoo.....", ".ooooppoooo.....", "..oowwwwoo......", "..oooooooo...oo.", ".oooowwoooo...o.", ".ooowwwwooo...o.", ".ooowwwwoooooo..", ".oo.oooo.oo....."];
const NAP = ["...o...o........", "...oo.oo........", "..ooooooooooo...", ".oooooooooooooo.", ".o--oo--ooooooo.", ".oooppoooooooooo", "..wwwwooooooooo.", "...wwoooooooooo."];
const COATS = [{ o: "#f29a45", w: "#ffe6c4" }, { o: "#5a5568", w: "#e9e4ee" }, { o: "#efe6d8", w: "#ffffff" }, { o: "#9a6a4a", w: "#e8cdb0" }];

const DOG = ["................", "....oooooo......", "..ddoooooodd....", ".dddooooooddd...", ".ddoeooooeodd...", ".ddoowkkwoodd...", "...owwppwwo.....", "..oooooooo...oo.", ".oooowwoooo...o.", ".ooowwwwooo...o.", ".ooowwwwoooooo..", ".oo.oooo.oo....."];
const DOG_NAP = ["................", "...oooooo.......", ".ddooooooddoo...", "dddooooooodddoo.", "dd.--oo--oodoooo", "dd.owwkkwooooooo", "..wwwwppwoooooo.", "...wwoooooooooo."];
// Cats and dogs alternate, so any few agents are a mix. cast.js lists them in the same order.
const PETS = [
  { sit: CAT, nap: NAP, ...COATS[0] }, { sit: DOG, nap: DOG_NAP, o: "#e8a85a", w: "#fff0d8", d: "#a8642c" },
  { sit: CAT, nap: NAP, ...COATS[1] }, { sit: DOG, nap: DOG_NAP, o: "#9aa3ba", w: "#f6f8fc", d: "#4f566e" },
  { sit: CAT, nap: NAP, ...COATS[2] }, { sit: DOG, nap: DOG_NAP, o: "#f4e8d4", w: "#ffffff", d: "#8a5a3c" },
  { sit: CAT, nap: NAP, ...COATS[3] }, { sit: DOG, nap: DOG_NAP, o: "#f2d49a", w: "#fff8ea", d: "#c08c48" },
];

// 30x21 frame; the bottom edge rests on the counter.
function pet(index, status, frame) {
  const { sit, nap, ...coat } = PETS[index];
  const p = { ...coat, e: "#21161f", k: "#21161f", p: "#e8657a", "-": "#21161f" };
  const x = 2, y = 6;
  if (status === "idle") {
    sprite(nap, x, y + 7, p);
    const zx = x + 15 + frame * 2, zy = y + 4 - frame * 3;
    R(zx, zy, 3, 1, "#cfe0ff"); R(zx + 1, zy + 1, 1, 1, "#cfe0ff"); R(zx, zy + 2, 3, 1, "#cfe0ff");
    return;
  }
  sprite(sit, x, y + (status === "working" ? 0 : 3), p);
  if (status === "working") {
    R(x + 1, y + 10 + frame, 4, 2, p.w); R(x + 7, y + 11 - frame, 4, 2, p.w);
    R(x - 1, y + 12, 16, 3, "#454a66");
    for (let k = 0; k < 6; k++) R(x + k * 2 + frame, y + 13, 1, 1, "#9fe8ff");
  }
  if (status === "blocked") {
    const u = frame * 2;
    R(x + 11, y + 6 + u, 3, 5, p.o); R(x + 11, y + 5 + u, 3, 2, p.w);
  }
  if (status === "done") {
    const u = frame;
    R(x + 19, y - 1 - u, 3, 2, "#ff7d9c"); R(x + 23, y - 1 - u, 3, 2, "#ff7d9c");
    R(x + 19, y + 1 - u, 7, 2, "#ff7d9c"); R(x + 21, y + 3 - u, 3, 1, "#ff7d9c");
  }
}

for (let index = 0; index < PETS.length; index++) {
  for (const status of ["blocked", "done", "working", "idle"]) {
    for (const frame of [0, 1]) save(`pet${index}-${status}-${frame}`, 30, 21, 8, () => pet(index, status, frame));
  }
}

for (let color = 0; color < 3; color++) {
  for (const frame of [0, 1]) {
    save(`mug${color}-${frame}`, 10, 18, 8, () => {
      R(0, 10, 7, 8, ["#fff1dc", "#8fd0c0", "#ff9a8a"][color]); R(7, 12, 2, 4, "#fff1dc");
      alpha = 0.6;
      for (let k = 0; k < 4; k++) R(3 + Math.round(Math.sin(k * 1.4 + frame * 2.4) * 2), 7 - k * 2 - frame, 1, 1, "#ffffff");
      alpha = 1;
    });
  }
}

// Table icons: what each space ordered.
const ICONS = [
  ["..k...k..", ".kkk.kkk.", "k.k...k.k", "kk.....kk", "...kkk...", "..kkkkk..", ".kkkkkkk.", ".kkk.kkk.", "........."],
  [".........", "...kkk...", "k.kkkkkk.", "kkkkkkwkk", "kkkkkkkkk", "k.kkkkkk.", "...kkk...", ".........", "........."],
  [".........", ".........", "kk.....kk", "kkk...kkk", ".kkkkkkk.", "kkk...kkk", "kk.....kk", ".........", "........."],
  ["..k..k...", "...k..k..", "..k..k...", ".........", "kkkkkkk..", "kkkkkkkkk", "kkkkkkk.k", "kkkkkkkkk", ".kkkkk..."],
  ["....k....", "...kkk...", "....k....", "..wwwww..", ".wwwwwww.", ".kkkkkkk.", ".wwwwwww.", ".kkkkkkk.", "........."],
  [".........", "..kkkkk..", ".kwkkwkk.", "kkkwwkkkk", "kkkwwkkkk", ".kwkkwkk.", "..kkkkk.k", ".......kk", "........."],
  ["....kk...", "..kkk....", ".kkk.....", ".kkk.....", ".kkk.....", ".kkkk...k", "..kkkkkk.", "....kkk..", "........."],
  [".........", ".kk...kk.", "kkkk.kkkk", "kkkkkkkkk", "kkkkkkkkk", ".kkkkkkk.", "..kkkkk..", "...kkk...", "....k...."],
];
ICONS.forEach((rows, i) => save(`icon${i}`, 9, 9, 8, () => sprite(rows, 0, 0, { k: "#4a2c38", w: "#fff8ea" })));

// The wall and counter, 960x86; the middle is always visible, the sides are cropped on narrow windows.
const W = 960, H = 86, MID = 320;
function windowAt(x, w, seed) {
  R(x - 3, 7, w + 6, 52, "#3d2130"); R(x, 10, w, 46, "#141a45"); R(x, 38, w, 18, "#1d2660");
  const buildings = Math.floor(w / 8);
  for (let i = 0; i < buildings; i++) { const h = 8 + Math.round(rnd(i + seed * 9) * 16); R(x + i * 8, 56 - h, 7, h, "#0b0e28"); R(x + i * 8 + 2, 58 - h, 2, 2, "#ffcf5c"); }
  R(x + w / 2 - 1, 10, 2, 46, "#3d2130");
}
const WINDOWS = [[MID + 16, 64, 0], [MID + 216, 64, 1], [MID - 104, 64, 2], [MID + 360, 64, 3], [MID - 224, 64, 4], [MID + 480, 64, 5], [MID - 312, 64, 6], [MID + 570, 64, 7]];

save("wall", W, H, 5, () => {
  R(0, 0, W, H, "#6d3f55");
  for (let x = 6; x < W; x += 14) R(x, 0, 6, H, "#633850");
  WINDOWS.forEach(([x, w, s]) => windowAt(x, w, s));
  disc(MID + 62, 22, 6, "#ffeeb0"); disc(MID + 65, 20, 5, "#141a45");
  R(MID + 104, 10, 90, 34, "#2b1b22"); R(MID + 106, 12, 86, 30, "#2f4038");
  for (let i = 0; i < 4; i++) { R(MID + 112, 17 + i * 6, 30 + Math.round(rnd(i) * 28), 2, "#dfeadb"); R(MID + 176, 17 + i * 6, 10, 2, "#ffcf5c"); }
  for (const x of [MID - 236, MID + 556, MID - 140, MID - 20, MID + 60, MID + 150, MID + 240, MID + 330, MID + 460]) {
    R(x, 0, 1, 6, "#222222"); R(x - 6, 6, 13, 4, "#e8965a");
    alpha = 0.06;
    for (let k = 0; k < 5; k++) R(x - 8 - k * 5, 10 + k * 9, 17 + k * 10, 9, "#ffd98a");
    alpha = 1;
  }
  R(0, H - 22, W, 22, "#a86a45"); R(0, H - 22, W, 3, "#d89a68");
  for (let x = 0; x < W; x += 24) R(x, H - 18, 1, 18, "#7c4a30");
});

for (const frame of [0, 1]) {
  save(`stars-${frame}`, W, H, 5, () => {
    WINDOWS.forEach(([x, w, s]) => {
      for (let i = 0; i < 22; i++) {
        const sx = Math.round(x + 2 + rnd(i + s * 40) * (w - 4)), sy = Math.round(12 + rnd(i + 90 + s) * 18);
        const underMoon = s === 0 && Math.hypot(sx - (MID + 62), sy - 22) < 9;
        if (i % 2 === frame || i % 5 === 0) if (!underMoon && Math.abs(sx - (x + w / 2)) > 1) R(sx, sy, 1, 1, "#fff6c8");
      }
    });
  });
}

// The picture Settings shows for this layout.
save("../../../layouts/cat-cafe", 120, 75, 4, () => {
  R(0, 0, 120, 75, "#241a2e");
  R(3, 3, 114, 28, "#7a4a3a"); R(4, 4, 112, 26, "#6d3f55"); R(4, 23, 112, 7, "#a86a45");
  for (const x of [8, 92]) { R(x, 7, 20, 13, "#141a45"); R(x + 4, 10, 1, 1, "#fff6c8"); R(x + 14, 12, 1, 1, "#fff6c8"); }
  R(45, 6, 30, 12, "#2f4038");
  [24, 46, 68, 90].forEach((x, i) => { R(x, 16, 8, 7, PETS[i].o);
    if (i % 2) { R(x - 2, 16, 2, 5, PETS[i].d); R(x + 8, 16, 2, 5, PETS[i].d); } else { R(x, 14, 2, 2, PETS[i].o); R(x + 6, 14, 2, 2, PETS[i].o); } });
  R(3, 34, 82, 38, "#e8965a"); R(4, 35, 80, 36, "#1b1424");
  for (let i = 0; i < 6; i++) R(8, 40 + i * 5, 24 + Math.round(rnd(i) * 40), 1, i % 3 === 1 ? "#7ee08a" : "#f6e9dc");
  R(88, 34, 29, 38, "#3a2838");
  for (let i = 0; i < 4; i++) { R(90, 37 + i * 8.5, 25, 7, "#f8ead2"); R(92, 38 + i * 8.5, 5, 5, PETS[i].o); }
});

console.log("art written to", out);
