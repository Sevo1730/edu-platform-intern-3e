"use client";

import { motion } from "framer-motion";
import { AVATARS } from "./avatar-data";
import { CharacterCard } from "./ character-card";

interface CharacterListProps {
  ownedIds: number[];
  selectedId: number;
  coins: number;
  currentXP: number;
  onUnlock: (id: number) => void;
  onSelect: (id: number) => void;
}

export function CharacterList({
  ownedIds,
  selectedId,
  coins,
  currentXP,
  onUnlock,
  onSelect,
}: CharacterListProps) {
  return (
    <div
      className="w-[420px] flex flex-col"
      style={{
        background: "rgba(255,255,255,.015)",
        fontFamily: "'Courier New', monospace",
      }}
    >
      <div
        className="px-7 pt-7 pb-5 border-b"
        style={{ borderColor: "rgba(255,255,255,.06)" }}
      >
        <div className="text-[10px] tracking-[.2em] text-white/30 mb-1">
          ◆ AVATAR FORGE
        </div>
        <div className="text-2xl font-black tracking-tight text-white">
          Craft your brawler
        </div>
        <div className="text-[11px] text-white/30 mt-1">
          {ownedIds.length}/{AVATARS.length} unlocked ·{" "}
          <span style={{ color: "#ffd700" }}>{coins.toLocaleString()} coins</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-3">
        {AVATARS.map((av, i) => (
          <motion.div
            key={av.id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
          >
            <CharacterCard
              av={av}
              isOwned={ownedIds.includes(av.id)}
              isSelected={selectedId === av.id}
              canAfford={coins >= av.price}
              isXpMet={currentXP >= av.requiredXP}
              onUnlock={onUnlock}
              onSelect={onSelect}
            />
          </motion.div>
        ))}
      </div>

      <div
        className="px-7 py-4 border-t flex items-center gap-3"
        style={{
          borderColor: "rgba(255,255,255,.06)",
          background: "rgba(255,255,255,.02)",
        }}
      >
        <span className="text-base">🏆</span>
        <span className="text-[11px] text-white/35">
          <span className="text-white font-bold">
            {ownedIds.length} items unlocked.
          </span>{" "}
          Secret avatar awaits...
        </span>
      </div>
    </div>
  );
}