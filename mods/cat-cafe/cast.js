// Which pet plays which agent. The scene, the menu and the toast share it.

import { textOf } from "./i18n.js";

export const CAST_KEY = "cat-cafe.cast";
// Even numbers are cats, odd ones dogs (see art/generate.mjs). Their names are in i18n.js.
export const PETS = 8;
export const callOf = (index) => textOf().calls[index % 2];
export const RANK = { blocked: 4, done: 3, working: 2, seen: 1.5, idle: 1 };

/** Where an agent ranks: a "done" you've already looked at waits just ahead of the resting ones. */
export const rankOf = (a) => RANK[a.seen ? "seen" : a.status];

export const nameOf = (index) => textOf().names[index % PETS] + (index >= PETS ? ` ${Math.floor(index / PETS) + 1}` : "");
export const spriteOf = (index, status, frame) => `mods/cat-cafe/art/pet${index % PETS}-${status in RANK ? status : "idle"}-${frame}.svg`;

/** Keeps each agent's pet and gives new agents a random free one; no repeats until all are in. */
export function assignPets(stored, agents, terminals) {
  const cast = { ...stored };
  // terminals() is empty right after a start: pruning then would recast everyone.
  if (terminals.length) {
    const alive = new Set(terminals.filter((t) => t.state === "live").map((t) => t.address));
    for (const address of Object.keys(cast)) if (!alive.has(address)) delete cast[address];
  }
  for (const a of agents) {
    if (cast[a.address] !== undefined) continue;
    const used = new Set(Object.values(cast));
    // Numbers 8 and up are the second round ("橘子 2"), used once the first is full.
    let free = [];
    for (let first = 0; !free.length; first += PETS)
      free = Array.from({ length: PETS }, (_, i) => first + i).filter((i) => !used.has(i));
    cast[a.address] = free[Math.floor(Math.random() * free.length)];
  }
  return cast;
}
