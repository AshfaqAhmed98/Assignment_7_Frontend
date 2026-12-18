"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Navbar, type NavbarUser, type UserRole } from "@/components/navbar";
import { authClient } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/auth-token";

function isNavbarRole(role: unknown): role is UserRole {
  return role === "user" || role === "operator" || role === "admin";
}

function getNavbarRole(user: unknown): UserRole | null {
  if (
    typeof user !== "object" ||
    user === null ||
    !("role" in user) ||
    !isNavbarRole(user.role)
  ) {
    return null;
  }
  return user.role;
}

function useIsDashboardRoute() {
  const pathname = usePathname();
  return pathname.startsWith("/dashboard");
}

export function PublicHeader() {
  const isDashboardRoute = useIsDashboardRoute();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  async function handleLogout() {
    try {
      const { error } = await authClient.signOut();
      if (error) {
        throw new Error(error.message || "Sign out failed.");
      }
      clearAuthToken();
      toast.success("You have been signed out.");
      router.replace("/");
      router.refresh();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Sign out failed.");
    }
  }

  const role = getNavbarRole(session?.user);
  const user: NavbarUser | null =
    session?.user && role
      ? {
          name: session.user.name,
          role,
          avatarUrl: session.user.image ?? null,
        }
      : null;

  if (isDashboardRoute) return null;
  return user ? (
    <Navbar user={user} onLogout={() => void handleLogout()} />
  ) : (
    <Navbar user={null} />
  );
}

export function PublicFooter({ children }: { children: ReactNode }) {
  const isDashboardRoute = useIsDashboardRoute();
  return isDashboardRoute ? null : <>{children}</>;
}
