"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { AvatarDef } from "./avatar-data";

interface ConfirmDialogProps {
  av: AvatarDef | null;
  coins: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ av, coins, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {av && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 z-[9998]"
            style={{ background: "rgba(0,0,0,.65)", backdropFilter: "blur(4px)" }}
          />

          <motion.div
            key="dialog"
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="fixed z-[9999] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] rounded-3xl p-7 flex flex-col items-center gap-4"
            style={{
              background: "#0f0f1e",
              border: `1.5px solid ${av.accent}44`,
              boxShadow: `0 0 60px ${av.glow}, 0 24px 64px rgba(0,0,0,.8)`,
              fontFamily: "'Courier New', monospace",
            }}
          >
            <div
              className="absolute top-0 left-0 right-0 h-32 rounded-t-3xl"
              style={{
                background: `radial-gradient(ellipse at 50% 0%, ${av.glow} 0%, transparent 70%)`,
                opacity: 0.3,
              }}
            />

            <div className="relative z-10 w-20 h-20">
              <img
                src={av.image}
                alt={av.name}
                width={80}
                height={80}
                className="w-full h-full object-contain"
                style={{ imageRendering: "pixelated", filter: `drop-shadow(0 0 18px ${av.glow})` }}
              />
            </div>

            <div className="relative z-10 text-center">
              <div
                className="text-[9px] tracking-[.25em] mb-1 uppercase"
                style={{ color: av.accent }}
              >
                ◆ Unlock Avatar
              </div>
              <div className="text-xl font-black text-white tracking-tight">
                {av.name}
              </div>
            </div>

<div
  className="relative z-10 w-full flex items-center justify-between rounded-2xl px-4 py-3"
  style={{ background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.07)" }}
>
  <span className="text-[11px] text-white/40 tracking-widest uppercase">Cost</span>
  <div className="flex items-center gap-1.5 text-base font-black" style={{ color: "#ffd700" }}>
    {av.price.toLocaleString()}
    <img src="/coin.png" className="h-5 w-5" alt="" style={{ imageRendering: "pixelated" }} />
  </div>
</div>

            <div className="relative z-10 w-full flex items-center justify-between px-1">
              <span className="text-[11px] text-white/30">Your balance</span>
              <span className="text-[11px]" style={{ color: coins - av.price >= 0 ? "#86efac" : "#fca5a5" }}>
                {coins.toLocaleString()} → {(coins - av.price).toLocaleString()}
              </span>
            </div>

            <div className="relative z-10 w-full flex gap-2 mt-1">
              <button
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all"
                style={{
                  background: "rgba(255,255,255,.04)",
                  border: "1px solid rgba(255,255,255,.1)",
                  color: "rgba(255,255,255,.4)",
                }}
              >
                Cancel
              </button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onConfirm}
                className="flex-1 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all"
                style={{
                  background: `linear-gradient(135deg, #ffd700, #ff8f00)`,
                  border: "1px solid rgba(255,215,0,.35)",
                  color: "#1a0f00",
                  boxShadow: "0 0 20px rgba(255,180,0,.3)",
                }}
              >
                ★ Confirm
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}