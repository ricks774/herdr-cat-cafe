// Sub-agents: terminals an agent started (`parent` in terminals()). They sit under its card.

/** Live sub-agents of `address`, depth first, with how deep each sits (1 = direct). */
export function helpersOf(terminals, address, depth = 1) {
  return terminals
    .filter((t) => t.parent === address && t.state === "live")
    .flatMap((t) => [{ terminal: t, depth }, ...helpersOf(terminals, t.address, depth + 1)]);
}

/** A sub-agent with a pane is in agents() and keeps its own status. Without one there is only
 *  the core's word: error counts as blocked, and done as idle (it reports to its parent). */
export function helperStatus(terminal, listed) {
  if (listed.has(terminal.address)) return listed.get(terminal.address);
  const s = terminal.status;
  return s === "error" ? "blocked" : s === "done" ? "idle" : s;
}
