// "use client";

// import { motion, AnimatePresence } from "framer-motion";
// import { cn } from "@/lib/utils";
// import { useState } from "react";

// export function parseGremlinCard(cardId: string): {
//   category: string;
//   name: string;
// } {
//   const idx = cardId.indexOf("_");
//   if (idx === -1) return { category: "wild", name: cardId };
//   return { category: cardId.slice(0, idx), name: cardId.slice(idx + 1) };
// }

// const CATEGORY_STYLES: Record<
//   string,
//   {
//     bg: string;
//     glow: string;
//     glowColor: string;
//     innerBorder: string;
//     emoji: string;
//     label: string;
//   }
// > = {
//   prank: {
//     bg: "radial-gradient(ellipse at 38% 32%, #fef08a 0%, #facc15 28%, #eab308 55%, #a16207 80%, #422006 100%)",
//     glow: "rgba(234,179,8,0.75)",
//     glowColor: "#eab308",
//     innerBorder: "rgba(254,249,195,0.4)",
//     emoji: "🃏",
//     label: "PRANK",
//   },
//   sab: {
//     bg: "radial-gradient(ellipse at 38% 32%, #fca5a5 0%, #ef4444 28%, #dc2626 55%, #991b1b 80%, #450a0a 100%)",
//     glow: "rgba(239,68,68,0.8)",
//     glowColor: "#ef4444",
//     innerBorder: "rgba(254,202,202,0.35)",
//     emoji: "💣",
//     label: "SABOTAGE",
//   },
//   exc: {
//     bg: "radial-gradient(ellipse at 38% 32%, #bbf7d0 0%, #22c55e 28%, #16a34a 55%, #166534 80%, #052e16 100%)",
//     glow: "rgba(34,197,94,0.75)",
//     glowColor: "#22c55e",
//     innerBorder: "rgba(187,247,208,0.35)",
//     emoji: "😅",
//     label: "EXCUSE",
//   },
//   tool: {
//     bg: "radial-gradient(ellipse at 38% 32%, #bfdbfe 0%, #3b82f6 28%, #2563eb 55%, #1e40af 80%, #172554 100%)",
//     glow: "rgba(59,130,246,0.75)",
//     glowColor: "#3b82f6",
//     innerBorder: "rgba(191,219,254,0.35)",
//     emoji: "🔧",
//     label: "TOOL",
//   },
//   wild: {
//     bg: "radial-gradient(ellipse at 38% 32%, #f0abfc 0%, #a855f7 28%, #7c3aed 55%, #4338ca 78%, #1e1b4b 100%)",
//     glow: "rgba(168,85,247,0.8)",
//     glowColor: "#a855f7",
//     innerBorder: "rgba(245,208,254,0.35)",
//     emoji: "🌪️",
//     label: "WILD",
//   },
// };

// const CARD_DISPLAY_NAMES: Record<string, string> = {
//   prank_stapler_bomb: "Stapler Bomb",
//   prank_coffee_flood: "Coffee Flood",
//   prank_keyboard_curse: "Keyboard Curse",
//   prank_sticky_notes: "Sticky Notes",
//   prank_fire_alarm: "Fire Alarm",
//   prank_screensaver: "Screensaver Trap",
//   prank_meeting: "Pointless Meeting",
//   prank_printer_jam: "Printer Jam",
//   prank_whoopee: "Whoopee Cushion",
//   prank_wifi_off: "WiFi Outage",
//   sab_ceo_pants: "CEO's Pants",
//   sab_server_room: "Server Meltdown",
//   sab_payroll_bug: "Payroll Bug",
//   sab_board_meeting: "Board Meeting",
//   sab_vending_machine: "Vending Siege",
//   sab_email_blast: "Reply-All Blast",
//   sab_fire_sprinkler: "Fire Sprinkler",
//   sab_badge_lock: "Badge Lock",
//   exc_blame_intern: "Blame Intern",
//   exc_alibi: "Airtight Alibi",
//   exc_my_dog: "My Dog Ate It",
//   exc_technical: "Technical Issue",
//   exc_remote_work: "WFH",
//   exc_vacation: "Surprise Vacation",
//   exc_wellness: "Wellness Day",
//   tool_chaos_meter: "Chaos Amplifier",
//   tool_secret_camera: "Secret Camera",
//   tool_coffee_machine: "Coffee Machine",
//   tool_emergency_exit: "Emergency Exit",
//   tool_janitors_keys: "Master Keys",
//   wild_group_vote: "Group Chaos Vote",
//   wild_ceo_meltdown: "CEO MELTDOWN",
//   wild_fire_drill: "Fire Drill",
//   wild_team_building: "Team Building",
//   wild_chain_reaction: "CHAIN REACTION",
// };

