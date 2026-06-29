// import { v } from "convex/values";
// import { mutation, query, internalMutation } from "./_generated/server";
// import { internal } from "./_generated/api";

// // ─── Card Catalogue ───────────────────────────────────────────────────────────

// const PRANK_CARDS = [
//   "stapler_bomb",
//   "coffee_flood",
//   "keyboard_curse",
//   "sticky_notes",
//   "fire_alarm",
//   "screensaver",
//   "meeting",
//   "printer_jam",
//   "whoopee",
//   "wifi_off",
// ];
// const SABOTAGE_CARDS = [
//   "ceo_pants",
//   "server_room",
//   "payroll_bug",
//   "board_meeting",
//   "vending_machine",
//   "email_blast",
//   "fire_sprinkler",
//   "badge_lock",
// ];
// const EXCUSE_CARDS = [
//   "blame_intern",
//   "alibi",
//   "my_dog",
//   "technical",
//   "remote_work",
//   "vacation",
//   "wellness",
// ];
// const TOOL_CARDS = [
//   "chaos_meter",
//   "secret_camera",
//   "coffee_machine",
//   "emergency_exit",
//   "janitors_keys",
// ];
// const WILD_CARDS = [
//   "group_vote",
//   "ceo_meltdown",
//   "fire_drill",
//   "team_building",
//   "chain_reaction",
// ];

// export const CARD_NAMES: Record<string, string> = {
//   prank_stapler_bomb: "Stapler Bomb 📎",
//   prank_coffee_flood: "Coffee Flood ☕",
//   prank_keyboard_curse: "Keyboard Curse ⌨️",
//   prank_sticky_notes: "Sticky Note Storm 📝",
//   prank_fire_alarm: "False Fire Alarm 🚨",
//   prank_screensaver: "Screensaver Trap 💻",
//   prank_meeting: "Pointless Meeting 📅",
//   prank_printer_jam: "Printer Jam 🖨️",
//   prank_whoopee: "Whoopee Cushion 💨",
//   prank_wifi_off: "WiFi Outage 📡",
//   sab_ceo_pants: "CEO's Pants 👔",
//   sab_server_room: "Server Room Meltdown 🔥",
//   sab_payroll_bug: "Payroll Bug 💸",
//   sab_board_meeting: "Crash the Board Meeting 🏛️",
//   sab_vending_machine: "Vending Machine Siege 🍫",
//   sab_email_blast: "Reply-All Email Blast 📧",
//   sab_fire_sprinkler: "Fire Sprinkler Hack 💦",
//   sab_badge_lock: "Badge Lock 🔒",
//   exc_blame_intern: "Blame the Intern 🎓",
//   exc_alibi: "Airtight Alibi 📋",
//   exc_my_dog: "My Dog Ate the Report 🐕",
//   exc_technical: "Technical Issue 🖥️",
//   exc_remote_work: "Working From Home 🏠",
//   exc_vacation: "Surprise Vacation ✈️",
//   exc_wellness: "Mandatory Wellness Day 🧘",
//   tool_chaos_meter: "Chaos Amplifier 📢",
//   tool_secret_camera: "Secret Camera 📷",
//   tool_coffee_machine: "Office Coffee Machine ☕",
//   tool_emergency_exit: "Emergency Exit 🚪",
//   tool_janitors_keys: "Janitor's Master Keys 🗝️",
//   wild_group_vote: "Group Chaos Vote 🗳️",
//   wild_ceo_meltdown: "CEO MELTDOWN 😤",
//   wild_fire_drill: "Mandatory Fire Drill 🔔",
//   wild_team_building: "Team Building Exercise 🤝",
//   wild_chain_reaction: "CHAIN REACTION 💥",
// };

// // ─── Balance Constants ────────────────────────────────────────────────────────

// const CHAOS_WIN_THRESHOLD = 60; // 🆕 lowered from 100 — games end in ~10-15 turns
// const SUSPICION_DECAY = 1; // 🆕 each turn start reduces suspicion by 1 naturally

// // ─── Helpers ──────────────────────────────────────────────────────────────────

// function shuffle<T>(array: T[]): T[] {
//   const arr = [...array];
//   for (let i = arr.length - 1; i > 0; i--) {
//     const j = Math.floor(Math.random() * (i + 1));
//     [arr[i], arr[j]] = [arr[j], arr[i]];
//   }
//   return arr;
// }

// export function createGremlinDeck(): string[] {
//   const deck: string[] = [];
//   for (const id of PRANK_CARDS)
//     for (let i = 0; i < 3; i++) deck.push(`prank_${id}`);
//   for (const id of SABOTAGE_CARDS)
//     for (let i = 0; i < 2; i++) deck.push(`sab_${id}`);
//   for (const id of EXCUSE_CARDS)
//     for (let i = 0; i < 2; i++) deck.push(`exc_${id}`);
//   for (const id of TOOL_CARDS)
//     for (let i = 0; i < 2; i++) deck.push(`tool_${id}`);
//   for (const id of WILD_CARDS) deck.push(`wild_${id}`);
//   return shuffle(deck);
// }

// export function parseGremlinCard(cardId: string): {
//   category: string;
//   name: string;
// } {
//   const idx = cardId.indexOf("_");
//   if (idx === -1) return { category: "wild", name: cardId };
//   return { category: cardId.slice(0, idx), name: cardId.slice(idx + 1) };
// }

// export function canPlayGremlinCard(
//   cardId: string,
//   suspicionLevel: number,
//   isFired: boolean,
//   persistentCards: string[],
// ): boolean {
//   if (isFired) {
//     console.log("[canPlay] blocked: isFired");
//     return false;
//   }
//   const { category } = parseGremlinCard(cardId);
//   if (persistentCards.includes("sab_badge_lock") && category === "sab") {
//     console.log("[canPlay] blocked: sab_badge_lock, category:", category);
//     return false;
//   }
//   if (suspicionLevel >= 9 && category !== "exc") {
//     console.log(
//       "[canPlay] blocked: suspicionLevel",
//       suspicionLevel,
//       ">= 9, category:",
//       category,
//     );
//     return false;
//   }
//   console.log(
//     "[canPlay] allowed:",
//     cardId,
//     "category:",
//     category,
//     "suspicion:",
//     suspicionLevel,
//   );
//   return true;
// }

// // 🆕 Helper — appends to actionLog, keeps last 10 entries
// function appendActionLog(
//   existing: string[] | undefined,
//   newEntry: string,
// ): string[] {
//   const log = existing ?? [];
//   return [...log, newEntry].slice(-10);
// }

// // ─── Queries ──────────────────────────────────────────────────────────────────

// export const getGame = query({
//   args: { roomId: v.id("rooms") },
//   handler: async (ctx, { roomId }) => {
//     return await ctx.db
//       .query("games")
//       .withIndex("by_room", (q) => q.eq("roomId", roomId))
//       .first();
//   },
// });

// export const getFinishedGamesForUser = query({
//   args: { userId: v.string() },
//   handler: async (ctx, { userId }) => {
//     const all = await ctx.db.query("games").collect();
//     return all
//       .filter((g) => g.status === "finished" && g.playerOrder.includes(userId))
//       .slice(-50);
//   },
// });

// export const getFinishedGames = query({
//   handler: async (ctx) => {
//     const all = await ctx.db.query("games").collect();
//     return all.filter((g) => g.status === "finished").slice(-50);
//   },
// });

// // ─── Start Game ───────────────────────────────────────────────────────────────

// export const startGame = mutation({
//   args: { roomId: v.id("rooms"), requesterId: v.string() },
//   handler: async (ctx, { roomId, requesterId }) => {
//     console.log("[startGame] roomId:", roomId, "requesterId:", requesterId);

//     const room = await ctx.db.get(roomId);
//     if (!room) throw new Error("Room not found");
//     if (room.hostId !== requesterId) throw new Error("Only host can start");
//     if (room.playerIds.length < 2) throw new Error("Need at least 2 players");

//     const players = await ctx.db
//       .query("players")
//       .withIndex("by_room", (q) => q.eq("roomId", roomId))
//       .collect();

//     const sorted = players.sort((a, b) => a.seatIndex - b.seatIndex);
//     const playerOrder = sorted.map((p) => p.userId);
//     console.log("[startGame] playerOrder:", playerOrder);

//     const deck = createGremlinDeck();

//     for (const player of sorted) {
//       const hand = deck.splice(0, 5);
//       console.log("[startGame] dealing to", player.name, "hand:", hand);
//       await ctx.db.patch(player._id, {
//         hand,
//         suspicionLevel: 0,
//         chaosPoints: 0,
//         isFired: false,
//         currentZone: "breakroom",
//         persistentCards: [],
//       });
//     }

//     await ctx.db.patch(roomId, { status: "playing" });

//     const openingAction =
//       "🟢 Gremlins have infiltrated the office. Chaos begins NOW!";

//     await ctx.db.insert("games", {
//       roomId,
//       deck,
//       discardPile: [],
//       currentPlayerIndex: 0,
//       playerOrder,
//       chaosLevel: 0,
//       activeZoneEffects: [],
//       chainReactionActive: false,
//       chainReactionCount: 0,
//       lastAction: openingAction,
//       // 🆕 new fields
//       turnStartedAt: Date.now(),
//       actionLog: [openingAction],
//       status: "active",
//       createdAt: Date.now(),
//     });

//     console.log("[startGame] game started, first turn:", playerOrder[0]);
//   },
// });

// // ─── Draw Cards ───────────────────────────────────────────────────────────────

// export const drawCards = mutation({
//   args: {
//     roomId: v.id("rooms"),
//     userId: v.string(),
//     count: v.optional(v.number()),
//   },
//   handler: async (ctx, { roomId, userId, count = 2 }) => {
//     console.log("[drawCards] userId:", userId, "count:", count);

//     const game = await ctx.db
//       .query("games")
//       .withIndex("by_room", (q) => q.eq("roomId", roomId))
//       .first();
//     if (!game || game.status !== "active") throw new Error("No active game");

