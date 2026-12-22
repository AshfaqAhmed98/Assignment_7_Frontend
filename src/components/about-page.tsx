"use client";

import {
  ArrowRight,
  Check,
  Compass,
  HandHeart,
  Leaf,
  MapPin,
  ShieldCheck,
  Sprout,
  Store,
  Truck,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useSitePreferences } from "@/components/site-preferences-provider";

const principles = [
  {
    icon: Compass,
    title: "Clarity at every step",
    description:
      "See the harvest, farm, district, timing, quantity, and price before you place an order.",
  },
  {
    icon: Leaf,
    title: "Rooted in the season",
    description:
      "Explore what local farms are preparing, and plan around the harvest rather than the guesswork.",
  },
  {
    icon: HandHeart,
    title: "Closer to the grower",
    description:
      "Bring buyers and farm operators into a more direct, thoughtful connection.",
  },
];

const steps = [
  {
    icon: Store,
    title: "Discover a harvest",
    description: "Browse upcoming produce and learn where it is being grown.",
  },
  {
    icon: Check,
    title: "Choose what you need",
    description: "Select an available quantity and review the total before checkout.",
  },
  {
    icon: ShieldCheck,
    title: "Place your order",
    description: "Complete checkout through the available secure payment options.",
  },
  {
    icon: Truck,
    title: "Follow it to your table",
    description: "Keep track of your order as it moves through the harvest journey.",
  },
];

