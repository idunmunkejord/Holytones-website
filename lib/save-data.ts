"use client";

import { useSyncExternalStore } from "react";

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

// True for visitors who have turned on data saving or are on a very slow (2G) connection.
export function savesData() {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (connection?.saveData) return true;
  if (connection?.effectiveType && /(^|-)2g$/.test(connection.effectiveType)) return true;
  return window.matchMedia("(prefers-reduced-data: reduce)").matches;
}

// True for visitors who have asked their device for less motion.
export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// The settings rarely change while a page is open, so there is nothing to listen for.
const subscribe = () => () => {};

// Runs a check of the visitor's settings in the browser. Gives null on the server and before
// the page is interactive, so components can send their lightest version until it is known.
export function useBrowserCheck(check: () => boolean): boolean | null {
  return useSyncExternalStore(subscribe, check, () => null);
}
