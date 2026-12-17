"use client";

import {
  ArrowDownRight,
  ArrowRight,
  CalendarDays,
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

type HomePageProps = {
  batches: OpenHarvestBatch[];
  batchesError?: string;
};

export function HomePage({ batches, batchesError }: HomePageProps) {
  const reduceMotion = useReducedMotion();
  const riseIn = {
    hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 24 },
    visible: { opacity: 1, y: 0 },
  };
  const sectionViewport = { once: true, amount: 0.18 };

  return (
    <main className="flex-1 overflow-hidden bg-[#fbfaf5]">
      <section className="relative isolate">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_35%,rgba(196,220,150,0.28),transparent_38%),linear-gradient(180deg,#fbfaf5_0%,#f4f5e9_100%)]"
        />
        <div className="mx-auto grid min-h-[650px] max-w-[1440px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-12 lg:py-24">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: reduceMotion ? 0 : 0.12 },
              },
            }}
            className="max-w-2xl"
          >
            <motion.div
              variants={riseIn}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/75 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-900 shadow-sm"
            >
              <Sprout aria-hidden="true" size={15} className="text-emerald-700" />
              Fresh from Bangladesh
            </motion.div>

            <motion.h1
              variants={riseIn}
              transition={{ duration: reduceMotion ? 0 : 0.6, ease: "easeOut" }}
              className="mt-7 max-w-[720px] text-[clamp(2.8rem,6.1vw,5.5rem)] font-extrabold leading-[0.99] tracking-[-0.065em] text-[#123b2b]"
            >
              Pre-order this season&apos;s harvest,{" "}
              <span className="relative inline-block text-emerald-700">
                straight from the farmer.
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2 left-0 h-2 w-[82%] rounded-full bg-lime-400/70"
                />
              </span>
            </motion.h1>

            <motion.p
              variants={riseIn}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
              className="mt-7 max-w-xl text-base leading-7 text-stone-600 sm:text-lg sm:leading-8"
            >
              Know where your food comes from. Discover upcoming harvests, reserve fresh
              produce directly from local farmers, and support the people who grow it.
            </motion.p>

            <motion.div
              variants={riseIn}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
              className="mt-9 flex flex-col gap-3 sm:flex-row"
            >
              <Link
                href="/batches"
                className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-emerald-800 px-7 text-sm font-bold text-white shadow-[0_12px_28px_-13px_rgba(6,78,59,0.75)] transition hover:-translate-y-0.5 hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
              >
                Browse Harvests
                <ArrowRight
                  aria-hidden="true"
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-emerald-900/15 bg-white/75 px-7 text-sm font-bold text-emerald-950 transition hover:border-emerald-800/35 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
              >
                <Leaf aria-hidden="true" size={16} className="text-emerald-700" />
                Sell Your Harvest
              </Link>
            </motion.div>

            <motion.div
              variants={riseIn}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
              className="mt-12 grid max-w-xl grid-cols-3 border-t border-emerald-950/10 pt-5"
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
                  <p className="text-sm font-extrabold text-emerald-950 sm:text-base">{value}</p>
                  <p className="mt-1 text-[11px] leading-4 text-stone-500 sm:text-xs">{label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: reduceMotion ? 1 : 0, scale: reduceMotion ? 1 : 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.75, delay: reduceMotion ? 0 : 0.2 }}
            className="relative mx-auto w-full max-w-[590px] lg:ml-auto"
          >
            <div
              aria-hidden="true"
              className="absolute -right-7 -top-8 size-36 rounded-full border border-emerald-900/10"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-8 -left-7 size-28 rounded-full bg-amber-300/30 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-[36px] border border-white/60 bg-[#dbe8c7] p-3 shadow-[0_35px_80px_-40px_rgba(20,68,43,0.5)] sm:p-4">
              <div className="relative flex min-h-[390px] flex-col overflow-hidden rounded-[28px] bg-[#123f2d] p-6 text-white sm:min-h-[490px] sm:p-9">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(190,224,132,0.28),transparent_48%),linear-gradient(160deg,transparent_46%,rgba(9,43,31,0.8)_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-24 top-14 size-72 rounded-full border border-lime-100/15"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-12 top-28 size-52 rounded-full border border-lime-100/15"
                />

                <div className="relative flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-lime-100 backdrop-blur">
                    <span className="size-1.5 rounded-full bg-lime-300" />
                    The season is growing
                  </span>
                  <MapPin aria-hidden="true" size={19} className="text-lime-100" />
                </div>

                <div className="relative flex flex-1 items-center justify-center py-8">
                  <div
                    aria-hidden="true"
                    className="absolute size-[230px] rounded-full bg-lime-200/10 blur-2xl sm:size-[300px]"
                  />
                  <div className="relative flex size-52 flex-col items-center justify-center rounded-full border border-lime-100/25 bg-gradient-to-br from-lime-100/20 to-emerald-950/40 shadow-[inset_0_0_55px_rgba(211,244,154,0.08),0_25px_60px_-30px_rgba(0,0,0,0.6)] backdrop-blur-sm sm:size-64">
                    <div className="absolute inset-4 rounded-full border border-dashed border-lime-100/20" />
                    <div className="flex size-20 items-center justify-center rounded-[28px] bg-lime-300 text-emerald-950 shadow-lg sm:size-24">
                      <Sprout aria-hidden="true" size={48} strokeWidth={1.6} />
                    </div>
                    <p className="mt-5 text-lg font-extrabold tracking-tight sm:text-xl">
                      Grown with care
                    </p>
                    <p className="mt-1 text-xs text-emerald-50/70">Picked for your table</p>
                  </div>

                  <span className="absolute left-[8%] top-[20%] text-3xl" aria-hidden="true">
                    ✦
                  </span>
                  <span
                    className="absolute right-[9%] top-[28%] text-xl text-lime-200"
                    aria-hidden="true"
                  >
                    ✧
                  </span>
                  <span
                    className="absolute bottom-[18%] left-[14%] text-xl text-lime-200"
                    aria-hidden="true"
                  >
                    ✧
                  </span>
                </div>

                <div className="relative flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md sm:p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-lime-300 text-emerald-950">
                      <Leaf aria-hidden="true" size={21} />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-white sm:text-sm">From farm to home</p>
                      <p className="mt-1 text-[10px] text-emerald-50/70 sm:text-xs">
                        A closer connection to your food
                      </p>
                    </div>
                  </div>
                  <ArrowDownRight aria-hidden="true" size={19} className="shrink-0 text-lime-200" />
                </div>
              </div>
            </div>
          </motion.div>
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
                Fresh opportunities
              </p>
              <h2
                id="open-harvests-title"
                className="mt-3 text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl"
              >
                Open harvest batches
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-stone-600 sm:text-base">
                Reserve what&apos;s growing now, directly from the farms bringing it to your table.
              </p>
            </div>
            <Link
              href="/batches"
              className="group inline-flex w-fit items-center gap-2 text-sm font-bold text-emerald-800 transition hover:text-emerald-950"
            >
              Explore all harvests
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
              {batchesError}
            </div>
          ) : batches.length === 0 ? (
            <div className="mt-9 rounded-2xl border border-dashed border-emerald-900/20 bg-[#fbfaf5] px-5 py-12 text-center">
              <Sprout aria-hidden="true" size={30} className="mx-auto text-emerald-700" />
              <h3 className="mt-3 text-lg font-bold text-emerald-950">The next harvest is growing</h3>
              <p className="mt-2 text-sm text-stone-600">
                There are no open batches yet. Check back soon for fresh local produce.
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
              className="mt-9 grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {batches.slice(0, 6).map((batch) => (
                <motion.article
                  key={batch.id}
                  variants={riseIn}
                  transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
                  whileHover={reduceMotion ? undefined : { y: -5 }}
                  className="flex h-full flex-col overflow-hidden rounded-[24px] border border-stone-200 bg-white shadow-[0_12px_34px_-26px_rgba(20,68,43,0.45)] transition-shadow hover:shadow-[0_20px_40px_-24px_rgba(20,68,43,0.34)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-emerald-50">
                    {batch.imageUrl ? (
                      <Image
                        src={batch.imageUrl}
                        alt={`${batch.cropName} harvest at ${batch.farmName}`}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center bg-gradient-to-br from-lime-100 via-emerald-50 to-amber-100">
                        <Leaf aria-hidden="true" size={40} className="text-emerald-700/60" />
                      </div>
                    )}
                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-emerald-900 shadow-sm">
                      {batch.cropName}
                    </span>
                    <span className="absolute right-4 top-4 rounded-full bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                      Open
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="line-clamp-2 min-h-12 text-lg font-extrabold leading-6 text-emerald-950">
                      {batch.title}
                    </h3>
                    <div className="mt-3 flex items-center gap-1.5 text-sm text-stone-600">
                      <MapPin aria-hidden="true" size={15} className="shrink-0 text-emerald-700" />
                      <span>{batch.district}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-sm text-stone-600">
                      <CalendarDays
                        aria-hidden="true"
                        size={15}
                        className="shrink-0 text-emerald-700"
                      />
                      <span>
                        Harvest {new Date(batch.harvestDate).toLocaleDateString("en-BD", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-[#f7f8f2] p-3.5">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wide text-stone-500">
                          Price / kg
                        </p>
                        <p className="mt-1 text-base font-extrabold text-emerald-950">
                          ৳{batch.pricePerKg.toLocaleString("en-BD")}
                        </p>
                      </div>
                      <div className="border-l border-stone-200 pl-3">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-stone-500">
                          Available
                        </p>
                        <p className="mt-1 text-base font-extrabold text-emerald-950">
                          {batch.availableKg.toLocaleString("en-BD")} kg
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-sm text-stone-600">
                      <Sprout aria-hidden="true" size={16} className="shrink-0 text-emerald-700" />
                      <span className="truncate">Farm: {batch.farmName}</span>
                    </div>

                    <Link
                      href={`/batches/${encodeURIComponent(batch.id)}`}
                      className="group mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-emerald-800/20 px-4 py-2.5 text-sm font-bold text-emerald-800 transition hover:border-emerald-800 hover:bg-emerald-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                    >
                      View Details
                      <ArrowRight
                        aria-hidden="true"
                        size={15}
                        className="transition-transform group-hover:translate-x-0.5"
                      />
                    </Link>
                  </div>
                </motion.article>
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
              Simple from start to finish
            </p>
            <h2
              id="how-it-works-title"
              className="mt-3 text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl"
            >
              How KrishiHaat works
            </h2>
            <p className="mt-3 text-sm leading-6 text-stone-600 sm:text-base">
              A straightforward way to plan for fresh food and support the people who grow it.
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
                <h3 className="mt-6 text-lg font-extrabold capitalize text-emerald-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{description}</p>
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
        className="relative isolate overflow-hidden bg-[#103d2d] px-5 py-16 text-white sm:px-8 sm:py-20 lg:px-12 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="absolute -right-28 -top-32 -z-10 size-[420px] rounded-full border border-lime-100/10"
        />
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-16 -z-10 size-[280px] rounded-full border border-lime-100/10"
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
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-lime-300">
              A closer connection to your food
            </p>
            <h2
              id="buy-from-farmers-title"
              className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl"
            >
              Good food begins with the people who grow it.
            </h2>
            <p className="mt-4 text-sm leading-7 text-emerald-50/75 sm:text-base">
              KrishiHaat brings farmers and buyers closer, making it easier to plan around the
              season and know where your next harvest comes from.
            </p>
            <Link
              href="/batches"
              className="group mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-lime-300 px-6 text-sm font-bold text-emerald-950 transition hover:bg-lime-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-200"
            >
              Find your next harvest
              <ArrowRight
                aria-hidden="true"
                size={16}
                className="transition-transform group-hover:translate-x-1"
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
                <span className="flex size-11 items-center justify-center rounded-2xl bg-lime-300 text-emerald-950">
                  <Icon aria-hidden="true" size={21} />
                </span>
                <h3 className="mt-5 text-base font-extrabold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-emerald-50/70">{description}</p>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>
    </main>
  );
}