// // Full descriptions shown in tooltip on hover
// export const CARD_DESCRIPTIONS: Record<string, string> = {
//   prank_stapler_bomb:
//     "+2 suspicion to target. They can't play action cards next turn.",
//   prank_coffee_flood: "Floods a zone. Everyone there draws 1 extra card.",
//   prank_keyboard_curse: "Target's next card costs +1 suspicion to play.",
//   prank_sticky_notes:
//     "Buries target in notes — they skip their next draw phase.",
//   prank_fire_alarm: "False alarm! All players discard their top card.",
//   prank_screensaver:
//     "Target draws 2 cards but can't play them until next turn.",
//   prank_meeting: "Books a pointless meeting — next player's turn is skipped.",
//   prank_printer_jam: "Disables the Printer Zone for 2 rounds.",
//   prank_whoopee: "+1 suspicion to you, but +7 Chaos Points. Worth it.",
//   prank_wifi_off:
//     "Kills the WiFi. Everyone limited to 1 card per turn for 2 rounds.",
//   sab_ceo_pants:
//     "+3 suspicion to you. All gremlins in the CEO zone lose 10 CP.",
//   sab_server_room: "Server Room cards reflect back on the caster for 3 turns.",
//   sab_payroll_bug: "Target loses 15 CP. You gain 10 CP. +2 suspicion.",
//   sab_board_meeting: "Player with highest suspicion is frozen for 2 turns.",
//   sab_vending_machine:
//     "Traps target — they can only play Excuse cards for 2 turns.",
//   sab_email_blast: "Reply-All! Everyone draws 3 cards and gets +1 suspicion.",
//   sab_fire_sprinkler: "All Prank cards cost 0 suspicion this round.",
//   sab_badge_lock: "Target can only target Office Zones next turn, not players.",
//   exc_blame_intern: "Shift 2 suspicion from yourself onto any target.",
//   exc_alibi: "Negates the next Sabotage played against you. -1 suspicion.",
//   exc_my_dog: "Escape an HR Investigation. Your suspicion is capped at 7.",
//   exc_technical:
//     "Cancels all active Office Zone effects this round. -1 suspicion.",
//   exc_remote_work: "Work from home — immune to all targeting this round.",
//   exc_vacation: "-3 suspicion. But you can't play cards next turn.",
//   exc_wellness: "Mandatory group hug. All players lose 1 suspicion.",
//   tool_chaos_meter:
//     "PERSISTENT: All Chaos Points earned this round are doubled.",
//   tool_secret_camera:
//     "PERSISTENT: See one opponent's hand until your next turn.",
//   tool_coffee_machine:
//     "Places a coffee machine in the Break Room. +5 CP per visit.",
//   tool_emergency_exit: "Instantly escape HR. Your suspicion is capped at 5.",
//   tool_janitors_keys: "PERSISTENT: Zone cards cost 0 suspicion for 3 turns.",
//   wild_group_vote: "Everyone votes on chaos. You get +20 CP for starting it.",
//   wild_ceo_meltdown: "Resets ALL suspicion meters to 5. You get +30 CP.",
//   wild_fire_drill:
//     "Everyone reveals and discards their highest suspicion card.",
//   wild_team_building: "You and a chosen player swap entire hands. Surprise!",
//   wild_chain_reaction: "Next 3 cards played by anyone have DOUBLE effects.",
// };

// const SIZE_CLASSES = {
//   sm: {
//     outer: "w-10 h-[3.5rem]",
//     corner: "text-[0.4rem]",
//     center: "0.45rem",
//     radius: "rounded-xl",
//   },
//   md: {
//     outer: "w-[4.2rem] h-[6rem]",
//     corner: "text-[0.55rem]",
//     center: "0.85rem",
//     radius: "rounded-2xl",
//   },
//   lg: {
//     outer: "w-[5.2rem] h-[7.4rem]",
//     corner: "text-[0.65rem]",
//     center: "1.1rem",
//     radius: "rounded-2xl",
//   },
// };

// interface GremlinCardProps {
//   cardId: string;
//   size?: "sm" | "md" | "lg";
//   isPlayable?: boolean;
//   isSelected?: boolean;
//   isFaceDown?: boolean;
//   onClick?: () => void;
//   onDragStart?: (cardId: string) => void;
//   className?: string;
//   style?: React.CSSProperties;
//   index?: number;
// }

