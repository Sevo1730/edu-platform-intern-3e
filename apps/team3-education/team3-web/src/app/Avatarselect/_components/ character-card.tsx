"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import type { AvatarDef } from "./avatar-data";

interface CharacterCardProps {
  av: AvatarDef;
  isOwned: boolean;
  isSelected: boolean;
  canAfford: boolean;
  isXpMet: boolean;
  onUnlock: (id: number) => void;
  onSelect: (id: number) => void;
}

export function CharacterCard({
  av,
  isOwned,
  isSelected,
  canAfford,
  isXpMet,
  onUnlock,
  onSelect,
}: CharacterCardProps) {

  const tryUnlock = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUnlock(av.id);
  };

  return (
    <motion.div
      layout
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      onClick={() => isOwned && onSelect(av.id)}
      className="relative flex flex-col items-center rounded-3xl overflow-hidden"
      style={{
        cursor: isOwned ? "pointer" : "default",
        padding: "20px 16px 16px",
        background: isSelected
          ? `linear-gradient(160deg, ${av.bg}, rgba(255,255,255,.04))`
          : isOwned
          ? "rgba(255,255,255,.04)"
          : "rgba(255,255,255,.03)",
        border: isSelected
          ? `1.5px solid ${av.accent}`
          : isOwned
          ? "1.5px solid rgba(255,255,255,.07)"
          : `1.5px solid ${av.accent}28`,
      }}
    >
      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at 50% 35%, ${av.glow} 0%, transparent 68%)`,
            }}
          />
        )}
      </AnimatePresence>

      {!isOwned && (
        <div
          className="absolute inset-0 pointer-events-none rounded-3xl"
          style={{
            background: `radial-gradient(ellipse at 50% 40%, ${av.accent}0a 0%, rgba(0,0,0,.45) 100%)`,
          }}
        />
      )}

      {/* Name badge */}
      <div
        className="absolute top-3 left-3 text-[9px] font-black px-2 py-[3px] rounded-full"
        style={{
          background: `${av.accent}18`,
          border: `1px solid ${av.accent}44`,
          color: isOwned ? av.accent : `${av.accent}88`,
        }}
      >
        {av.name}
      </div>

      {/* Lock icon — XP хүрээгүй үед л харагдана */}
      {!isOwned && !isXpMet && (
        <div
          className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center"
          style={{
            background: "rgba(0,0,0,.5)",
            border: `1px solid ${av.accent}55`,
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
            <rect x="5" y="11" width="14" height="10" rx="2" fill={`${av.accent}22`} stroke={av.accent} strokeWidth="2"/>
            <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke={av.accent} strokeWidth="2" strokeLinecap="round"/>
            <circle cx="12" cy="16" r="1.5" fill={av.accent}/>
          </svg>
        </div>
      )}

      {/* IMAGE */}
      <div className="relative mt-6 mb-3">
        <Image
          src={av.image}
          alt={av.name}
          width={90}
          height={90}
          className="object-contain transition-all duration-300"
          style={{
            imageRendering: "pixelated",
            filter: isOwned || isXpMet
              ? "none"
              : `blur(0.5px) grayscale(0.4) brightness(0.55) saturate(0.6)`,
            opacity: isOwned || isXpMet ? 1 : 0.75,
          }}
        />
      </div>

      {/* Name */}
      <div
        className="text-[11px] font-black mb-3 uppercase tracking-widest"
        style={{
          color: isOwned ? "#fff" : "rgba(255,255,255,.45)",
        }}
      >
        {av.name}
      </div>

      {/* BUTTON */}
      {isOwned ? (
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={(e) => { e.stopPropagation(); onSelect(av.id); }}
          className="w-full py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest"
          style={{
            background: isSelected ? av.accent : `${av.accent}18`,
            border: `1px solid ${av.accent}`,
            color: isSelected ? "#fff" : av.accent,
          }}
        >
          {isSelected ? "✓ Equipped" : "Select"}
        </motion.button>
      ) : (
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={tryUnlock}
          className="w-full py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1"
          style={{
            background: canAfford && isXpMet
              ? "linear-gradient(135deg, #ffd700, #ff8f00)"
              : `${av.accent}10`,
            border: canAfford && isXpMet
              ? "1px solid rgba(255,215,0,.4)"
              : `1px solid ${av.accent}30`,
            color: canAfford && isXpMet ? "#1a0f00" : `${av.accent}99`,
            cursor: "pointer",
          }}
        >
          {av.price.toLocaleString()}
          <img src="/coin.png" className="h-4 w-4" alt="" style={{ imageRendering: "pixelated" }} />
        </motion.button>
      )}
    </motion.div>
  );
}