"use client";

import { ArrowRight, CalendarDays, Leaf, MapPin, Sprout, Star } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useSitePreferences } from "@/components/site-preferences-provider";
import { getLocalizedBatchTitle } from "@/lib/batch-title";
import type { OpenHarvestBatch } from "@/lib/home-batches";

type HarvestBatchCardProps = {
  batch: OpenHarvestBatch;
  index?: number;
  compact?: boolean;
};

export function HarvestBatchCard({ batch, index = 0, compact = false }: HarvestBatchCardProps) {
  const { language, t } = useSitePreferences();
  const locale = language === "bn" ? "bn-BD" : "en-BD";
  const reduceMotion = useReducedMotion();
  const soldOut = batch.availableKg <= 0;

  return (
    <motion.article
      initial={{ opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
        delay: reduceMotion ? 0 : (index % 3) * 0.07,
        ease: "easeOut",
      }}
      whileHover={reduceMotion ? undefined : { y: -5 }}
      className="h-full rounded-[22px] bg-[linear-gradient(144deg,#075985_0%,#098eed_52%,#7dc4f3_100%)] p-1 shadow-[0_15px_30px_-5px_rgba(9,142,237,0.2)] transition-shadow hover:shadow-[0_20px_40px_-8px_rgba(9,142,237,0.3)]"
    >
      <div className="flex h-full flex-col overflow-hidden rounded-[18px] bg-white dark:bg-[#142338]">
        <div
          className={`relative ${compact ? "aspect-[4/3] sm:aspect-[16/10]" : "aspect-[16/10]"} w-full overflow-hidden bg-emerald-50`}
        >
          {batch.imageUrl ? (
            <Image
              src={batch.imageUrl}
              alt={`${batch.cropName} harvest at ${batch.farmName}`}
              fill
              unoptimized
              loading={index === 0 ? "eager" : "lazy"}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-gradient-to-br from-lime-100 via-emerald-50 to-amber-100">
              <Leaf aria-hidden="true" size={40} className="text-emerald-700/60" />
            </div>
          )}
          <div className={`absolute ${compact ? "left-2 top-2 sm:left-3 sm:top-3" : "left-4 top-4"} flex flex-wrap gap-2`}>
            <span className={`rounded-full bg-white/95 font-bold text-emerald-900 shadow-sm ${compact ? "px-2 py-1 text-[9px] sm:px-2.5 sm:text-[10px] lg:px-3 lg:py-1.5 lg:text-xs" : "px-3 py-1.5 text-xs"}`}>
              {t(batch.cropName)}
            </span>
          </div>
          <span
            className={`absolute ${compact ? "right-2 top-2 sm:right-3 sm:top-3" : "right-4 top-4"} rounded-full font-bold shadow-sm ${compact ? "px-2 py-1 text-[9px] sm:px-2.5 sm:text-[10px] lg:px-3 lg:py-1.5 lg:text-xs" : "px-3 py-1.5 text-xs"} ${
              soldOut ? "bg-stone-800 text-white" : "bg-emerald-800 text-white"
            }`}
          >
            {soldOut ? t("Sold Out") : t("Open")}
          </span>
        </div>

        <div className={`flex flex-1 flex-col ${compact ? "p-2 sm:p-3 lg:p-5" : "p-5 sm:p-6"}`}>
          <h3 className={`line-clamp-2 font-extrabold text-emerald-950 dark:text-white ${compact ? "min-h-8 text-xs leading-4 sm:min-h-10 sm:text-sm sm:leading-5 lg:min-h-12 lg:text-lg lg:leading-6" : "min-h-6 text-lg leading-6 sm:min-h-12"}`}>
            {getLocalizedBatchTitle(batch, language === "bn", t)}
          </h3>
          <div className={`flex items-center gap-1.5 text-stone-600 dark:text-slate-300 ${compact ? "mt-2 text-[10px] leading-4 sm:text-xs lg:mt-3 lg:text-sm" : "mt-3 text-sm"}`}>
            <MapPin aria-hidden="true" size={compact ? 13 : 15} className="shrink-0 text-emerald-700 dark:text-[#55b4ff]" />
            <span>{t(batch.district)}</span>
          </div>
          <div className={`flex items-center gap-1.5 text-stone-600 dark:text-slate-300 ${compact ? "mt-1 text-[10px] leading-4 sm:text-xs lg:mt-2 lg:text-sm" : "mt-2 text-sm"}`}>
            <CalendarDays aria-hidden="true" size={compact ? 13 : 15} className="shrink-0 text-emerald-700 dark:text-[#55b4ff]" />
            <span>
              Harvest{" "}
              {new Date(batch.harvestDate).toLocaleDateString(locale, {
                day: "numeric",
                month: "short",
                timeZone: "Asia/Dhaka",
                year: "numeric",
              })}
            </span>
          </div>

          <div className={`grid grid-cols-2 rounded-2xl border border-stone-200 bg-[#f7f8f2] dark:border-[#355372] dark:bg-[#1b2c43] ${compact ? "mt-3 gap-1.5 p-2 sm:mt-4 sm:gap-2 sm:p-2.5 lg:mt-5 lg:gap-3 lg:p-3.5" : "mt-5 gap-3 p-3.5"}`}>
            <div>
              <p className={`font-bold uppercase tracking-wide text-stone-500 dark:text-slate-400 ${compact ? "text-[8px] sm:text-[9px] lg:text-[10px]" : "text-[10px]"}`}>
                {t("Price / kg")}
              </p>
              <p className={`mt-1 font-extrabold text-emerald-950 dark:text-white ${compact ? "text-xs sm:text-sm lg:text-base" : "text-base"}`}>
                ৳{batch.pricePerKg.toLocaleString(locale)}
              </p>
            </div>
            <div className={`border-l border-stone-200 dark:border-[#355372] ${compact ? "pl-1.5 sm:pl-2 lg:pl-3" : "pl-3"}`}>
              <p className={`font-bold uppercase tracking-wide text-stone-500 dark:text-slate-400 ${compact ? "text-[8px] sm:text-[9px] lg:text-[10px]" : "text-[10px]"}`}>
                {t("Available")}
              </p>
              <p className={`mt-1 font-extrabold text-emerald-950 dark:text-white ${compact ? "text-xs sm:text-sm lg:text-base" : "text-base"}`}>
                {batch.availableKg.toLocaleString(locale)} kg
              </p>
            </div>
          </div>

          <div className={`space-y-2 text-stone-600 dark:text-slate-300 ${compact ? "mt-3 space-y-1 text-[10px] leading-4 sm:mt-4 sm:text-xs lg:space-y-2 lg:text-sm" : "mt-4"}`}>
            <div className={`flex items-center gap-2 ${compact ? "" : "text-sm"}`}>
              <Sprout aria-hidden="true" size={compact ? 13 : 16} className="shrink-0 text-emerald-700 dark:text-[#55b4ff]" />
              <span className="truncate">{t("Farm: {farmName}").replace("{farmName}", batch.farmName)}</span>
            </div>
            <div
              className={`flex items-center gap-1.5 ${compact ? "" : "text-sm"}`}
              aria-label={
                batch.rating.count > 0
                  ? t("Farm rating {rating} out of 5 from {count} reviews")
                      .replace("{rating}", batch.rating.average.toFixed(1))
                      .replace("{count}", String(batch.rating.count))
                  : t("The farm has no reviews yet")
              }
            >
              <Star aria-hidden="true" size={compact ? 12 : 15} className="fill-amber-400 text-amber-400" />
              {batch.rating.count > 0 ? (
                <span>
                  <strong className="font-bold text-stone-800 dark:text-white">{batch.rating.average.toFixed(1)}</strong>
                  <span className="ml-1">
                    {t("({count} reviews)").replace("{count}", String(batch.rating.count))}
                  </span>
                </span>
              ) : (
                <span>{t("No reviews yet")}</span>
              )}
            </div>
          </div>

          <div className={`mt-auto ${compact ? "pt-3 sm:pt-4" : "pt-4"}`}>
            {soldOut ? (
              <button
                type="button"
                disabled
                className={`inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-100 font-bold text-stone-500 dark:border-white/20 dark:bg-white/10 dark:text-white ${compact ? "min-h-9 px-2 py-2 text-[10px] sm:min-h-10 sm:text-xs lg:min-h-11 lg:px-4 lg:text-sm" : "min-h-11 px-4 py-2.5 text-sm"}`}
              >
                {t("Sold Out")}
              </button>
            ) : (
              <Link
                href={`/batches/${encodeURIComponent(batch.id)}`}
                className={`group kh-button-primary w-full ${compact ? "min-h-9 px-2 py-2 text-[10px] sm:min-h-10 sm:text-xs lg:min-h-11 lg:px-5 lg:text-sm" : ""}`}
              >
                {t("View Details")}
                <ArrowRight
                  aria-hidden="true"
                  size={15}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
