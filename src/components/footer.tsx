"use client";

import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone, Sprout } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CurrentYear } from "@/components/current-year";
import { useSitePreferences } from "@/components/site-preferences-provider";

type SocialIconName = "facebook" | "instagram" | "x";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "About KrishiHaat", href: "/about" },
  { label: "Login", href: "/login" },
];

const cropCategories = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
];

const socialLinks = [
  { label: "Facebook", href: "https://facebook.com/krishihaat", icon: "facebook" },
  { label: "Instagram", href: "https://instagram.com/krishihaat", icon: "instagram" },
  { label: "X", href: "https://x.com/krishihaat", icon: "x" },
] satisfies { label: string; href: string; icon: SocialIconName }[];

function XIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-[17px]"
    >
      <path d="M18.9 1.2h3.7l-8.1 9.3L24 23h-7.4l-5.8-7.6L4.2 23H.5l8.7-9.9L0 1.2h7.6l5.2 6.9 6.1-6.9Zm-1.3 19.6h2L6.5 3.3H4.3l13.3 17.5Z" />
    </svg>
  );
}

function SocialIcon({ icon }: { icon: SocialIconName }) {
  if (icon === "facebook") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-[17px]">
        <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.3H7.5V13h2.7v8h3.3Z" />
      </svg>
    );
  }

  if (icon === "instagram") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="size-[17px]"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.8" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return <XIcon />;
}

export function Footer() {
  const { t } = useSitePreferences();
  return (
    <footer className="relative mt-auto overflow-hidden bg-[#062d21] text-emerald-50">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-300 via-lime-300 to-emerald-400" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-36 size-[520px] rounded-full bg-emerald-400/[0.12] blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-56 -left-40 size-[460px] rounded-full bg-lime-300/[0.08] blur-[100px]"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 pb-7 pt-10 sm:px-8 sm:pt-14 lg:px-10">
        <div className="grid gap-7 rounded-[28px] border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.025] p-5 shadow-[0_24px_70px_-45px_rgba(0,0,0,0.8)] sm:p-7 md:grid-cols-[1fr_auto] md:items-center md:gap-8 md:p-8">
          <div className="flex items-start gap-4 sm:items-center">
            <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-lime-300 text-emerald-950 shadow-[0_8px_24px_-12px_rgba(190,242,100,0.8)] sm:flex">
              <Sprout aria-hidden="true" size={23} />
            </span>
            <div>
              <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-lime-200">
                <span className="size-1.5 rounded-full bg-lime-300" />
                {t("Fresh from the source")}
              </span>
              <h2 className="mt-2 max-w-xl text-xl font-semibold tracking-tight text-white sm:text-2xl">
                {t("A better harvest starts with a closer connection.")}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-50/65">
                {t("Meet the farmers behind your food and reserve what is coming into season.")}
              </p>
            </div>
          </div>
          <Link
            href="/batches"
            className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-lime-300 px-5 py-3 text-sm font-bold text-emerald-950 shadow-[0_10px_28px_-15px_rgba(190,242,100,0.8)] transition-all hover:-translate-y-0.5 hover:bg-lime-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-200"
          >
            {t("Explore harvests")}
            <ArrowRight
              aria-hidden="true"
              size={17}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div className="grid gap-10 border-b border-white/10 py-12 sm:grid-cols-2 sm:gap-12 lg:grid-cols-[1fr_1fr_1.15fr] lg:py-14">
          <nav aria-label="Footer quick links">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-lime-200">
              {t("Explore KrishiHaat")}
            </h2>
            <ul className="mt-5 space-y-3.5">
              {quickLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group inline-flex items-center gap-1.5 text-sm text-emerald-50/70 transition-colors hover:text-white"
                  >
                    {t(label)}
                    <ArrowUpRight
                      aria-hidden="true"
                      size={13}
                      className="opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Crop categories">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-lime-200">
              {t("Browse by crop")}
            </h2>
            <ul className="mt-5 flex max-w-sm flex-wrap gap-2">
              {cropCategories.map((category) => (
                <li key={category}>
                  <Link
                    href={`/batches?category=${encodeURIComponent(category)}`}
                    className="inline-flex rounded-full border border-white/10 bg-white/[0.045] px-3.5 py-2 text-xs font-medium text-emerald-50/75 transition-all hover:border-lime-200/40 hover:bg-lime-200/10 hover:text-lime-100"
                  >
                    {t(category)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-lime-200">
              {t("Get in touch")}
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-emerald-50/65">
              {t("Questions about a harvest? We'd love to hear from you.")}
            </p>
            <address className="mt-4 grid gap-3 not-italic sm:grid-cols-2 lg:grid-cols-1">
              <a
                href="mailto:hello@krishihaat.com"
                className="inline-flex items-center gap-3 text-sm text-emerald-50/80 transition-colors hover:text-white"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-white/[0.07] text-lime-200">
                  <Mail aria-hidden="true" size={15} />
                </span>
                hello@krishihaat.com
              </a>
              <a
                href="tel:+8801700000000"
                className="inline-flex items-center gap-3 text-sm text-emerald-50/80 transition-colors hover:text-white"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-white/[0.07] text-lime-200">
                  <Phone aria-hidden="true" size={15} />
                </span>
                +880 1700-000000
              </a>
              <p className="inline-flex items-center gap-3 text-sm text-emerald-50/80 sm:col-span-2 lg:col-span-1">
                <span className="flex size-8 items-center justify-center rounded-full bg-white/[0.07] text-lime-200">
                  <MapPin aria-hidden="true" size={15} />
                </span>
                Dhaka, Bangladesh
              </p>
            </address>
          </div>
        </div>

        <div className="flex flex-col gap-6 py-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="KrishiHaat home"
              className="inline-flex shrink-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-200"
            >
              <Image
                src="/krishihaat-logo.svg"
                alt=""
                width={42}
                height={42}
                className="size-[42px]"
              />
            </Link>
            <div>
              <p className="text-xs font-semibold text-emerald-50/80">
                © <CurrentYear /> KrishiHaat
              </p>
              <p className="mt-1 text-[11px] text-emerald-50/45">
                {t("Grown with care. Shared with trust.")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="mr-1 text-[11px] font-medium text-emerald-50/45">{t("Follow along")}</span>
            {socialLinks.map(({ label, href, icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={`KrishiHaat on ${label}`}
                className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-emerald-50/70 transition-all hover:-translate-y-0.5 hover:border-lime-200/40 hover:bg-lime-200/10 hover:text-lime-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200"
              >
                <SocialIcon icon={icon} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
