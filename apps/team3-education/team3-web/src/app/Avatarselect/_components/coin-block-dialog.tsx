// _components/coin-block-dialog.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { AvatarDef } from "./avatar-data";

interface CoinBlockDialogProps {
  av: AvatarDef | null;
  currentCoins: number;
  onClose: () => void;
}

export function CoinBlockDialog({ av, currentCoins, onClose }: CoinBlockDialogProps) {
  const needed = av ? av.price - currentCoins : 0;

  return (
    <AnimatePresence>
      {av && (
        <>
          <motion.div
            key="coin-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[9998]"
            style={{ background: "rgba(0,0,0,.65)", backdropFilter: "blur(4px)" }}
          />

          <motion.div
            key="coin-dialog"
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="fixed z-[9999] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] rounded-3xl p-7 flex flex-col items-center gap-4"
            style={{
              background: "#0f0f1e",
              border: "1.5px solid rgba(234,179,8,.35)",
              boxShadow: "0 0 60px rgba(234,179,8,.2), 0 24px 64px rgba(0,0,0,.8)",
              fontFamily: "'Courier New', monospace",
            }}
          >
            {/* Yellow glow */}
            <div
              className="absolute top-0 left-0 right-0 h-28 rounded-t-3xl"
              style={{
                background: "radial-gradient(ellipse at 50% 0%, rgba(234,179,8,.4) 0%, transparent 70%)",
              }}
            />

            {/* Coin icon */}
            <motion.div
              className="relative z-10 w-16 h-16 rounded-full flex items-center justify-center"
              style={{
                background: "rgba(234,179,8,.12)",
                border: "1.5px solid rgba(234,179,8,.3)",
              }}
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <img
                src="/coin.png"
                className="w-8 h-8"
                alt="coin"
                style={{ imageRendering: "pixelated" }}
              />
            </motion.div>

            {/* Text */}
            <div className="relative z-10 text-center">
              <div className="text-[9px] tracking-[.25em] text-yellow-400/70 mb-1 uppercase">
                ◆ Coins Required
              </div>
              <div className="text-lg font-black text-white tracking-tight">
                Not enough coins
              </div>
              <div className="text-[11px] text-white/35 mt-1.5 leading-relaxed">
                You need{" "}
                <span className="text-yellow-400 font-bold">{needed.toLocaleString()} more coins</span>
                {" "}to unlock <span className="text-white/60">{av.name}</span>
              </div>
            </div>

            {/* Coin progress bar */}
            <div className="relative z-10 w-full">
              <div className="flex justify-between text-[10px] text-white/30 mb-1.5">
                <span>Your coins</span>
                <span>{currentCoins.toLocaleString()} / {av.price.toLocaleString()}</span>
              </div>
              <div
                className="w-full h-2 rounded-full overflow-hidden"
                style={{ background: "rgba(255,255,255,.06)" }}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((currentCoins / av.price) * 100, 100)}%` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                  className="h-full rounded-full"
                  style={{ background: "linear-gradient(90deg, #eab308, #f97316)" }}
                />
              </div>
            </div>

            {/* Close button */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onClose}
              className="relative z-10 w-full py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest"
              style={{
                background: "rgba(234,179,8,.1)",
                border: "1px solid rgba(234,179,8,.25)",
                color: "#fcd34d",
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