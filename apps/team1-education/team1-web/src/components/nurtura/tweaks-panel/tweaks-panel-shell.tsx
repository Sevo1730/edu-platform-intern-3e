/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { TWEAKS_PANEL_STYLE } from "./tweaks-panel-styles";

const postParentMessage = (message: any) => {
  if (typeof window === "undefined") return;

  try {
    window.parent?.postMessage(message, "*");
  } catch {
    // ignore parent postMessage failures in local/dev embeds
  }
};

export function TweaksPanel({ title = "Tweaks", children }: any) {
  const [open, setOpen] = React.useState(false);
  const [offset, setOffset] = React.useState({ x: 16, y: 16 });
  const dragRef = React.useRef(null);
  const offsetRef = React.useRef(offset);
  const pad = 16;

  const clampToViewport = React.useCallback(() => {
    const panel = dragRef.current;

    if (!panel) return;

    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const maxRight = Math.max(pad, window.innerWidth - width - pad);
    const maxBottom = Math.max(pad, window.innerHeight - height - pad);
    const nextOffset = {
      x: Math.min(maxRight, Math.max(pad, offsetRef.current.x)),
      y: Math.min(maxBottom, Math.max(pad, offsetRef.current.y)),
    };

    offsetRef.current = nextOffset;
    setOffset(nextOffset);
    panel.style.right = nextOffset.x + "px";
    panel.style.bottom = nextOffset.y + "px";
  }, []);

  React.useEffect(() => {
    offsetRef.current = offset;
  }, [offset]);

  React.useEffect(() => {
    if (!open) return;

    clampToViewport();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", clampToViewport);
      return () => window.removeEventListener("resize", clampToViewport);
    }

    const observer = new ResizeObserver(clampToViewport);
    observer.observe(document.documentElement);

    return () => observer.disconnect();
  }, [clampToViewport, open]);

  React.useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const type = event?.data?.type;

      if (type === "__activate_edit_mode") setOpen(true);
      else if (type === "__deactivate_edit_mode") setOpen(false);
    };

    window.addEventListener("message", onMessage);
    postParentMessage({ type: "__edit_mode_available" });

    return () => window.removeEventListener("message", onMessage);
  }, []);

  const dismiss = () => {
    setOpen(false);
    postParentMessage({ type: "__edit_mode_dismissed" });
  };

  const handleDragStart = (event: React.MouseEvent<HTMLDivElement>) => {
    const panel = dragRef.current;

    if (!panel) return;

    const rect = panel.getBoundingClientRect();
    const startX = event.clientX;
    const startY = event.clientY;
    const startRight = window.innerWidth - rect.right;
    const startBottom = window.innerHeight - rect.bottom;

    const move = (nextEvent: MouseEvent) => {
      offsetRef.current = {
        x: startRight - (nextEvent.clientX - startX),
        y: startBottom - (nextEvent.clientY - startY),
      };
      clampToViewport();
    };

    const up = () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
  };

  if (!open) return null;

  return (
    <>
      <style>{TWEAKS_PANEL_STYLE}</style>
      <div ref={dragRef} className="twk-panel" data-noncommentable="" style={{ right: offset.x, bottom: offset.y }}>
        <div className="twk-hd" onMouseDown={handleDragStart}>
          <b>{title}</b>
          <button
            className="twk-x"
            aria-label="Close tweaks"
            onMouseDown={(event) => event.stopPropagation()}
            onClick={dismiss}
          >
            ✕
          </button>
        </div>
        <div className="twk-body">{children}</div>
      </div>
    </>
  );
}
