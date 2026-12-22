"use client";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Leaf,
  MapPin,
  Star,
  Sprout,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PreOrderForm } from "@/components/pre-order-form";
import { useSitePreferences } from "@/components/site-preferences-provider";
import { getLocalizedBatchTitle } from "@/lib/batch-title";
import type { HarvestBatchDetails } from "@/lib/home-batches";

type HarvestBatchDetailsViewProps = {
  batch: HarvestBatchDetails;
};

const categoryBadgeColors: Record<string, string> = {
  Fruit: "bg-[#fff1cc] text-[#854d0e] dark:bg-[#4a3516] dark:text-[#ffd36a]",
  Vegetable: "bg-[#e4f6e8] text-[#21643a] dark:bg-[#173c2a] dark:text-[#92e6a8]",
  "Rice & Grain": "bg-[#f3ead4] text-[#715224] dark:bg-[#3f3523] dark:text-[#e9cf8b]",
  Fish: "bg-[#dff4fa] text-[#0e5b73] dark:bg-[#153746] dark:text-[#83ddf3]",
  "Honey & Dairy": "bg-[#fff0d9] text-[#8a4b12] dark:bg-[#483019] dark:text-[#ffd08a]",
  Spice: "bg-[#f0e8ff] text-[#5b3b91] dark:bg-[#33244b] dark:text-[#cfadff]",
};

