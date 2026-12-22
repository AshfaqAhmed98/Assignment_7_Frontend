"use client";

import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Leaf,
  MapPin,
  Scale,
  ShoppingBasket,
  Sprout,
  Truck,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HarvestBatchCard } from "@/components/harvest-batch-card";
import { isCropInSeason } from "@/lib/crop-season";
import { useSitePreferences } from "@/components/site-preferences-provider";
import type { ActiveCrop } from "@/lib/crops";
import type { OpenHarvestBatch } from "@/lib/home-batches";

const highlights = [
  { value: "Direct", label: "from local farmers" },
  { value: "Seasonal", label: "harvests, pre-ordered" },
  { value: "Local", label: "grown in Bangladesh" },
];

const howItWorks = [
  {
    title: "Choose a harvest",
    description: "Explore open batches and pick produce grown by local farmers.",
    icon: ShoppingBasket,
  },
  {
    title: "Pre-order in kg",
    description: "Choose the amount you need while the harvest is still growing.",
    icon: Scale,
  },
  {
    title: "Pay securely",
    description: "Place your order with a clear price and a secure checkout.",
    icon: CreditCard,
  },
  {
    title: "Get it delivered after harvest",
    description: "Your fresh produce is delivered after it has been harvested.",
    icon: Truck,
  },
];

const farmerBenefits = [
  {
    title: "Know its source",
    description: "See the farm and district behind the food you bring home.",
    icon: MapPin,
  },
  {
    title: "Fresh by the season",
    description: "Choose produce based on upcoming local harvests.",
    icon: Sprout,
  },
  {
    title: "Support local growers",
    description: "Your pre-order helps farmers plan for a more confident harvest.",
    icon: CheckCircle2,
  },
];

const heroStorySteps = [
  {
    label: "The season is growing",
    title: "Grown with care",
    description: "Picked for your table",
    icon: Sprout,
  },
  {
    label: "Fresh opportunities",
    title: "Explore harvests",
    description: "Open harvest batches",
    icon: ShoppingBasket,
  },
  {
    label: "Know its source",
    title: "From farm to home",
    description: "A closer connection to your food",
    icon: Truck,
  },
];

type HomePageProps = {
  batches: OpenHarvestBatch[];
  batchesError?: string;
  crops: ActiveCrop[];
  cropsError?: string;
  currentMonth: number;
};

