// "use client";

// import { useMutation } from "convex/react";
// import { api } from "@/convex/_generated/api";
// import { motion, AnimatePresence } from "framer-motion";
// import { useState, useEffect, useRef } from "react";
// import { toast } from "sonner";
// import { GremlinCard, CardBack, parseGremlinCard } from "./GremlinCard";
// import { useRouter } from "next/navigation";
// import {
//   ArrowLeft,
//   Volume2,
//   VolumeX,
//   Zap,
//   ChevronDown,
//   ChevronUp,
// } from "lucide-react";
// import { Id } from "@/convex/_generated/dataModel";
// import { useBackground } from "../context/BackgroundContext";
// import { useSoundManager } from "@/hooks/useSoundManager";
// import { canPlayGremlinCard } from "@/lib/gremlinRules";

// interface Player {
//   _id: Id<"players">;
//   userId: string;
//   name: string;
//   avatarUrl?: string;
//   isBot: boolean;
//   isReady: boolean;
//   isConnected: boolean;
//   hand: string[];
//   seatIndex: number;
//   suspicionLevel: number;
//   chaosPoints: number;
//   isFired: boolean;
//   currentZone: string;
//   persistentCards: string[];
// }

// interface Game {
//   _id: Id<"games">;
//   roomId: Id<"rooms">;
//   deck: string[];
//   discardPile: string[];
//   currentPlayerIndex: number;
//   playerOrder: string[];
//   chaosLevel: number;
//   activeZoneEffects: string[];
//   chainReactionActive: boolean;
//   chainReactionCount: number;
//   lastAction?: string;
//   winnerId?: string;
//   winCondition?: string;
//   status: "active" | "finished";
//   turnStartedAt?: number;
//   actionLog?: string[];
// }

// interface Room {
//   _id: Id<"rooms">;
//   name: string;
//   hostId: string;
//   status: "waiting" | "playing" | "finished";
//   maxPlayers: number;
//   playerIds: string[];
// }

// const OFFICE_ZONES = [
//   {
//     id: "breakroom",
//     label: "☕ Break Room",
//     color: "#f59e0b",
//     glow: "rgba(245,158,11,0.5)",
//   },
//   {
//     id: "server",
//     label: "💻 Server Room",
//     color: "#3b82f6",
//     glow: "rgba(59,130,246,0.5)",
//   },
//   {
//     id: "ceo",
//     label: "👔 CEO's Office",
//     color: "#8b5cf6",
//     glow: "rgba(139,92,246,0.5)",
//   },
//   {
//     id: "printer",
//     label: "🖨️ The Printer",
//     color: "#ef4444",
//     glow: "rgba(239,68,68,0.5)",
//   },
// ];

// // 🆕 Cards that need a zone chosen before they can be played — kept in sync
// // with the cases in convex/game.ts that read `targetZone` (currently just
// // Coffee Flood, but new zone-cards should be added here too).
// const NEEDS_ZONE = new Set(["prank_coffee_flood"]);

// // ─── Sub-components ───────────────────────────────────────────────────────────

// function SuspicionMeter({ level, name }: { level: number; name: string }) {
//   const danger = level >= 8;
//   const warning = level >= 5;
//   return (
//     <div className="flex flex-col items-center gap-1 min-w-0">
//       <span className="text-[9px] text-white/50 truncate max-w-[80px]">
//         {name}
//       </span>
//       <div className="flex gap-[2px]">
//         {Array.from({ length: 10 }).map((_, i) => (
//           <motion.div
//             key={i}
//             className={`w-[6px] h-4 rounded-sm ${i < level ? (danger ? "bg-red-500" : warning ? "bg-yellow-400" : "bg-green-400") : "bg-white/10"}`}
//             animate={i < level && danger ? { opacity: [1, 0.3, 1] } : {}}
//             transition={{ duration: 0.7, repeat: Infinity }}
//           />
//         ))}
//       </div>
//       <span
//         className={`text-[9px] font-bold ${danger ? "text-red-400" : "text-white/50"}`}
//       >
//         {level}/10 {danger ? "🚨" : "🔍"}
//       </span>
//     </div>
//   );
// }

// function ChaosBar({
//   points,
//   name,
//   winThreshold = 60,
// }: {
//   points: number;
//   name: string;
//   winThreshold?: number;
// }) {
//   const pct = Math.min(100, (points / winThreshold) * 100);
//   const nearWin = points >= winThreshold * 0.8;
//   return (
//     <div className="flex flex-col gap-0.5 w-full">
//       <div className="flex justify-between text-[9px] text-white/50">
//         <span className="truncate">{name}</span>
//         <span
//           className={`font-bold ml-1 ${nearWin ? "text-red-400" : "text-yellow-400"}`}
//         >
//           {points}/{winThreshold}CP {nearWin && "🔥"}
//         </span>
//       </div>
//       <div className="w-full bg-white/10 rounded-full h-1.5">
//         <motion.div
//           className={`h-1.5 rounded-full ${nearWin ? "bg-gradient-to-r from-orange-500 to-red-500" : "bg-gradient-to-r from-yellow-400 to-red-500"}`}
//           animate={{ width: `${pct}%` }}
//           transition={{ type: "spring", stiffness: 80 }}
//         />
//       </div>
//     </div>
//   );
// }

// function OfficeZone({
//   zone,
//   hasEffect,
//   // 🆕 true while a zone-needing card is selected/dragged — used to draw
//   // attention to the zones as valid drop/click targets right now
//   isArmed,
//   onDrop,
//   onClick,
// }: {
//   zone: (typeof OFFICE_ZONES)[0];
//   hasEffect: boolean;
//   isArmed: boolean;
//   onDrop: (id: string) => void;
//   onClick: (id: string) => void;
// }) {
//   const [isDragOver, setIsDragOver] = useState(false);
//   return (
//     <motion.div
//       className={`rounded-xl border-2 border-dashed p-2 text-center cursor-pointer transition-all ${
//         isDragOver
//           ? "border-white bg-white/20 scale-105"
//           : isArmed
//             ? "border-white/60 bg-white/10"
//             : "border-white/30 bg-white/5"
//       }`}
//       onDragOver={(e) => {
//         e.preventDefault();
//         setIsDragOver(true);
//       }}
//       onDragLeave={() => setIsDragOver(false)}
//       onDrop={(e) => {
//         e.preventDefault();
//         setIsDragOver(false);
//         onDrop(zone.id);
//       }}
//       onClick={() => onClick(zone.id)}
//       animate={
//         hasEffect
//           ? {
//               boxShadow: [
//                 `0 0 0px ${zone.color}`,
//                 `0 0 20px ${zone.glow}`,
//                 `0 0 0px ${zone.color}`,
//               ],
//             }
//           : isArmed
//             ? { scale: [1, 1.03, 1] }
//             : {}
//       }
//       transition={{ duration: hasEffect ? 2 : 0.8, repeat: Infinity }}
//     >
//       <div className="text-sm font-bold text-white/80">{zone.label}</div>
//       {hasEffect && (
//         <div className="text-[9px] text-yellow-300 font-semibold mt-0.5">
//           ⚡ ACTIVE
//         </div>
//       )}
//     </motion.div>
//   );
// }

