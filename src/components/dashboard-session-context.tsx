"use client";

import { createContext, useContext, type ReactNode } from "react";

export type DashboardUser = {
  name: string;
  email: string;
  phone: string;
  district: string;
  address: string;
  role: "user" | "operator" | "admin";
  isVerified: boolean;
  farmName: string;
  image: string | null;
};

const DashboardSessionContext = createContext<DashboardUser | null>(null);

export function notifyDashboardPathChange(pathname: string): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("dashboard-path-change", { detail: pathname }));
  }
}

export function notifyDashboardProfileChange(
  profile: Pick<DashboardUser, "name" | "phone" | "district" | "address" | "farmName" | "image">,
): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("dashboard-profile-change", { detail: profile }));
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
