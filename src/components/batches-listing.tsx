"use client";

import { ArrowLeft, ArrowRight, Search, Sprout, X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { FormEvent } from "react";
import { HarvestBatchCard } from "@/components/harvest-batch-card";
import { useSitePreferences } from "@/components/site-preferences-provider";
import { BATCHES_PER_PAGE } from "@/lib/batch-pagination";
import type { BatchFilterOptions, OpenHarvestBatch } from "@/lib/home-batches";

type BatchesListingProps = {
  batches: OpenHarvestBatch[];
  error?: string;
  filterOptions: BatchFilterOptions;
  filterError?: string;
  selectedFilters: {
    search: string;
    category: string;
    district: string;
    sort: string;
  };
  total: number;
  page: number;
  totalPages: number;
};

function getVisiblePages(page: number, totalPages: number): Array<number | "ellipsis"> {
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((left, right) => left - right);
  const items: Array<number | "ellipsis"> = [];
  for (const [index, value] of pages.entries()) {
    if (index > 0 && value - pages[index - 1] > 1) items.push("ellipsis");
    items.push(value);
  }
  return items;
}

export function BatchesListing({
  batches,
  error,
  filterOptions,
  filterError,
  selectedFilters,
  total,
  page,
  totalPages,
}: BatchesListingProps) {
  const { language, t } = useSitePreferences();
  const locale = language === "bn" ? "bn-BD" : "en-BD";
  const reduceMotion = useReducedMotion();
  const router = useRouter();
  const searchParams = useSearchParams();

  function navigateWithFilters(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    if (Object.keys(updates).some((key) => key !== "page")) {
      params.set("page", "1");
    }
    for (const [key, value] of Object.entries(updates)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const query = params.toString();
    router.push(query ? `/batches?${query}` : "/batches", {
      scroll: Object.hasOwn(updates, "page"),
    });
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    navigateWithFilters({ search: String(formData.get("search") ?? "").trim() });
  }

  return (
    <main className="min-h-[65vh] flex-1 bg-[#fbfaf5] px-4 py-10 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
      <div className="mx-auto max-w-[1440px]">
        <motion.header
          initial={{ opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-900 shadow-sm">
            <Sprout aria-hidden="true" size={15} className="text-emerald-700" />
            {t("Straight from local farms")}
          </span>
          <h1 className="kh-page-heading mt-5">
            {t("Harvest batches")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-stone-600 sm:text-base">
            {t("Explore upcoming harvests, meet the farms behind them, and find fresh produce for your table.")}
          </p>
        </motion.header>

        <section
          aria-label={t("Search and filter harvests")}
          className="mx-auto mt-10 max-w-5xl rounded-3xl border border-emerald-950/10 bg-white p-4 shadow-sm sm:p-5"
        >
          <form onSubmit={submitSearch} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_auto]">
            <label className="relative block">
              <span className="sr-only">{t("Search by batch title or crop")}</span>
              <Search
                aria-hidden="true"
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <input
                key={selectedFilters.search}
                name="search"
                type="search"
                defaultValue={selectedFilters.search}
                placeholder={t("Search crops or harvests")}
                maxLength={100}
                className="h-12 w-full rounded-xl border border-stone-200 bg-[#fbfaf5] pl-10 pr-3 text-sm text-stone-800 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
              />
            </label>

            <label className="block">
              <span className="sr-only">{t("Filter by crop category")}</span>
              <select
                value={selectedFilters.category}
                onChange={(event) => navigateWithFilters({ category: event.target.value })}
                className="h-12 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
              >
                <option value="">{t("All crop categories")}</option>
                {filterOptions.categories.map((category) => (
                  <option key={category} value={category}>{t(category)}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="sr-only">{t("Filter by district")}</span>
              <select
                value={selectedFilters.district}
                onChange={(event) => navigateWithFilters({ district: event.target.value })}
                className="h-12 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
              >
                <option value="">{t("All districts")}</option>
                {filterOptions.districts.map((district) => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="sr-only">{t("Sort harvest batches")}</span>
              <select
                value={selectedFilters.sort}
                onChange={(event) => navigateWithFilters({ sort: event.target.value })}
                className="h-12 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
              >
                <option value="">{t("Newest harvests")}</option>
                <option value="price-asc">{t("Price: Low to High")}</option>
                <option value="price-desc">{t("Price: High to Low")}</option>
                <option value="harvest-date-asc">{t("Harvest Date: Soonest")}</option>
              </select>
            </label>

            <button type="submit" className="kh-button-primary h-12 w-full px-5 md:w-auto">
              {t("Search")}
            </button>
          </form>

          {filterError && (
            <p role="status" className="mt-3 text-xs text-amber-800">{t(filterError)}</p>
          )}
          {(selectedFilters.search || selectedFilters.category || selectedFilters.district || selectedFilters.sort) && (
            <div className="mt-3 flex justify-end">
              <Link
                href="/batches"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50"
              >
                <X aria-hidden="true" size={14} /> {t("Clear filters")}
              </Link>
            </div>
          )}
        </section>

        {error ? (
          <div
            role="status"
            className="mx-auto mt-10 max-w-3xl rounded-2xl border border-amber-200 bg-amber-50 px-5 py-6 text-sm text-amber-950"
          >
            {t(error)}
          </div>
        ) : batches.length === 0 ? (
          <div className="mx-auto mt-10 max-w-3xl rounded-[28px] border border-dashed border-emerald-900/20 bg-white px-5 py-14 text-center shadow-sm">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
              <Sprout aria-hidden="true" size={28} />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-emerald-950">
            {selectedFilters.search || selectedFilters.category || selectedFilters.district
              ? t("No harvests match these filters")
              : t("No open harvests just yet")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-600">
            {selectedFilters.search || selectedFilters.category || selectedFilters.district
              ? t("Try another search or clear the filters to see all open harvests.")
              : t("Farmers are preparing for the next season. Please check back soon for fresh local harvests.")}
            </p>
            {selectedFilters.search || selectedFilters.category || selectedFilters.district ? (
            <Link href="/batches" className="kh-button-primary mt-6">
              {t("Clear filters")} <X aria-hidden="true" size={15} />
            </Link>
            ) : (
            <Link href="/" className="group kh-button-primary mt-6">
              {t("Return home")}
              <ArrowRight
                aria-hidden="true"
                size={15}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            )}
          </div>
        ) : (
          <>
            <p className="mt-8 text-sm font-semibold text-stone-600" aria-live="polite">
            {t("Showing {start}–{end} of {total} open harvests")
              .replace("{start}", ((page - 1) * BATCHES_PER_PAGE + 1).toLocaleString(locale))
              .replace("{end}", Math.min(page * BATCHES_PER_PAGE, total).toLocaleString(locale))
              .replace("{total}", total.toLocaleString(locale))}
            </p>
            <div className="mt-5 grid auto-rows-fr grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-2 lg:gap-6 [&>*:last-child:nth-child(odd)]:col-span-2 [&>*:last-child:nth-child(odd)]:w-1/2 [&>*:last-child:nth-child(odd)]:justify-self-center xl:grid-cols-3 xl:[&>*:last-child:nth-child(odd)]:col-span-1 xl:[&>*:last-child:nth-child(odd)]:w-full xl:[&>*:last-child:nth-child(odd)]:justify-self-auto">
              {batches.map((batch, index) => (
                <HarvestBatchCard key={batch.id} batch={batch} index={index} compact />
              ))}
            </div>
            {totalPages > 1 && (
            <nav
              aria-label={t("Harvest batch pages")}
              className="mt-9 flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={() => navigateWithFilters({ page: String(page - 1) })}
                disabled={page <= 1}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 text-sm font-semibold text-stone-700 transition hover:border-emerald-300 hover:text-emerald-900 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ArrowLeft aria-hidden="true" size={15} /> {t("Previous")}
              </button>
              {getVisiblePages(page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <span key={`ellipsis-${index}`} aria-hidden="true" className="px-1 text-stone-400">
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => navigateWithFilters({ page: String(item) })}
                    aria-label={t("Page {page}").replace("{page}", String(item))}
                    aria-current={page === item ? "page" : undefined}
                    className={`flex size-10 items-center justify-center rounded-xl border text-sm font-bold transition ${
                      page === item
                        ? "border-emerald-800 bg-emerald-800 text-white"
                        : "border-stone-200 bg-white text-stone-700 hover:border-emerald-300 hover:text-emerald-900"
                    }`}
                  >
                    {item}
                  </button>
                ),
              )}
              <button
                type="button"
                onClick={() => navigateWithFilters({ page: String(page + 1) })}
                disabled={page >= totalPages}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 text-sm font-semibold text-stone-700 transition hover:border-emerald-300 hover:text-emerald-900 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {t("Next")} <ArrowRight aria-hidden="true" size={15} />
              </button>
            </nav>
            )}
          </>
        )}
      </div>
    </main>
  );
}
