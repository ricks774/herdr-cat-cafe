// Which pet plays which agent. The scene, the menu and the toast share it.

import { textOf } from "./i18n.js";

export const CAST_KEY = "cat-cafe.cast";
// Even numbers are cats, odd ones dogs (see art/generate.mjs). Their names are in i18n.js.
export const PETS = 8;
export const callOf = (index) => textOf().calls[index % 2];
export const RANK = { blocked: 4, done: 3, working: 2, seen: 1.5, idle: 1 };

/** Where an agent ranks: a "done" you've already looked at waits just ahead of the resting ones. */
export const rankOf = (a) => RANK[a.seen ? "seen" : a.status];

export const nameOf = (index) => {
  const s = textOf(), name = s.names[index % PETS];
  return index < PETS ? name : s.titled(name, Math.floor(index / PETS) + 1);
};
export const spriteOf = (index, status, frame) => `mods/cat-cafe/art/pet${index % PETS}-${status in RANK ? status : "idle"}-${frame}.svg`;

/** Keeps each agent's pet and gives new agents a random free one; no repeats until all are in.
 *  Only agents on shift hold a pet. A pane whose agent has left keeps its record, so the agent
 *  gets the same pet back if it returns, but a newcomer may take that pet when no other is free. */
export function assignPets(stored, agents, terminals) {
  const cast = { ...stored };
  // terminals() is empty right after a start: pruning then would recast everyone.
  if (terminals.length) {
    const alive = new Set(terminals.filter((t) => t.state === "live").map((t) => t.address));
    for (const address of Object.keys(cast)) if (!alive.has(address)) delete cast[address];
  }
  const present = new Set(agents.map((a) => a.address));
  const used = new Set();
  // Agents on shift keep their pet. A 見習橘子 whose 橘子 has left becomes 橘子 again (same
  // sprite, only the name changes); two on shift with one pet means one of them picks again.
  for (const a of agents) {
    let index = cast[a.address];
    if (index === undefined) continue;
    if (index >= PETS && !used.has(index % PETS) && !agents.some((b) => b !== a && cast[b.address] === index % PETS))
      index %= PETS;
    if (used.has(index)) delete cast[a.address];
    else used.add((cast[a.address] = index));
  }
  for (const a of agents) {
    if (cast[a.address] !== undefined) continue;
    // A pet whose agent has left is only taken when no other one is free.
    const reserved = new Map(Object.entries(cast).filter(([address]) => !present.has(address)).map(([address, i]) => [i, address]));
    // Numbers 8 and up are the second round ("見習橘子"), used once all eight are on shift.
    let free = [];
    for (let first = 0; !free.length; first += PETS) {
      const round = Array.from({ length: PETS }, (_, i) => first + i).filter((i) => !used.has(i));
      free = round.filter((i) => !reserved.has(i));
      if (!free.length) free = round;
    }
    const index = free[Math.floor(Math.random() * free.length)];
    if (reserved.has(index)) delete cast[reserved.get(index)];
    used.add((cast[a.address] = index));
  }
  return cast;
}