// export function GremlinCard({
//   cardId,
//   size = "md",
//   isPlayable = false,
//   isSelected = false,
//   isFaceDown = false,
//   onClick,
//   onDragStart,
//   className,
//   style,
//   index = 0,
// }: GremlinCardProps) {
//   const { category } = parseGremlinCard(cardId);
//   const cs = CATEGORY_STYLES[category] ?? CATEGORY_STYLES.wild;
//   const s = SIZE_CLASSES[size];
//   const displayName = CARD_DISPLAY_NAMES[cardId] ?? cardId.replace(/_/g, " ");
//   const description = CARD_DESCRIPTIONS[cardId];
//   const isWild = category === "wild";
//   const [hovered, setHovered] = useState(false);

//   return (
//     // Outer wrapper handles hover state and tooltip positioning
//     <div
//       className="relative flex-shrink-0"
//       onMouseEnter={() => setHovered(true)}
//       onMouseLeave={() => setHovered(false)}
//     >
//       {/* Tooltip — only on md/lg, only face-up, only when hovered */}
//       <AnimatePresence>
//         {hovered && !isFaceDown && description && size !== "sm" && (
//           <motion.div
//             className="absolute bottom-[calc(100%+10px)] left-1/2 z-50 pointer-events-none"
//             style={{ translateX: "-50%" }}
//             initial={{ opacity: 0, y: 6, scale: 0.95 }}
//             animate={{ opacity: 1, y: 0, scale: 1 }}
//             exit={{ opacity: 0, y: 4, scale: 0.95 }}
//             transition={{ duration: 0.15 }}
//           >
//             <div
//               className="w-44 rounded-xl px-3 py-2.5 shadow-2xl border border-white/20"
//               style={{
//                 background: "rgba(10,10,20,0.97)",
//                 backdropFilter: "blur(12px)",
//                 boxShadow: `0 0 0 1px ${cs.glowColor}40, 0 8px 32px rgba(0,0,0,0.8)`,
//               }}
//             >
//               {/* Card name */}
//               <div className="flex items-center gap-1.5 mb-1.5">
//                 <span className="text-sm">{cs.emoji}</span>
//                 <span className="text-white font-black text-[11px] leading-tight">
//                   {displayName}
//                 </span>
//               </div>
//               {/* Category badge */}
//               <div
//                 className="inline-block px-1.5 py-0.5 rounded-md text-[9px] font-bold mb-1.5"
//                 style={{
//                   background: `${cs.glowColor}30`,
//                   color: cs.glowColor,
//                   border: `1px solid ${cs.glowColor}50`,
//                 }}
//               >
//                 {cs.label}
//               </div>
//               {/* Description */}
//               <p className="text-white/70 text-[10px] leading-relaxed">
//                 {description}
//               </p>
//               {/* Unplayable warning */}
//               {!isPlayable && (
//                 <p className="text-red-400 text-[9px] font-bold mt-1.5">
//                   🚨 Suspicion too high — play an Excuse card first
//                 </p>
//               )}
//             </div>
//             {/* Arrow pointing down */}
//             <div
//               className="absolute left-1/2 -translate-x-1/2 -bottom-[6px] w-3 h-3 rotate-45 border-r border-b border-white/20"
//               style={{ background: "rgba(10,10,20,0.97)" }}
//             />
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* The actual card */}
//       <motion.div
//         className={cn(
//           "relative select-none",
//           s.outer,
//           s.radius,
//           onClick && isPlayable ? "cursor-pointer" : "cursor-default",
//           className,
//         )}
//         draggable={isPlayable}
//         onDragStart={() => onDragStart?.(cardId)}
//         style={{
//           ...style,
//           boxShadow: isSelected
//             ? `0 0 0 3px white, 0 0 0 5px ${cs.glowColor}, 0 0 36px ${cs.glow}, 0 14px 32px rgba(0,0,0,0.55)`
//             : isPlayable
//               ? `0 0 0 2px rgba(255,255,255,0.15), 0 0 22px ${cs.glow}, 0 6px 18px rgba(0,0,0,0.5)`
//               : "0 4px 14px rgba(0,0,0,0.45)",
//         }}
//         initial={{ opacity: 0, y: -16 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{
//           delay: index * 0.04,
//           type: "spring",
//           stiffness: 300,
//           damping: 22,
//         }}
//         whileHover={
//           isPlayable ? { y: -16, scale: 1.12 } : { y: -4, scale: 1.04 }
//         }
//         whileTap={isPlayable ? { scale: 0.92 } : undefined}
//         onClick={isPlayable ? onClick : undefined}
//       >
//         <div
//           className={cn("absolute inset-0 overflow-hidden", s.radius)}
//           style={{
//             background: isFaceDown
//               ? "radial-gradient(ellipse at 38% 32%, #4ade80 0%, #16a34a 35%, #052e16 65%, #010f05 100%)"
//               : cs.bg,
//           }}
//         >
//           <div
//             className="absolute inset-0 pointer-events-none"
//             style={{
//               background:
//                 "radial-gradient(ellipse at 22% 18%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 35%, transparent 60%)",
//             }}
//           />
//           <div
//             className={cn(
//               "absolute inset-[3px] pointer-events-none border",
//               s.radius,
//             )}
//             style={{ borderColor: cs.innerBorder, borderWidth: "1.5px" }}
//           />

