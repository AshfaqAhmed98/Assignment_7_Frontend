"use client";

import { createContext, useContext, type ReactNode } from "react";

export type DashboardUser = {
  name: string;
  email: string;
  phone: string;
  role: "user" | "operator" | "admin";
  isVerified: boolean;
  farmName: string;
};

const DashboardSessionContext = createContext<DashboardUser | null>(null);

export function notifyDashboardPathChange(pathname: string): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("dashboard-path-change", { detail: pathname }));
  }
}

export function useDashboardSessionReady(): boolean {
  return useContext(DashboardSessionContext) !== null;
}

export function useDashboardSession(): DashboardUser | null {
  return useContext(DashboardSessionContext);
}

export function DashboardSessionProvider({
  value,
  children,
}: {
  value: DashboardUser | null;
  children: ReactNode;
}) {
  return (
    <DashboardSessionContext.Provider value={value}>
      {children}
    </DashboardSessionContext.Provider>
  );
}
