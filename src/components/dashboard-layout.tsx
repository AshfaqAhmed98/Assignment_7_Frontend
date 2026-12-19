"use client";

import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Home,
  LoaderCircle,
  LogOut,
  Menu,
  Plus,
  BarChart3,
  Boxes,
  Sprout,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { SitePreferenceControls } from "@/components/site-preference-controls";
import { authClient } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/auth-token";
import { getUserDashboardPath } from "@/lib/auth-redirect";
import {
  DashboardSessionProvider,
  type DashboardUser,
} from "@/components/dashboard-session-context";

type DashboardProfile = DashboardUser & {
  image: string | null;
};

const buyerNavigation = [
  { label: "Overview", href: "/dashboard/user", icon: Sprout },
  { label: "My Orders", href: "/dashboard/user/orders", icon: ClipboardList },
  { label: "Payment History", href: "/dashboard/user/payments", icon: CreditCard },
  { label: "Profile", href: "/dashboard/profile", icon: UserRound },
];
const operatorNavigation = [
  { label: "Overview", href: "/dashboard/operator", icon: Sprout },
  { label: "Add a Batch", href: "/dashboard/operator/add-batch", icon: Plus },
  { label: "My Batches", href: "/dashboard/operator/my-batches", icon: ClipboardList },
  { label: "Profile", href: "/dashboard/profile", icon: UserRound },
];
const adminNavigation = [
  { label: "Overview", href: "/dashboard/admin", icon: BarChart3 },
  { label: "Manage Crops", href: "/dashboard/admin/crops", icon: Sprout },
  { label: "Manage Users", href: "/dashboard/admin/users", icon: UsersRound },
  { label: "All Batches", href: "/dashboard/admin/batches", icon: Boxes },
  { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
  { label: "Profile", href: "/dashboard/profile", icon: UserRound },
];

function getDashboardRole(user: unknown): DashboardUser["role"] | null {
  if (typeof user !== "object" || user === null || !("role" in user)) {
    return null;
  }
  return user.role === "user" || user.role === "operator" || user.role === "admin"
    ? user.role
    : null;
}

function getStringField(user: unknown, key: string): string {
  if (typeof user !== "object" || user === null || !(key in user)) return "";
  const value = (user as Record<string, unknown>)[key];
  return typeof value === "string" ? value : "";
}

function getBooleanField(user: unknown, key: string): boolean {
  if (typeof user !== "object" || user === null || !(key in user)) return false;
  return (user as Record<string, unknown>)[key] === true;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "K";
}

function isActivePath(pathname: string, href: string): boolean {
  const isDashboardRoot =
    href === "/dashboard/user" ||
    href === "/dashboard/operator" ||
    href === "/dashboard/admin";
  return pathname === href || (!isDashboardRoot && pathname.startsWith(`${href}/`));
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pathname, setPathname] = useState(() =>
    typeof window === "undefined" ? "" : window.location.pathname,
  );
  const [profile, setProfile] = useState<DashboardProfile | null>(null);
  const [authError, setAuthError] = useState("");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    void authClient
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error || !data?.user) {
          router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
          return;
        }

        const role = getDashboardRole(data.user);
        if (!role) {
          setAuthError("This account does not have a dashboard role.");
          return;
        }
        if (role !== "user" && role !== "operator" && role !== "admin") {
          router.replace("/batches");
          return;
        }
        const requestedRole = pathname.split("/")[2];
        if (requestedRole !== role && pathname !== "/dashboard/profile") {
          const dashboardPath = getUserDashboardPath({ role });
          router.replace(dashboardPath);
          return;
        }

        setProfile({
          name: data.user.name,
          email: getStringField(data.user, "email"),
          phone: getStringField(data.user, "phone"),
          district: getStringField(data.user, "district"),
          address: getStringField(data.user, "address"),
          role,
          isVerified: getBooleanField(data.user, "isVerified"),
          farmName: getStringField(data.user, "farmName"),
          image: data.user.image ?? null,
        });
        setAuthError("");
      })
      .catch(() => {
        if (active) setAuthError("We couldn't verify your session. Refresh and try again.");
      });

    return () => {
      active = false;
    };
  }, [pathname, router]);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
      setIsMobileOpen(false);
    };
    const handleDashboardPathChange = (event: Event) => {
      const path = (event as CustomEvent<unknown>).detail;
      if (typeof path === "string") {
        setPathname(path);
        setIsMobileOpen(false);
      }
    };
    const handleProfileChange = (event: Event) => {
      const value = (event as CustomEvent<unknown>).detail;
      if (typeof value !== "object" || value === null) return;
      const update: Partial<DashboardUser> = {};
      if ("name" in value && typeof value.name === "string") update.name = value.name;
      if ("phone" in value && typeof value.phone === "string") update.phone = value.phone;
      if ("district" in value && typeof value.district === "string") update.district = value.district;
      if ("address" in value && typeof value.address === "string") update.address = value.address;
      if ("farmName" in value && typeof value.farmName === "string") update.farmName = value.farmName;
      if ("image" in value && (typeof value.image === "string" || value.image === null)) {
        update.image = value.image;
      }
      setProfile((current) => current ? { ...current, ...update } : current);
    };
    const handleNavigationClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === "_blank") return;
      const destination = new URL(anchor.href, window.location.href);
      if (
        destination.origin === window.location.origin &&
        destination.pathname.startsWith("/dashboard/")
      ) {
        setPathname(destination.pathname);
        setIsMobileOpen(false);
      }
    };
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("dashboard-path-change", handleDashboardPathChange);
    window.addEventListener("dashboard-profile-change", handleProfileChange);
    document.addEventListener("click", handleNavigationClick, true);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("dashboard-path-change", handleDashboardPathChange);
      window.removeEventListener("dashboard-profile-change", handleProfileChange);
      document.removeEventListener("click", handleNavigationClick, true);
    };
  }, []);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        throw new Error(error.message || "Sign out failed.");
      }
      clearAuthToken();
      toast.success("You have been signed out.");
      router.replace("/login");
      router.refresh();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Sign out failed.";
      setAuthError(message);
      toast.error(message);
      setIsSigningOut(false);
    }
  }

  if (!profile) {
    return (
      <DashboardSessionProvider value={null}>
        <div className="relative flex min-h-screen flex-1 bg-[#fbfaf5]">
          <div
            className="invisible absolute inset-0 overflow-hidden"
            aria-hidden="true"
            inert
          >
            {children}
          </div>
          <main className="fixed inset-0 z-[70] flex items-center justify-center bg-[#fbfaf5] px-5 py-16">
            {authError ? (
              <div className="max-w-md rounded-2xl border border-amber-200 bg-white p-6 text-center">
                <p className="font-semibold text-stone-900">Dashboard unavailable</p>
                <p className="mt-2 text-sm text-stone-600">{authError}</p>
                <Link href="/" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-emerald-800">
                  <ArrowLeft size={16} aria-hidden="true" /> Back home
                </Link>
              </div>
            ) : (
              <LoaderCircle aria-hidden="true" size={30} className="animate-spin text-emerald-800" />
            )}
          </main>
        </div>
      </DashboardSessionProvider>
    );
  }

  const roleLabel =
    profile.role === "operator" ? "Operator" : profile.role === "admin" ? "Admin" : "Buyer";
  const roleNavigation =
    profile.role === "operator"
      ? operatorNavigation
      : profile.role === "admin"
        ? adminNavigation
        : buyerNavigation;
  const sidebar = (
    <aside
      className={`kh-dashboard-sidebar flex h-full flex-col border-r border-emerald-950/10 bg-white dark:border-[#35443a] dark:bg-[#182019] transition-[width] duration-200 ${
        isCollapsed ? "w-[76px]" : "w-[260px]"
      }`}
    >
      <div className="flex h-[76px] items-center justify-between border-b border-stone-100 px-4">
        {!isCollapsed && (
          <Link href="/" className="flex items-center gap-2.5 font-extrabold tracking-tight text-emerald-950 dark:text-[#edf4ef]">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 ring-1 ring-emerald-950/10 dark:bg-[#fffef8] dark:ring-white/20">
              <Image src="/krishihaat-logo.svg" alt="" width={36} height={36} className="size-9" />
            </span>
            <span>Krishi<span className="text-emerald-700 dark:text-[#86efac]">Haat</span></span>
          </Link>
        )}
        {isCollapsed && (
          <Link href="/" aria-label="KrishiHaat home" className="mx-auto">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white p-1 ring-1 ring-emerald-950/10 dark:bg-[#fffef8] dark:ring-white/20">
              <Image src="/krishihaat-logo.svg" alt="" width={36} height={36} className="size-9" />
            </span>
          </Link>
        )}
        <button
          type="button"
          onClick={() => setIsCollapsed((value) => !value)}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden size-9 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 lg:flex"
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
        <button
          type="button"
          onClick={() => setIsMobileOpen(false)}
          aria-label="Close dashboard menu"
          className="flex size-9 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 lg:hidden"
        >
          <X size={19} />
        </button>
      </div>

      <nav aria-label={`${roleLabel} dashboard`} className="flex-1 space-y-1 px-3 py-5">
        {roleNavigation.map(({ label, href, icon: Icon }) => {
          const active = isActivePath(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={() => {
                setIsMobileOpen(false);
                setPathname(href);
              }}
              title={isCollapsed ? label : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors ${
                active
                  ? "bg-emerald-50 text-emerald-900"
                  : "text-stone-600 hover:bg-stone-50 hover:text-emerald-800"
              } ${isCollapsed ? "justify-center px-0" : ""}`}
            >
              <Icon size={18} aria-hidden="true" />
              {!isCollapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-stone-100 p-3">
        <Link
          href="/"
          onClick={() => {
            setIsMobileOpen(false);
          }}
          title={isCollapsed ? "Back to Home" : undefined}
          className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-stone-600 hover:bg-stone-50 hover:text-emerald-800 ${
            isCollapsed ? "justify-center px-0" : ""
          }`}
        >
          <Home size={18} aria-hidden="true" />
          {!isCollapsed && <span>Back to Home</span>}
        </Link>
      </div>
    </aside>
  );

  return (
    <div className="kh-dashboard-shell flex min-h-screen flex-1 bg-[#fbfaf5] dark:bg-[#111812]">
      <div className="hidden shrink-0 lg:block">{sidebar}</div>
      {isMobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close dashboard menu"
            onClick={() => setIsMobileOpen(false)}
            className="absolute inset-0 bg-stone-950/35"
          />
          <div className="relative h-full w-[min(84vw,300px)] shadow-2xl">{sidebar}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="kh-dashboard-header sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-4 border-b border-emerald-950/10 bg-white/95 px-4 backdrop-blur sm:px-7 dark:border-[#35443a] dark:bg-[#182019]/95">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              aria-label="Open dashboard menu"
              className="flex size-10 items-center justify-center rounded-xl border border-stone-200 text-stone-700 lg:hidden"
            >
              <Menu size={19} />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">
                {roleLabel} dashboard
              </p>
              <h1 className="mt-0.5 text-lg font-extrabold text-emerald-950 dark:text-[#edf4ef] sm:text-xl">
                {roleNavigation.find((item) => isActivePath(pathname, item.href))?.label ?? "Dashboard"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <SitePreferenceControls showLanguage={false} />
            <Link
              href="/"
              className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-50 hover:text-emerald-800 sm:inline-flex"
            >
              <Home size={16} aria-hidden="true" /> Home
            </Link>
            <Link
              href="/dashboard/profile"
              aria-label={`View ${profile.name}'s profile`}
              className="flex min-w-0 items-center gap-2 rounded-full p-1.5 pr-2 transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              {profile.image ? (
                <Image
                  src={profile.image}
                  alt=""
                  width={40}
                  height={40}
                  unoptimized
                  className="size-10 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-900">
                  {getInitials(profile.name)}
                </span>
              )}
              <span className="min-w-0">
                <span className="block max-w-24 truncate text-xs font-bold text-stone-900 sm:max-w-40 sm:text-sm">
                  {profile.name}
                </span>
                <span className="block text-[10px] font-medium text-stone-500 sm:text-xs">
                  {roleLabel}
                </span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={isSigningOut}
              aria-label="Sign out"
              title="Sign out"
              className="flex size-10 items-center justify-center rounded-xl border border-stone-200 text-stone-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
            >
              {isSigningOut ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <LogOut size={17} />
              )}
            </button>
          </div>
        </header>

        <main className="min-w-0 w-full flex-1 px-4 py-6 sm:px-7 sm:py-8">
          <DashboardSessionProvider value={profile}>{children}</DashboardSessionProvider>
        </main>
      </div>
    </div>
  );
}