//     const player = await ctx.db
//       .query("players")
//       .withIndex("by_user_room", (q) =>
//         q.eq("userId", userId).eq("roomId", roomId),
//       )
//       .first();
//     if (!player) throw new Error("Player not found");

//     const currentUserId = game.playerOrder[game.currentPlayerIndex];
//     console.log(
//       "[drawCards] currentPlayerIndex:",
//       game.currentPlayerIndex,
//       "currentUserId:",
//       currentUserId,
//       "requesting:",
//       userId,
//     );

//     if (currentUserId !== userId) throw new Error("Not your turn");

//     // 🆕 Suspicion decay at start of turn (drawing counts as taking a turn)
//     const decayedSuspicion = Math.max(
//       0,
//       player.suspicionLevel - SUSPICION_DECAY,
//     );
//     if (decayedSuspicion !== player.suspicionLevel) {
//       console.log(
//         "[drawCards] suspicion decay:",
//         player.suspicionLevel,
//         "->",
//         decayedSuspicion,
//       );
//       await ctx.db.patch(player._id, { suspicionLevel: decayedSuspicion });
//     }

//     let deck = [...game.deck];
//     if (deck.length < count) {
//       deck = [...deck, ...shuffle(game.discardPile)];
//     }
//     const drawn = deck.splice(0, count);
//     console.log("[drawCards] drew:", drawn);

//     await ctx.db.patch(player._id, { hand: [...player.hand, ...drawn] });

//     const nextPlayerIndex =
//       (game.currentPlayerIndex + 1) % game.playerOrder.length;
//     const nextUserId = game.playerOrder[nextPlayerIndex];
//     console.log(
//       "[drawCards] advancing turn to index:",
//       nextPlayerIndex,
//       "userId:",
//       nextUserId,
//     );

//     const action = `${player.name} hides in the supply closet and draws ${count} cards 📦`;

//     await ctx.db.patch(game._id, {
//       deck,
//       lastAction: action,
//       currentPlayerIndex: nextPlayerIndex,
//       // 🆕 update timer and log
//       turnStartedAt: Date.now(),
//       actionLog: appendActionLog(game.actionLog, action),
//     });

//     if (nextUserId.startsWith("bot_")) {
//       console.log("[drawCards] scheduling bot turn for:", nextUserId);
//       await ctx.scheduler.runAfter(1500, internal.game.triggerBotTurn, {
//         roomId,
//       });
//     }
//   },
// });

// // ─── Play Card ────────────────────────────────────────────────────────────────

// export const playCard = mutation({
//   args: {
//     roomId: v.id("rooms"),
//     userId: v.string(),
//     cardId: v.string(),
//     targetId: v.optional(v.string()),
//     targetZone: v.optional(v.string()),
//   },
//   handler: async (ctx, args) => {
//     const { roomId, userId, cardId, targetId, targetZone } = args;

//     console.log(
//       "[playCard] ▶ userId:",
//       userId,
//       "cardId:",
//       cardId,
//       "targetId:",
//       targetId,
//       "targetZone:",
//       targetZone,
//     );

//     const game = await ctx.db
//       .query("games")
//       .withIndex("by_room", (q) => q.eq("roomId", roomId))
//       .first();
//     if (!game || game.status !== "active") throw new Error("No active game");

//     const currentUserId = game.playerOrder[game.currentPlayerIndex];
//     console.log(
//       "[playCard] currentPlayerIndex:",
//       game.currentPlayerIndex,
//       "currentUserId:",
//       currentUserId,
//       "requesting:",
//       userId,
//     );

//     if (currentUserId !== userId) throw new Error("Not your turn");

//     const actor = await ctx.db
//       .query("players")
//       .withIndex("by_user_room", (q) =>
//         q.eq("userId", userId).eq("roomId", roomId),
//       )
//       .first();
//     if (!actor || actor.isFired) throw new Error("You are fired or not found");

//     console.log(
//       "[playCard] actor:",
//       actor.name,
//       "suspicion:",
//       actor.suspicionLevel,
//       "isFired:",
//       actor.isFired,
//       "persistentCards:",
//       actor.persistentCards,
//     );

//     const canPlay = canPlayGremlinCard(
//       cardId,
//       actor.suspicionLevel,
//       actor.isFired,
//       actor.persistentCards,
//     );
//     console.log(
//       "[playCard] canPlayGremlinCard result:",
//       canPlay,
//       "for card:",
//       cardId,
//     );

//     if (!canPlay) throw new Error("Cannot play that card right now");

//     const cardIdx = actor.hand.indexOf(cardId);
//     if (cardIdx === -1) throw new Error("Card not in hand");
//     const newHand = [...actor.hand];
//     newHand.splice(cardIdx, 1);
//     await ctx.db.patch(actor._id, { hand: newHand });

//     // 🆕 Suspicion decay at the start of this turn before card effects apply
//     const preCardSuspicion = Math.max(
//       0,
//       actor.suspicionLevel - SUSPICION_DECAY,
//     );
//     console.log(
//       "[playCard] suspicion decay:",
//       actor.suspicionLevel,
//       "->",
//       preCardSuspicion,
//     );

//     const multiplier = game.chainReactionActive ? 2 : 1;
//     const baseCP = 5 * multiplier;

//     const allPlayers = await ctx.db
//       .query("players")
//       .withIndex("by_room", (q) => q.eq("roomId", roomId))
//       .collect();
//     const activePlayers = allPlayers.filter((p) => !p.isFired);

//     let lastAction = `${actor.name} played ${CARD_NAMES[cardId] ?? cardId}`;
//     let suspicionDelta = 0;
//     let cpDelta = baseCP;

//     console.log("[playCard] executing switch for cardId:", cardId);

