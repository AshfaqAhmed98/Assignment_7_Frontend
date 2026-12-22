import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Log in | KrishiHaat",
  description: "Log in to your KrishiHaat account.",
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-[#f7f8f2] px-4 py-10 dark:bg-[#1b2f45] sm:px-6 sm:py-14">
      <Suspense
        fallback={
          <div className="w-full max-w-[520px] rounded-[28px] border border-stone-200 bg-white px-6 py-10 text-center text-sm text-stone-600 shadow-sm">
            Loading sign-in…
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </main>
  );
}
