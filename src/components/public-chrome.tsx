"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/navbar";

function useIsDashboardRoute() {
  const pathname = usePathname();
  return pathname.startsWith("/dashboard");
}

export function PublicHeader() {
  const isDashboardRoute = useIsDashboardRoute();
  return isDashboardRoute ? null : <Navbar user={null} />;
}

export function PublicFooter({ children }: { children: ReactNode }) {
  const isDashboardRoute = useIsDashboardRoute();
  return isDashboardRoute ? null : <>{children}</>;
}
