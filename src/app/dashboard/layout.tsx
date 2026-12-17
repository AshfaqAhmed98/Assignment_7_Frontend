import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";

export default function DashboardRouteLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen flex-1 items-center justify-center bg-[#fbfaf5]">
          <LoaderCircle aria-label="Loading dashboard" size={30} className="animate-spin text-emerald-800" />
        </main>
      }
    >
      <DashboardLayout>{children}</DashboardLayout>
    </Suspense>
  );
}
