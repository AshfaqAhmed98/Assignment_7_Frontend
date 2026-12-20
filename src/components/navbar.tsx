"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SitePreferenceControls } from "@/components/site-preference-controls";
import { useSitePreferences } from "@/components/site-preferences-provider";

export type UserRole = "user" | "operator" | "admin";

export interface NavbarUser {
  name: string;
  role: UserRole;
  avatarUrl?: string | null;
}

type NavbarProps =
  | { user: null }
  | { user: NavbarUser; onLogout: () => void };

const publicLinks = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "Harvest Assistant", href: "/assistant" },
  { label: "About", href: "/about" },
];

const dashboardPaths: Record<UserRole, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

const roleLabels: Record<UserRole, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
};

function isCurrentRoute(pathname: string, href: string) {
  return href === "/"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

export function Navbar(props: NavbarProps) {
  const { user } = props;
  const { t } = useSitePreferences();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPublicLinks = (mobile = false) =>
    publicLinks.map(({ label, href }) => {
      const active = isCurrentRoute(pathname, href);
      return (
        <Link
          key={href}
          href={href}
          aria-current={active ? "page" : undefined}
          onClick={() => setMobileMenuOpen(false)}
          className={
            mobile
              ? `flex items-center justify-between rounded-xl px-4 py-3.5 text-[15px] font-medium transition-colors ${
                  active
                    ? "bg-emerald-50 text-emerald-900"
                    : "text-stone-600 hover:bg-stone-50 hover:text-emerald-800"
                }`
              : `relative rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "text-emerald-950 dark:text-[#edf4ef]"
                    : "text-stone-600 hover:text-emerald-800 dark:text-[#dce9df] dark:hover:text-[#86efac]"
                }`
          }
        >
          {!mobile && active && (
            <motion.span
              layoutId="navbar-active-link"
              className="absolute inset-0 rounded-full bg-white shadow-sm ring-1 ring-emerald-900/5"
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
            />
          )}
          <span className={!mobile && active ? "relative z-10" : ""}>{t(label)}</span>
          {mobile && active && <Leaf aria-hidden="true" size={16} className="text-emerald-700" />}
        </Link>
      );
    });

  const profileImage = user?.avatarUrl ? (
    <Image
      src={user.avatarUrl}
      alt={`${user.name}'s profile`}
      width={40}
      height={40}
      unoptimized
      className="size-10 rounded-full object-cover"
    />
  ) : (
    <span className="flex size-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-800">
      {user ? getInitials(user.name) : null}
    </span>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-950/[0.08] bg-[#fffdf8]/95 shadow-[0_8px_30px_-22px_rgba(18,68,46,0.42)] backdrop-blur-xl dark:border-[#35443a] dark:bg-[#182019]/95">
      <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-900 via-emerald-500 to-amber-400" />
      <div className="mx-auto flex h-[82px] max-w-[1440px] items-center justify-between gap-5 px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
          aria-label="KrishiHaat home"
          onClick={() => setMobileMenuOpen(false)}
        >
          <span className="relative flex size-16 shrink-0 items-center justify-center rounded-[18px] border border-emerald-950/10 bg-white p-2 shadow-[0_10px_28px_-16px_rgba(0,0,0,0.85)] ring-2 ring-white/90 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 dark:border-white/30 dark:bg-[#fffef8] dark:ring-white/25">
            <Image
              src="/krishihaat-logo.svg"
              alt=""
              fill
              sizes="48px"
              priority
              className="object-contain p-1"
            />
          </span>
          <span className="flex flex-col">
            <span className="text-[20px] font-extrabold leading-tight tracking-[-0.045em] text-emerald-950 dark:text-[#edf4ef] sm:text-[22px]">
              Krishi<span className="text-emerald-700 dark:text-[#86efac]">Haat</span>
            </span>
            <span className="mt-1 hidden text-[9px] font-bold uppercase tracking-[0.19em] text-stone-500 dark:text-[#b8c6bc] sm:block">
              {t("Grown with care")}
            </span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 rounded-full border border-stone-200/70 bg-stone-100/80 p-1 dark:border-[#35443a] dark:bg-[#263329] lg:flex"
        >
          {renderPublicLinks()}
        </nav>

        <div className="hidden min-w-[400px] items-center justify-end gap-2.5 lg:flex">
          <SitePreferenceControls />
          {props.user === null ? (
            <>
              <Link
                href="/login"
                aria-current={pathname === "/login" ? "page" : undefined}
                className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                  pathname === "/login"
                    ? "bg-emerald-50 text-emerald-800 dark:bg-[#203428] dark:text-[#86efac]"
                    : "text-stone-700 hover:bg-stone-50 hover:text-emerald-800 dark:text-[#dce9df] dark:hover:bg-[#263329] dark:hover:text-[#86efac]"
                }`}
              >
                {t("Login")}
              </Link>
              <Link
                href="/register"
                aria-current={pathname === "/register" ? "page" : undefined}
                className={`group inline-flex items-center gap-2 rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white shadow-[0_5px_14px_-7px_rgba(6,78,59,0.9)] transition-all hover:-translate-y-0.5 hover:bg-emerald-900 hover:shadow-[0_8px_18px_-8px_rgba(6,78,59,0.9)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                  pathname === "/register" ? "ring-2 ring-emerald-300 ring-offset-2" : ""
                }`}
              >
                {t("Join KrishiHaat")}
                <ArrowRight
                  aria-hidden="true"
                  size={15}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </>
          ) : (
            <details className="group relative">
              <summary
                aria-label={t("Open profile menu")}
                className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-stone-200/80 bg-white p-1 pr-3 shadow-sm transition-all hover:border-emerald-200 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 [&::-webkit-details-marker]:hidden"
              >
                {profileImage}
                <span className="hidden max-w-32 truncate text-sm font-semibold text-stone-800 lg:inline">
                  {props.user.name}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  size={16}
                  className="text-stone-500 transition-transform group-open:rotate-180"
                />
              </summary>
              <div className="absolute right-0 mt-3 w-64 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl shadow-stone-900/10">
                <div className="border-b border-stone-100 px-3 py-3">
                  <p className="truncate text-sm font-semibold text-stone-900">
                    {props.user.name}
                  </p>
                  <span className="mt-1 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                    {t(roleLabels[props.user.role])}
                  </span>
                </div>
                <Link
                  href={dashboardPaths[props.user.role]}
                  aria-current={
                    isCurrentRoute(pathname, dashboardPaths[props.user.role]) ? "page" : undefined
                  }
                  className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <LayoutDashboard aria-hidden="true" size={17} />
                  {t("Dashboard")}
                </Link>
                <button
                  type="button"
                  onClick={props.onLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
                >
                  <LogOut aria-hidden="true" size={17} />
                  {t("Logout")}
                </button>
              </div>
            </details>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <SitePreferenceControls showLanguage={false} />
          <button
            type="button"
            aria-label={t(mobileMenuOpen ? "Close navigation menu" : "Open navigation menu")}
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenuOpen ? "mobile-navigation" : undefined}
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex size-11 items-center justify-center rounded-xl border border-stone-200/80 bg-white text-stone-700 shadow-sm transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            {mobileMenuOpen ? <X aria-hidden="true" size={23} /> : <Menu aria-hidden="true" size={23} />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="overflow-hidden border-t border-stone-100 bg-[#fffdf8] shadow-lg shadow-stone-900/5 lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6"
            >
              {renderPublicLinks(true)}
              <div className="mt-3 border-t border-stone-100 pt-3">
                <SitePreferenceControls compact showTheme={false} />
              </div>
              <div className="mt-4 border-t border-stone-100 pt-4">
                {props.user === null ? (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/login"
                      aria-current={pathname === "/login" ? "page" : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`rounded-xl border px-4 py-3 text-center text-sm font-semibold transition-colors ${
                        pathname === "/login"
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-stone-200 text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      {t("Login")}
                    </Link>
                    <Link
                      href="/register"
                      aria-current={pathname === "/register" ? "page" : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-center text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 ${
                        pathname === "/register" ? "ring-2 ring-emerald-300 ring-offset-2" : ""
                      }`}
                    >
                      {t("Join KrishiHaat")}
                      <ArrowRight aria-hidden="true" size={15} />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 px-3 py-2">
                      {profileImage}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-stone-900">
                          {props.user.name}
                        </p>
                        <span className="text-xs font-medium text-emerald-800">
                          {t(roleLabels[props.user.role])}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={dashboardPaths[props.user.role]}
                      aria-current={
                        isCurrentRoute(pathname, dashboardPaths[props.user.role])
                          ? "page"
                          : undefined
                      }
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-stone-700 transition-colors hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      {props.user.role === "user" ? (
                        <LayoutDashboard aria-hidden="true" size={17} />
                      ) : (
                        <Leaf aria-hidden="true" size={17} />
                      )}
                      {t("Dashboard")}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        props.onLogout();
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
                    >
                      <LogOut aria-hidden="true" size={17} />
                      {t("Logout")}
                    </button>
                  </div>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
