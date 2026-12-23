"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { PUMPS_TO_POP, type Gender } from "@/lib/gender/reveal";

const START_SCALE = 0.6;
const FULL_SCALE = 1.1;
const PIECE_COUNT = 14;
const PIECE_DISTANCE = 150;

export const GENDER_COLOR: Record<Gender, string> = {
  boy: "var(--color-boy)",
  girl: "var(--color-girl)",
};

const PIECES = Array.from({ length: PIECE_COUNT }, (_, i) => {
  const angle = (i / PIECE_COUNT) * Math.PI * 2;
  return {
    x: Math.round(Math.cos(angle) * PIECE_DISTANCE),
    y: Math.round(Math.sin(angle) * PIECE_DISTANCE),
  };
});

// 揭曉前的氣球一半粉紅一半粉藍，看不出答案
export const MysteryBalloon = () => {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 200 260" aria-hidden className="h-full w-auto">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.35" stopColor="var(--color-girl)" />
          <stop offset="0.65" stopColor="var(--color-boy)" />
        </linearGradient>
      </defs>
      <path
        d="M100 208 q-14 18 0 30 t0 22"
        fill="none"
        stroke="var(--color-brand-accent)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M100 6 C48 6 14 46 14 96 C14 148 62 184 100 198 C138 184 186 148 186 96 C186 46 152 6 100 6 Z"
        fill={`url(#${gradientId})`}
      />
      <path d="M90 210 L100 194 L110 210 Z" fill="var(--color-brand-accent)" />
      <ellipse
        cx="62"
        cy="58"
        rx="14"
        ry="24"
        fill="#ffffff"
        opacity="0.5"
        transform="rotate(28 62 58)"
      />
      <text
        x="100"
        y="134"
        textAnchor="middle"
        fontSize="92"
        fontWeight="700"
        fill="#ffffff"
      >
        ?
      </text>
    </svg>
  );
};

export const BalloonStage = ({
  pumps,
  burst,
  hint,
  reduced,
  onPump,
}: {
  pumps: number;
  /** 氣球爆開時的性別；還沒爆是 null */
  burst: Gender | null;
  hint: string;
  reduced: boolean;
  onPump: () => void;
}) => (
  <button
    type="button"
    onClick={onPump}
    disabled={burst !== null}
    className="relative mx-auto grid h-96 w-full touch-manipulation select-none place-items-center overflow-hidden rounded-[2rem] bg-white/60 outline-none ring-1 ring-brand-soft/60 focus-visible:ring-4 focus-visible:ring-brand"
  >
    {burst ? (
      <span aria-hidden className="relative">
        {PIECES.map((piece, i) => (
          <motion.span
            key={i}
            className="absolute size-6 rounded-full"
            style={{ backgroundColor: GENDER_COLOR[burst] }}
            initial={{ x: 0, y: 0, scale: 1.6, opacity: 1 }}
            animate={{
              x: reduced ? 0 : piece.x,
              y: reduced ? 0 : piece.y,
              scale: 0.4,
              opacity: 0,
            }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        ))}
      </span>
    ) : (
      <motion.span
        className="-mt-8 block h-72"
        initial={false}
        animate={{
          scale:
            START_SCALE + (FULL_SCALE - START_SCALE) * (pumps / PUMPS_TO_POP),
        }}
        transition={
          reduced
            ? { duration: 0 }
            : { type: "spring", stiffness: 420, damping: 11 }
        }
      >
        <MysteryBalloon />
      </motion.span>
    )}
    <span
      aria-live="polite"
      className="absolute inset-x-0 bottom-4 text-sm font-medium text-brand-ink"
    >
      {burst ? "" : hint}
    </span>
  </button>
);