//     switch (cardId) {
//       case "prank_stapler_bomb": {
//         const target = allPlayers.find((p) => p.userId === targetId);
//         if (!target) throw new Error("No target selected");
//         await ctx.db.patch(target._id, {
//           suspicionLevel: Math.min(10, target.suspicionLevel + 2),
//         });
//         suspicionDelta = 1;
//         lastAction = `${actor.name} staple-bombed ${target.name}'s desk! 📎💥 (+2 suspicion for them)`;
//         break;
//       }
//       case "prank_coffee_flood": {
//         const zone = targetZone ?? "breakroom";
//         const zonePlayers = activePlayers.filter(
//           (p) => p.currentZone === zone && p.userId !== userId,
//         );
//         const deck = [...game.deck];
//         for (const p of zonePlayers) {
//           const drawn = deck.splice(0, 1);
//           await ctx.db.patch(p._id, { hand: [...p.hand, ...drawn] });
//         }
//         await ctx.db.patch(game._id, { deck });
//         suspicionDelta = 1;
//         lastAction = `${actor.name} flooded the ${zone}! Everyone there draws 1 card ☕🌊`;
//         break;
//       }
//       case "prank_keyboard_curse": {
//         const target = allPlayers.find((p) => p.userId === targetId);
//         if (!target) throw new Error("No target selected");
//         await ctx.db.patch(target._id, {
//           persistentCards: [...target.persistentCards, "prank_keyboard_curse"],
//         });
//         suspicionDelta = 1;
//         lastAction = `${actor.name} cursed ${target.name}'s keyboard! Their next card costs +1 suspicion ⌨️`;
//         break;
//       }
//       case "prank_sticky_notes": {
//         const target = allPlayers.find((p) => p.userId === targetId);
//         if (!target) throw new Error("No target selected");
//         await ctx.db.patch(target._id, {
//           persistentCards: [...target.persistentCards, "prank_sticky_notes"],
//         });
//         suspicionDelta = 1;
//         lastAction = `${actor.name} buried ${target.name} in sticky notes! They skip next draw 📝`;
//         break;
//       }
//       case "prank_fire_alarm": {
//         for (const p of activePlayers) {
//           if (p.hand.length > 0) {
//             await ctx.db.patch(p._id, { hand: p.hand.slice(0, -1) });
//           }
//         }
//         suspicionDelta = 1;
//         lastAction = `${actor.name} pulled the false fire alarm! Everyone discards their top card 🚨`;
//         break;
//       }
//       case "prank_screensaver": {
//         const target = allPlayers.find((p) => p.userId === targetId);
//         if (!target) throw new Error("No target selected");
//         await ctx.db.patch(target._id, {
//           persistentCards: [...target.persistentCards, "prank_screensaver"],
//         });
//         suspicionDelta = 1;
//         lastAction = `${actor.name} set ${target.name}'s screensaver trap! They draw 2 but can't play them 💻`;
//         break;
//       }
//       case "prank_meeting": {
//         suspicionDelta = 1;
//         lastAction = `${actor.name} booked a POINTLESS MEETING! Next player skips their turn 📅`;
//         break;
//       }
//       case "prank_printer_jam": {
//         await ctx.db.patch(game._id, {
//           activeZoneEffects: [...game.activeZoneEffects, "printer_disabled"],
//         });
//         suspicionDelta = 1;
//         lastAction = `${actor.name} jammed the printer! The Printer Zone is disabled 🖨️`;
//         break;
//       }
//       case "prank_whoopee": {
//         suspicionDelta = 1;
//         cpDelta = baseCP + 2;
//         lastAction = `${actor.name} deployed the whoopee cushion! Embarrassing but effective 💨 +2 bonus CP`;
//         break;
//       }
//       case "prank_wifi_off": {
//         await ctx.db.patch(game._id, {
//           activeZoneEffects: [...game.activeZoneEffects, "wifi_outage"],
//         });
//         suspicionDelta = 1;
//         lastAction = `${actor.name} killed the WiFi! Everyone can only play 1 card per turn 📡`;
//         break;
//       }
//       case "sab_ceo_pants": {
//         const ceoPlayers = activePlayers.filter((p) => p.currentZone === "ceo");
//         for (const p of ceoPlayers) {
//           await ctx.db.patch(p._id, {
//             chaosPoints: Math.max(0, p.chaosPoints - 10),
//           });
//         }
//         suspicionDelta = 3;
//         lastAction = `${actor.name} stole the CEO's pants! Everyone in the CEO zone loses 10 CP 👔😱`;
//         break;
//       }
//       case "sab_server_room": {
//         await ctx.db.patch(game._id, {
//           activeZoneEffects: [...game.activeZoneEffects, "server_reversed"],
//         });
//         suspicionDelta = 2;
//         lastAction = `${actor.name} melted down the Server Room! Cards there reflect back for 3 turns 🔥`;
//         break;
//       }
//       case "sab_payroll_bug": {
//         const target = allPlayers.find((p) => p.userId === targetId);
//         if (!target) throw new Error("No target selected");
//         await ctx.db.patch(target._id, {
//           chaosPoints: Math.max(0, target.chaosPoints - 15),
//         });
//         cpDelta = baseCP + 10;
//         suspicionDelta = 2;
//         lastAction = `${actor.name} planted a payroll bug on ${target.name}! They -15 CP, you +10 💸`;
//         break;
//       }
//       case "sab_board_meeting": {
//         const highSusp = [...activePlayers].sort(
//           (a, b) => b.suspicionLevel - a.suspicionLevel,
//         )[0];
//         if (highSusp) {
//           await ctx.db.patch(highSusp._id, {
//             persistentCards: [...highSusp.persistentCards, "sab_board_frozen"],
//           });
//         }
//         suspicionDelta = 2;
//         lastAction = `${actor.name} crashed the Board Meeting! ${highSusp?.name ?? "Someone"} skips 2 turns 🏛️`;
//         break;
//       }
//       case "sab_vending_machine": {
//         const target = allPlayers.find((p) => p.userId === targetId);
//         if (!target) throw new Error("No target selected");
//         await ctx.db.patch(target._id, {
//           persistentCards: [...target.persistentCards, "sab_vending_trapped"],
//         });
//         suspicionDelta = 2;
//         lastAction = `${actor.name} trapped ${target.name} in the vending machine! Excuse cards only for 2 turns 🍫`;
//         break;
//       }
//       case "sab_email_blast": {
//         const deck = [...game.deck];
//         for (const p of activePlayers) {
//           const drawn = deck.splice(0, 3);
//           await ctx.db.patch(p._id, {
//             hand: [...p.hand, ...drawn],
//             suspicionLevel: Math.min(10, p.suspicionLevel + 1),
//           });
//         }
//         await ctx.db.patch(game._id, { deck });
//         lastAction = `${actor.name} sent Reply-All to the ENTIRE COMPANY! Everyone draws 3 and gets +1 suspicion 📧`;
//         break;
//       }
//       case "sab_fire_sprinkler": {
//         await ctx.db.patch(game._id, {
//           activeZoneEffects: [...game.activeZoneEffects, "pranks_free"],
//         });
//         suspicionDelta = 2;
//         lastAction = `${actor.name} hacked the sprinklers! All Prank cards cost 0 suspicion this round 💦`;
//         break;
//       }
//       case "sab_badge_lock": {
//         const target = allPlayers.find((p) => p.userId === targetId);
//         if (!target) throw new Error("No target selected");
//         await ctx.db.patch(target._id, {
//           persistentCards: [...target.persistentCards, "sab_badge_lock"],
//         });
//         suspicionDelta = 2;
//         lastAction = `${actor.name} revoked ${target.name}'s badge! They can only target office zones 🔒`;
//         break;
//       }
//       case "exc_blame_intern": {
//         const target = allPlayers.find((p) => p.userId === targetId);
//         if (!target) throw new Error("No target selected");
//         await ctx.db.patch(target._id, {
//           suspicionLevel: Math.min(10, target.suspicionLevel + 2),
//         });
//         suspicionDelta = -2;
//         lastAction = `${actor.name} blamed the intern! ${target.name} +2 suspicion, ${actor.name} -2 🎓`;
//         break;
//       }
//       case "exc_alibi": {
//         suspicionDelta = -1;
//         lastAction = `${actor.name} presents an airtight alibi! -1 suspicion 📋`;
//         break;
//       }
//       case "exc_my_dog": {
//         await ctx.db.patch(actor._id, {
//           suspicionLevel: Math.min(7, actor.suspicionLevel),
//         });
//         lastAction = `${actor.name}'s dog ate the report! Suspicion capped at 7 🐕`;
//         break;
//       }
//       case "exc_technical": {
//         const filtered = game.activeZoneEffects.filter(
//           (e) => !e.startsWith("server_") && !e.startsWith("wifi_"),
//         );
//         await ctx.db.patch(game._id, { activeZoneEffects: filtered });
//         suspicionDelta = -1;
//         lastAction = `${actor.name} calls it a "technical issue"! Zone effects cancelled 🖥️`;
//         break;
//       }
//       case "exc_remote_work": {
//         await ctx.db.patch(actor._id, {
//           persistentCards: [...actor.persistentCards, "exc_remote_immune"],
//         });
//         lastAction = `${actor.name} is Working From Home! Immune to targeting this round 🏠`;
//         break;
//       }
//       case "exc_vacation": {
//         suspicionDelta = -3;
//         await ctx.db.patch(actor._id, {
//           persistentCards: [...actor.persistentCards, "exc_vacation_skip"],
//         });
//         lastAction = `${actor.name} is on SURPRISE VACATION! -3 suspicion ✈️`;
//         break;
//       }
//       case "exc_wellness": {
//         for (const p of activePlayers) {
//           await ctx.db.patch(p._id, {
//             suspicionLevel: Math.max(0, p.suspicionLevel - 1),
//           });
//         }
//         lastAction = `${actor.name} called Mandatory Wellness Day! All gremlins -1 suspicion 🧘`;
//         break;
//       }
//       case "tool_chaos_meter": {
//         await ctx.db.patch(game._id, {
//           chainReactionActive: true,
//           chainReactionCount: 10,
//         });
//         lastAction = `${actor.name} deployed the Chaos Amplifier! All CP DOUBLED 📢`;
//         break;
//       }
//       case "tool_secret_camera": {
//         await ctx.db.patch(actor._id, {
//           persistentCards: [...actor.persistentCards, "tool_secret_camera"],
//         });
//         lastAction = `${actor.name} installed a secret camera! 📷`;
//         break;
//       }
//       case "tool_coffee_machine": {
//         await ctx.db.patch(game._id, {
//           activeZoneEffects: [
//             ...game.activeZoneEffects,
//             "coffee_machine_active",
//           ],
//         });
//         lastAction = `${actor.name} activated the Office Coffee Machine! ☕`;
//         break;
//       }
//       case "tool_emergency_exit": {
//         await ctx.db.patch(actor._id, {
//           suspicionLevel: Math.min(5, actor.suspicionLevel),
//         });
//         lastAction = `${actor.name} used the Emergency Exit! Suspicion capped at 5 🚪`;
//         break;
//       }
//       case "tool_janitors_keys": {
//         await ctx.db.patch(actor._id, {
//           persistentCards: [...actor.persistentCards, "tool_janitors_keys"],
//         });
//         lastAction = `${actor.name} grabbed the Master Keys! 🗝️`;
//         break;
//       }
//       case "wild_group_vote": {
//         cpDelta = baseCP + 20;
//         lastAction = `${actor.name} called a GROUP CHAOS VOTE! +20 CP 🗳️`;
//         break;
//       }
//       case "wild_ceo_meltdown": {
//         for (const p of activePlayers) {
//           await ctx.db.patch(p._id, { suspicionLevel: 5 });
//         }
//         cpDelta = baseCP + 30;
//         lastAction = `CEO MELTDOWN! All suspicion reset to 5. ${actor.name} gets +30 CP 😤`;
//         break;
//       }
//       case "wild_fire_drill": {
//         for (const p of activePlayers) {
//           if (p.hand.length > 0) {
//             await ctx.db.patch(p._id, { hand: p.hand.slice(0, -1) });
//           }
//         }
//         lastAction = `MANDATORY FIRE DRILL! Everyone discards their top card 🔔`;
//         break;
//       }
//       case "wild_team_building": {
//         const target = allPlayers.find((p) => p.userId === targetId);
//         if (!target) throw new Error("Choose a player to swap with");
//         await ctx.db.patch(actor._id, { hand: [...target.hand] });
//         await ctx.db.patch(target._id, { hand: [...newHand] });
//         lastAction = `TEAM BUILDING EXERCISE! ${actor.name} and ${target.name} swapped hands 🤝`;
//         break;
//       }
//       case "wild_chain_reaction": {
//         await ctx.db.patch(game._id, {
//           chainReactionActive: true,
//           chainReactionCount: 3,
//         });
//         lastAction = `${actor.name} triggered CHAIN REACTION! Next 3 cards have DOUBLE effects 💥⚡`;
//         break;
//       }
//       default: {
//         console.warn("[playCard] unknown cardId:", cardId);
//         lastAction = `${actor.name} played an unknown card: ${cardId}`;
//       }
//     }

//     // 🆕 Apply decay first, then card's suspicion delta on top
//     const newSusp = Math.max(
//       0,
//       Math.min(10, preCardSuspicion + suspicionDelta),
//     );
//     const newCP = actor.chaosPoints + cpDelta;
//     console.log(
//       "[playCard] preCardSuspicion:",
//       preCardSuspicion,
//       "suspicionDelta:",
//       suspicionDelta,
//       "newSusp:",
//       newSusp,
//       "cpDelta:",
//       cpDelta,
//       "newCP:",
//       newCP,
//     );

//     await ctx.db.patch(actor._id, {
//       suspicionLevel: newSusp,
//       chaosPoints: newCP,
//     });

//     let chainActive = game.chainReactionActive;
//     let chainCount = game.chainReactionCount;
//     if (chainActive) {
//       chainCount = Math.max(0, chainCount - 1);
//       if (chainCount === 0) chainActive = false;
//     }

//     const nextPlayerIndex =
//       (game.currentPlayerIndex + 1) % game.playerOrder.length;
//     const nextUserId = game.playerOrder[nextPlayerIndex];
//     console.log(
//       "[playCard] nextPlayerIndex:",
//       nextPlayerIndex,
//       "nextUserId:",
//       nextUserId,
//     );

