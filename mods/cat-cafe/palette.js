// The cafe's own colors, one set per theme. The theme picker chooses: a theme with
// Tokyo Night's background gets the Tokyo Night set, anything else the original.

const CAFE = {
  art: "mods/cat-cafe/art",
  wall: "#6d3f55", frame: "#7a4a3a", heading: "#ffd9a8",
  paper: "#f8ead2", paperHover: "#fff6e4", ink: "#3b2630", inkSoft: "#7a5a60",
  resting: "#bfa9ad", restingHover: "#d4c0c2", portrait: "#8a5a6a",
  track: "#d8c3a8", fill: "#c8704a", alarm: "#c0343c",
  act: { blocked: "#c0343c", done: "#2f5fb0", seen: "#2f5fb0", working: "#a0601a", idle: "#5a3e48" },
  bubble: "#fff8ea", bubbleInk: "#3b2630", tag: "#3d2130cc", tagInk: "#ffe6c4",
  sign: "#8a5440", signHover: "#9a604a", signEdge: "#5c3428", signInk: "#ffeccf", signSoft: "#f0c4a0",
  button: "#ffd88a", buttonHover: "#ffe9b0", buttonInk: "#4a2c18",
  tiles: ["#ffb4a8", "#a8dcc8", "#ffd88a", "#c4b8f0", "#f4b8d8", "#a8cdf0", "#d4e098", "#f0c4a0"],
};

const TOKYO = {
  art: "mods/cat-cafe/art/tokyo",
  wall: "#24283b", frame: "#414868", heading: "#7aa2f7",
  paper: "#292e42", paperHover: "#343b58", ink: "#c0caf5", inkSoft: "#9aa5ce",
  resting: "#1f2335", restingHover: "#292e42", portrait: "#414868",
  track: "#414868", fill: "#7aa2f7", alarm: "#f7768e",
  act: { blocked: "#f7768e", done: "#7aa2f7", seen: "#7aa2f7", working: "#e0af68", idle: "#9aa5ce" },
  bubble: "#c0caf5", bubbleInk: "#1a1b26", tag: "#15161ecc", tagInk: "#c0caf5",
  sign: "#292e42", signHover: "#343b58", signEdge: "#7aa2f7", signInk: "#c0caf5", signSoft: "#9aa5ce",
  button: "#7aa2f7", buttonHover: "#9abdf5", buttonInk: "#15161e",
  tiles: ["#f7768e", "#73daca", "#e0af68", "#bb9af7", "#ff9e64", "#7aa2f7", "#9ece6a", "#7dcfff"],
};

export const paletteOf = (theme) => (String(theme.background).toLowerCase().startsWith("#1a1b26") ? TOKYO : CAFE);
