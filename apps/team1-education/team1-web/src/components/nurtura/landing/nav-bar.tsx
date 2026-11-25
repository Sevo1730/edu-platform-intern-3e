/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
"use client";

import Link from "next/link";
import React from "react";
import { UserButton } from "@clerk/nextjs";
import { AuthModal } from "@/app/_components/auth-modal";

function ThemeToggle({ theme, onToggle }: any) {
  const isDusk = theme === "dusk";

  return (
    <button
      onClick={onToggle}
      title={isDusk ? "Switch to day" : "Switch to dusk"}
      style={{
        width: 38,
        height: 38,
        borderRadius: "50%",
        background: "transparent",
        border: "1px solid var(--line)",
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--ink)",
        transition: "background .2s, transform .25s",
      }}
      onMouseEnter={(event) => {
        event.currentTarget.style.background = "var(--cream)";
      }}
      onMouseLeave={(event) => {
        event.currentTarget.style.background = "transparent";
      }}
    >
      {isDusk ? (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M 13 9.5 A 5.5 5.5 0 1 1 6.5 3 A 4 4 0 0 0 13 9.5 Z" fill="var(--ink)" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--ink)" strokeWidth="1.4" strokeLinecap="round">
          <circle cx="8" cy="8" r="3" fill="var(--ink)" />
          <line x1="8" y1="1" x2="8" y2="3" />
          <line x1="8" y1="13" x2="8" y2="15" />
          <line x1="1" y1="8" x2="3" y2="8" />
          <line x1="13" y1="8" x2="15" y2="8" />
          <line x1="3" y1="3" x2="4.5" y2="4.5" />
          <line x1="11.5" y1="11.5" x2="13" y2="13" />
          <line x1="3" y1="13" x2="4.5" y2="11.5" />
          <line x1="11.5" y1="4.5" x2="13" y2="3" />
        </svg>
      )}
    </button>
  );
}

export function NavBar({ onToggleTheme, theme, isSignedIn, variant = "marketing" }: any) {
  const [activeModal, setActiveModal] = React.useState<string | null>(null);
  const isWorkspace = variant === "workspace";

  return (
    <>
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: isWorkspace ? "16px 28px" : "20px 40px",
          background: "var(--nav-bg)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderBottom: "1px solid var(--line-soft)",
        }}
      >
        {isWorkspace ? (
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Link
              href="/"
              style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}
            >
              <svg width="30" height="30" viewBox="0 0 32 32">
                <path d="M 16 28 Q 16 18 8 12 Q 14 10 16 16 Q 18 10 24 12 Q 16 18 16 28 Z" fill="var(--sage-deep)" />
                <circle cx="16" cy="28" r="2" fill="var(--bark)" />
              </svg>
              <span className="display" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.025em", color: "var(--ink)" }}>
                Nurtura
              </span>
            </Link>
            <span
              style={{
                width: 1,
                height: 22,
                background: "var(--line-soft)",
              }}
            />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              <span className="eyebrow" style={{ margin: 0 }}>
                workspace
              </span>
              <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>
                Your learning desk
              </span>
            </div>
          </div>
        ) : (
          <>
            <Link
              href="/"
              style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}
            >
              <svg width="30" height="30" viewBox="0 0 32 32">
                <path d="M 16 28 Q 16 18 8 12 Q 14 10 16 16 Q 18 10 24 12 Q 16 18 16 28 Z" fill="var(--sage-deep)" />
                <circle cx="16" cy="28" r="2" fill="var(--bark)" />
              </svg>
              <span className="display" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.025em", color: "var(--ink)" }}>
                Nurtura
              </span>
            </Link>
            <div style={{ display: "flex", gap: 36, fontSize: 14, color: "var(--ink-soft)" }}>
              {["About", "How It Works", "Features", "Contact"].map((label) => (
                <a
                  key={label}
                  href="#"
                  style={{ color: "inherit", textDecoration: "none", position: "relative" }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.color = "var(--ink)";
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.color = "var(--ink-soft)";
                  }}
                >
                  {label}
                </a>
              ))}
            </div>
          </>
        )}
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          {isSignedIn ? (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {!isWorkspace ? (
                <Link
                  href="/dashboard"
                  className="btn-leaf"
                  style={{
                    padding: "10px 18px",
                    fontSize: 13,
                    textDecoration: "none",
                  }}
                >
                  Dashboard
                </Link>
              ) : null}
              <UserButton />
            </div>
          ) : (
            <>
              <button
                onClick={() => setActiveModal("sign-in")}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 14,
                  color: "var(--ink-soft)",
                  fontFamily: "var(--font-body)",
                }}
              >
                Login
              </button>
              <button
                onClick={() => setActiveModal("sign-up")}
                className="btn-leaf"
                style={{ padding: "10px 20px", fontSize: 13 }}
              >
                Sign up
              </button>
            </>
          )}
        </div>
      </nav>
      {activeModal ? (
        <AuthModal
          mode={activeModal}
          onClose={() => setActiveModal(null)}
          onSwitch={(mode) => setActiveModal(mode)}
        />
      ) : null}
    </>
  );
}