//     if (newSusp >= 10) {
//       await ctx.db.patch(actor._id, { isFired: true, persistentCards: [] });
//       lastAction += ` 🚨 HR INVESTIGATION: ${actor.name} is FIRED!`;
//       console.log("[playCard] FIRED:", actor.name);
//     }

//     await ctx.db.patch(game._id, {
//       discardPile: [...game.discardPile, cardId],
//       lastAction,
//       currentPlayerIndex: nextPlayerIndex,
//       chaosLevel: Math.min(100, game.chaosLevel + 5),
//       chainReactionActive: chainActive,
//       chainReactionCount: chainCount,
//       // 🆕 update timer and log
//       turnStartedAt: Date.now(),
//       actionLog: appendActionLog(game.actionLog, lastAction),
//     });

//     // 🆕 Check chaos win at lowered threshold
//     const updatedActor = await ctx.db.get(actor._id);
//     if (updatedActor && updatedActor.chaosPoints >= CHAOS_WIN_THRESHOLD) {
//       console.log(
//         "[playCard] CHAOS WIN:",
//         actor.name,
//         "with",
//         updatedActor.chaosPoints,
//         "CP",
//       );
//       const winMsg = `🎉 ${actor.name} reached ${CHAOS_WIN_THRESHOLD} Chaos Points! CHAOS VICTORY!`;
//       await ctx.db.patch(game._id, {
//         status: "finished",
//         winnerId: userId,
//         winCondition: "chaos",
//         lastAction: winMsg,
//         actionLog: appendActionLog(game.actionLog, winMsg),
//       });
//       await ctx.db.patch(roomId, { status: "finished" });
//       return;
//     }

//     // Check survivor win
//     const updatedPlayers = await ctx.db
//       .query("players")
//       .withIndex("by_room", (q) => q.eq("roomId", roomId))
//       .collect();
//     const stillActive = updatedPlayers.filter((p) => !p.isFired);
//     console.log(
//       "[playCard] stillActive count:",
//       stillActive.length,
//       stillActive.map((p) => p.name),
//     );

//     if (stillActive.length === 1) {
//       console.log("[playCard] SURVIVOR WIN:", stillActive[0].name);
//       const winMsg = `🏆 ${stillActive[0].name} is the last gremlin standing! SURVIVOR VICTORY!`;
//       await ctx.db.patch(game._id, {
//         status: "finished",
//         winnerId: stillActive[0].userId,
//         winCondition: "survivor",
//         lastAction: winMsg,
//         actionLog: appendActionLog(game.actionLog, winMsg),
//       });
//       await ctx.db.patch(roomId, { status: "finished" });
//       return;
//     }

//     // Trigger bot if it's now the bot's turn
//     if (nextUserId.startsWith("bot_")) {
//       console.log(
//         "[playCard] scheduling bot turn for:",
//         nextUserId,
//         "in 1500ms",
//       );
//       await ctx.scheduler.runAfter(1500, internal.game.triggerBotTurn, {
//         roomId,
//       });
//     }
//   },
// });

// // ─── Bot AI ───────────────────────────────────────────────────────────────────

// export const triggerBotTurn = internalMutation({
//   args: { roomId: v.id("rooms") },
//   handler: async (ctx, { roomId }) => {
//     console.log("[triggerBotTurn] roomId:", roomId);

//     const game = await ctx.db
//       .query("games")
//       .withIndex("by_room", (q) => q.eq("roomId", roomId))
//       .first();
//     if (!game || game.status !== "active") {
//       console.log("[triggerBotTurn] game not active, aborting");
//       return;
//     }

//     const currentUserId = game.playerOrder[game.currentPlayerIndex];
//     if (!currentUserId.startsWith("bot_")) {
//       console.log("[triggerBotTurn] not a bot turn, aborting");
//       return;
//     }

//     const bot = await ctx.db
//       .query("players")
//       .withIndex("by_user_room", (q) =>
//         q.eq("userId", currentUserId).eq("roomId", roomId),
//       )
//       .first();
//     if (!bot || bot.isFired) {
//       console.log("[triggerBotTurn] bot not found or fired, aborting");
//       return;
//     }

//     // 🆕 Bot also gets suspicion decay at turn start
//     const botDecayedSuspicion = Math.max(
//       0,
//       bot.suspicionLevel - SUSPICION_DECAY,
//     );
//     if (botDecayedSuspicion !== bot.suspicionLevel) {
//       await ctx.db.patch(bot._id, { suspicionLevel: botDecayedSuspicion });
//     }

//     console.log(
//       "[triggerBotTurn] bot:",
//       bot.name,
//       "suspicion:",
//       botDecayedSuspicion,
//       "hand:",
//       bot.hand,
//     );

//     const NEEDS_TARGET = new Set([
//       "prank_stapler_bomb",
//       "prank_keyboard_curse",
//       "prank_sticky_notes",
//       "prank_screensaver",
//       "sab_payroll_bug",
//       "sab_vending_machine",
//       "sab_badge_lock",
//       "exc_blame_intern",
//       "wild_team_building",
//     ]);
//     const NEEDS_ZONE = new Set(["prank_coffee_flood"]);

//     const allPlayers = await ctx.db
//       .query("players")
//       .withIndex("by_room", (q) => q.eq("roomId", roomId))
//       .collect();
//     const targets = allPlayers.filter(
//       (p) => p.userId !== currentUserId && !p.isFired,
//     );
//     const target = targets[Math.floor(Math.random() * targets.length)];

//     // 🆕 Use decayed suspicion for canPlay check
//     const playable = bot.hand.filter((c) =>
//       canPlayGremlinCard(
//         c,
//         botDecayedSuspicion,
//         bot.isFired,
//         bot.persistentCards,
//       ),
//     );
//     console.log("[triggerBotTurn] playable cards:", playable);

//     if (playable.length === 0) {
//       console.log("[triggerBotTurn] no playable cards, drawing 2");
//       const deck = [...game.deck];
//       const drawn = deck.splice(0, 2);
//       await ctx.db.patch(bot._id, { hand: [...bot.hand, ...drawn] });
//       const action = `🤖 ${bot.name} rummages in the supply closet and draws 2 cards 📦`;
//       await ctx.db.patch(game._id, {
//         deck,
//         lastAction: action,
//         currentPlayerIndex:
//           (game.currentPlayerIndex + 1) % game.playerOrder.length,
//         turnStartedAt: Date.now(),
//         actionLog: appendActionLog(game.actionLog, action),
//       });
//       return;
//     }

//     let chosen: string;
//     if (botDecayedSuspicion >= 7) {
//       chosen = playable.find((c) => c.startsWith("exc_")) ?? playable[0];
//     } else {
//       const targetedSab = playable.find(
//         (c) => c.startsWith("sab_") && NEEDS_TARGET.has(c) && target,
//       );
//       const untargetedSab = playable.find(
//         (c) => c.startsWith("sab_") && !NEEDS_TARGET.has(c),
//       );
//       const prank = playable.find((c) => c.startsWith("prank_"));
//       chosen = targetedSab ?? untargetedSab ?? prank ?? playable[0];
//     }
//     console.log(
//       "[triggerBotTurn] chosen card:",
//       chosen,
//       "target:",
//       target?.name ?? "none",
//     );

//     const cardIdx = bot.hand.indexOf(chosen);
//     if (cardIdx === -1) {
//       console.warn("[triggerBotTurn] chosen card not in hand, aborting");
//       return;
//     }
//     const newHand = [...bot.hand];
//     newHand.splice(cardIdx, 1);

//     const needsTarget = NEEDS_TARGET.has(chosen) && target;
//     const needsZone = NEEDS_ZONE.has(chosen);
//     const targetId = needsTarget ? target.userId : undefined;
//     const targetZone = needsZone ? "breakroom" : undefined;

//     console.log(
//       "[triggerBotTurn] playing",
//       chosen,
//       "targetId:",
//       targetId,
//       "targetZone:",
//       targetZone,
//     );

//     const nextPlayerIndex =
//       (game.currentPlayerIndex + 1) % game.playerOrder.length;

//     let suspicionDelta = 1;
//     const multiplier = game.chainReactionActive ? 2 : 1;
//     let cpDelta = 5 * multiplier;

//     if (needsTarget && target) {
//       if (chosen === "prank_stapler_bomb") {
//         await ctx.db.patch(target._id, {
//           suspicionLevel: Math.min(10, target.suspicionLevel + 2),
//         });
//       } else if (
//         chosen === "prank_keyboard_curse" ||
//         chosen === "prank_sticky_notes" ||
//         chosen === "prank_screensaver"
//       ) {
//         await ctx.db.patch(target._id, {
//           persistentCards: [...target.persistentCards, chosen],
//         });
//       } else if (chosen === "sab_payroll_bug") {
//         await ctx.db.patch(target._id, {
//           chaosPoints: Math.max(0, target.chaosPoints - 15),
//         });
//         cpDelta += 10;
//         suspicionDelta = 2;
//       } else if (chosen === "sab_vending_machine") {
//         await ctx.db.patch(target._id, {
//           persistentCards: [...target.persistentCards, "sab_vending_trapped"],
//         });
//         suspicionDelta = 2;
//       } else if (chosen === "sab_badge_lock") {
//         await ctx.db.patch(target._id, {
//           persistentCards: [...target.persistentCards, "sab_badge_lock"],
//         });
//         suspicionDelta = 2;
//       } else if (chosen === "exc_blame_intern") {
//         await ctx.db.patch(target._id, {
//           suspicionLevel: Math.min(10, target.suspicionLevel + 2),
//         });
//         suspicionDelta = -2;
//       } else if (chosen === "wild_team_building") {
//         await ctx.db.patch(bot._id, { hand: [...target.hand] });
//         await ctx.db.patch(target._id, { hand: newHand });
//       }
//     }

