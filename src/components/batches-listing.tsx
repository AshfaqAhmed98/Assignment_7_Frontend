"use client";

import { ArrowRight, Sprout } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { HarvestBatchCard } from "@/components/harvest-batch-card";
import type { OpenHarvestBatch } from "@/lib/home-batches";

type BatchesListingProps = {
  batches: OpenHarvestBatch[];
  error?: string;
};

export function BatchesListing({ batches, error }: BatchesListingProps) {
  const reduceMotion = useReducedMotion();

  return (
    <main className="min-h-[65vh] flex-1 bg-[#fbfaf5] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
      <div className="mx-auto max-w-[1440px]">
        <motion.header
          initial={{ opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-900 shadow-sm">
            <Sprout aria-hidden="true" size={15} className="text-emerald-700" />
            Straight from local farms
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-emerald-950 sm:text-5xl">
            Harvest batches
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-stone-600 sm:text-base">
            Explore upcoming harvests, meet the farms behind them, and find fresh produce for your
            table.
          </p>
        </motion.header>

        {error ? (
          <div
            role="status"
            className="mx-auto mt-10 max-w-3xl rounded-2xl border border-amber-200 bg-amber-50 px-5 py-6 text-sm text-amber-950"
          >
            {error}
          </div>
        ) : batches.length === 0 ? (
          <div className="mx-auto mt-10 max-w-3xl rounded-[28px] border border-dashed border-emerald-900/20 bg-white px-5 py-14 text-center shadow-sm">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
              <Sprout aria-hidden="true" size={28} />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-emerald-950">
              No open harvests just yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-600">
              Farmers are preparing for the next season. Please check back soon for fresh local
              harvests.
            </p>
            <Link
              href="/"
              className="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-800 px-5 text-sm font-bold text-white transition hover:bg-emerald-900"
            >
              Return home
              <ArrowRight
                aria-hidden="true"
                size={15}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-10 text-sm font-semibold text-stone-600" aria-live="polite">
              {batches.length} {batches.length === 1 ? "open harvest" : "open harvests"}
            </p>
            <div className="mt-4 grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((batch, index) => (
                <HarvestBatchCard key={batch.id} batch={batch} index={index} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
