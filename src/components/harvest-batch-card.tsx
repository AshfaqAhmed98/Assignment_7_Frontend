"use client";

import { ArrowRight, CalendarDays, Leaf, MapPin, Sprout, Star } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useSitePreferences } from "@/components/site-preferences-provider";
import type { OpenHarvestBatch } from "@/lib/home-batches";

type HarvestBatchCardProps = {
  batch: OpenHarvestBatch;
  index?: number;
};

export function HarvestBatchCard({ batch, index = 0 }: HarvestBatchCardProps) {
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
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-emerald-900 shadow-sm">
            {t(batch.cropName)}
          </span>
          {batch.isDemo && (
            <span className="rounded-full bg-amber-300 px-3 py-1.5 text-xs font-bold text-amber-950 shadow-sm">
              {t("Demo")}
            </span>
          )}
        </div>
        <span
          className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ${
            soldOut ? "bg-stone-800 text-white" : "bg-emerald-800 text-white"
          }`}
        >
          {soldOut ? t("Sold Out") : t("Open")}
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
          <CalendarDays aria-hidden="true" size={15} className="shrink-0 text-emerald-700" />
          <span>
            Harvest{" "}
            {new Date(batch.harvestDate).toLocaleDateString(locale, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-[#f7f8f2] p-3.5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-stone-500">
              {t("Price / kg")}
            </p>
            <p className="mt-1 text-base font-extrabold text-emerald-950">
              ৳{batch.pricePerKg.toLocaleString(locale)}
            </p>
          </div>
          <div className="border-l border-stone-200 pl-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-stone-500">
              {t("Available")}
            </p>
            <p className="mt-1 text-base font-extrabold text-emerald-950">
              {batch.availableKg.toLocaleString(locale)} kg
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm text-stone-600">
          <Sprout aria-hidden="true" size={16} className="shrink-0 text-emerald-700" />
          <span className="truncate">{t("Farm: {farmName}").replace("{farmName}", batch.farmName)}</span>
        </div>
        <div
          className="mt-2 flex items-center gap-1.5 text-sm text-stone-600"
          aria-label={
            batch.rating.count > 0
              ? t("Farm rating {rating} out of 5 from {count} reviews")
                  .replace("{rating}", batch.rating.average.toFixed(1))
                  .replace("{count}", String(batch.rating.count))
              : t("The farm has no reviews yet")
          }
        >
          <Star aria-hidden="true" size={15} className="fill-amber-400 text-amber-500" />
          {batch.rating.count > 0 ? (
            <span>
              <strong className="font-bold text-stone-800">{batch.rating.average.toFixed(1)}</strong>
              <span className="ml-1">
                {t("({count} reviews)").replace("{count}", String(batch.rating.count))}
              </span>
            </span>
          ) : (
            <span>{t("No reviews yet")}</span>
          )}
        </div>

        {soldOut ? (
          <button
            type="button"
            disabled
            className="mt-auto inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-100 px-4 py-2.5 text-sm font-bold text-stone-500"
          >
            {t("Sold Out")}
          </button>
        ) : (
          <Link
            href={`/batches/${encodeURIComponent(batch.id)}`}
            className="group kh-button-secondary mt-auto"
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
    </motion.article>
  );
}