//     if (chosen === "sab_board_meeting") {
//       const activePlayers = allPlayers.filter((p) => !p.isFired);
//       const highSusp = [...activePlayers].sort(
//         (a, b) => b.suspicionLevel - a.suspicionLevel,
//       )[0];
//       if (highSusp)
//         await ctx.db.patch(highSusp._id, {
//           persistentCards: [...highSusp.persistentCards, "sab_board_frozen"],
//         });
//       suspicionDelta = 2;
//     } else if (chosen === "sab_email_blast") {
//       const activePlayers = allPlayers.filter((p) => !p.isFired);
//       const deck = [...game.deck];
//       for (const p of activePlayers) {
//         const drawn = deck.splice(0, 3);
//         await ctx.db.patch(p._id, {
//           hand: [...p.hand, ...drawn],
//           suspicionLevel: Math.min(10, p.suspicionLevel + 1),
//         });
//       }
//       await ctx.db.patch(game._id, { deck });
//     } else if (chosen === "sab_fire_sprinkler") {
//       await ctx.db.patch(game._id, {
//         activeZoneEffects: [...game.activeZoneEffects, "pranks_free"],
//       });
//       suspicionDelta = 2;
//     } else if (chosen === "wild_ceo_meltdown") {
//       const activePlayers = allPlayers.filter((p) => !p.isFired);
//       for (const p of activePlayers)
//         await ctx.db.patch(p._id, { suspicionLevel: 5 });
//       cpDelta += 30;
//     } else if (chosen === "wild_chain_reaction") {
//       await ctx.db.patch(game._id, {
//         chainReactionActive: true,
//         chainReactionCount: 3,
//       });
//     } else if (chosen === "exc_wellness") {
//       const activePlayers = allPlayers.filter((p) => !p.isFired);
//       for (const p of activePlayers)
//         await ctx.db.patch(p._id, {
//           suspicionLevel: Math.max(0, p.suspicionLevel - 1),
//         });
//       suspicionDelta = 0;
//     } else if (chosen === "exc_vacation") {
//       suspicionDelta = -3;
//     } else if (chosen === "exc_alibi") {
//       suspicionDelta = -1;
//     } else if (chosen === "exc_my_dog" || chosen === "exc_remote_work") {
//       suspicionDelta = 0;
//     }

//     // 🆕 Bot suspicion: decay already applied, then card delta
//     const newSusp = Math.max(
//       0,
//       Math.min(10, botDecayedSuspicion + suspicionDelta),
//     );
//     const newCP = bot.chaosPoints + cpDelta;

//     await ctx.db.patch(bot._id, {
//       hand: chosen === "wild_team_building" ? bot.hand : newHand,
//       chaosPoints: newCP,
//       suspicionLevel: newSusp,
//       ...(newSusp >= 10 ? { isFired: true, persistentCards: [] } : {}),
//     });

//     const action = `🤖 ${bot.name} played ${CARD_NAMES[chosen] ?? chosen}${target && needsTarget ? ` on ${target.name}` : ""}`;

//     await ctx.db.patch(game._id, {
//       discardPile: [...game.discardPile, chosen],
//       lastAction: action,
//       currentPlayerIndex: nextPlayerIndex,
//       chaosLevel: Math.min(100, game.chaosLevel + 5),
//       // 🆕 update timer and log
//       turnStartedAt: Date.now(),
//       actionLog: appendActionLog(game.actionLog, action),
//     });

//     // 🆕 Check chaos win at lowered threshold
//     if (newCP >= CHAOS_WIN_THRESHOLD) {
//       console.log("[triggerBotTurn] BOT CHAOS WIN");
//       const winMsg = `🤖 ${bot.name} reached ${CHAOS_WIN_THRESHOLD} Chaos Points! THE BOT WINS. YOU HAVE BEEN OUT-GREMLINED.`;
//       await ctx.db.patch(game._id, {
//         status: "finished",
//         winnerId: currentUserId,
//         winCondition: "chaos",
//         lastAction: winMsg,
//         actionLog: appendActionLog(game.actionLog, winMsg),
//       });
//       await ctx.db.patch(roomId, { status: "finished" });
//       return;
//     }

//     const updatedPlayers = await ctx.db
//       .query("players")
//       .withIndex("by_room", (q) => q.eq("roomId", roomId))
//       .collect();
//     const stillActive = updatedPlayers.filter((p) => !p.isFired);
//     console.log(
//       "[triggerBotTurn] stillActive:",
//       stillActive.map((p) => p.name),
//     );

//     if (stillActive.length === 1) {
//       console.log("[triggerBotTurn] SURVIVOR WIN:", stillActive[0].name);
//       const winMsg = `🏆 ${stillActive[0].name} is the last gremlin standing! SURVIVOR VICTORY!`;
//       await ctx.db.patch(game._id, {
//         status: "finished",
//         winnerId: stillActive[0].userId,
//         winCondition: "survivor",
//         lastAction: winMsg,
//         actionLog: appendActionLog(game.actionLog, winMsg),
//       });
//       await ctx.db.patch(roomId, { status: "finished" });
//     }
//   },
// });

import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import {
  CARD_NAMES,
  CHAOS_WIN_THRESHOLD,
  SUSPICION_DECAY,
  shuffle,
  createGremlinDeck,
  parseGremlinCard,
  canPlayGremlinCard,
  appendActionLog,
} from "../lib/gremlinRules";

// Re-export so any existing imports of these from "@/convex/game" still
// resolve during the migration — but new code (and the client) should pull
// these from "@/lib/gremlinRules" directly, since that file has no Convex
// server dependencies and is safe to import from the browser.
export {
  CARD_NAMES,
  CHAOS_WIN_THRESHOLD,
  SUSPICION_DECAY,
  createGremlinDeck,
  parseGremlinCard,
  canPlayGremlinCard,
};

// ─── Queries ──────────────────────────────────────────────────────────────────

export const getGame = query({
  args: { roomId: v.id("rooms") },
  handler: async (ctx, { roomId }) => {
    return await ctx.db
      .query("games")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .first();
  },
});

export const getFinishedGamesForUser = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const all = await ctx.db.query("games").collect();
    return all
      .filter((g) => g.status === "finished" && g.playerOrder.includes(userId))
      .slice(-50);
  },
});

export const getFinishedGames = query({
  handler: async (ctx) => {
    const all = await ctx.db.query("games").collect();
    return all.filter((g) => g.status === "finished").slice(-50);
  },
});

// ─── Start Game ───────────────────────────────────────────────────────────────

export const startGame = mutation({
  args: { roomId: v.id("rooms"), requesterId: v.string() },
  handler: async (ctx, { roomId, requesterId }) => {
    console.log("[startGame] roomId:", roomId, "requesterId:", requesterId);

    const room = await ctx.db.get(roomId);
    if (!room) throw new Error("Room not found");
    if (room.hostId !== requesterId) throw new Error("Only host can start");
    if (room.playerIds.length < 2) throw new Error("Need at least 2 players");

    const players = await ctx.db
      .query("players")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .collect();

    const sorted = players.sort((a, b) => a.seatIndex - b.seatIndex);
    const playerOrder = sorted.map((p) => p.userId);
    console.log("[startGame] playerOrder:", playerOrder);

    const deck = createGremlinDeck();

    for (const player of sorted) {
      const hand = deck.splice(0, 5);
      console.log("[startGame] dealing to", player.name, "hand:", hand);
      await ctx.db.patch(player._id, {
        hand,
        suspicionLevel: 0,
        chaosPoints: 0,
        isFired: false,
        currentZone: "breakroom",
        persistentCards: [],
      });
    }

    await ctx.db.patch(roomId, { status: "playing" });

    const openingAction =
      "🟢 Gremlins have infiltrated the office. Chaos begins NOW!";

    await ctx.db.insert("games", {
      roomId,
      deck,
      discardPile: [],
      currentPlayerIndex: 0,
      playerOrder,
      chaosLevel: 0,
      activeZoneEffects: [],
      chainReactionActive: false,
      chainReactionCount: 0,
      lastAction: openingAction,
      turnStartedAt: Date.now(),
      actionLog: [openingAction],
      status: "active",
      createdAt: Date.now(),
    });

    console.log("[startGame] game started, first turn:", playerOrder[0]);
  },
});

// ─── Draw Cards ───────────────────────────────────────────────────────────────

export const drawCards = mutation({
  args: {
    roomId: v.id("rooms"),
    userId: v.string(),
    count: v.optional(v.number()),
  },
  handler: async (ctx, { roomId, userId, count = 2 }) => {
    console.log("[drawCards] userId:", userId, "count:", count);

    const game = await ctx.db
      .query("games")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .first();
    if (!game || game.status !== "active") throw new Error("No active game");

    const player = await ctx.db
      .query("players")
      .withIndex("by_user_room", (q) =>
        q.eq("userId", userId).eq("roomId", roomId),
      )
      .first();
    if (!player) throw new Error("Player not found");

    const currentUserId = game.playerOrder[game.currentPlayerIndex];
    console.log(
      "[drawCards] currentPlayerIndex:",
      game.currentPlayerIndex,
      "currentUserId:",
      currentUserId,
      "requesting:",
      userId,
    );

    if (currentUserId !== userId) throw new Error("Not your turn");

    const decayedSuspicion = Math.max(
      0,
      player.suspicionLevel - SUSPICION_DECAY,
    );
    if (decayedSuspicion !== player.suspicionLevel) {
      console.log(
        "[drawCards] suspicion decay:",
        player.suspicionLevel,
        "->",
        decayedSuspicion,
      );
      await ctx.db.patch(player._id, { suspicionLevel: decayedSuspicion });
    }

    let deck = [...game.deck];
    if (deck.length < count) {
      deck = [...deck, ...shuffle(game.discardPile)];
    }
    const drawn = deck.splice(0, count);
    console.log("[drawCards] drew:", drawn);

    await ctx.db.patch(player._id, { hand: [...player.hand, ...drawn] });

    const nextPlayerIndex =
      (game.currentPlayerIndex + 1) % game.playerOrder.length;
    const nextUserId = game.playerOrder[nextPlayerIndex];
    console.log(
      "[drawCards] advancing turn to index:",
      nextPlayerIndex,
      "userId:",
      nextUserId,
    );

    const action = `${player.name} hides in the supply closet and draws ${count} cards 📦`;

    await ctx.db.patch(game._id, {
      deck,
      lastAction: action,
      currentPlayerIndex: nextPlayerIndex,
      turnStartedAt: Date.now(),
      actionLog: appendActionLog(game.actionLog, action),
    });

    if (nextUserId.startsWith("bot_")) {
      console.log("[drawCards] scheduling bot turn for:", nextUserId);
      await ctx.scheduler.runAfter(1500, internal.game.triggerBotTurn, {
        roomId,
      });
    }
  },
});

