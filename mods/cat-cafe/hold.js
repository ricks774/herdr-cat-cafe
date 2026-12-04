// Herdr turns "done" into "idle" the moment you look at the agent. The cafe keeps showing it as
// done for a while, so a finished order doesn't vanish from the list on the first click. An agent
// that finishes while you're watching goes from "working" straight to "idle": that counts too.

export const HOLD_KEY = "cat-cafe.hold";
export const HOLD_MS = 15 * 60 * 1000;

/** `stored` is address to {status, until}. Returns the agents with the status to show, and the
 *  records to store. */
export function holdDone(stored, agents, now) {
  // The list is empty just after a start: keep what we know.
  if (!agents.length) return { agents, records: stored };
  const records = {};
  const shown = agents.map((a) => {
    const last = stored[a.address];
    let until = 0;
    if (a.status === "idle") until = last?.status === "done" || last?.status === "working" ? now + HOLD_MS : last?.until ?? 0;
    if (until <= now) until = 0;
    records[a.address] = until ? { status: a.status, until } : { status: a.status };
    return until ? { ...a, status: "done", seen: true } : a;
  });
  return { agents: shown, records };
}