//           {!isFaceDown ? (
//             <>
//               <span
//                 className={cn(
//                   "absolute top-1.5 left-1.5 font-black text-white leading-none",
//                   s.corner,
//                 )}
//                 style={{ textShadow: "0 1px 4px rgba(0,0,0,0.65)" }}
//               >
//                 {cs.emoji}
//               </span>
//               <span
//                 className={cn(
//                   "absolute bottom-1.5 right-1.5 font-black text-white leading-none rotate-180",
//                   s.corner,
//                 )}
//                 style={{ textShadow: "0 1px 4px rgba(0,0,0,0.65)" }}
//               >
//                 {cs.emoji}
//               </span>

//               <div
//                 className="absolute top-1/2 left-1/2 flex flex-col items-center justify-center"
//                 style={{
//                   width: "72%",
//                   height: "68%",
//                   transform: "translate(-50%, -50%) rotate(-12deg)",
//                   borderRadius: "50%",
//                   background:
//                     "radial-gradient(ellipse at 40% 35%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.28) 100%)",
//                   border: `1.5px solid ${cs.innerBorder}`,
//                 }}
//               >
//                 <span
//                   className="font-black text-white relative z-10 text-center leading-tight px-1"
//                   style={{
//                     fontSize: s.center,
//                     transform: "rotate(12deg)",
//                     textShadow: "0 2px 8px rgba(0,0,0,0.7)",
//                   }}
//                 >
//                   {displayName}
//                 </span>
//               </div>

//               {isWild && (
//                 <motion.div
//                   className={cn(
//                     "absolute inset-0 pointer-events-none",
//                     s.radius,
//                   )}
//                   animate={{ rotate: 360 }}
//                   transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
//                   style={{
//                     background:
//                       "conic-gradient(from 0deg, rgba(248,113,113,0.25), rgba(251,191,36,0.25), rgba(74,222,128,0.25), rgba(96,165,250,0.25), rgba(232,121,249,0.25), rgba(248,113,113,0.25))",
//                     mixBlendMode: "screen",
//                   }}
//                 />
//               )}

//               {isPlayable && (
//                 <motion.div
//                   className={cn(
//                     "absolute inset-0 pointer-events-none",
//                     s.radius,
//                   )}
//                   animate={{ opacity: [0, 0.6, 0] }}
//                   transition={{
//                     duration: 1.8,
//                     repeat: Infinity,
//                     ease: "easeInOut",
//                   }}
//                   style={{
//                     background: `radial-gradient(ellipse at 50% 50%, ${cs.glow} 0%, transparent 72%)`,
//                   }}
//                 />
//               )}

//               {/* Greyed overlay for unplayable cards */}
//               {!isPlayable && (
//                 <div
//                   className={cn(
//                     "absolute inset-0 pointer-events-none",
//                     s.radius,
//                   )}
//                   style={{ background: "rgba(0,0,0,0.45)" }}
//                 />
//               )}
//             </>
//           ) : (
//             <>
//               <div
//                 className="absolute inset-[5px] pointer-events-none"
//                 style={{
//                   borderRadius: "9px",
//                   border: "1px solid rgba(74,222,128,0.2)",
//                   background:
//                     "repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(22,163,74,0.07) 5px, rgba(22,163,74,0.07) 10px)",
//                 }}
//               />
//               <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-black text-white/25 tracking-[0.15em] text-xs">
//                 🟢
//               </span>
//             </>
//           )}
//         </div>
//       </motion.div>
//     </div>
//   );
// }

// export function CardBack({
//   size = "md",
//   className,
// }: {
//   size?: "sm" | "md" | "lg";
//   className?: string;
// }) {
//   return (
//     <GremlinCard
//       cardId="wild_group_vote"
//       size={size}
//       isFaceDown
//       className={className}
//     />
//   );
// }

