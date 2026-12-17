"use client";

import { createContext, useContext } from "react";

const DashboardSessionContext = createContext(false);

export const DashboardSessionProvider = DashboardSessionContext.Provider;

export function useDashboardSessionReady(): boolean {
  return useContext(DashboardSessionContext);
}
