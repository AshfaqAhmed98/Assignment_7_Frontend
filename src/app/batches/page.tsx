import { connection } from "next/server";
import { Suspense } from "react";
import { BatchesListing } from "@/components/batches-listing";
import {
  getBatchFilterOptions,
  getFilteredOpenBatches,
} from "@/lib/home-batches";

type BatchesSearchParams = {
  search?: string | string[];
  category?: string | string[];
  district?: string | string[];
  sort?: string | string[];
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

async function BatchesContent({
  searchParams,
}: {
  searchParams: Promise<BatchesSearchParams>;
}) {
  await connection();
  const params = await searchParams;
  const query = new URLSearchParams();
  const search = firstValue(params.search);
  const category = firstValue(params.category);
  const district = firstValue(params.district);
  const sort = firstValue(params.sort);
  if (search) query.set("search", search);
  if (category) query.set("category", category);
  if (district) query.set("district", district);
  if (sort === "price-asc" || sort === "price-desc" || sort === "harvest-date-asc") {
    query.set("sort", sort);
  }

  const [batchResult, filterResult] = await Promise.all([
    getFilteredOpenBatches(query),
    getBatchFilterOptions(),
  ]);
  const selectedFilters = {
    search: search ?? "",
    category: category ?? "",
    district: district ?? "",
    sort: query.get("sort") ?? "",
  };
  return (
    <BatchesListing
      batches={batchResult.batches}
      error={batchResult.error}
      filterOptions={filterResult.filters}
      filterError={filterResult.error}
      selectedFilters={selectedFilters}
    />
  );
}

function BatchesFallback() {
  return (
    <main
      className="min-h-[65vh] flex-1 animate-pulse bg-[#fbfaf5] px-5 py-12 sm:px-8 sm:py-16"
      aria-label="Loading harvest batches"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mx-auto h-36 max-w-2xl rounded-3xl bg-emerald-900/10" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-[420px] rounded-[24px] bg-emerald-900/10" />
          ))}
        </div>
      </div>
    </main>
  );
}

export default function BatchesPage({
  searchParams,
}: {
  searchParams: Promise<BatchesSearchParams>;
}) {
  return (
    <Suspense fallback={<BatchesFallback />}>
      <BatchesContent searchParams={searchParams} />
    </Suspense>
  );
}