"use client";

import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";

export function parseGremlinCard(cardId: string): {
  category: string;
  name: string;
} {
  const idx = cardId.indexOf("_");
  if (idx === -1) return { category: "wild", name: cardId };
  return { category: cardId.slice(0, idx), name: cardId.slice(idx + 1) };
}

const CATEGORY_STYLES: Record<
  string,
  {
    bg: string;
    glow: string;
    glowColor: string;
    innerBorder: string;
    emoji: string;
    label: string;
  }
> = {
  prank: {
    bg: "radial-gradient(ellipse at 38% 32%, #fef08a 0%, #facc15 28%, #eab308 55%, #a16207 80%, #422006 100%)",
    glow: "rgba(234,179,8,0.75)",
    glowColor: "#eab308",
    innerBorder: "rgba(254,249,195,0.4)",
    emoji: "🃏",
    label: "PRANK",
  },
  sab: {
    bg: "radial-gradient(ellipse at 38% 32%, #fca5a5 0%, #ef4444 28%, #dc2626 55%, #991b1b 80%, #450a0a 100%)",
    glow: "rgba(239,68,68,0.8)",
    glowColor: "#ef4444",
    innerBorder: "rgba(254,202,202,0.35)",
    emoji: "💣",
    label: "SABOTAGE",
  },
  exc: {
    bg: "radial-gradient(ellipse at 38% 32%, #bbf7d0 0%, #22c55e 28%, #16a34a 55%, #166534 80%, #052e16 100%)",
    glow: "rgba(34,197,94,0.75)",
    glowColor: "#22c55e",
    innerBorder: "rgba(187,247,208,0.35)",
    emoji: "😅",
    label: "EXCUSE",
  },
  tool: {
    bg: "radial-gradient(ellipse at 38% 32%, #bfdbfe 0%, #3b82f6 28%, #2563eb 55%, #1e40af 80%, #172554 100%)",
    glow: "rgba(59,130,246,0.75)",
    glowColor: "#3b82f6",
    innerBorder: "rgba(191,219,254,0.35)",
    emoji: "🔧",
    label: "TOOL",
  },
  wild: {
    bg: "radial-gradient(ellipse at 38% 32%, #f0abfc 0%, #a855f7 28%, #7c3aed 55%, #4338ca 78%, #1e1b4b 100%)",
    glow: "rgba(168,85,247,0.8)",
    glowColor: "#a855f7",
    innerBorder: "rgba(245,208,254,0.35)",
    emoji: "🌪️",
    label: "WILD",
  },
};

const CARD_DISPLAY_NAMES: Record<string, string> = {
  prank_stapler_bomb: "Stapler Bomb",
  prank_coffee_flood: "Coffee Flood",
  prank_keyboard_curse: "Keyboard Curse",
  prank_sticky_notes: "Sticky Notes",
  prank_fire_alarm: "Fire Alarm",
  prank_screensaver: "Screensaver Trap",
  prank_meeting: "Pointless Meeting",
  prank_printer_jam: "Printer Jam",
  prank_whoopee: "Whoopee Cushion",
  prank_wifi_off: "WiFi Outage",
  sab_ceo_pants: "CEO's Pants",
  sab_server_room: "Server Meltdown",
  sab_payroll_bug: "Payroll Bug",
  sab_board_meeting: "Board Meeting",
  sab_vending_machine: "Vending Siege",
  sab_email_blast: "Reply-All Blast",
  sab_fire_sprinkler: "Fire Sprinkler",
  sab_badge_lock: "Badge Lock",
  exc_blame_intern: "Blame Intern",
  exc_alibi: "Airtight Alibi",
  exc_my_dog: "My Dog Ate It",
  exc_technical: "Technical Issue",
  exc_remote_work: "WFH",
  exc_vacation: "Surprise Vacation",
  exc_wellness: "Wellness Day",
  tool_chaos_meter: "Chaos Amplifier",
  tool_secret_camera: "Secret Camera",
  tool_coffee_machine: "Coffee Machine",
  tool_emergency_exit: "Emergency Exit",
  tool_janitors_keys: "Master Keys",
  wild_group_vote: "Group Chaos Vote",
  wild_ceo_meltdown: "CEO MELTDOWN",
  wild_fire_drill: "Fire Drill",
  wild_team_building: "Team Building",
  wild_chain_reaction: "CHAIN REACTION",
};

