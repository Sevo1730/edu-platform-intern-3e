"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { AvatarDef } from "./avatar-data";

interface XpBlockDialogProps {
  av: AvatarDef | null;
  currentXP: number;
  onClose: () => void;
}

export function XpBlockDialog({ av, currentXP, onClose }: XpBlockDialogProps) {
  const needed = av ? av.requiredXP - currentXP : 0;

  return (
    <AnimatePresence>
      {av && (
        <>
          <motion.div
            key="xp-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[9998]"
            style={{ background: "rgba(0,0,0,.65)", backdropFilter: "blur(4px)" }}
          />

          <motion.div
            key="xp-dialog"
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="fixed z-[9999] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] rounded-3xl p-7 flex flex-col items-center gap-4"
            style={{
              background: "#0f0f1e",
              border: "1.5px solid rgba(239,68,68,.35)",
              boxShadow: "0 0 60px rgba(239,68,68,.2), 0 24px 64px rgba(0,0,0,.8)",
              fontFamily: "'Courier New', monospace",
            }}
          >
            <div
              className="absolute top-0 left-0 right-0 h-28 rounded-t-3xl"
              style={{
                background: "radial-gradient(ellipse at 50% 0%, rgba(239,68,68,.4) 0%, transparent 70%)",
              }}
            />

            <motion.div
              className="relative z-10 w-16 h-16 rounded-full flex items-center justify-center"
              style={{
                background: "rgba(239,68,68,.12)",
                border: "1.5px solid rgba(239,68,68,.3)",
              }}
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L2 19h20L12 2z"
                  stroke="rgba(239,68,68,.9)"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path d="M12 9v5" stroke="rgba(239,68,68,.9)" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="12" cy="17" r="1" fill="rgba(239,68,68,.9)" />
              </svg>
            </motion.div>

            <div className="relative z-10 text-center">
              <div className="text-[9px] tracking-[.25em] text-red-400/70 mb-1 uppercase">
                ◆ XP Required
              </div>
              <div className="text-lg font-black text-white tracking-tight">
                Not enough XP
              </div>
              <div className="text-[11px] text-white/35 mt-1.5 leading-relaxed">
                You need{" "}
                <span className="text-red-400 font-bold">{needed.toLocaleString()} more XP</span>
                {" "}to unlock <span className="text-white/60">{av.name}</span>
              </div>
            </div>

            <div className="relative z-10 w-full">
              <div className="flex justify-between text-[10px] text-white/30 mb-1.5">
                <span>Your XP</span>
                <span>{currentXP.toLocaleString()} / {av.requiredXP.toLocaleString()}</span>
              </div>
              <div
                className="w-full h-2 rounded-full overflow-hidden"
                style={{ background: "rgba(255,255,255,.06)" }}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((currentXP / av.requiredXP) * 100, 100)}%` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                  className="h-full rounded-full"
                  style={{ background: "linear-gradient(90deg, #ef4444, #f97316)" }}
                />
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onClose}
              className="relative z-10 w-full py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest"
              style={{
                background: "rgba(239,68,68,.1)",
                border: "1px solid rgba(239,68,68,.25)",
                color: "#fca5a5",
              }}
            >
              Got it
            </motion.button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}