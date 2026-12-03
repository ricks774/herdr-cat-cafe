// Context use, read off an agent's screen: Herdr doesn't report it.
// Statuslines sit at the bottom, so only the last lines count, newest first.

const TAIL_LINES = 12;
const USED = [/\bctx (\d{1,3})%/, /[▓█▒░]{3,}\s*(\d{1,3})%/, /(\d{1,3}(?:\.\d+)?)%\/\d+(?:\.\d+)?[kKmM]\b/];
// "剩餘: 73.6%": a Chinese statusline that reports what is left.
const LEFT = [/剩餘[:：]\s*(\d{1,3}(?:\.\d+)?)%/, /Context left until auto-compact:\s*(\d{1,3})%/i, /(\d{1,3})% context left/i];

/** Percent of the context window used, 0..100, or null when the screen doesn't say. */
export function parseContext(text) {
  const lines = (text ?? "").split("\n").filter((l) => l.trim()).slice(-TAIL_LINES).reverse();
  for (const line of lines) {
    for (const pattern of USED) {
      const m = line.match(pattern);
      if (m) return Math.min(100, Math.round(Number(m[1])));
    }
    for (const pattern of LEFT) {
      const m = line.match(pattern);
      if (m) return Math.max(0, Math.round(100 - Number(m[1])));
    }
  }
  return null;
}