// Full descriptions shown in tooltip on hover
export const CARD_DESCRIPTIONS: Record<string, string> = {
  prank_stapler_bomb:
    "+2 suspicion to target. They can't play action cards next turn.",
  prank_coffee_flood: "Floods a zone. Everyone there draws 1 extra card.",
  prank_keyboard_curse: "Target's next card costs +1 suspicion to play.",
  prank_sticky_notes:
    "Buries target in notes — they skip their next draw phase.",
  prank_fire_alarm: "False alarm! All players discard their top card.",
  prank_screensaver:
    "Target draws 2 cards but can't play them until next turn.",
  prank_meeting: "Books a pointless meeting — next player's turn is skipped.",
  prank_printer_jam: "Disables the Printer Zone for 2 rounds.",
  prank_whoopee: "+1 suspicion to you, but +7 Chaos Points. Worth it.",
  prank_wifi_off:
    "Kills the WiFi. Everyone limited to 1 card per turn for 2 rounds.",
  sab_ceo_pants:
    "+3 suspicion to you. All gremlins in the CEO zone lose 10 CP.",
  sab_server_room: "Server Room cards reflect back on the caster for 3 turns.",
  sab_payroll_bug: "Target loses 15 CP. You gain 10 CP. +2 suspicion.",
  sab_board_meeting: "Player with highest suspicion is frozen for 2 turns.",
  sab_vending_machine:
    "Traps target — they can only play Excuse cards for 2 turns.",
  sab_email_blast: "Reply-All! Everyone draws 3 cards and gets +1 suspicion.",
  sab_fire_sprinkler: "All Prank cards cost 0 suspicion this round.",
  sab_badge_lock: "Target can only target Office Zones next turn, not players.",
  exc_blame_intern: "Shift 2 suspicion from yourself onto any target.",
  exc_alibi: "Negates the next Sabotage played against you. -1 suspicion.",
  exc_my_dog: "Escape an HR Investigation. Your suspicion is capped at 7.",
  exc_technical:
    "Cancels all active Office Zone effects this round. -1 suspicion.",
  exc_remote_work: "Work from home — immune to all targeting this round.",
  exc_vacation: "-3 suspicion. But you can't play cards next turn.",
  exc_wellness: "Mandatory group hug. All players lose 1 suspicion.",
  tool_chaos_meter:
    "PERSISTENT: All Chaos Points earned this round are doubled.",
  tool_secret_camera:
    "PERSISTENT: See one opponent's hand until your next turn.",
  tool_coffee_machine:
    "Places a coffee machine in the Break Room. +5 CP per visit.",
  tool_emergency_exit: "Instantly escape HR. Your suspicion is capped at 5.",
  tool_janitors_keys: "PERSISTENT: Zone cards cost 0 suspicion for 3 turns.",
  wild_group_vote: "Everyone votes on chaos. You get +20 CP for starting it.",
  wild_ceo_meltdown: "Resets ALL suspicion meters to 5. You get +30 CP.",
  wild_fire_drill:
    "Everyone reveals and discards their highest suspicion card.",
  wild_team_building: "You and a chosen player swap entire hands. Surprise!",
  wild_chain_reaction: "Next 3 cards played by anyone have DOUBLE effects.",
};

const SIZE_CLASSES = {
  sm: {
    outer: "w-10 h-[3.5rem]",
    corner: "text-[0.4rem]",
    center: "0.45rem",
    radius: "rounded-xl",
  },
  md: {
    outer: "w-[4.2rem] h-[6rem]",
    corner: "text-[0.55rem]",
    center: "0.85rem",
    radius: "rounded-2xl",
  },
  lg: {
    outer: "w-[5.2rem] h-[7.4rem]",
    corner: "text-[0.65rem]",
    center: "1.1rem",
    radius: "rounded-2xl",
  },
};

interface GremlinCardProps {
  cardId: string;
  size?: "sm" | "md" | "lg";
  isPlayable?: boolean;
  isSelected?: boolean;
  isFaceDown?: boolean;
  onClick?: () => void;
  onDragStart?: (cardId: string) => void;
  className?: string;
  style?: React.CSSProperties;
  index?: number;
}

// Width of the portaled tooltip — needs to be a known JS value (not just a
// Tailwind class) since we use it to clamp the tooltip inside the viewport.
const TOOLTIP_WIDTH = 176; // matches w-44 (44 * 4px = 176px)
const TOOLTIP_GAP = 10; // gap between card top and tooltip bottom

