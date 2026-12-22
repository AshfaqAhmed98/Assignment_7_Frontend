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
import { useEffect, useState } from "react";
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

const particlePath =
  "M6.937 3.846 7.75 1l.813 2.846a5.2 5.2 0 0 0 3.09 3.09L14.5 7.75l-2.847.813a5.2 5.2 0 0 0-3.09 3.09L7.75 14.5l-.813-2.847a5.2 5.2 0 0 0-3.09-3.09L1 7.75l2.847-.813a5.2 5.2 0 0 0 3.09-3.09Z";

function SparkleParticles() {
  return (
    <span aria-hidden="true" className="kh-sparkle-particle-pen">
      {Array.from({ length: 14 }, (_, index) => (
        <svg key={index} viewBox="0 0 15 15" className="kh-sparkle-particle">
          <path d={particlePath} />
        </svg>
      ))}
    </span>
  );
}

function SparkleLoginLink({
  active,
  label,
  onClick,
  className = "",
}: {
  active: boolean;
  label: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <span className={`kh-sparkle-login-wrap ${className}`}>
      <Link
        href="/login"
        aria-current={active ? "page" : undefined}
        onClick={onClick}
        className="kh-sparkle-login"
      >
        <span aria-hidden="true" className="kh-sparkle-glint" />
        <span aria-hidden="true" className="kh-sparkle-backdrop" />
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="kh-sparkle-icon"
        >
          <path d="M14.187 8.096 15 5.25l.813 2.846a6.1 6.1 0 0 0 4.09 4.09L22.75 13l-2.846.813a6.1 6.1 0 0 0-4.09 4.09L15 20.75l-.813-2.846a6.1 6.1 0 0 0-4.09-4.09L7.25 13l2.846-.813a6.1 6.1 0 0 0 4.09-4.09Z" />
          <path d="m6 14.25-.259 1.035a4.4 4.4 0 0 1-3.206 3.206L1.5 18.75l1.035.259a4.4 4.4 0 0 1 3.206 3.206L6 23.25l.259-1.035a4.4 4.4 0 0 1 3.206-3.206L10.5 18.75l-1.035-.259a4.4 4.4 0 0 1-3.206-3.206Z" />
          <path d="m6.5 3-.197.592a2.1 2.1 0 0 1-1.211 1.211L4.5 5l.592.197a2.1 2.1 0 0 1 1.211 1.211L6.5 7l.197-.592a2.1 2.1 0 0 1 1.211-1.211L8.5 5l-.592-.197a2.1 2.1 0 0 1-1.211-1.211Z" />
        </svg>
        <span className="kh-sparkle-label">{label}</span>
      </Link>
      <SparkleParticles />
    </span>
  );
}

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
  const [translationsReady, setTranslationsReady] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setTranslationsReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const translate = (text: string) => translationsReady ? t(text) : text;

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
                    ? "bg-gradient-to-r from-[#e1f1ff] to-[#efebff] text-[#075985] dark:from-[#123247] dark:to-[#282447] dark:text-[#8dcfff]"
                    : "text-stone-600 hover:bg-sky-50 hover:text-emerald-800 dark:text-[#dceeff] dark:hover:bg-[#213650] dark:hover:text-[#8dcfff]"
                }`
              : `relative rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "text-[#075985] dark:text-[#edf4ff]"
                    : "text-stone-600 hover:text-emerald-800 dark:text-[#dceeff] dark:hover:text-[#55b4ff]"
                }`
          }
        >
          {!mobile && active && (
            <motion.span
              layoutId="navbar-active-link"
              className="absolute inset-0 rounded-full bg-gradient-to-r from-[#dff2ff] via-[#edf6ff] to-[#eee9ff] shadow-sm ring-1 ring-[#098eed]/15 dark:from-[#123247] dark:via-[#172b43] dark:to-[#282447]"
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
            />
          )}
          <span className={!mobile && active ? "relative z-10" : ""}>{translate(label)}</span>
          {mobile && active && (
            <Leaf aria-hidden="true" size={16} className="text-[#0875c5] dark:text-[#8dcfff]" />
          )}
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
    <header className="sticky top-0 z-50 border-b border-[#d7e8f5]/80 bg-[linear-gradient(110deg,rgba(239,248,255,0.96)_0%,rgba(255,253,248,0.97)_52%,rgba(245,242,255,0.96)_100%)] shadow-[0_8px_30px_-22px_rgba(9,142,237,0.34)] backdrop-blur-xl dark:border-[#234969] dark:bg-[linear-gradient(110deg,rgba(16,24,39,0.97)_0%,rgba(23,43,67,0.97)_52%,rgba(32,33,63,0.97)_100%)]">
      <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#42d8d0] via-[#098eed] to-[#8b5cf6]" />
      <div className="mx-auto flex h-[82px] max-w-[1440px] items-center justify-between gap-5 px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
          aria-label="KrishiHaat home"
          onClick={() => setMobileMenuOpen(false)}
        >
          <span className="relative flex size-16 shrink-0 items-center justify-center rounded-[18px] border border-[#cfe3f3] bg-white p-2 shadow-[0_10px_28px_-16px_rgba(9,142,237,0.28)] ring-2 ring-[#dbeafe] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 dark:border-white/30 dark:bg-[#fffef8] dark:ring-[#4eabf0]/30">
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
            <span className="text-[20px] font-extrabold leading-tight tracking-[-0.045em] text-emerald-950 dark:text-[#edf4ff] sm:text-[22px]">
              Krishi<span className="text-emerald-700 dark:text-[#55b4ff]">Haat</span>
            </span>
            <span className="mt-1 hidden text-[9px] font-bold uppercase tracking-[0.19em] text-stone-500 dark:text-[#b8c6bc] sm:block">
              {translate("Grown with care")}
            </span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 rounded-full border border-[#cfe3f3]/80 bg-[#eaf4fb]/75 p-1 dark:border-[#355372] dark:bg-[#102235]/75 lg:flex"
        >
          {renderPublicLinks()}
        </nav>

        <div className="hidden min-w-[400px] items-center justify-end gap-2.5 lg:flex">
          <SitePreferenceControls />
          {props.user === null ? (
            <>
              <SparkleLoginLink active={pathname === "/login"} label={translate("Login")} />
              <Link
                href="/register"
                aria-current={pathname === "/register" ? "page" : undefined}
                className={`group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0875c5] via-[#098eed] to-[#6557d2] px-5 py-3 text-sm font-semibold text-white shadow-[0_5px_14px_-7px_rgba(9,142,237,0.58)] transition-all hover:-translate-y-0.5 hover:brightness-95 hover:shadow-[0_8px_18px_-8px_rgba(101,87,210,0.62)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                  pathname === "/register" ? "ring-2 ring-emerald-300 ring-offset-2" : ""
                }`}
              >
                {translate("Join KrishiHaat")}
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
                aria-label={translate("Open profile menu")}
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
                    {translate(roleLabels[props.user.role])}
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
                  {translate("Dashboard")}
                </Link>
                <button
                  type="button"
                  onClick={props.onLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
                >
                  <LogOut aria-hidden="true" size={17} />
                  {translate("Logout")}
                </button>
              </div>
            </details>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <SitePreferenceControls iconOnlyLanguage />
          <button
            type="button"
            aria-label={translate(mobileMenuOpen ? "Close navigation menu" : "Open navigation menu")}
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
            className="overflow-hidden border-t border-[#d7e8f5] bg-[linear-gradient(110deg,#f3f9ff_0%,#fffdf8_55%,#f6f3ff_100%)] shadow-lg shadow-stone-900/5 dark:border-[#234969] dark:bg-[linear-gradient(110deg,rgba(16,24,39,0.97)_0%,rgba(23,43,67,0.97)_52%,rgba(32,33,63,0.97)_100%)] lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6"
            >
              {renderPublicLinks(true)}
              <div className="mt-4 border-t border-stone-100 pt-4">
                {props.user === null ? (
                  <div className="grid grid-cols-2 gap-3">
                    <SparkleLoginLink
                      active={pathname === "/login"}
                      label={translate("Login")}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full"
                    />
                    <Link
                      href="/register"
                      aria-current={pathname === "/register" ? "page" : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0875c5] via-[#098eed] to-[#6557d2] px-4 py-3 text-center text-sm font-semibold text-white shadow-sm transition-all hover:brightness-95 ${
                        pathname === "/register" ? "ring-2 ring-emerald-300 ring-offset-2" : ""
                      }`}
                    >
                      {translate("Join KrishiHaat")}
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
                          {translate(roleLabels[props.user.role])}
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
                      {translate("Dashboard")}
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
                      {translate("Logout")}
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
