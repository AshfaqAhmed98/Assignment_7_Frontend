"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getCurrentYear = () => new Date().getFullYear();
const getServerYear = () => 2026;

export function CurrentYear() {
  return useSyncExternalStore(subscribe, getCurrentYear, getServerYear);
}
