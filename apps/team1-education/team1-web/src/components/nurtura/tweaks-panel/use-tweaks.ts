/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";

const postParentMessage = (message: any) => {
  if (typeof window === "undefined") return;

  try {
    window.parent?.postMessage(message, "*");
  } catch {
    // ignore parent postMessage failures in local/dev embeds
  }
};

export function useTweaks(defaults: any) {
  const [values, setValues] = React.useState(defaults);

  const setTweak = React.useCallback((keyOrEdits: any, val: any) => {
    const edits =
      typeof keyOrEdits === "object" && keyOrEdits !== null
        ? keyOrEdits
        : { [keyOrEdits]: val };

    setValues((current) => ({ ...current, ...edits }));
    postParentMessage({ type: "__edit_mode_set_keys", edits });
  }, []);

  return [values, setTweak];
}
