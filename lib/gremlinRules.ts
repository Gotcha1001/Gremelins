/**
 * Pure game-rules helpers shared between the Convex backend (convex/game.ts)
 * and the client UI (e.g. components/Gameboard.tsx).
 *
 * IMPORTANT: this file must never import anything from "convex/server",
 * "./_generated/server", or any file that calls query()/mutation()/
 * internalMutation(). Convex bundles an entire module together, so even a
 * single pure function living alongside server-only code drags the whole
 * file — db access included — into the client bundle the moment anything
 * in the browser imports it. Keep this file 100% framework-agnostic:
 * plain data and pure functions only.
 */

// ─── Card Catalogue ───────────────────────────────────────────────────────────

export const PRANK_CARDS = [
  "stapler_bomb",
  "coffee_flood",
  "keyboard_curse",
  "sticky_notes",
  "fire_alarm",
  "screensaver",
  "meeting",
  "printer_jam",
  "whoopee",
  "wifi_off",
];
export const SABOTAGE_CARDS = [
  "ceo_pants",
  "server_room",
  "payroll_bug",
  "board_meeting",
  "vending_machine",
  "email_blast",
  "fire_sprinkler",
  "badge_lock",
];
export const EXCUSE_CARDS = [
  "blame_intern",
  "alibi",
  "my_dog",
  "technical",
  "remote_work",
  "vacation",
  "wellness",
];
export const TOOL_CARDS = [
  "chaos_meter",
  "secret_camera",
  "coffee_machine",
  "emergency_exit",
  "janitors_keys",
];
export const WILD_CARDS = [
  "group_vote",
  "ceo_meltdown",
  "fire_drill",
  "team_building",
  "chain_reaction",
];

export const CARD_NAMES: Record<string, string> = {
  prank_stapler_bomb: "Stapler Bomb 📎",
  prank_coffee_flood: "Coffee Flood ☕",
  prank_keyboard_curse: "Keyboard Curse ⌨️",
  prank_sticky_notes: "Sticky Note Storm 📝",
  prank_fire_alarm: "False Fire Alarm 🚨",
  prank_screensaver: "Screensaver Trap 💻",
  prank_meeting: "Pointless Meeting 📅",
  prank_printer_jam: "Printer Jam 🖨️",
  prank_whoopee: "Whoopee Cushion 💨",
  prank_wifi_off: "WiFi Outage 📡",
  sab_ceo_pants: "CEO's Pants 👔",
  sab_server_room: "Server Room Meltdown 🔥",
  sab_payroll_bug: "Payroll Bug 💸",
  sab_board_meeting: "Crash the Board Meeting 🏛️",
  sab_vending_machine: "Vending Machine Siege 🍫",
  sab_email_blast: "Reply-All Email Blast 📧",
  sab_fire_sprinkler: "Fire Sprinkler Hack 💦",
  sab_badge_lock: "Badge Lock 🔒",
  exc_blame_intern: "Blame the Intern 🎓",
  exc_alibi: "Airtight Alibi 📋",
  exc_my_dog: "My Dog Ate the Report 🐕",
  exc_technical: "Technical Issue 🖥️",
  exc_remote_work: "Working From Home 🏠",
  exc_vacation: "Surprise Vacation ✈️",
  exc_wellness: "Mandatory Wellness Day 🧘",
  tool_chaos_meter: "Chaos Amplifier 📢",
  tool_secret_camera: "Secret Camera 📷",
  tool_coffee_machine: "Office Coffee Machine ☕",
  tool_emergency_exit: "Emergency Exit 🚪",
  tool_janitors_keys: "Janitor's Master Keys 🗝️",
  wild_group_vote: "Group Chaos Vote 🗳️",
  wild_ceo_meltdown: "CEO MELTDOWN 😤",
  wild_fire_drill: "Mandatory Fire Drill 🔔",
  wild_team_building: "Team Building Exercise 🤝",
  wild_chain_reaction: "CHAIN REACTION 💥",
};

// ─── Balance Constants ────────────────────────────────────────────────────────

export const CHAOS_WIN_THRESHOLD = 60; // games end in ~10-15 turns
export const SUSPICION_DECAY = 1; // each turn start reduces suspicion by 1 naturally

// ─── Pure Helpers ─────────────────────────────────────────────────────────────

export function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createGremlinDeck(): string[] {
  const deck: string[] = [];
  for (const id of PRANK_CARDS)
    for (let i = 0; i < 3; i++) deck.push(`prank_${id}`);
  for (const id of SABOTAGE_CARDS)
    for (let i = 0; i < 2; i++) deck.push(`sab_${id}`);
  for (const id of EXCUSE_CARDS)
    for (let i = 0; i < 2; i++) deck.push(`exc_${id}`);
  for (const id of TOOL_CARDS)
    for (let i = 0; i < 2; i++) deck.push(`tool_${id}`);
  for (const id of WILD_CARDS) deck.push(`wild_${id}`);
  return shuffle(deck);
}

export function parseGremlinCard(cardId: string): {
  category: string;
  name: string;
} {
  const idx = cardId.indexOf("_");
  if (idx === -1) return { category: "wild", name: cardId };
  return { category: cardId.slice(0, idx), name: cardId.slice(idx + 1) };
}

/**
 * Whether a card can currently be played. Pure and synchronous so the UI can
 * call it directly for instant feedback (disabling cards, showing the
 * "suspicion too high" toast) without waiting on a server round-trip.
 * convex/game.ts calls this same function server-side to authoritatively
 * enforce the rule — never trust the client-side check alone.
 */
export function canPlayGremlinCard(
  cardId: string,
  suspicionLevel: number,
  isFired: boolean,
  persistentCards: string[],
): boolean {
  if (isFired) return false;
  const { category } = parseGremlinCard(cardId);
  if (persistentCards.includes("sab_badge_lock") && category === "sab") {
    return false;
  }
  if (suspicionLevel >= 9 && category !== "exc") {
    return false;
  }
  return true;
}

/** Appends to actionLog, keeps last 10 entries. */
export function appendActionLog(
  existing: string[] | undefined,
  newEntry: string,
): string[] {
  const log = existing ?? [];
  return [...log, newEntry].slice(-10);
}
