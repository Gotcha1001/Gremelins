"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useSoundManager } from "@/hooks/useSoundManager";
import { useEffect } from "react";

interface WinscreenProps {
  winnerId: string;
  currentUserId: string;
  winCondition?: string;
  winnerName: string;
  onPlayAgain: () => void;
  onLeave: () => void;
  finalChaosPoints?: number;
}

const CHAOS_WIN_MESSAGES = [
  "You caused enough chaos to bring down the entire building!",
  "HR is writing a 40-page incident report about you right now.",
  "The CEO has resigned. You win.",
  "Congratulations. The office is on fire. Literally.",
];

const SURVIVOR_WIN_MESSAGES = [
  "Everyone else got fired. You just... existed. Well done.",
  "You survived by doing absolutely nothing suspicious. Suspicious.",
  "Last gremlin standing. Somehow.",
  "HR got everyone else. You were too chaotic to catch.",
];

const LOSE_MESSAGES = [
  "HR finally caught up to you. It was bound to happen.",
  "You caused too much chaos and got found out. Rookie mistake.",
  "Try blaming the intern next time.",
  "Your stapler bomb had your fingerprints all over it.",
];

// Pre-computed at module load — never changes, never re-runs during render
const PARTICLE_TIMINGS = Array.from({ length: 12 }, () => ({
  duration: 3 + Math.random() * 2,
  delay: Math.random() * 2,
}));

const CHAOS_MSG_INDEX = Math.floor(Math.random() * CHAOS_WIN_MESSAGES.length);
const SURVIVOR_MSG_INDEX = Math.floor(Math.random() * SURVIVOR_WIN_MESSAGES.length);
const LOSE_MSG_INDEX = Math.floor(Math.random() * LOSE_MESSAGES.length);

export default function Winscreen({ winnerId, currentUserId, winCondition, winnerName, onPlayAgain, onLeave, finalChaosPoints = 0 }: WinscreenProps) {
  const { play } = useSoundManager();
  const isWinner = winnerId === currentUserId;

  useEffect(() => {
    if (isWinner) play(winCondition === "chaos" ? "chaosWin" : "survivorWin");
  }, []);

  const msgs = isWinner ? (winCondition === "chaos" ? CHAOS_WIN_MESSAGES : SURVIVOR_WIN_MESSAGES) : LOSE_MESSAGES;
  const msgIndex = isWinner ? (winCondition === "chaos" ? CHAOS_MSG_INDEX : SURVIVOR_MSG_INDEX) : LOSE_MSG_INDEX;
  const message = msgs[msgIndex];

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center z-50 px-6 text-center" style={{ background: isWinner ? "radial-gradient(ellipse at 50% 40%, #0a2e0a 0%, #051505 60%, #020802 100%)" : "radial-gradient(ellipse at 50% 40%, #2e0a0a 0%, #150505 60%, #080202 100%)" }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {PARTICLE_TIMINGS.map((timing, i) => (
          <motion.div key={i} className="absolute text-2xl" style={{ left: `${(i / 12) * 100}%`, top: "-10%" }} animate={{ y: ["0vh", "110vh"] }} transition={{ duration: timing.duration, delay: timing.delay, repeat: Infinity, ease: "linear" }}>
            {isWinner ? ["🟢", "💥", "🎉", "😈"][i % 4] : ["🚨", "📋", "😔", "🔍"][i % 4]}
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 20 }} className="relative z-10 max-w-md w-full">
        <motion.div className="text-8xl mb-6" animate={isWinner ? { rotate: [0, -10, 10, -10, 0] } : { scale: [1, 0.95, 1] }} transition={{ duration: 0.6, delay: 0.4, repeat: isWinner ? 3 : Infinity }}>
          {isWinner ? (winCondition === "chaos" ? "💥" : "🏆") : "🔥"}
        </motion.div>

        <h1 className="text-4xl md:text-5xl font-black text-white mb-2">
          {isWinner ? (winCondition === "chaos" ? "CHAOS VICTORY!" : "SURVIVOR VICTORY!") : "YOU'RE FIRED!"}
        </h1>
        <p className="text-lg text-white/70 mb-2">{isWinner ? `${winnerName} reigns supreme` : `${winnerName} won this round`}</p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-sm text-white/50 italic mb-6 px-4">&quot;{message}&quot;</motion.p>

        {isWinner && winCondition === "chaos" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="mb-6 px-5 py-3 rounded-2xl bg-yellow-900/30 border border-yellow-500/30">
            <div className="text-yellow-400 font-black text-3xl">{finalChaosPoints} CP</div>
            <div className="text-yellow-300/60 text-xs">Final Chaos Points</div>
          </motion.div>
        )}

        <div className="flex flex-col gap-3">
          <Button className="py-5 text-lg bg-green-700 hover:bg-green-600 text-white shadow-lg" onClick={onPlayAgain}>🟢 Cause Chaos Again</Button>
          <Button variant="outline" className="py-4 border-white/20 text-white/60 hover:text-white hover:bg-white/10" onClick={onLeave}>Leave the Office</Button>
        </div>
      </motion.div>
    </div>
  );
}