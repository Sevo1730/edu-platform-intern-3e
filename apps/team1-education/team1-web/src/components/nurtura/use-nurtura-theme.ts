/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";

export function useNurturaTheme(tweaks: any, fontPairs: any) {
  React.useEffect(() => {
    document.documentElement.dataset.theme = tweaks.theme === "dusk" ? "dusk" : "";
    document.documentElement.dataset.palette = tweaks.palette;

    const fontPair = fontPairs[tweaks.fontPair] || fontPairs.fraunces;

    document.documentElement.style.setProperty(
      "--font-display",
      `'${fontPair.display}', serif`,
    );
    document.documentElement.style.setProperty(
      "--font-body",
      `'${fontPair.body}', sans-serif`,
    );
    document.documentElement.style.setProperty(
      "--font-italic",
      `'${fontPair.italic}', serif`,
    );
    document.documentElement.style.setProperty("--anim-speed", tweaks.speed);
  }, [fontPairs, tweaks.fontPair, tweaks.palette, tweaks.speed, tweaks.theme]);
}
