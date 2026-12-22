import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BatchesListing } from "@/components/batches-listing";
import { BATCHES_PER_PAGE } from "@/lib/batch-pagination";
import {
  getBatchFilterOptions,
  getFilteredOpenBatches,
} from "@/lib/home-batches";

type BatchesSearchParams = {
  search?: string | string[];
  category?: string | string[];
  district?: string | string[];
  sort?: string | string[];
  page?: string | string[];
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
  const requestedPage = firstValue(params.page);
  if (search) query.set("search", search);
  if (category) query.set("category", category);
  if (district) query.set("district", district);
  if (sort === "price-asc" || sort === "price-desc" || sort === "harvest-date-asc") {
    query.set("sort", sort);
  }
  if (requestedPage && /^[1-9]\d*$/.test(requestedPage)) {
    query.set("page", requestedPage);
  }
  query.set("limit", String(BATCHES_PER_PAGE));

  const [batchResult, filterResult] = await Promise.all([
    getFilteredOpenBatches(query),
    getBatchFilterOptions(),
  ]);
  const pageParam = query.get("page");
  if (pageParam && Number(pageParam) !== batchResult.page && !batchResult.error) {
    query.set("page", String(batchResult.page));
    redirect(`/batches?${query.toString()}`);
  }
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
      total={batchResult.total}
      page={batchResult.page}
      totalPages={batchResult.totalPages}
    />
  );
}

function BatchesFallback() {
  return (
    <main
      className="min-h-[65vh] flex-1 animate-pulse bg-[#fbfaf5] px-4 py-10 sm:px-8 sm:py-16"
      aria-label="Loading harvest batches"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mx-auto h-36 max-w-2xl rounded-3xl bg-emerald-900/10" />
        <div className="mt-10 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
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
