"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { AvatarDef } from "./avatar-data";

interface PreviewPanelProps {
  selected: AvatarDef;
  ownedIds: number[];
  saved: boolean;
  onDiscard: () => void;
  onSave: () => void;
}

export function PreviewPanel({
  selected,
  ownedIds,
  saved,
  onDiscard,
  onSave,
}: PreviewPanelProps) {
  const canSave = ownedIds.includes(selected.id);

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6">

      <div className="flex flex-col items-center">
        <motion.div
          key={selected.id}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
        >
          <Image
            src={selected.image}
            alt={selected.name}
            width={260}
            height={260}
            priority
            style={{
              imageRendering: "pixelated",
              filter: `drop-shadow(0 0 35px ${selected.glow})`,
            }}
          />
        </motion.div>

        <motion.div
          key={`name-${selected.id}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-6 text-[11px] font-black uppercase tracking-[.3em]"
          style={{ color: selected.accent, fontFamily: "'Courier New', monospace" }}
        >
          {selected.name}
        </motion.div>
      </div>

      <div className="flex gap-2" style={{ fontFamily: "'Courier New', monospace" }}>
        <button
          onClick={onDiscard}
          className="px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all hover:bg-white/10"
          style={{
            background: "rgba(255,255,255,.04)",
            border: "1px solid rgba(255,255,255,.1)",
            color: "rgba(255,255,255,.4)",
          }}
        >
          Discard
        </button>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={onSave}
          disabled={!canSave}
          className="px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all"
          style={{
            background: saved
              ? "rgba(74,222,128,.2)"
              : canSave
              ? `linear-gradient(135deg, ${selected.accent}, ${selected.accent}bb)`
              : "rgba(255,255,255,.04)",
            border: `1px solid ${canSave ? selected.accent + "66" : "rgba(255,255,255,.08)"}`,
            color: saved ? "#4ade80" : canSave ? "#fff" : "rgba(255,255,255,.2)",
            cursor: canSave ? "pointer" : "not-allowed",
            boxShadow: canSave && !saved ? `0 0 20px ${selected.glow}` : "none",
          }}
        >
          {saved ? "✓ Saved" : "Save"}
        </motion.button>
      </div>

    </div>
  );
}