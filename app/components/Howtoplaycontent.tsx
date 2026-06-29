"use client";

import { useState } from "react";
import {
  Search,
  Flame,
  Trophy,
  Shield,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";

// ─── Card category reference — kept in sync with CATEGORY_STYLES in
//     components/GremlinCard.tsx ───────────────────────────────────────────
const CATEGORIES = [
  {
    emoji: "🃏",
    label: "PRANK",
    color: "#eab308",
    glow: "rgba(234,179,8,0.5)",
    blurb: "Small, frequent chaos. Cheap suspicion cost, modest payoff.",
  },
  {
    emoji: "💣",
    label: "SABOTAGE",
    color: "#ef4444",
    glow: "rgba(239,68,68,0.5)",
    blurb: "Big swings against a target or the whole office. Costly if caught.",
  },
  {
    emoji: "😅",
    label: "EXCUSE",
    color: "#22c55e",
    glow: "rgba(34,197,94,0.5)",
    blurb:
      "Your damage control. Lowers suspicion — play these to stay employed.",
  },
  {
    emoji: "🔧",
    label: "TOOL",
    color: "#3b82f6",
    glow: "rgba(59,130,246,0.5)",
    blurb: "Persistent setups that pay off over several turns.",
  },
  {
    emoji: "🌪️",
    label: "WILD",
    color: "#a855f7",
    glow: "rgba(168,85,247,0.5)",
    blurb: "Rare, room-shaking swings. Use them to close out a game.",
  },
];

export const STEPS = [
  {
    key: "intro",
    title: "Welcome to the Office",
    icon: Flame,
    accent: "#22c55e",
  },
  {
    key: "cards",
    title: "Five Kinds of Chaos",
    icon: Search,
    accent: "#eab308",
  },
  {
    key: "suspicion",
    title: "Don't Get Caught",
    icon: Shield,
    accent: "#ef4444",
  },
  {
    key: "winning",
    title: "Two Ways to Win",
    icon: Trophy,
    accent: "#a855f7",
  },
];

interface HowToPlayContentProps {
  /** Called after the last step's CTA or "Skip" is clicked. Omit to hide both (e.g. on a standalone page with no "done" state). */
  onFinish?: () => void;
  /** Label for the final-step CTA button. */
  finishLabel?: string;
  /** Show the "Skip" link in the footer nav. Defaults to true. */
  showSkip?: boolean;
}

/**
 * Shared rules content + step navigation, used by both:
 *  - HowToPlayModal.tsx (wraps this in an overlay, auto-opens on first visit)
 *  - app/rules/page.tsx (renders this inline as a standalone page)
 *
 * Keeping the actual rules copy in exactly one place so the modal and the
 * page can never drift out of sync with each other.
 */
export default function HowToPlayContent({
  onFinish,
  finishLabel = "Let's Cause Chaos →",
  showSkip = true,
}: HowToPlayContentProps) {
  const [step, setStep] = useState(0);

  const isLast = step === STEPS.length - 1;
  const current = STEPS[step];

  return (
    <div className="relative">
      {/* Ambient glow tied to current step's accent */}
      <div
        key={current.accent}
        className="absolute inset-0 pointer-events-none transition-opacity duration-700"
        style={{
          background: `radial-gradient(ellipse 70% 40% at 50% 0%, ${current.accent}, transparent)`,
          opacity: 0.12,
        }}
      />

      {/* Step progress dots */}
      <div className="relative z-10 flex items-center gap-1.5 mb-5">
        {STEPS.map((s, i) => (
          <div
            key={s.key}
            className="h-1 rounded-full transition-all duration-300"
            style={{
              width: i === step ? 28 : 14,
              background: i <= step ? current.accent : "rgba(255,255,255,0.12)",
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-[340px] flex flex-col">
        <div
          key={step}
          className="flex-1 flex flex-col animate-in fade-in slide-in-from-right-4 duration-200"
        >
          {step === 0 && <IntroStep />}
          {step === 1 && <CardsStep />}
          {step === 2 && <SuspicionStep />}
          {step === 3 && <WinningStep />}
        </div>

        {/* Nav */}
        <div className="flex items-center justify-between mt-6 pt-5 border-t border-white/10">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className={`flex items-center gap-1 text-xs font-semibold text-white/40 hover:text-white/70 transition-all ${
              step === 0 ? "opacity-0 pointer-events-none" : ""
            }`}
          >
            <ArrowLeft size={13} /> Back
          </button>
          {showSkip && onFinish && (
            <button
              onClick={onFinish}
              className="text-xs text-white/30 hover:text-white/50 transition-all"
            >
              Skip
            </button>
          )}
          {!isLast && (
            <Button
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="px-6"
              style={{ background: current.accent, color: "white" }}
            >
              Next <ArrowRight size={14} className="ml-1.5" />
            </Button>
          )}
          {isLast && onFinish && (
            <Button
              onClick={onFinish}
              className="bg-red-600 hover:bg-red-500 text-white px-6"
            >
              {finishLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Step content components ────────────────────────────────────────────────

function StepHeader({
  icon: Icon,
  title,
  accent,
}: {
  icon: typeof Flame;
  title: string;
  accent: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <div
        className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${accent}25`, border: `1px solid ${accent}50` }}
      >
        <Icon size={20} style={{ color: accent }} />
      </div>
      <h2 className="text-xl font-black text-white leading-tight">{title}</h2>
    </div>
  );
}

function IntroStep() {
  return (
    <>
      <StepHeader icon={Flame} title="Welcome to the Office" accent="#22c55e" />
      <p className="text-white/70 text-sm leading-relaxed mb-4">
        You&apos;re a gremlin working a desk job, and your real job is{" "}
        <span className="text-white font-semibold">chaos</span>. Every turn you
        play cards that prank, sabotage, or excuse your way across the office —
        all while HR is watching.
      </p>
      <div className="grid grid-cols-2 gap-3 mt-2">
        <div className="p-3 rounded-2xl border border-white/10 bg-white/5">
          <div className="text-2xl mb-1">🃏</div>
          <p className="text-white text-xs font-bold">Play cards</p>
          <p className="text-white/40 text-[11px] mt-0.5">
            on your turn to cause mayhem
          </p>
        </div>
        <div className="p-3 rounded-2xl border border-white/10 bg-white/5">
          <div className="text-2xl mb-1">🔍</div>
          <p className="text-white text-xs font-bold">Stay sneaky</p>
          <p className="text-white/40 text-[11px] mt-0.5">
            or HR will catch you
          </p>
        </div>
      </div>
      <p className="text-white/40 text-xs mt-4 italic">
        Takes about a minute to learn. Let&apos;s go.
      </p>
    </>
  );
}

function CardsStep() {
  return (
    <>
      <StepHeader icon={Search} title="Five Kinds of Chaos" accent="#eab308" />
      <p className="text-white/60 text-sm mb-4 leading-relaxed">
        Every card in your hand belongs to one of five categories. Color tells
        you which.
      </p>
      <div className="flex flex-col gap-2">
        {CATEGORIES.map((cat) => (
          <div
            key={cat.label}
            className="flex items-center gap-3 p-2.5 rounded-xl border border-white/10"
            style={{ background: `${cat.color}10` }}
          >
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
              style={{
                background: cat.color,
                boxShadow: `0 0 14px ${cat.glow}`,
              }}
            >
              {cat.emoji}
            </div>
            <div className="min-w-0">
              <p
                className="text-[11px] font-black tracking-wide"
                style={{ color: cat.color }}
              >
                {cat.label}
              </p>
              <p className="text-white/60 text-xs leading-snug">{cat.blurb}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="text-white/40 text-[11px] mt-3">
        💡 Hover any card in your hand during a game to see exactly what it
        does.
      </p>
    </>
  );
}

function SuspicionStep() {
  return (
    <>
      <StepHeader icon={Shield} title="Don't Get Caught" accent="#ef4444" />
      <p className="text-white/70 text-sm leading-relaxed mb-4">
        Most Prank and Sabotage cards raise your{" "}
        <span className="text-red-400 font-semibold">suspicion</span>. It only
        ever resets slightly each turn on its own — Excuse cards are how you
        bring it down on purpose.
      </p>
      <div className="p-3.5 rounded-2xl border border-red-500/20 bg-red-950/20 mb-3">
        <div className="flex justify-between text-xs mb-2">
          <span className="text-white/50">Suspicion meter</span>
          <span className="text-red-400 font-bold">9 / 10 🚨</span>
        </div>
        <div className="flex gap-[3px]">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 h-3 rounded-sm"
              style={{
                background: i < 9 ? "#ef4444" : "rgba(255,255,255,0.1)",
              }}
            />
          ))}
        </div>
      </div>
      <ul className="space-y-2 text-sm">
        <li className="flex items-start gap-2 text-white/70">
          <span className="text-yellow-400 mt-0.5">⚠</span>
          <span>
            At <span className="text-white font-semibold">9+</span>, you can
            only play Excuse cards — everything else is locked.
          </span>
        </li>
        <li className="flex items-start gap-2 text-white/70">
          <span className="text-red-400 mt-0.5">🔥</span>
          <span>
            At <span className="text-white font-semibold">10</span>, you&apos;re{" "}
            <span className="text-red-400 font-bold">fired</span> — out of the
            game.
          </span>
        </li>
      </ul>
    </>
  );
}

function WinningStep() {
  return (
    <>
      <StepHeader icon={Trophy} title="Two Ways to Win" accent="#a855f7" />
      <div className="flex flex-col gap-3">
        <div className="p-4 rounded-2xl border border-yellow-500/25 bg-yellow-950/15">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xl">💥</span>
            <p className="text-yellow-400 font-black text-sm">Chaos Victory</p>
          </div>
          <p className="text-white/60 text-xs leading-relaxed">
            Rack up{" "}
            <span className="text-white font-semibold">60 Chaos Points</span>{" "}
            from playing cards before anyone else does. Aggressive, fast,
            high-suspicion playstyle.
          </p>
        </div>
        <div className="p-4 rounded-2xl border border-green-500/25 bg-green-950/15">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xl">🏆</span>
            <p className="text-green-400 font-black text-sm">
              Survivor Victory
            </p>
          </div>
          <p className="text-white/60 text-xs leading-relaxed">
            Be the{" "}
            <span className="text-white font-semibold">last gremlin</span> who
            hasn&apos;t been fired. Patient, low-suspicion, let-everyone-
            else-get-caught playstyle.
          </p>
        </div>
      </div>
      <p className="text-white/40 text-xs mt-4 italic">
        Either path wins. Pick a lane and commit — or switch mid-game if HR
        starts closing in.
      </p>
    </>
  );
}