// function TargetModal({
//   players,
//   onSelect,
//   onCancel,
// }: {
//   players: Player[];
//   onSelect: (id: string) => void;
//   onCancel: () => void;
// }) {
//   return (
//     <motion.div
//       className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//     >
//       <motion.div
//         className="bg-gray-900 border border-white/20 rounded-2xl p-6 max-w-sm w-full"
//         initial={{ scale: 0.8, y: 20 }}
//         animate={{ scale: 1, y: 0 }}
//       >
//         <h3 className="text-white font-black text-lg mb-1">
//           🎯 Choose Your Target
//         </h3>
//         <p className="text-white/40 text-xs mb-4">Who shall suffer?</p>
//         <div className="flex flex-col gap-2">
//           {players.map((player) => (
//             <motion.button
//               key={player.userId}
//               onClick={() => onSelect(player.userId)}
//               className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-left"
//               whileHover={{ x: 4 }}
//             >
//               <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-xl flex-shrink-0">
//                 🟢
//               </div>
//               <div className="flex-1 min-w-0">
//                 <div className="font-bold text-sm truncate">{player.name}</div>
//                 <div className="text-[10px] text-white/50">
//                   🔍 {player.suspicionLevel}/10 · 💥 {player.chaosPoints}CP
//                 </div>
//               </div>
//             </motion.button>
//           ))}
//         </div>
//         <button
//           onClick={onCancel}
//           className="mt-3 w-full text-white/40 text-sm hover:text-white/60"
//         >
//           Cancel
//         </button>
//       </motion.div>
//     </motion.div>
//   );
// }

// // 🆕 Zone picker — same pattern as TargetModal, for cards that need a zone
// // chosen rather than a player. Opens when a zone-card is clicked instead of
// // dragged, so tapping works as well as drag-and-drop.
// function ZoneModal({
//   onSelect,
//   onCancel,
// }: {
//   onSelect: (zoneId: string) => void;
//   onCancel: () => void;
// }) {
//   return (
//     <motion.div
//       className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//     >
//       <motion.div
//         className="bg-gray-900 border border-white/20 rounded-2xl p-6 max-w-sm w-full"
//         initial={{ scale: 0.8, y: 20 }}
//         animate={{ scale: 1, y: 0 }}
//       >
//         <h3 className="text-white font-black text-lg mb-1">📍 Choose a Zone</h3>
//         <p className="text-white/40 text-xs mb-4">
//           Where should the chaos strike?
//         </p>
//         <div className="grid grid-cols-2 gap-2">
//           {OFFICE_ZONES.map((zone) => (
//             <motion.button
//               key={zone.id}
//               onClick={() => onSelect(zone.id)}
//               className="flex flex-col items-center gap-1 p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-center"
//               whileHover={{ scale: 1.03 }}
//               style={{ boxShadow: `0 0 0px ${zone.color}` }}
//             >
//               <span className="text-sm font-bold">{zone.label}</span>
//             </motion.button>
//           ))}
//         </div>
//         <button
//           onClick={onCancel}
//           className="mt-3 w-full text-white/40 text-sm hover:text-white/60"
//         >
//           Cancel
//         </button>
//       </motion.div>
//     </motion.div>
//   );
// }

// // Turn timer — reads turnStartedAt, counts down from 30s
// function TurnTimer({
//   turnStartedAt,
//   isMyTurn,
// }: {
//   turnStartedAt?: number;
//   isMyTurn: boolean;
// }) {
//   const [secondsLeft, setSecondsLeft] = useState(30);

//   useEffect(() => {
//     if (!turnStartedAt) return;
//     const update = () => {
//       const elapsed = Math.floor((Date.now() - turnStartedAt) / 1000);
//       setSecondsLeft(Math.max(0, 30 - elapsed));
//     };
//     update();
//     const interval = setInterval(update, 500);
//     return () => clearInterval(interval);
//   }, [turnStartedAt]);

//   if (!isMyTurn) return null;

//   const danger = secondsLeft <= 10;
//   const pct = (secondsLeft / 30) * 100;

//   return (
//     <div className="flex items-center gap-2 w-full max-w-xs">
//       <motion.span
//         className={`text-[10px] font-black whitespace-nowrap ${danger ? "text-red-400" : "text-white/50"}`}
//         animate={danger ? { scale: [1, 1.15, 1] } : {}}
//         transition={{ duration: 0.5, repeat: Infinity }}
//       >
//         ⏱️ {secondsLeft}s
//       </motion.span>
//       <div className="flex-1 bg-white/10 rounded-full h-1.5">
//         <motion.div
//           className={`h-1.5 rounded-full transition-colors ${danger ? "bg-red-500" : "bg-green-400"}`}
//           animate={{ width: `${pct}%` }}
//           transition={{ type: "tween", duration: 0.5 }}
//         />
//       </div>
//     </div>
//   );
// }

// // Scrollable action log showing last 10 moves
// function ActionLog({ log }: { log?: string[] }) {
//   const [expanded, setExpanded] = useState(false);
//   const scrollRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (expanded && scrollRef.current) {
//       scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
//     }
//   }, [log, expanded]);

//   if (!log || log.length === 0) return null;

//   const recent = [...log].reverse(); // newest first

//   return (
//     <div className="w-full max-w-sm">
//       <button
//         onClick={() => setExpanded((e) => !e)}
//         className="flex items-center gap-1.5 text-[10px] text-white/30 hover:text-white/60 transition-colors w-full justify-center mb-1"
//       >
//         {expanded ? <ChevronDown size={10} /> : <ChevronUp size={10} />}
//         {expanded ? "Hide" : "Show"} move history ({log.length})
//       </button>

//       <AnimatePresence>
//         {expanded && (
//           <motion.div
//             initial={{ height: 0, opacity: 0 }}
//             animate={{ height: "auto", opacity: 1 }}
//             exit={{ height: 0, opacity: 0 }}
//             transition={{ duration: 0.2 }}
//             className="overflow-hidden"
//           >
//             <div
//               ref={scrollRef}
//               className="max-h-32 overflow-y-auto flex flex-col gap-1 px-2 py-2 rounded-xl bg-black/40 border border-white/10"
//             >
//               {recent.map((entry, i) => (
//                 <motion.div
//                   key={i}
//                   initial={{ opacity: 0, x: -4 }}
//                   animate={{ opacity: 1, x: 0 }}
//                   className={`text-[9px] leading-relaxed px-2 py-1 rounded-lg ${i === 0 ? "text-white/80 bg-white/10" : "text-white/30"}`}
//                 >
//                   {entry}
//                 </motion.div>
//               ))}
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }

// // ─── Main Gameboard ───────────────────────────────────────────────────────────

// export default function GremlinGameboard({
//   room,
//   game,
//   players,
//   currentUserId,
// }: {
//   room: Room;
//   game: Game;
//   players: Player[];
//   currentUserId: string;
// }) {
//   const router = useRouter();
//   const { selected: bg } = useBackground();
//   const { play, setMuted } = useSoundManager();
//   const [muted, setMutedState] = useState(false);
//   const [pendingCard, setPendingCard] = useState<string | null>(null);
//   const [selectedCard, setSelectedCard] = useState<string | null>(null);
//   const [dragCard, setDragCard] = useState<string | null>(null);
//   const [showTargetModal, setShowTargetModal] = useState(false);
//   // 🆕 mirrors showTargetModal, but for the zone picker
//   const [showZoneModal, setShowZoneModal] = useState(false);

//   const playCardMutation = useMutation(api.game.playCard);
//   const drawCardsMutation = useMutation(api.game.drawCards);

//   const me = players.find((p) => p.userId === currentUserId);
//   const currentPlayerUserId = game.playerOrder[game.currentPlayerIndex];
//   const isMyTurn = currentPlayerUserId === currentUserId;
//   const otherPlayers = players.filter((p) => p.userId !== currentUserId);
//   const targetablePlayers = players.filter(
//     (p) => p.userId !== currentUserId && !p.isFired,
//   );
//   const currentPlayer = players.find((p) => p.userId === currentPlayerUserId);

//   const WIN_THRESHOLD = 60;

//   // 🆕 true whenever a zone-card is the one currently selected, dragged, or
//   // awaiting a zone choice — drives the "drop/tap a zone" hint and the
//   // zones' armed glow, so the prompt only shows up when it's actually
//   // relevant instead of being permanent clutter.
//   const isZoneCardArmed =
//     (!!selectedCard && NEEDS_ZONE.has(selectedCard)) ||
//     (!!dragCard && NEEDS_ZONE.has(dragCard)) ||
//     (!!pendingCard && NEEDS_ZONE.has(pendingCard));