// ─── Play Card ────────────────────────────────────────────────────────────────

export const playCard = mutation({
  args: {
    roomId: v.id("rooms"),
    userId: v.string(),
    cardId: v.string(),
    targetId: v.optional(v.string()),
    targetZone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { roomId, userId, cardId, targetId, targetZone } = args;

    console.log(
      "[playCard] ▶ userId:",
      userId,
      "cardId:",
      cardId,
      "targetId:",
      targetId,
      "targetZone:",
      targetZone,
    );

    const game = await ctx.db
      .query("games")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .first();
    if (!game || game.status !== "active") throw new Error("No active game");

    const currentUserId = game.playerOrder[game.currentPlayerIndex];
    console.log(
      "[playCard] currentPlayerIndex:",
      game.currentPlayerIndex,
      "currentUserId:",
      currentUserId,
      "requesting:",
      userId,
    );

    if (currentUserId !== userId) throw new Error("Not your turn");

    const actor = await ctx.db
      .query("players")
      .withIndex("by_user_room", (q) =>
        q.eq("userId", userId).eq("roomId", roomId),
      )
      .first();
    if (!actor || actor.isFired) throw new Error("You are fired or not found");

    console.log(
      "[playCard] actor:",
      actor.name,
      "suspicion:",
      actor.suspicionLevel,
      "isFired:",
      actor.isFired,
      "persistentCards:",
      actor.persistentCards,
    );

    const canPlay = canPlayGremlinCard(
      cardId,
      actor.suspicionLevel,
      actor.isFired,
      actor.persistentCards,
    );
    console.log(
      "[playCard] canPlayGremlinCard result:",
      canPlay,
      "for card:",
      cardId,
    );

    if (!canPlay) throw new Error("Cannot play that card right now");

    const cardIdx = actor.hand.indexOf(cardId);
    if (cardIdx === -1) throw new Error("Card not in hand");
    const newHand = [...actor.hand];
    newHand.splice(cardIdx, 1);
    await ctx.db.patch(actor._id, { hand: newHand });

    const preCardSuspicion = Math.max(
      0,
      actor.suspicionLevel - SUSPICION_DECAY,
    );
    console.log(
      "[playCard] suspicion decay:",
      actor.suspicionLevel,
      "->",
      preCardSuspicion,
    );

    const multiplier = game.chainReactionActive ? 2 : 1;
    const baseCP = 5 * multiplier;

    const allPlayers = await ctx.db
      .query("players")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .collect();
    const activePlayers = allPlayers.filter((p) => !p.isFired);

    let lastAction = `${actor.name} played ${CARD_NAMES[cardId] ?? cardId}`;
    let suspicionDelta = 0;
    let cpDelta = baseCP;

    console.log("[playCard] executing switch for cardId:", cardId);

    switch (cardId) {
      case "prank_stapler_bomb": {
        const target = allPlayers.find((p) => p.userId === targetId);
        if (!target) throw new Error("No target selected");
        await ctx.db.patch(target._id, {
          suspicionLevel: Math.min(10, target.suspicionLevel + 2),
        });
        suspicionDelta = 1;
        lastAction = `${actor.name} staple-bombed ${target.name}'s desk! 📎💥 (+2 suspicion for them)`;
        break;
      }
      case "prank_coffee_flood": {
        const zone = targetZone ?? "breakroom";
        const zonePlayers = activePlayers.filter(
          (p) => p.currentZone === zone && p.userId !== userId,
        );
        const deck = [...game.deck];
        for (const p of zonePlayers) {
          const drawn = deck.splice(0, 1);
          await ctx.db.patch(p._id, { hand: [...p.hand, ...drawn] });
        }
        await ctx.db.patch(game._id, { deck });
        suspicionDelta = 1;
        lastAction = `${actor.name} flooded the ${zone}! Everyone there draws 1 card ☕🌊`;
        break;
      }
      case "prank_keyboard_curse": {
        const target = allPlayers.find((p) => p.userId === targetId);
        if (!target) throw new Error("No target selected");
        await ctx.db.patch(target._id, {
          persistentCards: [...target.persistentCards, "prank_keyboard_curse"],
        });
        suspicionDelta = 1;
        lastAction = `${actor.name} cursed ${target.name}'s keyboard! Their next card costs +1 suspicion ⌨️`;
        break;
      }
      case "prank_sticky_notes": {
        const target = allPlayers.find((p) => p.userId === targetId);
        if (!target) throw new Error("No target selected");
        await ctx.db.patch(target._id, {
          persistentCards: [...target.persistentCards, "prank_sticky_notes"],
        });
        suspicionDelta = 1;
        lastAction = `${actor.name} buried ${target.name} in sticky notes! They skip next draw 📝`;
        break;
      }
      case "prank_fire_alarm": {
        for (const p of activePlayers) {
          if (p.hand.length > 0) {
            await ctx.db.patch(p._id, { hand: p.hand.slice(0, -1) });
          }
        }
        suspicionDelta = 1;
        lastAction = `${actor.name} pulled the false fire alarm! Everyone discards their top card 🚨`;
        break;
      }
      case "prank_screensaver": {
        const target = allPlayers.find((p) => p.userId === targetId);
        if (!target) throw new Error("No target selected");
        await ctx.db.patch(target._id, {
          persistentCards: [...target.persistentCards, "prank_screensaver"],
        });
        suspicionDelta = 1;
        lastAction = `${actor.name} set ${target.name}'s screensaver trap! They draw 2 but can't play them 💻`;
        break;
      }
      case "prank_meeting": {
        suspicionDelta = 1;
        lastAction = `${actor.name} booked a POINTLESS MEETING! Next player skips their turn 📅`;
        break;
      }
      case "prank_printer_jam": {
        await ctx.db.patch(game._id, {
          activeZoneEffects: [...game.activeZoneEffects, "printer_disabled"],
        });
        suspicionDelta = 1;
        lastAction = `${actor.name} jammed the printer! The Printer Zone is disabled 🖨️`;
        break;
      }
      case "prank_whoopee": {
        suspicionDelta = 1;
        cpDelta = baseCP + 2;
        lastAction = `${actor.name} deployed the whoopee cushion! Embarrassing but effective 💨 +2 bonus CP`;
        break;
      }
      case "prank_wifi_off": {
        await ctx.db.patch(game._id, {
          activeZoneEffects: [...game.activeZoneEffects, "wifi_outage"],
        });
        suspicionDelta = 1;
        lastAction = `${actor.name} killed the WiFi! Everyone can only play 1 card per turn 📡`;
        break;
      }
      case "sab_ceo_pants": {
        const ceoPlayers = activePlayers.filter((p) => p.currentZone === "ceo");
        for (const p of ceoPlayers) {
          await ctx.db.patch(p._id, {
            chaosPoints: Math.max(0, p.chaosPoints - 10),
          });
        }
        suspicionDelta = 3;
        lastAction = `${actor.name} stole the CEO's pants! Everyone in the CEO zone loses 10 CP 👔😱`;
        break;
      }
      case "sab_server_room": {
        await ctx.db.patch(game._id, {
          activeZoneEffects: [...game.activeZoneEffects, "server_reversed"],
        });
        suspicionDelta = 2;
        lastAction = `${actor.name} melted down the Server Room! Cards there reflect back for 3 turns 🔥`;
        break;
      }
      case "sab_payroll_bug": {
        const target = allPlayers.find((p) => p.userId === targetId);
        if (!target) throw new Error("No target selected");
        await ctx.db.patch(target._id, {
          chaosPoints: Math.max(0, target.chaosPoints - 15),
        });
        cpDelta = baseCP + 10;
        suspicionDelta = 2;
        lastAction = `${actor.name} planted a payroll bug on ${target.name}! They -15 CP, you +10 💸`;
        break;
      }
      case "sab_board_meeting": {
        const highSusp = [...activePlayers].sort(
          (a, b) => b.suspicionLevel - a.suspicionLevel,
        )[0];
        if (highSusp) {
          await ctx.db.patch(highSusp._id, {
            persistentCards: [...highSusp.persistentCards, "sab_board_frozen"],
          });
        }
        suspicionDelta = 2;
        lastAction = `${actor.name} crashed the Board Meeting! ${highSusp?.name ?? "Someone"} skips 2 turns 🏛️`;
        break;
      }
      case "sab_vending_machine": {
        const target = allPlayers.find((p) => p.userId === targetId);
        if (!target) throw new Error("No target selected");
        await ctx.db.patch(target._id, {
          persistentCards: [...target.persistentCards, "sab_vending_trapped"],
        });
        suspicionDelta = 2;
        lastAction = `${actor.name} trapped ${target.name} in the vending machine! Excuse cards only for 2 turns 🍫`;
        break;
      }
      case "sab_email_blast": {
        const deck = [...game.deck];
        for (const p of activePlayers) {
          const drawn = deck.splice(0, 3);
          await ctx.db.patch(p._id, {
            hand: [...p.hand, ...drawn],
            suspicionLevel: Math.min(10, p.suspicionLevel + 1),
          });
        }
        await ctx.db.patch(game._id, { deck });
        lastAction = `${actor.name} sent Reply-All to the ENTIRE COMPANY! Everyone draws 3 and gets +1 suspicion 📧`;
        break;
      }
      case "sab_fire_sprinkler": {
        await ctx.db.patch(game._id, {
          activeZoneEffects: [...game.activeZoneEffects, "pranks_free"],
        });
        suspicionDelta = 2;
        lastAction = `${actor.name} hacked the sprinklers! All Prank cards cost 0 suspicion this round 💦`;
        break;
      }
      case "sab_badge_lock": {
        const target = allPlayers.find((p) => p.userId === targetId);
        if (!target) throw new Error("No target selected");
        await ctx.db.patch(target._id, {
          persistentCards: [...target.persistentCards, "sab_badge_lock"],
        });
        suspicionDelta = 2;
        lastAction = `${actor.name} revoked ${target.name}'s badge! They can only target office zones 🔒`;
        break;
      }
      case "exc_blame_intern": {
        const target = allPlayers.find((p) => p.userId === targetId);
        if (!target) throw new Error("No target selected");
        await ctx.db.patch(target._id, {
          suspicionLevel: Math.min(10, target.suspicionLevel + 2),
        });
        suspicionDelta = -2;
        lastAction = `${actor.name} blamed the intern! ${target.name} +2 suspicion, ${actor.name} -2 🎓`;
        break;
      }
      case "exc_alibi": {
        suspicionDelta = -1;
        lastAction = `${actor.name} presents an airtight alibi! -1 suspicion 📋`;
        break;
      }
      case "exc_my_dog": {
        await ctx.db.patch(actor._id, {
          suspicionLevel: Math.min(7, actor.suspicionLevel),
        });
        lastAction = `${actor.name}'s dog ate the report! Suspicion capped at 7 🐕`;
        break;
      }
      case "exc_technical": {
        const filtered = game.activeZoneEffects.filter(
          (e) => !e.startsWith("server_") && !e.startsWith("wifi_"),
        );
        await ctx.db.patch(game._id, { activeZoneEffects: filtered });
        suspicionDelta = -1;
        lastAction = `${actor.name} calls it a "technical issue"! Zone effects cancelled 🖥️`;
        break;
      }
      case "exc_remote_work": {
        await ctx.db.patch(actor._id, {
          persistentCards: [...actor.persistentCards, "exc_remote_immune"],
        });
        lastAction = `${actor.name} is Working From Home! Immune to targeting this round 🏠`;
        break;
      }
      case "exc_vacation": {
        suspicionDelta = -3;
        await ctx.db.patch(actor._id, {
          persistentCards: [...actor.persistentCards, "exc_vacation_skip"],
        });
        lastAction = `${actor.name} is on SURPRISE VACATION! -3 suspicion ✈️`;
        break;
      }
      case "exc_wellness": {
        for (const p of activePlayers) {
          await ctx.db.patch(p._id, {
            suspicionLevel: Math.max(0, p.suspicionLevel - 1),
          });
        }
        lastAction = `${actor.name} called Mandatory Wellness Day! All gremlins -1 suspicion 🧘`;
        break;
      }
      case "tool_chaos_meter": {
        await ctx.db.patch(game._id, {
          chainReactionActive: true,
          chainReactionCount: 10,
        });
        lastAction = `${actor.name} deployed the Chaos Amplifier! All CP DOUBLED 📢`;
        break;
      }
      case "tool_secret_camera": {
        await ctx.db.patch(actor._id, {
          persistentCards: [...actor.persistentCards, "tool_secret_camera"],
        });
        lastAction = `${actor.name} installed a secret camera! 📷`;
        break;
      }
      case "tool_coffee_machine": {
        await ctx.db.patch(game._id, {
          activeZoneEffects: [
            ...game.activeZoneEffects,
            "coffee_machine_active",
          ],
        });
        lastAction = `${actor.name} activated the Office Coffee Machine! ☕`;
        break;
      }
      case "tool_emergency_exit": {
        await ctx.db.patch(actor._id, {
          suspicionLevel: Math.min(5, actor.suspicionLevel),
        });
        lastAction = `${actor.name} used the Emergency Exit! Suspicion capped at 5 🚪`;
        break;
      }
      case "tool_janitors_keys": {
        await ctx.db.patch(actor._id, {
          persistentCards: [...actor.persistentCards, "tool_janitors_keys"],
        });
        lastAction = `${actor.name} grabbed the Master Keys! 🗝️`;
        break;
      }
      case "wild_group_vote": {
        cpDelta = baseCP + 20;
        lastAction = `${actor.name} called a GROUP CHAOS VOTE! +20 CP 🗳️`;
        break;
      }
      case "wild_ceo_meltdown": {
        for (const p of activePlayers) {
          await ctx.db.patch(p._id, { suspicionLevel: 5 });
        }
        cpDelta = baseCP + 30;
        lastAction = `CEO MELTDOWN! All suspicion reset to 5. ${actor.name} gets +30 CP 😤`;
        break;
      }
      case "wild_fire_drill": {
        for (const p of activePlayers) {
          if (p.hand.length > 0) {
            await ctx.db.patch(p._id, { hand: p.hand.slice(0, -1) });
          }
        }
        lastAction = `MANDATORY FIRE DRILL! Everyone discards their top card 🔔`;
        break;
      }
      case "wild_team_building": {
        const target = allPlayers.find((p) => p.userId === targetId);
        if (!target) throw new Error("Choose a player to swap with");
        await ctx.db.patch(actor._id, { hand: [...target.hand] });
        await ctx.db.patch(target._id, { hand: [...newHand] });
        lastAction = `TEAM BUILDING EXERCISE! ${actor.name} and ${target.name} swapped hands 🤝`;
        break;
      }
      case "wild_chain_reaction": {
        await ctx.db.patch(game._id, {
          chainReactionActive: true,
          chainReactionCount: 3,
        });
        lastAction = `${actor.name} triggered CHAIN REACTION! Next 3 cards have DOUBLE effects 💥⚡`;
        break;
      }
      default: {
        console.warn("[playCard] unknown cardId:", cardId);
        lastAction = `${actor.name} played an unknown card: ${cardId}`;
      }
    }

    const newSusp = Math.max(
      0,
      Math.min(10, preCardSuspicion + suspicionDelta),
    );
    const newCP = actor.chaosPoints + cpDelta;
    console.log(
      "[playCard] preCardSuspicion:",
      preCardSuspicion,
      "suspicionDelta:",
      suspicionDelta,
      "newSusp:",
      newSusp,
      "cpDelta:",
      cpDelta,
      "newCP:",
      newCP,
    );

    await ctx.db.patch(actor._id, {
      suspicionLevel: newSusp,
      chaosPoints: newCP,
    });

    let chainActive = game.chainReactionActive;
    let chainCount = game.chainReactionCount;
    if (chainActive) {
      chainCount = Math.max(0, chainCount - 1);
      if (chainCount === 0) chainActive = false;
    }

    const nextPlayerIndex =
      (game.currentPlayerIndex + 1) % game.playerOrder.length;
    const nextUserId = game.playerOrder[nextPlayerIndex];
    console.log(
      "[playCard] nextPlayerIndex:",
      nextPlayerIndex,
      "nextUserId:",
      nextUserId,
    );

    if (newSusp >= 10) {
      await ctx.db.patch(actor._id, { isFired: true, persistentCards: [] });
      lastAction += ` 🚨 HR INVESTIGATION: ${actor.name} is FIRED!`;
      console.log("[playCard] FIRED:", actor.name);
    }

    await ctx.db.patch(game._id, {
      discardPile: [...game.discardPile, cardId],
      lastAction,
      currentPlayerIndex: nextPlayerIndex,
      chaosLevel: Math.min(100, game.chaosLevel + 5),
      chainReactionActive: chainActive,
      chainReactionCount: chainCount,
      turnStartedAt: Date.now(),
      actionLog: appendActionLog(game.actionLog, lastAction),
    });

    const updatedActor = await ctx.db.get(actor._id);
    if (updatedActor && updatedActor.chaosPoints >= CHAOS_WIN_THRESHOLD) {
      console.log(
        "[playCard] CHAOS WIN:",
        actor.name,
        "with",
        updatedActor.chaosPoints,
        "CP",
      );
      const winMsg = `🎉 ${actor.name} reached ${CHAOS_WIN_THRESHOLD} Chaos Points! CHAOS VICTORY!`;
      await ctx.db.patch(game._id, {
        status: "finished",
        winnerId: userId,
        winCondition: "chaos",
        lastAction: winMsg,
        actionLog: appendActionLog(game.actionLog, winMsg),
      });
      await ctx.db.patch(roomId, { status: "finished" });
      return;
    }

    const updatedPlayers = await ctx.db
      .query("players")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .collect();
    const stillActive = updatedPlayers.filter((p) => !p.isFired);
    console.log(
      "[playCard] stillActive count:",
      stillActive.length,
      stillActive.map((p) => p.name),
    );

    if (stillActive.length === 1) {
      console.log("[playCard] SURVIVOR WIN:", stillActive[0].name);
      const winMsg = `🏆 ${stillActive[0].name} is the last gremlin standing! SURVIVOR VICTORY!`;
      await ctx.db.patch(game._id, {
        status: "finished",
        winnerId: stillActive[0].userId,
        winCondition: "survivor",
        lastAction: winMsg,
        actionLog: appendActionLog(game.actionLog, winMsg),
      });
      await ctx.db.patch(roomId, { status: "finished" });
      return;
    }

    if (nextUserId.startsWith("bot_")) {
      console.log(
        "[playCard] scheduling bot turn for:",
        nextUserId,
        "in 1500ms",
      );
      await ctx.scheduler.runAfter(1500, internal.game.triggerBotTurn, {
        roomId,
      });
    }
  },
});