export function HomePage({
  batches,
  batchesError,
  crops,
  cropsError,
  currentMonth,
}: HomePageProps) {
  const { t } = useSitePreferences();
  const reduceMotion = useReducedMotion();
  const inSeasonCrops = crops.filter((crop) =>
    isCropInSeason(crop.season, currentMonth),
  );
  const [heroStepIndex, setHeroStepIndex] = useState(0);
  const activeHeroStep = heroStorySteps[heroStepIndex];
  const riseIn = {
    hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 24 },
    visible: { opacity: 1, y: 0 },
  };
  const sectionViewport = { once: true, amount: 0.18 };

  function moveHeroStep(direction: -1 | 1) {
    setHeroStepIndex(
      (current) => (current + direction + heroStorySteps.length) % heroStorySteps.length,
    );
  }

  return (
    <main className="kh-home-page flex-1 overflow-x-clip bg-[#fbfaf5] dark:bg-[#101827]">
      <section className="kh-hero relative isolate dark:bg-[#101827]">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_35%,rgba(9,142,237,0.12),transparent_38%),linear-gradient(180deg,#fbfaf5_0%,#f4f5e9_100%)] dark:bg-[radial-gradient(ellipse_at_78%_35%,rgba(9,142,237,0.2),transparent_38%),linear-gradient(180deg,#101827_0%,#172b43_100%)]"
        />
        <div className="mx-auto grid min-w-0 min-h-[650px] max-w-[1440px] grid-cols-1 items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-12 lg:py-24">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: reduceMotion ? 0 : 0.12 },
              },
            }}
            className="min-w-0 w-full max-w-2xl lg:col-start-1 lg:row-start-1"
          >
            <motion.div
              variants={riseIn}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/75 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-900 shadow-sm dark:border-[#355372] dark:bg-[#1b2c43]/95 dark:text-[#55b4ff]"
            >
              <Sprout aria-hidden="true" size={15} className="text-emerald-700" />
              {t("Fresh from Bangladesh")}
            </motion.div>

            <motion.h1
              variants={riseIn}
              transition={{ duration: reduceMotion ? 0 : 0.6, ease: "easeOut" }}
              className="mt-7 w-full max-w-[720px] text-[clamp(2.2rem,6.1vw,5.5rem)] font-extrabold leading-[0.99] tracking-[-0.065em] text-emerald-950 dark:!text-[#f2f7f3]"
            >
              {t("Pre-order this season's harvest,")}{" "}
              <span className="relative block max-w-full text-emerald-700 dark:!text-[#55b4ff]">
                {t("straight from the farmer.")}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-5 left-0 h-1.5 w-[82%] rounded-full bg-[#098eed]/70"
                />
              </span>
            </motion.h1>

            <motion.p
              variants={riseIn}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
              className="mt-8 max-w-xl text-base leading-7 text-stone-600 dark:text-[#b8c9dd] sm:text-lg sm:leading-8"
            >
              {t("Know where your food comes from. Discover upcoming harvests, reserve fresh produce directly from local farmers, and support the people who grow it.")}
            </motion.p>

            <motion.div
              variants={riseIn}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
              className="mt-9 flex flex-col gap-3 sm:flex-row"
            >
              <Link
                href="/batches"
                className="group kh-button-primary min-h-14 px-7 shadow-[0_12px_28px_-13px_rgba(6,78,59,0.75)]"
              >
                {t("Browse Harvests")}
                <ArrowRight
                  aria-hidden="true"
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
              <Link
                href="/register"
                className="kh-button-secondary min-h-14 bg-white/75 px-7 hover:bg-white focus-visible:outline-offset-4"
              >
                <Leaf aria-hidden="true" size={16} className="text-emerald-700" />
                {t("Sell Your Harvest")}
              </Link>
            </motion.div>

          </motion.div>

          <motion.div
            initial={{ opacity: reduceMotion ? 1 : 0, scale: reduceMotion ? 1 : 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.75, delay: reduceMotion ? 0 : 0.2 }}
            className="relative mx-auto w-full max-w-[590px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:ml-auto"
          >
            <div
              aria-hidden="true"
              className="absolute -right-7 -top-8 size-36 rounded-full border border-emerald-900/10"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-8 -left-7 size-28 rounded-full bg-amber-300/30 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-[36px] border border-white/70 bg-[#dcefff] p-3 shadow-[0_35px_80px_-40px_rgba(9,142,237,0.4)] sm:p-4">
              <div className="relative flex min-h-[390px] flex-col overflow-hidden rounded-[28px] bg-[#0b3554] p-6 text-white sm:min-h-[490px] sm:p-9">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(9,142,237,0.22),transparent_48%),linear-gradient(160deg,transparent_46%,rgba(4,24,43,0.8)_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-24 top-14 size-72 rounded-full border border-sky-100/15"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-12 top-28 size-52 rounded-full border border-sky-100/15"
                />

                <div className="relative flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-sky-100 backdrop-blur">
                    <span className="size-1.5 rounded-full bg-[#098eed]" />
                    {t(activeHeroStep.label)}
                  </span>
                  <MapPin aria-hidden="true" size={19} className="text-sky-100" />
                </div>

                <div className="relative flex flex-1 flex-col items-center justify-center py-6">
                  <div
                    aria-hidden="true"
                    className="absolute size-[230px] rounded-full bg-sky-300/10 blur-2xl sm:size-[300px]"
                  />
                  <div                   className="relative flex size-52 flex-col items-center justify-center rounded-full border border-sky-100/25 bg-gradient-to-br from-sky-100/20 to-blue-950/40 shadow-[inset_0_0_55px_rgba(9,142,237,0.1),0_25px_60px_-30px_rgba(0,0,0,0.6)] backdrop-blur-sm sm:size-64">
                    <div className="absolute inset-4 rounded-full border border-dashed border-sky-100/20" />
                    <motion.div
                      key={activeHeroStep.title}
                      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.2 }}
                      aria-live="polite"
                      aria-atomic="true"
                      className="relative z-10 flex flex-col items-center px-5 text-center"
                    >
                      <div className="flex size-20 items-center justify-center rounded-[28px] bg-[#098eed] text-white shadow-lg sm:size-24">
                        <activeHeroStep.icon aria-hidden="true" size={48} strokeWidth={1.6} />
                      </div>
                      <p className="mt-5 text-base font-extrabold tracking-tight sm:text-xl">
                        {t(activeHeroStep.title)}
                      </p>
                      <p className="mt-1 text-[10px] leading-4 text-emerald-50/75 sm:text-xs">
                        {t(activeHeroStep.description)}
                      </p>
                    </motion.div>
                  </div>

                  <span className="absolute left-[8%] top-[20%] text-3xl" aria-hidden="true">
                    ✦
                  </span>
                  <span
                    className="absolute right-[9%] top-[28%] text-xl text-sky-200"
                    aria-hidden="true"
                  >
                    ✧
                  </span>
                  <span
                    className="absolute bottom-[18%] left-[14%] text-xl text-sky-200"
                    aria-hidden="true"
                  >
                    ✧
                  </span>
                  <div
                    role="group"
                    aria-label={t("Farm-to-home story steps")}
                    className="relative z-10 mt-3 flex items-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => moveHeroStep(-1)}
                      aria-label={t("Previous story step")}
                      className="flex size-8 items-center justify-center rounded-full bg-white/10 text-sky-100 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200"
                    >
                      <ArrowRight aria-hidden="true" size={15} className="rotate-180" />
                    </button>
                    <div className="flex items-center gap-1.5">
                      {heroStorySteps.map((step, index) => (
                        <button
                          key={step.title}
                          type="button"
                          onClick={() => setHeroStepIndex(index)}
                          aria-label={`${t("Show story step")} ${index + 1}`}
                          aria-pressed={heroStepIndex === index}
                          className={`h-2 rounded-full transition-all ${
                            heroStepIndex === index ? "w-5 bg-[#098eed]" : "w-2 bg-white/40 hover:bg-white/70"
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => moveHeroStep(1)}
                      aria-label={t("Next story step")}
                      className="flex size-8 items-center justify-center rounded-full bg-white/10 text-sky-100 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200"
                    >
                      <ArrowRight aria-hidden="true" size={15} />
                    </button>
                  </div>
                </div>

                <Link
                  href="/batches"
                  aria-label={t("Explore harvests")}
                  className="group relative flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200 sm:p-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#098eed] text-white">
                      <Leaf aria-hidden="true" size={21} />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-white sm:text-sm">{t("From farm to home")}</p>
                      <p className="mt-1 text-[10px] text-emerald-50/70 sm:text-xs">
                        {t("A closer connection to your food")}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    aria-hidden="true"
                    size={19}
                    className="shrink-0 text-sky-200 transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={riseIn}
            transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
            className="grid max-w-xl grid-cols-3 border-t border-emerald-950/10 pt-5 lg:col-start-1 lg:row-start-2"
          >
            {highlights.map(({ value, label }, index) => (
              <div
                key={value}
                className={
                  index === 1
                    ? "border-x border-emerald-950/10 px-4 sm:px-6"
                    : "pr-4 sm:pr-6"
                }
              >
                <p className="text-sm font-extrabold text-emerald-950 sm:text-base">{t(value)}</p>
                <p className="mt-1 text-[11px] leading-4 text-stone-500 sm:text-xs">{t(label)}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section
        aria-labelledby="seasonal-crops-title"
        className="bg-[#f4f5e9] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
      >
        <div className="mx-auto max-w-[1440px]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={sectionViewport}
            variants={riseIn}
            transition={{ duration: reduceMotion ? 0 : 0.55 }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              {t("Grown across Bangladesh")}
            </p>
            <h2 id="seasonal-crops-title" className="kh-section-heading mt-3">
              {t("Crops in season")}
            </h2>
            <p className="mt-3 text-sm leading-6 text-stone-600 sm:text-base">
              {t("Explore crops that are in season in Bangladesh this month.")}
            </p>
          </motion.div>

          {cropsError ? (
            <div
              role="status"
              className="mt-9 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-6 text-sm text-amber-950"
            >
              {t(cropsError)}
            </div>
          ) : inSeasonCrops.length === 0 ? (
            <div className="mt-9 rounded-2xl border border-dashed border-emerald-900/20 bg-white px-5 py-12 text-center">
              <Sprout aria-hidden="true" size={30} className="mx-auto text-emerald-700" />
              <h3 className="mt-3 text-lg font-bold text-emerald-950">
                {crops.length === 0
                  ? t("Crops are being added")
                  : t("No crops are in season right now.")}
              </h3>
              <p className="mt-2 text-sm text-stone-600">
                {crops.length === 0
                  ? t("Please check back soon to explore local produce.")
                  : t("Check back as seasons change.")}
              </p>
            </div>
          ) : (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={sectionViewport}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: reduceMotion ? 0 : 0.07 },
                },
              }}
              className="mt-9 grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {inSeasonCrops.map((crop) => (
                <motion.article
                  key={crop.id}
                  variants={riseIn}
                  transition={{ duration: reduceMotion ? 0 : 0.4, ease: "easeOut" }}
                  whileHover={reduceMotion ? undefined : { y: -4 }}
                  className="overflow-hidden rounded-[22px] border border-emerald-950/10 bg-white shadow-[0_12px_34px_-28px_rgba(20,68,43,0.5)]"
                >
                  <Link
                    href={`/batches?search=${encodeURIComponent(crop.name)}`}
                    className="group flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-emerald-700"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-emerald-50">
                      <Image
                        src={crop.imageUrl}
                        alt={t(crop.name)}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-emerald-900 shadow-sm">
                        {t(crop.category)}
                      </span>
                    </div>
                    <div className="flex flex-1 items-center justify-between gap-3 p-4">
                      <div className="min-w-0">
                        <h3 className="truncate font-extrabold text-emerald-950">
                          {t(crop.name)}
                        </h3>
                        <p className="mt-1 truncate text-sm text-stone-600">
                          {t("Season: {season}").replace("{season}", t(crop.season))}
                        </p>
                      </div>
                      <ArrowRight
                        aria-hidden="true"
                        size={18}
                        className="shrink-0 text-emerald-700 transition-transform group-hover:translate-x-1"
                      />
                    </div>
                  </Link>
                </motion.article>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="open-harvests-title"
        className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
      >
        <div className="mx-auto max-w-[1440px]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={sectionViewport}
            variants={riseIn}
            transition={{ duration: reduceMotion ? 0 : 0.55 }}
            className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                {t("Fresh opportunities")}
              </p>
              <h2
                id="open-harvests-title"
                className="kh-section-heading mt-3"
              >
                {t("Open harvest batches")}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-stone-600 sm:text-base">
                {t("Reserve what's growing now, directly from the farms bringing it to your table.")}
              </p>
            </div>
            <Link
              href="/batches"
              className="group inline-flex w-fit items-center gap-2 text-sm font-bold text-emerald-800 transition hover:text-emerald-950"
            >
              {t("Explore all harvests")}
              <ArrowRight
                aria-hidden="true"
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </motion.div>

          {batchesError ? (
            <div
              role="status"
              className="mt-9 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-6 text-sm text-amber-950"
            >
              {t(batchesError)}
            </div>
          ) : batches.length === 0 ? (
            <div className="mt-9 rounded-2xl border border-dashed border-emerald-900/20 bg-[#fbfaf5] px-5 py-12 text-center">
              <Sprout aria-hidden="true" size={30} className="mx-auto text-emerald-700" />
              <h3 className="mt-3 text-lg font-bold text-emerald-950">{t("The next harvest is growing")}</h3>
              <p className="mt-2 text-sm text-stone-600">
                {t("There are no open batches yet. Check back soon for fresh local produce.")}
              </p>
            </div>
          ) : (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={sectionViewport}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: reduceMotion ? 0 : 0.09 },
                },
              }}
              className="mt-9 grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {batches.slice(0, 6).map((batch, index) => (
                <HarvestBatchCard key={batch.id} batch={batch} index={index} />
              ))}
            </motion.div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="how-it-works-title"
        className="bg-[#f4f5e9] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
      >
        <div className="mx-auto max-w-[1440px]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={sectionViewport}
            variants={riseIn}
            transition={{ duration: reduceMotion ? 0 : 0.55 }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              {t("Simple from start to finish")}
            </p>
            <h2
              id="how-it-works-title"
              className="kh-section-heading mt-3"
            >
              {t("How KrishiHaat works")}
            </h2>
            <p className="mt-3 text-sm leading-6 text-stone-600 sm:text-base">
              {t("A straightforward way to plan for fresh food and support the people who grow it.")}
            </p>
          </motion.div>

          <motion.ol
            initial="hidden"
            whileInView="visible"
            viewport={sectionViewport}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: reduceMotion ? 0 : 0.1 },
              },
            }}
            className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {howItWorks.map(({ title, description, icon: Icon }, index) => (
              <motion.li
                key={title}
                variants={riseIn}
                transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
                whileHover={reduceMotion ? undefined : { y: -4 }}
                className="relative flex min-h-56 flex-col rounded-[24px] border border-emerald-950/10 bg-white p-6 shadow-[0_12px_34px_-28px_rgba(20,68,43,0.5)]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
                    <Icon aria-hidden="true" size={23} />
                  </span>
                  <span className="text-sm font-extrabold tracking-[0.12em] text-emerald-800/45">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-extrabold capitalize text-emerald-950">{t(title)}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{t(description)}</p>
                {index < howItWorks.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    size={17}
                    className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-emerald-700 lg:block"
                  />
                )}
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </section>

      <section
        aria-labelledby="buy-from-farmers-title"
        className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_12%_0%,rgba(9,142,237,0.24),transparent_44%),linear-gradient(120deg,#062d4d_0%,#075985_52%,#0b3958_100%)] px-5 py-16 text-white sm:px-8 sm:py-20 lg:px-12 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="absolute -right-28 -top-32 -z-10 size-[420px] rounded-full border border-sky-100/10"
        />
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-16 -z-10 size-[280px] rounded-full border border-sky-100/10"
        />
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={sectionViewport}
            variants={riseIn}
            transition={{ duration: reduceMotion ? 0 : 0.55 }}
            className="max-w-xl"
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-200">
              {t("A closer connection to your food")}
            </p>
            <h2
              id="buy-from-farmers-title"
              className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl"
            >
              {t("Good food begins with the people who grow it.")}
            </h2>
            <p className="mt-4 text-sm leading-7 text-emerald-50/75 sm:text-base">
              {t("KrishiHaat brings farmers and buyers closer, making it easier to plan around the season and know where your next harvest comes from.")}
            </p>
            <Link
              href="/batches"
              className="group mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-lime-300 px-6 text-sm font-bold !text-white transition hover:bg-lime-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-200"
            >
              {t("Find your next harvest")}
              <ArrowRight
                aria-hidden="true"
                size={16}
                className="text-white transition-transform group-hover:translate-x-1"
              />
            </Link>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={sectionViewport}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: reduceMotion ? 0 : 0.1 },
              },
            }}
            className="grid gap-3 sm:grid-cols-3"
          >
            {farmerBenefits.map(({ title, description, icon: Icon }) => (
              <motion.article
                key={title}
                variants={riseIn}
                transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
                className="rounded-[22px] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm sm:min-h-56"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-lime-300 text-white">
                  <Icon aria-hidden="true" size={21} strokeWidth={2.2} />
                </span>
                <h3 className="mt-5 text-base font-extrabold">{t(title)}</h3>
                <p className="mt-2 text-sm leading-6 text-emerald-50/70">{t(description)}</p>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>
    </main>
  );
}