//   const toggleMute = () => {
//     const next = !muted;
//     setMutedState(next);
//     setMuted(next);
//   };

//   const NO_TARGET_CARDS = new Set([
//     "prank_coffee_flood",
//     "prank_fire_alarm",
//     "prank_meeting",
//     "prank_printer_jam",
//     "prank_whoopee",
//     "prank_wifi_off",
//     "sab_board_meeting",
//     "sab_fire_sprinkler",
//     "sab_email_blast",
//     "exc_alibi",
//     "exc_my_dog",
//     "exc_technical",
//     "exc_remote_work",
//     "exc_vacation",
//     "exc_wellness",
//     "tool_chaos_meter",
//     "tool_coffee_machine",
//     "tool_emergency_exit",
//     "tool_janitors_keys",
//     "wild_group_vote",
//     "wild_ceo_meltdown",
//     "wild_fire_drill",
//     "wild_chain_reaction",
//   ]);

//   function isCardPlayable(cardId: string): boolean {
//     if (!me) return false;
//     return canPlayGremlinCard(
//       cardId,
//       me.suspicionLevel,
//       me.isFired,
//       me.persistentCards,
//     );
//   }

//   async function handlePlayCard(
//     cardId: string,
//     targetId?: string,
//     targetZone?: string,
//   ) {
//     if (!isMyTurn || !me) return;
//     if (!isCardPlayable(cardId)) {
//       toast.error(
//         "Can't play that card — suspicion too high! Play an Excuse card first 😅",
//       );
//       return;
//     }
//     const { category } = parseGremlinCard(cardId);
//     if (category === "prank") play("cardPrank");
//     else if (category === "sab") play("cardSabotage");
//     else if (category === "exc") play("cardExcuse");
//     else if (category === "tool") play("cardTool");
//     else play("cardWild");
//     try {
//       await playCardMutation({
//         roomId: room._id,
//         userId: currentUserId,
//         cardId,
//         targetId,
//         targetZone,
//       });
//       setSelectedCard(null);
//       setPendingCard(null);
//       setShowTargetModal(false);
//       setShowZoneModal(false);
//     } catch (e: unknown) {
//       toast.error((e as Error).message ?? "Failed to play card");
//     }
//   }

//   function handleCardClick(cardId: string) {
//     if (!isMyTurn || !me || me.isFired) return;
//     if (!isCardPlayable(cardId)) {
//       toast.error(
//         "Can't play that — suspicion too high! Play an Excuse card first 😅",
//       );
//       return;
//     }
//     setSelectedCard(cardId === selectedCard ? null : cardId);
//     // 🆕 zone-needing cards open the zone picker, same pattern as targeting
//     if (NEEDS_ZONE.has(cardId)) {
//       setPendingCard(cardId);
//       setShowZoneModal(true);
//     } else if (!NO_TARGET_CARDS.has(cardId) && targetablePlayers.length > 0) {
//       setPendingCard(cardId);
//       setShowTargetModal(true);
//     } else {
//       handlePlayCard(cardId);
//     }
//   }

//   async function handleDraw() {
//     if (!isMyTurn) return;
//     play("cardDraw");
//     try {
//       await drawCardsMutation({ roomId: room._id, userId: currentUserId });
//     } catch (e: unknown) {
//       toast.error((e as Error).message ?? "Failed to draw");
//     }
//   }

//   if (!me) return null;

//   return (
//     <div
//       className="h-screen flex flex-col overflow-hidden relative"
//       style={{
//         background: bg.src
//           ? `url(${bg.src}) center/cover no-repeat`
//           : "radial-gradient(ellipse at 50% 40%, #0a1a10 0%, #060f09 60%, #030805 100%)",
//       }}
//     >
//       {bg.overlay && (
//         <div
//           className="absolute inset-0 pointer-events-none"
//           style={{ background: bg.overlay }}
//         />
//       )}

//       {game.chainReactionActive && (
//         <motion.div
//           className="absolute inset-0 pointer-events-none z-10"
//           animate={{ opacity: [0, 0.08, 0] }}
//           transition={{ duration: 0.5, repeat: Infinity }}
//           style={{
//             background:
//               "radial-gradient(ellipse at 50% 50%, rgba(239,68,68,0.3), transparent)",
//           }}
//         />
//       )}

//       {/* Header */}
//       <header className="relative z-20 flex items-center justify-between px-3 py-2 border-b border-white/10 bg-black/40 backdrop-blur-sm gap-2">
//         <button
//           onClick={() => router.push("/lobby")}
//           className="p-1.5 rounded-lg border border-white/20 text-white/60 hover:text-white hover:bg-white/10"
//         >
//           <ArrowLeft size={14} />
//         </button>
//         <div className="flex-1 flex flex-col items-center">
//           <span className="text-[10px] text-white/40 uppercase tracking-widest">
//             Now Playing
//           </span>
//           <span className="text-sm font-black text-white truncate">
//             {currentPlayer?.name ?? "?"}&apos;s Turn
//           </span>
//         </div>
//         <div className="flex items-center gap-2">
//           {game.chainReactionActive && (
//             <motion.div
//               className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-900/60 border border-red-500/50 text-red-300 text-[10px] font-bold"
//               animate={{ scale: [1, 1.05, 1] }}
//               transition={{ duration: 0.5, repeat: Infinity }}
//             >
//               <Zap size={10} />
//               CHAIN x{game.chainReactionCount}
//             </motion.div>
//           )}
//           <button
//             onClick={toggleMute}
//             className="p-1.5 rounded-lg border border-white/20 text-white/60 hover:text-white"
//           >
//             {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
//           </button>
//         </div>
//       </header>

//       <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
//         {/* Opponent area */}
//         <div className="flex justify-center gap-4 pt-4 pb-2 px-4 flex-wrap">
//           {otherPlayers.map((p) => (
//             <div
//               key={p.userId}
//               className={`flex flex-col items-center gap-2 ${p.isFired ? "opacity-40" : ""}`}
//             >
//               <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border border-white/20 bg-black/30 text-white">
//                 <span className="truncate max-w-[80px]">
//                   {p.isFired ? "🔥 FIRED" : p.name}
//                 </span>
//               </div>
//               <SuspicionMeter level={p.suspicionLevel} name="" />
//               <ChaosBar
//                 points={p.chaosPoints}
//                 name=""
//                 winThreshold={WIN_THRESHOLD}
//               />
//               <div className="flex items-end" style={{ height: "2.5rem" }}>
//                 {Array.from({ length: Math.min(p.hand.length, 5) }).map(
//                   (_, j, arr) => {
//                     const mid = (arr.length - 1) / 2;
//                     return (
//                       <div
//                         key={j}
//                         className="-ml-2 first:ml-0"
//                         style={{
//                           transform: `rotate(${(j - mid) * 6}deg) translateY(${Math.abs(j - mid) * 2}px)`,
//                           transformOrigin: "bottom center",
//                         }}
//                       >
//                         <CardBack size="sm" />
//                       </div>
//                     );
//                   },
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Centre play area */}
//         <div className="flex-1 flex flex-col items-center justify-center gap-3 px-4">
//           <AnimatePresence mode="wait">
//             <motion.div
//               key={game.lastAction}
//               initial={{ opacity: 0, y: -8 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: 8 }}
//               className="text-xs text-center px-4 py-2 rounded-xl max-w-sm border border-white/15 bg-black/40 backdrop-blur-sm text-white/70"
//             >
//               {game.lastAction ?? "Waiting for chaos..."}
//             </motion.div>
//           </AnimatePresence>

//           {isMyTurn && (
//             <motion.div
//               className="flex items-center gap-2 px-4 py-2 rounded-2xl border text-sm font-bold"
//               style={{
//                 background: "rgba(239,68,68,0.2)",
//                 borderColor: "#ef4444",
//                 color: "#fca5a5",
//                 boxShadow: "0 0 24px rgba(239,68,68,0.4)",
//               }}
//               animate={{ scale: [1, 1.02, 1] }}
//               transition={{ duration: 2, repeat: Infinity }}
//             >
//               <motion.span
//                 animate={{ rotate: [0, -10, 10, 0] }}
//                 transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
//               >
//                 🟢
//               </motion.span>
//               Your turn, Gremlin!
//               <Zap size={14} className="text-red-400" />
//             </motion.div>
//           )}