// ─── Bot AI ───────────────────────────────────────────────────────────────────

export const triggerBotTurn = internalMutation({
  args: { roomId: v.id("rooms") },
  handler: async (ctx, { roomId }) => {
    console.log("[triggerBotTurn] roomId:", roomId);

    const game = await ctx.db
      .query("games")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .first();
    if (!game || game.status !== "active") {
      console.log("[triggerBotTurn] game not active, aborting");
      return;
    }

    const currentUserId = game.playerOrder[game.currentPlayerIndex];
    if (!currentUserId.startsWith("bot_")) {
      console.log("[triggerBotTurn] not a bot turn, aborting");
      return;
    }

    const bot = await ctx.db
      .query("players")
      .withIndex("by_user_room", (q) =>
        q.eq("userId", currentUserId).eq("roomId", roomId),
      )
      .first();
    if (!bot || bot.isFired) {
      console.log("[triggerBotTurn] bot not found or fired, aborting");
      return;
    }

    const botDecayedSuspicion = Math.max(
      0,
      bot.suspicionLevel - SUSPICION_DECAY,
    );
    if (botDecayedSuspicion !== bot.suspicionLevel) {
      await ctx.db.patch(bot._id, { suspicionLevel: botDecayedSuspicion });
    }

    console.log(
      "[triggerBotTurn] bot:",
      bot.name,
      "suspicion:",
      botDecayedSuspicion,
      "hand:",
      bot.hand,
    );

    const NEEDS_TARGET = new Set([
      "prank_stapler_bomb",
      "prank_keyboard_curse",
      "prank_sticky_notes",
      "prank_screensaver",
      "sab_payroll_bug",
      "sab_vending_machine",
      "sab_badge_lock",
      "exc_blame_intern",
      "wild_team_building",
    ]);
    const NEEDS_ZONE = new Set(["prank_coffee_flood"]);

    const allPlayers = await ctx.db
      .query("players")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .collect();
    const targets = allPlayers.filter(
      (p) => p.userId !== currentUserId && !p.isFired,
    );
    const target = targets[Math.floor(Math.random() * targets.length)];

    const playable = bot.hand.filter((c) =>
      canPlayGremlinCard(
        c,
        botDecayedSuspicion,
        bot.isFired,
        bot.persistentCards,
      ),
    );
    console.log("[triggerBotTurn] playable cards:", playable);

    if (playable.length === 0) {
      console.log("[triggerBotTurn] no playable cards, drawing 2");
      const deck = [...game.deck];
      const drawn = deck.splice(0, 2);
      await ctx.db.patch(bot._id, { hand: [...bot.hand, ...drawn] });
      const action = `🤖 ${bot.name} rummages in the supply closet and draws 2 cards 📦`;
      await ctx.db.patch(game._id, {
        deck,
        lastAction: action,
        currentPlayerIndex:
          (game.currentPlayerIndex + 1) % game.playerOrder.length,
        turnStartedAt: Date.now(),
        actionLog: appendActionLog(game.actionLog, action),
      });
      return;
    }

    let chosen: string;
    if (botDecayedSuspicion >= 7) {
      chosen = playable.find((c) => c.startsWith("exc_")) ?? playable[0];
    } else {
      const targetedSab = playable.find(
        (c) => c.startsWith("sab_") && NEEDS_TARGET.has(c) && target,
      );
      const untargetedSab = playable.find(
        (c) => c.startsWith("sab_") && !NEEDS_TARGET.has(c),
      );
      const prank = playable.find((c) => c.startsWith("prank_"));
      chosen = targetedSab ?? untargetedSab ?? prank ?? playable[0];
    }
    console.log(
      "[triggerBotTurn] chosen card:",
      chosen,
      "target:",
      target?.name ?? "none",
    );

    const cardIdx = bot.hand.indexOf(chosen);
    if (cardIdx === -1) {
      console.warn("[triggerBotTurn] chosen card not in hand, aborting");
      return;
    }
    const newHand = [...bot.hand];
    newHand.splice(cardIdx, 1);

    const needsTarget = NEEDS_TARGET.has(chosen) && target;
    const needsZone = NEEDS_ZONE.has(chosen);
    const targetId = needsTarget ? target.userId : undefined;
    const targetZone = needsZone ? "breakroom" : undefined;

    console.log(
      "[triggerBotTurn] playing",
      chosen,
      "targetId:",
      targetId,
      "targetZone:",
      targetZone,
    );

    const nextPlayerIndex =
      (game.currentPlayerIndex + 1) % game.playerOrder.length;

    let suspicionDelta = 1;
    const multiplier = game.chainReactionActive ? 2 : 1;
    let cpDelta = 5 * multiplier;

    if (needsTarget && target) {
      if (chosen === "prank_stapler_bomb") {
        await ctx.db.patch(target._id, {
          suspicionLevel: Math.min(10, target.suspicionLevel + 2),
        });
      } else if (
        chosen === "prank_keyboard_curse" ||
        chosen === "prank_sticky_notes" ||
        chosen === "prank_screensaver"
      ) {
        await ctx.db.patch(target._id, {
          persistentCards: [...target.persistentCards, chosen],
        });
      } else if (chosen === "sab_payroll_bug") {
        await ctx.db.patch(target._id, {
          chaosPoints: Math.max(0, target.chaosPoints - 15),
        });
        cpDelta += 10;
        suspicionDelta = 2;
      } else if (chosen === "sab_vending_machine") {
        await ctx.db.patch(target._id, {
          persistentCards: [...target.persistentCards, "sab_vending_trapped"],
        });
        suspicionDelta = 2;
      } else if (chosen === "sab_badge_lock") {
        await ctx.db.patch(target._id, {
          persistentCards: [...target.persistentCards, "sab_badge_lock"],
        });
        suspicionDelta = 2;
      } else if (chosen === "exc_blame_intern") {
        await ctx.db.patch(target._id, {
          suspicionLevel: Math.min(10, target.suspicionLevel + 2),
        });
        suspicionDelta = -2;
      } else if (chosen === "wild_team_building") {
        await ctx.db.patch(bot._id, { hand: [...target.hand] });
        await ctx.db.patch(target._id, { hand: newHand });
      }
    }

    if (chosen === "sab_board_meeting") {
      const activePlayers = allPlayers.filter((p) => !p.isFired);
      const highSusp = [...activePlayers].sort(
        (a, b) => b.suspicionLevel - a.suspicionLevel,
      )[0];
      if (highSusp)
        await ctx.db.patch(highSusp._id, {
          persistentCards: [...highSusp.persistentCards, "sab_board_frozen"],
        });
      suspicionDelta = 2;
    } else if (chosen === "sab_email_blast") {
      const activePlayers = allPlayers.filter((p) => !p.isFired);
      const deck = [...game.deck];
      for (const p of activePlayers) {
        const drawn = deck.splice(0, 3);
        await ctx.db.patch(p._id, {
          hand: [...p.hand, ...drawn],
          suspicionLevel: Math.min(10, p.suspicionLevel + 1),
        });
      }
      await ctx.db.patch(game._id, { deck });
    } else if (chosen === "sab_fire_sprinkler") {
      await ctx.db.patch(game._id, {
        activeZoneEffects: [...game.activeZoneEffects, "pranks_free"],
      });
      suspicionDelta = 2;
    } else if (chosen === "wild_ceo_meltdown") {
      const activePlayers = allPlayers.filter((p) => !p.isFired);
      for (const p of activePlayers)
        await ctx.db.patch(p._id, { suspicionLevel: 5 });
      cpDelta += 30;
    } else if (chosen === "wild_chain_reaction") {
      await ctx.db.patch(game._id, {
        chainReactionActive: true,
        chainReactionCount: 3,
      });
    } else if (chosen === "exc_wellness") {
      const activePlayers = allPlayers.filter((p) => !p.isFired);
      for (const p of activePlayers)
        await ctx.db.patch(p._id, {
          suspicionLevel: Math.max(0, p.suspicionLevel - 1),
        });
      suspicionDelta = 0;
    } else if (chosen === "exc_vacation") {
      suspicionDelta = -3;
    } else if (chosen === "exc_alibi") {
      suspicionDelta = -1;
    } else if (chosen === "exc_my_dog" || chosen === "exc_remote_work") {
      suspicionDelta = 0;
    }

    const newSusp = Math.max(
      0,
      Math.min(10, botDecayedSuspicion + suspicionDelta),
    );
    const newCP = bot.chaosPoints + cpDelta;

    await ctx.db.patch(bot._id, {
      hand: chosen === "wild_team_building" ? bot.hand : newHand,
      chaosPoints: newCP,
      suspicionLevel: newSusp,
      ...(newSusp >= 10 ? { isFired: true, persistentCards: [] } : {}),
    });

    const action = `🤖 ${bot.name} played ${CARD_NAMES[chosen] ?? chosen}${target && needsTarget ? ` on ${target.name}` : ""}`;

    await ctx.db.patch(game._id, {
      discardPile: [...game.discardPile, chosen],
      lastAction: action,
      currentPlayerIndex: nextPlayerIndex,
      chaosLevel: Math.min(100, game.chaosLevel + 5),
      turnStartedAt: Date.now(),
      actionLog: appendActionLog(game.actionLog, action),
    });

    if (newCP >= CHAOS_WIN_THRESHOLD) {
      console.log("[triggerBotTurn] BOT CHAOS WIN");
      const winMsg = `🤖 ${bot.name} reached ${CHAOS_WIN_THRESHOLD} Chaos Points! THE BOT WINS. YOU HAVE BEEN OUT-GREMLINED.`;
      await ctx.db.patch(game._id, {
        status: "finished",
        winnerId: currentUserId,
        winCondition: "chaos",
        lastAction: winMsg,
        actionLog: appendActionLog(game.actionLog, winMsg),
      });
      await ctx.db.patch(roomId, { status: "finished" });
      return;
    }

    const updatedPlayers = await ctx.db
      .query("players")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .collect();
    const stillActive = updatedPlayers.filter((p) => !p.isFired);
    console.log(
      "[triggerBotTurn] stillActive:",
      stillActive.map((p) => p.name),
    );

    if (stillActive.length === 1) {
      console.log("[triggerBotTurn] SURVIVOR WIN:", stillActive[0].name);
      const winMsg = `🏆 ${stillActive[0].name} is the last gremlin standing! SURVIVOR VICTORY!`;
      await ctx.db.patch(game._id, {
        status: "finished",
        winnerId: stillActive[0].userId,
        winCondition: "survivor",
        lastAction: winMsg,
        actionLog: appendActionLog(game.actionLog, winMsg),
      });
      await ctx.db.patch(roomId, { status: "finished" });
    }
  },
});