export function AboutPage() {
  const { t } = useSitePreferences();
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = prefersReducedMotion === true;
  const reveal = {
    initial: reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.18 },
    transition: { duration: reduceMotion ? 0 : 0.45, ease: "easeOut" as const },
  };

  return (
    <main className="flex-1 overflow-hidden bg-[#f7faff] dark:bg-[#101827]">
      <section className="relative isolate overflow-hidden border-b border-emerald-950/5 dark:border-[#234969]">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_82%_15%,rgba(9,142,237,0.12),transparent_34%),linear-gradient(180deg,#fffdf8_0%,#eff6ff_100%)] dark:bg-[radial-gradient(ellipse_at_82%_15%,rgba(9,142,237,0.18),transparent_34%),linear-gradient(180deg,#101827_0%,#172b43_100%)]"
        />
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-12 lg:py-24">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-900 shadow-sm dark:border-[#355372] dark:bg-[#172b43] dark:text-[#55b4ff]">
              <Sprout aria-hidden="true" size={15} className="text-emerald-700" />
              {t("Our story")}
            </span>
            <h1 className="kh-page-heading mt-6 max-w-2xl text-[clamp(2.7rem,5.5vw,4.8rem)] leading-[1.04] tracking-[-0.06em]">
              {t("A closer connection to the food we share.")}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-stone-600 sm:text-lg sm:leading-8">
              {t("KrishiHaat helps people discover seasonal harvests and pre-order from local farm operators, bringing clearer information to the journey from field to home.")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/batches" className="kh-button-primary min-h-12 px-6">
                {t("Explore harvests")}
                <ArrowRight aria-hidden="true" size={17} />
              </Link>
              <Link href="/register" className="kh-button-secondary min-h-12 px-6">
                {t("Become a grower")}
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-2.5">
              {["Seasonal produce", "Clear batch details", "Local farm operators"].map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-950/10 bg-white/70 px-3.5 py-2 text-xs font-semibold text-emerald-950 dark:border-[#355372] dark:bg-[#172b43] dark:text-[#dceeff]"
                >
                  <Check aria-hidden="true" size={14} className="text-emerald-700" />
                  {t(item)}
                </span>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.65, delay: reduceMotion ? 0 : 0.08 }}
            className="relative mx-auto w-full max-w-[590px] lg:ml-auto"
          >
            <div
              aria-hidden="true"
              className="absolute -right-7 -top-8 size-36 rounded-full border border-emerald-900/10"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-8 -left-7 size-28 rounded-full bg-[#8b5cf6]/20 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-[34px] border border-white/70 bg-[#dcefff] p-3 shadow-[0_35px_80px_-40px_rgba(9,142,237,0.35)] sm:p-4">
              <div className="relative flex min-h-[360px] flex-col overflow-hidden rounded-[27px] bg-[#0b3958] p-6 text-white sm:min-h-[450px] sm:p-9">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_5%,rgba(9,142,237,0.24),transparent_40%),linear-gradient(165deg,transparent_30%,rgba(4,24,43,0.85)_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-20 top-8 size-72 rounded-full border border-lime-100/15"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-8 top-20 size-48 rounded-full border border-lime-100/15"
                />
                <div className="relative flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-lime-100 backdrop-blur">
                    <span className="size-1.5 rounded-full bg-lime-300" />
                    {t("Rooted in Bangladesh")}
                  </span>
                  <MapPin aria-hidden="true" size={19} className="text-lime-100" />
                </div>
                <div className="relative flex flex-1 items-center justify-center py-8">
                  <div
                    aria-hidden="true"
                    className="absolute size-56 rounded-full bg-lime-200/10 blur-2xl sm:size-72"
                  />
                  <div className="relative flex size-52 flex-col items-center justify-center rounded-full border border-lime-100/25 bg-gradient-to-br from-lime-100/20 to-emerald-950/40 shadow-[inset_0_0_55px_rgba(9,142,237,0.08),0_25px_60px_-30px_rgba(0,0,0,0.6)] backdrop-blur-sm sm:size-64">
                    <div className="absolute inset-4 rounded-full border border-dashed border-lime-100/20" />
                    <div className="flex size-20 items-center justify-center rounded-[28px] bg-lime-300 text-emerald-950 shadow-lg sm:size-24">
                      <Sprout aria-hidden="true" size={48} strokeWidth={1.6} />
                    </div>
                    <p className="mt-5 text-lg font-extrabold tracking-tight sm:text-xl">
                      {t("From farm to home")}
                    </p>
                    <p className="mt-1 px-5 text-center text-xs text-emerald-50/70">
                      {t("Good food starts with knowing where it grows.")}
                    </p>
                  </div>
                  <span aria-hidden="true" className="absolute left-[8%] top-[20%] text-3xl text-lime-200">✦</span>
                  <span aria-hidden="true" className="absolute bottom-[18%] right-[12%] text-xl text-lime-200">✧</span>
                </div>
                <div className="relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-lime-300 text-emerald-950">
                    <Leaf aria-hidden="true" size={21} />
                  </span>
                  <div>
                    <p className="text-sm font-bold">{t("Season by season")}</p>
                    <p className="mt-1 text-xs text-emerald-50/70">
                      {t("Discover what local farms are preparing.")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section aria-labelledby="purpose-title" className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24 dark:bg-[#101827]">
        <div className="mx-auto max-w-[1440px]">
          <motion.div {...reveal} className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              {t("Why KrishiHaat")}
            </p>
            <h2 id="purpose-title" className="kh-section-heading mt-3">
              {t("A more thoughtful way to find your next harvest.")}
            </h2>
            <p className="mt-4 text-sm leading-7 text-stone-600 sm:text-base">
              {t("Food connects people, places, and seasons. We make it easier to see the story behind a harvest before it reaches your table.")}
            </p>
          </motion.div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {principles.map(({ icon: Icon, title, description }, index) => (
              <motion.article
                key={title}
                {...reveal}
                transition={{ ...reveal.transition, delay: reduceMotion ? 0 : index * 0.08 }}
                className="rounded-[24px] border border-emerald-950/10 bg-[#fbfaf5] p-6 sm:p-7 dark:border-[#234969] dark:bg-[#172b43]"
              >
                <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-900">
                  <Icon aria-hidden="true" size={23} />
                </span>
                <h3 className="mt-6 text-lg font-extrabold tracking-tight text-emerald-950">
                  {t(title)}
                </h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{t(description)}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="journey-title"
        className="bg-[#eef5fc] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24 dark:bg-[#172b43]"
      >
        <div className="mx-auto max-w-[1440px]">
          <motion.div {...reveal} className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              {t("From discovery to delivery")}
            </p>
            <h2 id="journey-title" className="kh-section-heading mt-3">
              {t("A clear path from farm to table.")}
            </h2>
            <p className="mt-3 text-sm leading-6 text-stone-600 sm:text-base">
              {t("Explore, choose, and follow your order with the details you need along the way.")}
            </p>
          </motion.div>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ icon: Icon, title, description }, index) => (
              <motion.li
                key={title}
                {...reveal}
                transition={{ ...reveal.transition, delay: reduceMotion ? 0 : index * 0.07 }}
                className="relative flex min-h-56 flex-col rounded-[23px] border border-emerald-950/10 bg-white p-6 shadow-[0_12px_34px_-28px_rgba(9,142,237,0.16)] dark:border-[#355372] dark:bg-[#1d293b]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
                    <Icon aria-hidden="true" size={22} />
                  </span>
                  <span className="text-sm font-extrabold tracking-[0.12em] text-emerald-800/45">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-base font-extrabold text-emerald-950">{t(title)}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{t(description)}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="community-title" className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <div className="mx-auto grid max-w-[1240px] gap-5 lg:grid-cols-2">
          <motion.article
            {...reveal}
            className="rounded-[28px] border border-emerald-950/10 bg-white p-7 shadow-sm sm:p-9 dark:border-[#355372] dark:bg-[#1d293b]"
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
              <Store aria-hidden="true" size={23} />
            </span>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              {t("For buyers")}
            </p>
            <h2 id="community-title" className="mt-3 text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl">
              {t("Know what you’re bringing home.")}
            </h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              {t("Browse harvests by crop and district, compare batch details, and reserve an amount that fits your needs.")}
            </p>
            <Link href="/batches" className="group mt-6 inline-flex min-h-11 items-center gap-2 font-bold text-emerald-800 hover:text-emerald-950">
              {t("Browse harvests")}
              <ArrowRight aria-hidden="true" size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.article>
          <motion.article
            {...reveal}
            transition={{ ...reveal.transition, delay: reduceMotion ? 0 : 0.08 }}
            className="rounded-[28px] bg-[radial-gradient(ellipse_at_100%_0%,rgba(9,142,237,0.2),transparent_42%),linear-gradient(130deg,#062d4d_0%,#075985_52%,#0b3958_100%)] p-7 text-white shadow-[0_24px_70px_-45px_rgba(9,142,237,0.38)] sm:p-9"
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-lime-300 text-emerald-950">
              <Sprout aria-hidden="true" size={24} />
            </span>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-lime-300">
              {t("For growers")}
            </p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t("Give your next harvest a place to be found.")}
            </h2>
            <p className="mt-3 text-sm leading-7 text-emerald-50/75">
              {t("Create a clear listing for your farm, share what is coming into season, and connect with people looking for local produce.")}
            </p>
            <Link href="/register" className="group mt-6 inline-flex min-h-11 items-center gap-2 font-bold text-lime-200 hover:text-white">
              {t("Join as a grower")}
              <ArrowRight aria-hidden="true" size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.article>
        </div>
      </section>

      <section className="bg-[radial-gradient(ellipse_at_50%_20%,rgba(9,142,237,0.06),transparent_70%),linear-gradient(180deg,#f8fbff_0%,#eef5fc_100%)] px-5 pb-16 sm:px-8 sm:pb-20 lg:px-12 lg:pb-24 dark:bg-[radial-gradient(ellipse_at_50%_20%,rgba(9,142,237,0.14),transparent_70%),linear-gradient(180deg,#101827_0%,#142338_100%)]">
        <motion.div
          {...reveal}
          className="mx-auto flex max-w-[1240px] flex-col gap-6 rounded-[28px] border border-emerald-950/10 bg-gradient-to-r from-[#eff8ff] via-[#f5f9ff] to-[#f3f0ff] p-7 shadow-[0_24px_70px_-45px_rgba(9,142,237,0.22)] sm:flex-row sm:items-center sm:justify-between sm:p-9 dark:border-[#355372] dark:from-[#172b43] dark:via-[#203652] dark:to-[#242544]"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              {t("Your next harvest starts here")}
            </p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl">
              {t("Find something good, growing close to home.")}
            </h2>
          </div>
          <Link href="/batches" className="kh-button-primary shrink-0 px-6">
            {t("Explore harvests")}
            <ArrowRight aria-hidden="true" size={17} />
          </Link>
        </motion.div>
      </section>
    </main>
  );
}