//           {isMyTurn && me.suspicionLevel >= 9 && (
//             <motion.div
//               className="px-3 py-1.5 rounded-xl bg-red-900/60 border border-red-500/50 text-red-300 text-xs font-bold text-center"
//               animate={{ scale: [1, 1.03, 1] }}
//               transition={{ duration: 0.6, repeat: Infinity }}
//             >
//               🚨 Suspicion critical! You can only play Excuse cards!
//             </motion.div>
//           )}

//           <TurnTimer turnStartedAt={game.turnStartedAt} isMyTurn={isMyTurn} />

//           {/* Office chaos bar */}
//           <div className="flex items-center gap-2 w-full max-w-xs">
//             <span className="text-[10px] text-white/40 uppercase tracking-wider whitespace-nowrap">
//               Office Chaos
//             </span>
//             <div className="flex-1 bg-white/10 rounded-full h-1.5">
//               <motion.div
//                 className="h-1.5 rounded-full bg-gradient-to-r from-green-500 via-yellow-400 to-red-600"
//                 animate={{ width: `${game.chaosLevel}%` }}
//                 transition={{ type: "spring", stiffness: 60 }}
//               />
//             </div>
//             <span className="text-[10px] text-white/40">
//               {game.chaosLevel}%
//             </span>
//           </div>

//           {/* Draw pile + Office zones */}
//           <div className="flex items-center gap-3 w-full max-w-sm">
//             <div className="flex flex-col items-center gap-1">
//               <motion.div
//                 className="relative cursor-pointer"
//                 whileHover={{ scale: 1.08, y: -4 }}
//                 whileTap={{ scale: 0.93 }}
//                 onClick={handleDraw}
//                 style={{
//                   filter: "drop-shadow(0 4px 16px rgba(74,222,128,0.5))",
//                 }}
//               >
//                 <div className="absolute top-[3px] left-[2px] opacity-40">
//                   <CardBack size="lg" />
//                 </div>
//                 <div className="absolute top-[1.5px] left-[1px] opacity-65">
//                   <CardBack size="lg" />
//                 </div>
//                 <CardBack size="lg" />
//               </motion.div>
//               <span className="text-[9px] font-semibold text-white/40 uppercase tracking-wider">
//                 Draw ({game.deck.length})
//               </span>
//             </div>
//             <div className="flex-1 grid grid-cols-2 gap-1.5">
//               {OFFICE_ZONES.map((zone) => (
//                 <OfficeZone
//                   key={zone.id}
//                   zone={zone}
//                   hasEffect={game.activeZoneEffects.some((e) =>
//                     e.includes(zone.id),
//                   )}
//                   isArmed={isZoneCardArmed}
//                   onDrop={(zoneId) => {
//                     if (dragCard && isCardPlayable(dragCard)) {
//                       handlePlayCard(dragCard, undefined, zoneId);
//                       setDragCard(null);
//                     }
//                   }}
//                   onClick={(zoneId) => {
//                     // 🆕 lets a zone be tapped directly too, in case the
//                     // picker modal was dismissed but the card is still
//                     // selected
//                     if (selectedCard && NEEDS_ZONE.has(selectedCard)) {
//                       handlePlayCard(selectedCard, undefined, zoneId);
//                     }
//                   }}
//                 />
//               ))}
//             </div>
//           </div>

//           {/* 🆕 Discoverability hint — only shown while a zone-card is
//               actually armed, so it doesn't clutter the board otherwise */}
//           <AnimatePresence>
//             {isZoneCardArmed && (
//               <motion.p
//                 initial={{ opacity: 0, y: -4 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0 }}
//                 className="text-[10px] text-yellow-300/80 text-center -mt-1"
//               >
//                 📍 Tap a zone above, or drag the card onto one
//               </motion.p>
//             )}
//           </AnimatePresence>

//           <ActionLog log={game.actionLog} />
//         </div>

//         {/* My stats bar */}
//         <div className="px-4 py-2 border-t border-white/10 bg-black/20 flex items-center gap-4">
//           <SuspicionMeter level={me.suspicionLevel} name="You" />
//           <div className="flex-1">
//             <ChaosBar
//               points={me.chaosPoints}
//               name="Your CP"
//               winThreshold={WIN_THRESHOLD}
//             />
//           </div>
//           {me.isFired && (
//             <div className="text-red-400 font-black text-sm">🔥 FIRED</div>
//           )}
//         </div>

//         {/* Hand */}
//         <div
//           className="relative border-t border-white/10 bg-black/50 backdrop-blur-md px-4 pt-3 pb-4"
//           style={{ boxShadow: "0 -8px 32px rgba(0,0,0,0.5)" }}
//         >
//           <div className="flex items-center justify-between mb-3">
//             <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/40">
//               Your Chaos Arsenal ({me.hand.length})
//             </span>
//             {me.hand.length === 1 && !me.isFired && (
//               <motion.div
//                 initial={{ opacity: 0, scale: 0.7 }}
//                 animate={{ opacity: 1, scale: 1 }}
//                 className="px-3 py-1 rounded-full font-black text-xs"
//                 style={{
//                   background:
//                     "linear-gradient(90deg, #ef4444, #f59e0b, #22c55e)",
//                   color: "white",
//                   boxShadow: "0 0 20px rgba(239,68,68,0.6)",
//                 }}
//               >
//                 LAST CARD 🟢
//               </motion.div>
//             )}
//           </div>

//           {me.isFired ? (
//             <div className="text-center py-6 text-red-400 font-black text-lg">
//               🔥 You&apos;ve been FIRED by HR! 🔥
//             </div>
//           ) : (
//             <div className="flex flex-wrap justify-center gap-1.5 max-h-48 overflow-y-auto overflow-x-visible pt-10 pb-1">
//               {me.hand.map((cardId, i) => {
//                 const playable = isMyTurn && isCardPlayable(cardId);
//                 return (
//                   <GremlinCard
//                     key={`${cardId}-${i}`}
//                     cardId={cardId}
//                     size="md"
//                     isPlayable={playable}
//                     isSelected={selectedCard === cardId}
//                     onClick={() => handleCardClick(cardId)}
//                     onDragStart={(id) => setDragCard(id)}
//                     index={i}
//                   />
//                 );
//               })}
//             </div>
//           )}

//           <div className="mt-3 flex justify-center min-h-[32px] items-center">
//             {!isMyTurn && !me.isFired && (
//               <p className="text-xs text-white/30">
//                 Waiting for {currentPlayer?.name ?? "other gremlins"}...
//               </p>
//             )}
//             {isMyTurn && !me.isFired && (
//               <button
//                 onClick={handleDraw}
//                 className="text-xs text-white/40 hover:text-white/70"
//               >
//                 Play a card above, or draw 2 and skip your turn
//               </button>
//             )}
//           </div>
//         </div>
//       </div>

//       <AnimatePresence>
//         {showTargetModal && pendingCard && (
//           <TargetModal
//             players={targetablePlayers}
//             onSelect={(targetId) => handlePlayCard(pendingCard, targetId)}
//             onCancel={() => {
//               setPendingCard(null);
//               setShowTargetModal(false);
//               setSelectedCard(null);
//             }}
//           />
//         )}
//         {showZoneModal && pendingCard && (
//           <ZoneModal
//             onSelect={(zoneId) =>
//               handlePlayCard(pendingCard, undefined, zoneId)
//             }
//             onCancel={() => {
//               setPendingCard(null);
//               setShowZoneModal(false);
//               setSelectedCard(null);
//             }}
//           />
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }

"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { GremlinCard, CardBack, parseGremlinCard } from "./GremlinCard";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Zap,
  ChevronDown,
  ChevronUp,
  MapPin,
} from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { useBackground } from "../context/BackgroundContext";
import { useSoundManager } from "@/hooks/useSoundManager";
import { canPlayGremlinCard } from "@/lib/gremlinRules";

interface Player {
  _id: Id<"players">;
  userId: string;
  name: string;
  avatarUrl?: string;
  isBot: boolean;
  isReady: boolean;
  isConnected: boolean;
  hand: string[];
  seatIndex: number;
  suspicionLevel: number;
  chaosPoints: number;
  isFired: boolean;
  currentZone: string;
  persistentCards: string[];
}

interface Game {
  _id: Id<"games">;
  roomId: Id<"rooms">;
  deck: string[];
  discardPile: string[];
  currentPlayerIndex: number;
  playerOrder: string[];
  chaosLevel: number;
  activeZoneEffects: string[];
  chainReactionActive: boolean;
  chainReactionCount: number;
  lastAction?: string;
  winnerId?: string;
  winCondition?: string;
  status: "active" | "finished";
  turnStartedAt?: number;
  actionLog?: string[];
}

interface Room {
  _id: Id<"rooms">;
  name: string;
  hostId: string;
  status: "waiting" | "playing" | "finished";
  maxPlayers: number;
  playerIds: string[];
}

const OFFICE_ZONES = [
  {
    id: "breakroom",
    label: "☕ Break Room",
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.5)",
    hint: "Coffee & chaos",
  },
  {
    id: "server",
    label: "💻 Server Room",
    color: "#3b82f6",
    glow: "rgba(59,130,246,0.5)",
    hint: "Tech mayhem",
  },
  {
    id: "ceo",
    label: "👔 CEO's Office",
    color: "#8b5cf6",
    glow: "rgba(139,92,246,0.5)",
    hint: "High stakes zone",
  },
  {
    id: "printer",
    label: "🖨️ The Printer",
    color: "#ef4444",
    glow: "rgba(239,68,68,0.5)",
    hint: "Always jammed",
  },
];

// Cards that MUST have a zone selected before they can play
const NEEDS_ZONE = new Set(["prank_coffee_flood"]);

// Cards that don't target a specific player
const NO_TARGET_CARDS = new Set([
  "prank_coffee_flood",
  "prank_fire_alarm",
  "prank_meeting",
  "prank_printer_jam",
  "prank_whoopee",
  "prank_wifi_off",
  "sab_board_meeting",
  "sab_fire_sprinkler",
  "sab_email_blast",
  "exc_alibi",
  "exc_my_dog",
  "exc_technical",
  "exc_remote_work",
  "exc_vacation",
  "exc_wellness",
  "tool_chaos_meter",
  "tool_coffee_machine",
  "tool_emergency_exit",
  "tool_janitors_keys",
  "wild_group_vote",
  "wild_ceo_meltdown",
  "wild_fire_drill",
  "wild_chain_reaction",
]);

// ─── Sub-components ───────────────────────────────────────────────────────────

function SuspicionMeter({ level, name }: { level: number; name: string }) {
  const danger = level >= 8;
  const warning = level >= 5;
  return (
    <div className="flex flex-col items-center gap-1 min-w-0">
      <span className="text-[9px] text-white/50 truncate max-w-[80px]">
        {name}
      </span>
      <div className="flex gap-[2px]">
        {Array.from({ length: 10 }).map((_, i) => (
          <motion.div
            key={i}
            className={`w-[6px] h-4 rounded-sm ${
              i < level
                ? danger
                  ? "bg-red-500"
                  : warning
                    ? "bg-yellow-400"
                    : "bg-green-400"
                : "bg-white/10"
            }`}
            animate={i < level && danger ? { opacity: [1, 0.3, 1] } : {}}
            transition={{ duration: 0.7, repeat: Infinity }}
          />
        ))}
      </div>
      <span
        className={`text-[9px] font-bold ${danger ? "text-red-400" : "text-white/50"}`}
      >
        {level}/10 {danger ? "🚨" : "🔍"}
      </span>
    </div>
  );
}

function ChaosBar({
  points,
  name,
  winThreshold = 60,
}: {
  points: number;
  name: string;
  winThreshold?: number;
}) {
  const pct = Math.min(100, (points / winThreshold) * 100);
  const nearWin = points >= winThreshold * 0.8;
  return (
    <div className="flex flex-col gap-0.5 w-full">
      <div className="flex justify-between text-[9px] text-white/50">
        <span className="truncate">{name}</span>
        <span
          className={`font-bold ml-1 ${nearWin ? "text-red-400" : "text-yellow-400"}`}
        >
          {points}/{winThreshold}CP {nearWin && "🔥"}
        </span>
      </div>
      <div className="w-full bg-white/10 rounded-full h-1.5">
        <motion.div
          className={`h-1.5 rounded-full ${nearWin ? "bg-gradient-to-r from-orange-500 to-red-500" : "bg-gradient-to-r from-yellow-400 to-red-500"}`}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 80 }}
        />
      </div>
    </div>
  );
}

// ─── OfficeZone ───────────────────────────────────────────────────────────────
// Zones are always clickable/droppable.
// isArmed   = a card is selected/dragged and NEEDS a zone (must pick one)
// isSelected = this zone has been clicked/tapped and is the current target
// isDragOver = a card is being dragged directly over this zone
function OfficeZone({
  zone,
  hasEffect,
  isArmed,
  isSelected,
  onDrop,
  onClick,
}: {
  zone: (typeof OFFICE_ZONES)[0];
  hasEffect: boolean;
  isArmed: boolean;
  isSelected: boolean;
  onDrop: (id: string) => void;
  onClick: (id: string) => void;
}) {
  const [isDragOver, setIsDragOver] = useState(false);

  // Visual state priority: dragOver > selected > armed > hasEffect > idle
  const borderClass = isDragOver
    ? "border-white border-solid"
    : isSelected
      ? "border-solid"
      : isArmed
        ? "border-dashed border-white/70"
        : "border-dashed border-white/30";

  const bgClass = isDragOver
    ? "bg-white/25"
    : isSelected
      ? "bg-white/15"
      : isArmed
        ? "bg-white/8"
        : "bg-white/5";

  return (
    <motion.div
      className={`rounded-xl border-2 p-2 text-center cursor-pointer transition-all select-none ${borderClass} ${bgClass}`}
      style={
        isSelected
          ? {
              borderColor: zone.color,
              boxShadow: `0 0 16px ${zone.glow}, inset 0 0 8px ${zone.glow}`,
            }
          : isDragOver
            ? { boxShadow: `0 0 20px ${zone.glow}` }
            : {}
      }
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        onDrop(zone.id);
      }}
      onClick={() => onClick(zone.id)}
      animate={
        hasEffect
          ? {
              boxShadow: [
                `0 0 0px ${zone.color}`,
                `0 0 20px ${zone.glow}`,
                `0 0 0px ${zone.color}`,
              ],
            }
          : isArmed && !isSelected
            ? { scale: [1, 1.03, 1] }
            : {}
      }
      transition={{ duration: hasEffect ? 2 : 0.8, repeat: Infinity }}
      whileTap={{ scale: 0.96 }}
    >
      <div className="text-sm font-bold text-white/90 leading-tight">
        {zone.label}
      </div>
      <div className="text-[8px] text-white/35 mt-0.5">{zone.hint}</div>
      {isSelected && (
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-[9px] font-black mt-0.5"
          style={{ color: zone.color }}
        >
          ✓ TARGETED
        </motion.div>
      )}
      {!isSelected && hasEffect && (
        <div className="text-[9px] text-yellow-300 font-semibold mt-0.5">
          ⚡ ACTIVE
        </div>
      )}
    </motion.div>
  );
}

