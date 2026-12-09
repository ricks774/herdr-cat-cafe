// Interface language: English unless the system is Chinese. A block's `lang` prop ("en" | "zh") overrides.
import { exec, window, shared, setShared, props, checking } from "herdr";

// Shared with cat-cafe-toast.
export const LANG_KEY = "cat-cafe.lang";

const STRINGS = {
  zh: {
    names: ["橘子", "柴柴", "墨墨", "阿哈", "麻糬", "豆豆", "可可", "布丁"],
    // Second and third rounds share the sprite, so they get a title ("見習橘子", "資深橘子"); later rounds are numbered.
    titled: (name, round) => ({ 2: `見習${name}`, 3: `資深${name}` })[round] ?? `${name} ${round}`,
    calls: ["喵！", "汪！"],
    status: { blocked: "等你點頭", done: "上菜完成", seen: "待命", working: "敲鍵盤中", idle: "打瞌睡" },
    sections: { blocked: "需要你", done: "已完成", working: "工作中", seen: "待命", idle: "休息中" },
    floors: ["一樓大廳", "二樓包廂", "三樓露臺", "閣樓雅座", "地下酒窖"],
    tableNote: { blocked: "舉手點餐！", done: "餐點上桌", working: "料理中" },
    quiet: "店裡很安靜，等第一位店員上班",
    ask: (name, others) => `${name}要你確認${others > 0 ? `（另有 ${others} 位）` : ""}`,
    who: (name, space) => `${name}・${space}`,
    sep: "・",
    tabs: (n) => `${n} 個分頁`,
    napping: "打瞌睡中",
    emptyTable: "空桌",
    local: "本機",
    tables: (n) => `${n} 桌`,
    opening: "開門中…",
    closed: "打烊中",
    newTableOn: (machine) => `在${machine}新增空間`,
    newTable: "＋ 開新桌",
    seating: "座位區",
    staff: "今晚的店員",
    noStaff: "目前沒有店員。啟動代理人後，牠們會出現在這裡。",
  },
  en: {
    names: ["Mikan", "Shiba", "Inky", "Husky", "Mochi", "Bean", "Cocoa", "Pudding"],
    titled: (name, round) => ({ 2: `Trainee ${name}`, 3: `Senior ${name}` })[round] ?? `${name} ${round}`,
    calls: ["Meow! ", "Woof! "],
    status: { blocked: "needs a nod", done: "order up", seen: "standing by", working: "typing away", idle: "napping" },
    sections: { blocked: "Needs you", done: "Done", working: "Working", seen: "Standby", idle: "Resting" },
    floors: ["Main hall", "Booths", "Terrace", "Loft", "Cellar"],
    tableNote: { blocked: "Paw raised!", done: "Order served", working: "Cooking" },
    quiet: "All quiet. Waiting for the first shift",
    ask: (name, others) => `${name} needs you${others > 0 ? ` (+${others} more)` : ""}`,
    who: (name, space) => `${name} · ${space}`,
    sep: " · ",
    tabs: (n) => `${n} tabs`,
    napping: "Napping",
    emptyTable: "Empty table",
    local: "This computer",
    tables: (n) => `${n} ${n === 1 ? "table" : "tables"}`,
    opening: "Opening…",
    closed: "Closed",
    newTableOn: (machine) => `New space on ${machine}`,
    newTable: "＋ New table",
    seating: "Seating",
    staff: "Tonight's staff",
    noStaff: "No staff yet. Start an agent and it will show up here.",
  },
};

const override = () => (props()?.lang in STRINGS ? props().lang : null);
export const langOf = () => override() ?? (shared(LANG_KEY) === "zh" ? "zh" : "en");
export const textOf = () => STRINGS[langOf()];

// Mods have no locale API (no Intl), so ask the system.
const QUERY = {
  windows: ["reg", ["query", "HKCU\\Control Panel\\International", "/v", "LocaleName"], /LocaleName\s+REG_SZ\s+zh/i],
  macos: ["defaults", ["read", "-g", "AppleLanguages"], /^[\s("]*zh/i],
  linux: ["sh", ["-c", 'printf %s "${LC_ALL:-${LC_MESSAGES:-$LANG}}"'], /^zh/i],
};

/** Publishes the language for every view and the toast. Call from init. */
export function detectLang(cx) {
  if (checking()) return;
  const publish = (lang) => { if (shared(LANG_KEY) !== lang) setShared(LANG_KEY, lang); };
  if (override()) return publish(override());
  const query = QUERY[window()?.platform];
  if (!query) return;
  const [command, args, chinese] = query;
  cx.spawn(async () => {
    try {
      const result = await exec(command, args);
      publish(result.code === 0 && chinese.test(result.stdout) ? "zh" : "en");
    } catch (error) {
      console.warn(`cat-cafe: language detection failed: ${error}`);
    }
  });
}
