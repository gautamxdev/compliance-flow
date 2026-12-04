import type { MouseEvent } from "react";

/**
 * True for an ordinary primary-button click with no modifier keys. In-page nav
 * links only take over these, so Ctrl/Cmd/Shift/Alt-click keep the browser's
 * own behaviour (new tab, new window, download).
 */
export function isPlainLeftClick(
  e: Pick<MouseEvent, "button" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey" | "defaultPrevented">,
): boolean {
  return !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}