function TargetModal({
  players,
  onSelect,
  onCancel,
}: {
  players: Player[];
  onSelect: (id: string) => void;
  onCancel: () => void;
}) {
  return (
    <motion.div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-gray-900 border border-white/20 rounded-2xl p-6 max-w-sm w-full"
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
      >
        <h3 className="text-white font-black text-lg mb-1">
          🎯 Choose Your Target
        </h3>
        <p className="text-white/40 text-xs mb-4">Who shall suffer?</p>
        <div className="flex flex-col gap-2">
          {players.map((player) => (
            <motion.button
              key={player.userId}
              onClick={() => onSelect(player.userId)}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-left"
              whileHover={{ x: 4 }}
            >
              <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-xl flex-shrink-0">
                🟢
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm truncate">{player.name}</div>
                <div className="text-[10px] text-white/50">
                  🔍 {player.suspicionLevel}/10 · 💥 {player.chaosPoints}CP
                </div>
              </div>
            </motion.button>
          ))}
        </div>
        <button
          onClick={onCancel}
          className="mt-3 w-full text-white/40 text-sm hover:text-white/60"
        >
          Cancel
        </button>
      </motion.div>
    </motion.div>
  );
}

// Zone picker modal — fallback if user clicks a zone-needing card without dragging
function ZoneModal({
  onSelect,
  onCancel,
}: {
  onSelect: (zoneId: string) => void;
  onCancel: () => void;
}) {
  return (
    <motion.div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-gray-900 border border-white/20 rounded-2xl p-6 max-w-sm w-full"
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
      >
        <h3 className="text-white font-black text-lg mb-1">📍 Choose a Zone</h3>
        <p className="text-white/40 text-xs mb-4">
          Where should the chaos strike?
        </p>
        <div className="grid grid-cols-2 gap-2">
          {OFFICE_ZONES.map((zone) => (
            <motion.button
              key={zone.id}
              onClick={() => onSelect(zone.id)}
              className="flex flex-col items-center gap-1 p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-center"
              whileHover={{ scale: 1.03 }}
              style={{ boxShadow: `0 0 0px ${zone.color}` }}
            >
              <span className="text-sm font-bold">{zone.label}</span>
              <span className="text-[9px] text-white/40">{zone.hint}</span>
            </motion.button>
          ))}
        </div>
        <button
          onClick={onCancel}
          className="mt-3 w-full text-white/40 text-sm hover:text-white/60"
        >
          Cancel
        </button>
      </motion.div>
    </motion.div>
  );
}

// Turn timer — counts down from 30s
function TurnTimer({
  turnStartedAt,
  isMyTurn,
}: {
  turnStartedAt?: number;
  isMyTurn: boolean;
}) {
  const [secondsLeft, setSecondsLeft] = useState(30);
  useEffect(() => {
    if (!turnStartedAt) return;
    const update = () => {
      const elapsed = Math.floor((Date.now() - turnStartedAt) / 1000);
      setSecondsLeft(Math.max(0, 30 - elapsed));
    };
    update();
    const interval = setInterval(update, 500);
    return () => clearInterval(interval);
  }, [turnStartedAt]);
  if (!isMyTurn) return null;
  const danger = secondsLeft <= 10;
  const pct = (secondsLeft / 30) * 100;
  return (
    <div className="flex items-center gap-2 w-full max-w-xs">
      <motion.span
        className={`text-[10px] font-black whitespace-nowrap ${danger ? "text-red-400" : "text-white/50"}`}
        animate={danger ? { scale: [1, 1.15, 1] } : {}}
        transition={{ duration: 0.5, repeat: Infinity }}
      >
        ⏱️ {secondsLeft}s
      </motion.span>
      <div className="flex-1 bg-white/10 rounded-full h-1.5">
        <motion.div
          className={`h-1.5 rounded-full transition-colors ${danger ? "bg-red-500" : "bg-green-400"}`}
          animate={{ width: `${pct}%` }}
          transition={{ type: "tween", duration: 0.5 }}
        />
      </div>
    </div>
  );
}

