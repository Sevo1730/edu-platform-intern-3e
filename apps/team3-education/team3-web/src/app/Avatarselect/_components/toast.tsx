"use client";

import { motion } from "framer-motion";

interface ToastProps {
  msg: string;
  type?: "error" | "success";
}

export function Toast({ msg, type = "error" }: ToastProps) {
  const isSuccess = type === "success";

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="fixed top-6 left-1/2 -translate-x-1/2 z-[99999] px-6 py-3 rounded-xl flex items-center gap-2"
      style={{
        fontFamily: "'Courier New', monospace",
        whiteSpace: "nowrap",
        background: isSuccess ? "#0f1a13" : "#1a0f0f",
        border: `1px solid ${isSuccess ? "rgba(74,222,128,.35)" : "rgba(239,68,68,.35)"}`,
        color: isSuccess ? "#86efac" : "#fca5a5",
      }}
    >
      <div
        className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[11px]"
        style={{
          background: isSuccess ? "rgba(74,222,128,.15)" : "rgba(239,68,68,.15)",
          border: `1px solid ${isSuccess ? "rgba(74,222,128,.3)" : "rgba(239,68,68,.3)"}`,
        }}
      >
        {isSuccess ? "✓" : "✕"}
      </div>
      <span className="text-[11px] font-bold tracking-[.08em] uppercase">{msg}</span>
    </motion.div>
  );
}