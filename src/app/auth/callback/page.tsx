"use client";

import { useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { refreshAuthToken } from "@/lib/auth-token";
import { getUserDashboardPath } from "@/lib/auth-redirect";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function finishSignIn() {
      try {
        const { data: session, error } = await authClient.getSession();
        if (error || !session?.user) {
          throw new Error("We couldn't load your signed-in session.");
        }
        await refreshAuthToken();
        if (!active) return;

        router.replace(getUserDashboardPath(session.user));
        router.refresh();
      } catch {
        if (!active) return;
        toast.error("Google sign-in couldn't be completed. Please try again.");
        router.replace("/login");
      }
    }

    void finishSignIn();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="flex flex-1 items-center justify-center bg-[#f7f8f2] px-4 py-10">
      <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white px-6 py-5 text-sm font-medium text-stone-700 shadow-sm">
        <LoaderCircle aria-hidden="true" size={18} className="animate-spin text-emerald-700" />
        Completing your sign-in…
      </div>
    </main>
  );
}