export function HarvestBatchDetailsView({ batch }: HarvestBatchDetailsViewProps) {
  const { language, t } = useSitePreferences();
  const locale = language === "bn" ? "bn-BD" : "en-BD";
  const totalKg = Math.max(batch.totalKg, batch.availableKg, 0);
  const reservedKg = Math.max(totalKg - batch.availableKg, 0);
  const progress = totalKg > 0 ? Math.min((reservedKg / totalKg) * 100, 100) : 0;
  const soldOut = batch.availableKg <= 0;

  return (
    <main className="flex-1 bg-[#fbfaf5] px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-16">
      <div className="mx-auto max-w-[1280px]">
        <Link
          href="/batches"
          className="group inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition hover:text-emerald-950"
        >
          <ArrowLeft
            aria-hidden="true"
            size={16}
            className="transition-transform group-hover:-translate-x-0.5"
          />
          {t("All harvests")}
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-12">
          <div className="relative min-h-[300px] overflow-hidden rounded-[28px] bg-gradient-to-br from-lime-100 via-emerald-50 to-amber-100 shadow-[0_24px_60px_-40px_rgba(20,68,43,0.5)] sm:min-h-[440px]">
            {batch.imageUrl ? (
              <Image
                src={batch.imageUrl}
                alt={`${batch.cropName} from ${batch.farmName}`}
                fill
                priority
                unoptimized
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            ) : (
              <div className="flex min-h-[300px] items-center justify-center sm:min-h-[440px]">
                <Leaf aria-hidden="true" size={76} className="text-emerald-800/35" />
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-950/75 via-emerald-950/15 to-transparent p-5 pt-20 sm:p-8 sm:pt-28">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-emerald-950">
                  {t(batch.cropName)}
                </span>
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    categoryBadgeColors[batch.category] ??
                    "bg-white/95 text-emerald-950 dark:bg-[#1a2b3f] dark:text-[#dceeff]"
                  }`}
                >
                  {t(batch.category)}
                </span>
              </div>
            </div>
          </div>

          <section aria-labelledby="batch-title" className="rounded-[28px] border border-stone-200 bg-white p-5 shadow-[0_20px_60px_-45px_rgba(20,68,43,0.38)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <span className={`size-2 rounded-full ${soldOut ? "bg-stone-400" : "bg-emerald-500"}`} />
                {soldOut ? t("Sold out") : t("Open for pre-order")}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm text-stone-600">
                <MapPin aria-hidden="true" size={16} className="text-emerald-700" />
                {t(batch.district)}
              </span>
            </div>

            <h1 id="batch-title" className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-emerald-950 sm:text-4xl">
              {getLocalizedBatchTitle(batch, language === "bn", t)}
            </h1>
            <p className="mt-4 text-sm leading-7 text-stone-600 sm:text-base">
              {batch.description || t("{cropName} grown with care by {farmName}.")
                .replace("{cropName}", t(batch.cropName))
                .replace("{farmName}", batch.farmName)}
            </p>

            <div className="mt-6 flex items-end justify-between gap-4 border-t border-stone-100 pt-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  {t("Price per kilogram")}
                </p>
                <p className="mt-1 text-3xl font-extrabold text-emerald-900">
                  ৳{batch.pricePerKg.toLocaleString(locale)}
                  <span className="ml-1 text-sm font-semibold text-stone-500">/ kg</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  {t("Harvest date")}
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-950">
                  <CalendarDays aria-hidden="true" size={16} className="text-emerald-700" />
                  {new Date(batch.harvestDate).toLocaleDateString(locale, {
                    day: "numeric",
                    month: "short",
                    timeZone: "Asia/Dhaka",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-stone-600">
              <Star aria-hidden="true" size={16} className="fill-amber-400 text-amber-500" />
              {batch.rating.count > 0
                ? t("{rating} / 5 farm rating ({count} reviews)")
                    .replace("{rating}", batch.rating.average.toFixed(1))
                    .replace("{count}", String(batch.rating.count))
                : t("The farm has no reviews yet")}
            </p>

            <div className="mt-6 rounded-2xl bg-[#f7f8f2] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-emerald-950">{t("Harvest availability")}</p>
                <p className="text-sm font-extrabold text-emerald-800">
                  {t("{available} kg of {total} kg")
                    .replace("{available}", batch.availableKg.toLocaleString(locale))
                    .replace("{total}", totalKg.toLocaleString(locale))}
                </p>
              </div>
              <div
                className="mt-3 h-2.5 overflow-hidden rounded-full bg-emerald-900/10"
                role="progressbar"
                aria-label={t("Harvest amount reserved")}
                aria-valuemin={0}
                aria-valuemax={Math.max(totalKg, 1)}
                aria-valuenow={reservedKg}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-lime-500 to-emerald-700 transition-[width]"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-stone-500">
                {t("{reserved} kg reserved so far").replace(
                  "{reserved}",
                  reservedKg.toLocaleString(locale),
                )}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-stone-100 p-4">
                <p className="text-xs font-medium text-stone-500">{t("Minimum order")}</p>
                <p className="mt-1 font-extrabold text-emerald-950">
                  {batch.minimumOrderKg.toLocaleString(locale)} kg
                </p>
              </div>
              <div className="rounded-2xl border border-stone-100 p-4">
                <p className="text-xs font-medium text-stone-500">{t("Delivery charge")}</p>
                <p className="mt-1 font-extrabold text-emerald-950">
                  ৳{batch.deliveryCharge.toLocaleString(locale)}
                </p>
              </div>
            </div>

            <PreOrderForm batch={batch} />
          </section>
        </div>

        <section
          aria-labelledby="operator-summary-title"
          className="mt-8 rounded-[28px] border border-emerald-900/10 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(20,68,43,0.35)] sm:p-7"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-lime-100 text-emerald-900">
              <Sprout aria-hidden="true" size={22} />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
                {t("Meet the grower")}
              </p>
              <h2 id="operator-summary-title" className="mt-1 text-lg font-extrabold text-emerald-950">
                {t("Farm and operator")}
              </h2>
            </div>
          </div>
          <div className="mt-6 grid gap-4 border-t border-stone-100 pt-5 sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{t("Farm")}</p>
              <p className="mt-1 font-bold text-stone-900">{batch.farmName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {t("Operator")}
              </p>
              <p className="mt-1 font-bold text-stone-900">{batch.operatorName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {t("District")}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-bold text-stone-900">
                <MapPin aria-hidden="true" size={15} className="text-emerald-700" />
                {batch.district}
              </p>
            </div>
          </div>
          <p className="mt-5 inline-flex items-center gap-2 text-xs text-stone-500">
            <CheckCircle2 aria-hidden="true" size={15} className="text-emerald-700" />
            {t("Harvest details provided by the farm operator.")}
            <Truck aria-hidden="true" size={15} className="ml-1 text-emerald-700" />
          </p>
        </section>
      </div>
    </main>
  );
}