// Scrollable action log showing last 10 moves
function ActionLog({ log }: { log?: string[] }) {
  const [expanded, setExpanded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (expanded && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [log, expanded]);
  if (!log || log.length === 0) return null;
  const recent = [...log].reverse();
  return (
    <div className="w-full max-w-sm">
      <button
        onClick={() => setExpanded((e) => !e)}
        className="flex items-center gap-1.5 text-[10px] text-white/30 hover:text-white/60 transition-colors w-full justify-center mb-1"
      >
        {expanded ? <ChevronDown size={10} /> : <ChevronUp size={10} />}
        {expanded ? "Hide" : "Show"} move history ({log.length})
      </button>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div
              ref={scrollRef}
              className="max-h-32 overflow-y-auto flex flex-col gap-1 px-2 py-2 rounded-xl bg-black/40 border border-white/10"
            >
              {recent.map((entry, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`text-[9px] leading-relaxed px-2 py-1 rounded-lg ${i === 0 ? "text-white/80 bg-white/10" : "text-white/30"}`}
                >
                  {entry}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Zone targeting instruction banner ───────────────────────────────────────
// Shows whenever a card is selected or dragged, reminding the player to pick a zone.
function ZoneTargetBanner({
  selectedZone,
  isArmed,
  cardNeedsZone,
}: {
  selectedZone: string | null;
  isArmed: boolean;
  cardNeedsZone: boolean;
}) {
  const zone = OFFICE_ZONES.find((z) => z.id === selectedZone);

  if (!isArmed && !selectedZone) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold w-full max-w-sm justify-center ${
          selectedZone
            ? "bg-green-900/50 border border-green-500/50 text-green-300"
            : cardNeedsZone
              ? "bg-orange-900/50 border border-orange-500/50 text-orange-300"
              : "bg-blue-900/40 border border-blue-400/30 text-blue-200"
        }`}
      >
        <MapPin size={12} />
        {selectedZone && zone ? (
          <>
            Targeting <span className="font-black">{zone.label}</span> — tap
            Play or drag your card onto it
          </>
        ) : cardNeedsZone ? (
          <>⚠️ This card needs a zone — tap one below to target it</>
        ) : (
          <>
            Optional: tap a zone below to send your card there, or just play it
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Main Gameboard ───────────────────────────────────────────────────────────

export default function GremlinGameboard({
  room,
  game,
  players,
  currentUserId,
}: {
  room: Room;
  game: Game;
  players: Player[];
  currentUserId: string;
}) {
  const router = useRouter();
  const { selected: bg } = useBackground();
  const { play, setMuted } = useSoundManager();
  const [muted, setMutedState] = useState(false);
  const [pendingCard, setPendingCard] = useState<string | null>(null);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [dragCard, setDragCard] = useState<string | null>(null);
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [showZoneModal, setShowZoneModal] = useState(false);

  // 🆕 The currently highlighted zone — set by clicking a zone tile.
  // When a card is played, this zone is used as targetZone if the card needs one.
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  const playCardMutation = useMutation(api.game.playCard);
  const drawCardsMutation = useMutation(api.game.drawCards);

  const me = players.find((p) => p.userId === currentUserId);
  const currentPlayerUserId = game.playerOrder[game.currentPlayerIndex];
  const isMyTurn = currentPlayerUserId === currentUserId;
  const otherPlayers = players.filter((p) => p.userId !== currentUserId);
  const targetablePlayers = players.filter(
    (p) => p.userId !== currentUserId && !p.isFired,
  );
  const currentPlayer = players.find((p) => p.userId === currentPlayerUserId);
  const WIN_THRESHOLD = 60;

  // The active card (selected or being dragged)
  const activeCard = selectedCard ?? dragCard ?? pendingCard;

  // True when a zone-needing card is armed — zones glow and instruct user to pick
  const isZoneCardArmed =
    (!!selectedCard && NEEDS_ZONE.has(selectedCard)) ||
    (!!dragCard && NEEDS_ZONE.has(dragCard)) ||
    (!!pendingCard && NEEDS_ZONE.has(pendingCard));

  // True when ANY card is selected/dragged — zones become interactive targets
  const isAnyCardArmed = !!activeCard;

  const cardNeedsZone = !!activeCard && NEEDS_ZONE.has(activeCard);

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    setMuted(next);
  };

  function isCardPlayable(cardId: string): boolean {
    if (!me) return false;
    return canPlayGremlinCard(
      cardId,
      me.suspicionLevel,
      me.isFired,
      me.persistentCards,
    );
  }

  async function handlePlayCard(
    cardId: string,
    targetId?: string,
    targetZone?: string,
  ) {
    if (!isMyTurn || !me) return;
    if (!isCardPlayable(cardId)) {
      toast.error(
        "Can't play that card — suspicion too high! Play an Excuse card first 😅",
      );
      return;
    }
    // Use explicitly passed zone, or the clicked zone, or undefined
    const zoneToUse = targetZone ?? selectedZone ?? undefined;

    // If this card needs a zone and none is set, block and instruct
    if (NEEDS_ZONE.has(cardId) && !zoneToUse) {
      toast.error(
        "📍 This card needs a zone! Tap Break Room, Server Room, CEO's Office, or The Printer first.",
      );
      setPendingCard(cardId);
      return;
    }

    const { category } = parseGremlinCard(cardId);
    if (category === "prank") play("cardPrank");
    else if (category === "sab") play("cardSabotage");
    else if (category === "exc") play("cardExcuse");
    else if (category === "tool") play("cardTool");
    else play("cardWild");

    try {
      await playCardMutation({
        roomId: room._id,
        userId: currentUserId,
        cardId,
        targetId,
        targetZone: zoneToUse,
      });
      setSelectedCard(null);
      setPendingCard(null);
      setSelectedZone(null);
      setShowTargetModal(false);
      setShowZoneModal(false);
    } catch (e: unknown) {
      toast.error((e as Error).message ?? "Failed to play card");
    }
  }

  function handleCardClick(cardId: string) {
    if (!isMyTurn || !me || me.isFired) return;
    if (!isCardPlayable(cardId)) {
      toast.error(
        "Can't play that — suspicion too high! Play an Excuse card first 😅",
      );
      return;
    }
    // Deselect if same card tapped again
    if (cardId === selectedCard) {
      setSelectedCard(null);
      setPendingCard(null);
      return;
    }
    setSelectedCard(cardId);

    if (NEEDS_ZONE.has(cardId)) {
      // If a zone is already selected, prompt to play; otherwise ask to pick zone
      if (selectedZone) {
        handlePlayCard(cardId, undefined, selectedZone);
      } else {
        setPendingCard(cardId);
        // Show a brief toast guiding them instead of immediately opening a modal
        toast.info("📍 Now tap a zone above to unleash the chaos!", {
          duration: 2500,
        });
      }
    } else if (!NO_TARGET_CARDS.has(cardId) && targetablePlayers.length > 0) {
      // If zone is pre-selected, pass it along; open target picker
      setPendingCard(cardId);
      setShowTargetModal(true);
    } else {
      // Play immediately, with zone if pre-selected
      handlePlayCard(cardId);
    }
  }

  // 🆕 Clicking a zone tile:
  // - If a card is pending that needs a zone → play it immediately
  // - If a card is selected → play it to that zone
  // - Otherwise → select the zone as the intended target for the next play
  function handleZoneClick(zoneId: string) {
    if (!isMyTurn) {
      // Even when not your turn, show which zone is which via a brief toast
      const zone = OFFICE_ZONES.find((z) => z.id === zoneId);
      toast.info(`${zone?.label} — ${zone?.hint}`, { duration: 1500 });
      return;
    }

    // If there's a selected card that needs a zone
    if (selectedCard && NEEDS_ZONE.has(selectedCard)) {
      handlePlayCard(selectedCard, undefined, zoneId);
      return;
    }

    // If there's a pending card (from modal path) that needs a zone
    if (pendingCard && NEEDS_ZONE.has(pendingCard)) {
      handlePlayCard(pendingCard, undefined, zoneId);
      return;
    }

    // If there's a selected card (no zone required) — play it to the zone
    if (selectedCard && isCardPlayable(selectedCard)) {
      setSelectedZone(zoneId);
      handlePlayCard(selectedCard, undefined, zoneId);
      return;
    }

    // No card selected — just set this zone as the intended target, or deselect
    setSelectedZone(zoneId === selectedZone ? null : zoneId);
  }

  // Drop a dragged card onto a zone
  function handleZoneDrop(zoneId: string) {
    if (dragCard && isCardPlayable(dragCard)) {
      handlePlayCard(dragCard, undefined, zoneId);
      setDragCard(null);
    }
  }

  async function handleDraw() {
    if (!isMyTurn) return;
    play("cardDraw");
    try {
      await drawCardsMutation({ roomId: room._id, userId: currentUserId });
    } catch (e: unknown) {
      toast.error((e as Error).message ?? "Failed to draw");
    }
  }

  if (!me) return null;

  return (
    <div
      className="h-screen flex flex-col overflow-hidden relative"
      style={{
        background: bg.src
          ? `url(${bg.src}) center/cover no-repeat`
          : "radial-gradient(ellipse at 50% 40%, #0a1a10 0%, #060f09 60%, #030805 100%)",
      }}
    >
      {bg.overlay && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: bg.overlay }}
        />
      )}
      {game.chainReactionActive && (
        <motion.div
          className="absolute inset-0 pointer-events-none z-10"
          animate={{ opacity: [0, 0.08, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(239,68,68,0.3), transparent)",
          }}
        />
      )}

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between px-3 py-2 border-b border-white/10 bg-black/40 backdrop-blur-sm gap-2">
        <button
          onClick={() => router.push("/lobby")}
          className="p-1.5 rounded-lg border border-white/20 text-white/60 hover:text-white hover:bg-white/10"
        >
          <ArrowLeft size={14} />
        </button>
        <div className="flex-1 flex flex-col items-center">
          <span className="text-[10px] text-white/40 uppercase tracking-widest">
            Now Playing
          </span>
          <span className="text-sm font-black text-white truncate">
            {currentPlayer?.name ?? "?"}&apos;s Turn
          </span>
        </div>
        <div className="flex items-center gap-2">
          {game.chainReactionActive && (
            <motion.div
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-900/60 border border-red-500/50 text-red-300 text-[10px] font-bold"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              <Zap size={10} />
              CHAIN x{game.chainReactionCount}
            </motion.div>
          )}
          <button
            onClick={toggleMute}
            className="p-1.5 rounded-lg border border-white/20 text-white/60 hover:text-white"
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
        {/* Opponent area */}
        <div className="flex justify-center gap-4 pt-4 pb-2 px-4 flex-wrap">
          {otherPlayers.map((p) => (
            <div
              key={p.userId}
              className={`flex flex-col items-center gap-2 ${p.isFired ? "opacity-40" : ""}`}
            >
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border border-white/20 bg-black/30 text-white">
                <span className="truncate max-w-[80px]">
                  {p.isFired ? "🔥 FIRED" : p.name}
                </span>
              </div>
              <SuspicionMeter level={p.suspicionLevel} name="" />
              <ChaosBar
                points={p.chaosPoints}
                name=""
                winThreshold={WIN_THRESHOLD}
              />
              <div className="flex items-end" style={{ height: "2.5rem" }}>
                {Array.from({ length: Math.min(p.hand.length, 5) }).map(
                  (_, j, arr) => {
                    const mid = (arr.length - 1) / 2;
                    return (
                      <div
                        key={j}
                        className="-ml-2 first:ml-0"
                        style={{
                          transform: `rotate(${(j - mid) * 6}deg) translateY(${Math.abs(j - mid) * 2}px)`,
                          transformOrigin: "bottom center",
                        }}
                      >
                        <CardBack size="sm" />
                      </div>
                    );
                  },
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Centre play area */}
        <div className="flex-1 flex flex-col items-center justify-center gap-3 px-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={game.lastAction}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="text-xs text-center px-4 py-2 rounded-xl max-w-sm border border-white/15 bg-black/40 backdrop-blur-sm text-white/70"
            >
              {game.lastAction ?? "Waiting for chaos..."}
            </motion.div>
          </AnimatePresence>

          {isMyTurn && (
            <motion.div
              className="flex items-center gap-2 px-4 py-2 rounded-2xl border text-sm font-bold"
              style={{
                background: "rgba(239,68,68,0.2)",
                borderColor: "#ef4444",
                color: "#fca5a5",
                boxShadow: "0 0 24px rgba(239,68,68,0.4)",
              }}
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <motion.span
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
              >
                🟢
              </motion.span>
              Your turn, Gremlin!
              <Zap size={14} className="text-red-400" />
            </motion.div>
          )}

          {isMyTurn && me.suspicionLevel >= 9 && (
            <motion.div
              className="px-3 py-1.5 rounded-xl bg-red-900/60 border border-red-500/50 text-red-300 text-xs font-bold text-center"
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ duration: 0.6, repeat: Infinity }}
            >
              🚨 Suspicion critical! You can only play Excuse cards!
            </motion.div>
          )}

          <TurnTimer turnStartedAt={game.turnStartedAt} isMyTurn={isMyTurn} />

          {/* Office chaos bar */}
          <div className="flex items-center gap-2 w-full max-w-xs">
            <span className="text-[10px] text-white/40 uppercase tracking-wider whitespace-nowrap">
              Office Chaos
            </span>
            <div className="flex-1 bg-white/10 rounded-full h-1.5">
              <motion.div
                className="h-1.5 rounded-full bg-gradient-to-r from-green-500 via-yellow-400 to-red-600"
                animate={{ width: `${game.chaosLevel}%` }}
                transition={{ type: "spring", stiffness: 60 }}
              />
            </div>
            <span className="text-[10px] text-white/40">
              {game.chaosLevel}%
            </span>
          </div>

          {/* 🆕 Zone targeting instruction banner */}
          <ZoneTargetBanner
            selectedZone={selectedZone}
            isArmed={isAnyCardArmed}
            cardNeedsZone={cardNeedsZone}
          />

          {/* Draw pile + Office zones */}
          <div className="flex items-start gap-3 w-full max-w-sm">
            {/* Draw pile */}
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <motion.div
                className="relative cursor-pointer"
                whileHover={{ scale: 1.08, y: -4 }}
                whileTap={{ scale: 0.93 }}
                onClick={handleDraw}
                style={{
                  filter: "drop-shadow(0 4px 16px rgba(74,222,128,0.5))",
                }}
              >
                <div className="absolute top-[3px] left-[2px] opacity-40">
                  <CardBack size="lg" />
                </div>
                <div className="absolute top-[1.5px] left-[1px] opacity-65">
                  <CardBack size="lg" />
                </div>
                <CardBack size="lg" />
              </motion.div>
              <span className="text-[9px] font-semibold text-white/40 uppercase tracking-wider">
                Draw ({game.deck.length})
              </span>
            </div>

            {/* Office zones — always show, always clickable */}
            <div className="flex-1 flex flex-col gap-1.5">
              {/* 🆕 Section label with instructions */}
              <div className="flex items-center gap-1.5 mb-0.5">
                <MapPin size={10} className="text-white/40 flex-shrink-0" />
                <span className="text-[9px] uppercase tracking-wider text-white/40 font-bold">
                  {isMyTurn
                    ? selectedZone
                      ? "Zone targeted — play your card!"
                      : isAnyCardArmed
                        ? cardNeedsZone
                          ? "Tap a zone to target it ↓"
                          : "Tap a zone to send the card there ↓"
                        : "Tap a zone to pre-select your target"
                    : "Office Zones"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {OFFICE_ZONES.map((zone) => (
                  <OfficeZone
                    key={zone.id}
                    zone={zone}
                    hasEffect={game.activeZoneEffects.some((e) =>
                      e.includes(zone.id),
                    )}
                    isArmed={isAnyCardArmed}
                    isSelected={selectedZone === zone.id}
                    onDrop={handleZoneDrop}
                    onClick={handleZoneClick}
                  />
                ))}
              </div>
              {/* 🆕 Deselect zone hint */}
              {selectedZone && isMyTurn && (
                <button
                  onClick={() => setSelectedZone(null)}
                  className="text-[9px] text-white/30 hover:text-white/60 text-center mt-0.5"
                >
                  ✕ Clear zone target
                </button>
              )}
            </div>
          </div>

          <ActionLog log={game.actionLog} />
        </div>

        {/* My stats bar */}
        <div className="px-4 py-2 border-t border-white/10 bg-black/20 flex items-center gap-4">
          <SuspicionMeter level={me.suspicionLevel} name="You" />
          <div className="flex-1">
            <ChaosBar
              points={me.chaosPoints}
              name="Your CP"
              winThreshold={WIN_THRESHOLD}
            />
          </div>
          {me.isFired && (
            <div className="text-red-400 font-black text-sm">🔥 FIRED</div>
          )}
        </div>

        {/* Hand */}
        <div
          className="relative border-t border-white/10 bg-black/50 backdrop-blur-md px-4 pt-3 pb-4"
          style={{ boxShadow: "0 -8px 32px rgba(0,0,0,0.5)" }}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/40">
              Your Chaos Arsenal ({me.hand.length})
            </span>
            {me.hand.length === 1 && !me.isFired && (
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                className="px-3 py-1 rounded-full font-black text-xs"
                style={{
                  background:
                    "linear-gradient(90deg, #ef4444, #f59e0b, #22c55e)",
                  color: "white",
                  boxShadow: "0 0 20px rgba(239,68,68,0.6)",
                }}
              >
                LAST CARD 🟢
              </motion.div>
            )}
          </div>

          {/* 🆕 How-to-play hint beneath the header */}
          {isMyTurn && !me.isFired && (
            <p className="text-[9px] text-white/25 mb-2 text-center leading-relaxed">
              Tap a card to play it · Tap a zone first to pre-target it · Drag a
              card onto a zone
            </p>
          )}

          {me.isFired ? (
            <div className="text-center py-6 text-red-400 font-black text-lg">
              🔥 You&apos;ve been FIRED by HR! 🔥
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-1.5 max-h-48 overflow-y-auto overflow-x-visible pt-10 pb-1">
              {me.hand.map((cardId, i) => {
                const playable = isMyTurn && isCardPlayable(cardId);
                return (
                  <GremlinCard
                    key={`${cardId}-${i}`}
                    cardId={cardId}
                    size="md"
                    isPlayable={playable}
                    isSelected={selectedCard === cardId}
                    onClick={() => handleCardClick(cardId)}
                    onDragStart={(id) => setDragCard(id)}
                    index={i}
                  />
                );
              })}
            </div>
          )}

          <div className="mt-3 flex justify-center min-h-[32px] items-center">
            {!isMyTurn && !me.isFired && (
              <p className="text-xs text-white/30">
                Waiting for {currentPlayer?.name ?? "other gremlins"}...
              </p>
            )}
            {isMyTurn && !me.isFired && (
              <button
                onClick={handleDraw}
                className="text-xs text-white/40 hover:text-white/70"
              >
                Play a card above, or draw 2 and end your turn
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showTargetModal && pendingCard && (
          <TargetModal
            players={targetablePlayers}
            onSelect={(targetId) =>
              handlePlayCard(pendingCard, targetId, selectedZone ?? undefined)
            }
            onCancel={() => {
              setPendingCard(null);
              setShowTargetModal(false);
              setSelectedCard(null);
            }}
          />
        )}
        {showZoneModal && pendingCard && (
          <ZoneModal
            onSelect={(zoneId) =>
              handlePlayCard(pendingCard, undefined, zoneId)
            }
            onCancel={() => {
              setPendingCard(null);
              setShowZoneModal(false);
              setSelectedCard(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