export function GremlinCard({
  cardId,
  size = "md",
  isPlayable = false,
  isSelected = false,
  isFaceDown = false,
  onClick,
  onDragStart,
  className,
  style,
  index = 0,
}: GremlinCardProps) {
  const { category } = parseGremlinCard(cardId);
  const cs = CATEGORY_STYLES[category] ?? CATEGORY_STYLES.wild;
  const s = SIZE_CLASSES[size];
  const displayName = CARD_DISPLAY_NAMES[cardId] ?? cardId.replace(/_/g, " ");
  const description = CARD_DESCRIPTIONS[cardId];
  const isWild = category === "wild";
  const [hovered, setHovered] = useState(false);

  // 🆕 Tooltip is portaled to document.body so it can never be clipped by
  // an ancestor's overflow (e.g. the hand's overflow-y-auto scroll area).
  // Since it no longer lives inside the card's `relative` wrapper, it can't
  // use percentage/bottom-[...] positioning anymore — we measure the card's
  // real screen position instead and place the tooltip with fixed pixel
  // coordinates.
  const cardRef = useRef<HTMLDivElement>(null);
  const [tooltipPos, setTooltipPos] = useState<{
    top: number;
    left: number;
  } | null>(null);

  const updateTooltipPos = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    // Clamp horizontally so the tooltip never runs off-screen for cards
    // near the left/right edge of the hand.
    const clampedLeft = Math.min(
      Math.max(centerX, TOOLTIP_WIDTH / 2 + 8),
      window.innerWidth - TOOLTIP_WIDTH / 2 - 8,
    );
    setTooltipPos({
      top: rect.top - TOOLTIP_GAP,
      left: clampedLeft,
    });
  }, []);

  useEffect(() => {
    if (!hovered) return;
    updateTooltipPos();
    // Card position can change if the hand scrolls or the window resizes
    // while the tooltip is open — keep it glued to the card in both cases.
    window.addEventListener("scroll", updateTooltipPos, true);
    window.addEventListener("resize", updateTooltipPos);
    return () => {
      window.removeEventListener("scroll", updateTooltipPos, true);
      window.removeEventListener("resize", updateTooltipPos);
    };
  }, [hovered, updateTooltipPos]);

  const showTooltip =
    hovered && !isFaceDown && description && size !== "sm" && tooltipPos;

  return (
    // Outer wrapper handles hover state; no longer needs to be the
    // tooltip's positioning context since the tooltip is portaled out.
    <div
      className="relative flex-shrink-0"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* 🆕 Tooltip rendered via portal directly into document.body — this
          is what actually fixes the clipping. It's no longer a descendant
          of the hand's overflow-y-auto container at all, so that
          container's overflow setting can't clip it regardless of
          z-index, margin, or any positioning tweak on the tooltip itself. */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {showTooltip && (
              <motion.div
                className="fixed z-[200] pointer-events-none"
                style={{
                  top: tooltipPos.top,
                  left: tooltipPos.left,
                  transform: "translate(-50%, -100%)",
                }}
                initial={{ opacity: 0, y: 6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.95 }}
                transition={{ duration: 0.15 }}
              >
                <div
                  className="w-44 rounded-xl px-3 py-2.5 shadow-2xl border border-white/20"
                  style={{
                    background: "rgba(10,10,20,0.97)",
                    backdropFilter: "blur(12px)",
                    boxShadow: `0 0 0 1px ${cs.glowColor}40, 0 8px 32px rgba(0,0,0,0.8)`,
                  }}
                >
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="text-sm">{cs.emoji}</span>
                    <span className="text-white font-black text-[11px] leading-tight">
                      {displayName}
                    </span>
                  </div>
                  <div
                    className="inline-block px-1.5 py-0.5 rounded-md text-[9px] font-bold mb-1.5"
                    style={{
                      background: `${cs.glowColor}30`,
                      color: cs.glowColor,
                      border: `1px solid ${cs.glowColor}50`,
                    }}
                  >
                    {cs.label}
                  </div>
                  <p className="text-white/70 text-[10px] leading-relaxed">
                    {description}
                  </p>
                  {!isPlayable && (
                    <p className="text-red-400 text-[9px] font-bold mt-1.5">
                      🚨 Suspicion too high — play an Excuse card first
                    </p>
                  )}
                </div>
                {/* Arrow pointing down toward the card */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 -bottom-[6px] w-3 h-3 rotate-45 border-r border-b border-white/20"
                  style={{ background: "rgba(10,10,20,0.97)" }}
                />
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      {/* The actual card */}
      <motion.div
        ref={cardRef}
        className={cn(
          "relative select-none",
          s.outer,
          s.radius,
          onClick && isPlayable ? "cursor-pointer" : "cursor-default",
          className,
        )}
        draggable={isPlayable}
        onDragStart={() => onDragStart?.(cardId)}
        style={{
          ...style,
          boxShadow: isSelected
            ? `0 0 0 3px white, 0 0 0 5px ${cs.glowColor}, 0 0 36px ${cs.glow}, 0 14px 32px rgba(0,0,0,0.55)`
            : isPlayable
              ? `0 0 0 2px rgba(255,255,255,0.15), 0 0 22px ${cs.glow}, 0 6px 18px rgba(0,0,0,0.5)`
              : "0 4px 14px rgba(0,0,0,0.45)",
        }}
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: index * 0.04,
          type: "spring",
          stiffness: 300,
          damping: 22,
        }}
        whileHover={
          isPlayable ? { y: -16, scale: 1.12 } : { y: -4, scale: 1.04 }
        }
        whileTap={isPlayable ? { scale: 0.92 } : undefined}
        onClick={isPlayable ? onClick : undefined}
      >
        <div
          className={cn("absolute inset-0 overflow-hidden", s.radius)}
          style={{
            background: isFaceDown
              ? "radial-gradient(ellipse at 38% 32%, #4ade80 0%, #16a34a 35%, #052e16 65%, #010f05 100%)"
              : cs.bg,
          }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at 22% 18%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 35%, transparent 60%)",
            }}
          />
          <div
            className={cn(
              "absolute inset-[3px] pointer-events-none border",
              s.radius,
            )}
            style={{ borderColor: cs.innerBorder, borderWidth: "1.5px" }}
          />

          {!isFaceDown ? (
            <>
              <span
                className={cn(
                  "absolute top-1.5 left-1.5 font-black text-white leading-none",
                  s.corner,
                )}
                style={{ textShadow: "0 1px 4px rgba(0,0,0,0.65)" }}
              >
                {cs.emoji}
              </span>
              <span
                className={cn(
                  "absolute bottom-1.5 right-1.5 font-black text-white leading-none rotate-180",
                  s.corner,
                )}
                style={{ textShadow: "0 1px 4px rgba(0,0,0,0.65)" }}
              >
                {cs.emoji}
              </span>

              <div
                className="absolute top-1/2 left-1/2 flex flex-col items-center justify-center"
                style={{
                  width: "72%",
                  height: "68%",
                  transform: "translate(-50%, -50%) rotate(-12deg)",
                  borderRadius: "50%",
                  background:
                    "radial-gradient(ellipse at 40% 35%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.28) 100%)",
                  border: `1.5px solid ${cs.innerBorder}`,
                }}
              >
                <span
                  className="font-black text-white relative z-10 text-center leading-tight px-1"
                  style={{
                    fontSize: s.center,
                    transform: "rotate(12deg)",
                    textShadow: "0 2px 8px rgba(0,0,0,0.7)",
                  }}
                >
                  {displayName}
                </span>
              </div>

              {isWild && (
                <motion.div
                  className={cn(
                    "absolute inset-0 pointer-events-none",
                    s.radius,
                  )}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  style={{
                    background:
                      "conic-gradient(from 0deg, rgba(248,113,113,0.25), rgba(251,191,36,0.25), rgba(74,222,128,0.25), rgba(96,165,250,0.25), rgba(232,121,249,0.25), rgba(248,113,113,0.25))",
                    mixBlendMode: "screen",
                  }}
                />
              )}

              {isPlayable && (
                <motion.div
                  className={cn(
                    "absolute inset-0 pointer-events-none",
                    s.radius,
                  )}
                  animate={{ opacity: [0, 0.6, 0] }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  style={{
                    background: `radial-gradient(ellipse at 50% 50%, ${cs.glow} 0%, transparent 72%)`,
                  }}
                />
              )}

              {/* Greyed overlay for unplayable cards */}
              {!isPlayable && (
                <div
                  className={cn(
                    "absolute inset-0 pointer-events-none",
                    s.radius,
                  )}
                  style={{ background: "rgba(0,0,0,0.45)" }}
                />
              )}
            </>
          ) : (
            <>
              <div
                className="absolute inset-[5px] pointer-events-none"
                style={{
                  borderRadius: "9px",
                  border: "1px solid rgba(74,222,128,0.2)",
                  background:
                    "repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(22,163,74,0.07) 5px, rgba(22,163,74,0.07) 10px)",
                }}
              />
              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-black text-white/25 tracking-[0.15em] text-xs">
                🟢
              </span>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export function CardBack({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <GremlinCard
      cardId="wild_group_vote"
      size={size}
      isFaceDown
      className={className}
    />
  );
}
