import type { Metadata } from "next";
import { RegisterForm } from "@/components/register-form";

export const metadata: Metadata = {
  title: "Create an account | KrishiHaat",
  description: "Join KrishiHaat as a buyer or farmer group.",
};

export default function RegisterPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-[#f7f8f2] px-4 py-10 dark:bg-[#1b2f45] sm:px-6 sm:py-14">
      <RegisterForm />
    </main>
  );
}
