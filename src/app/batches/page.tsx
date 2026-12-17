import { connection } from "next/server";
import { Suspense } from "react";
import { BatchesListing } from "@/components/batches-listing";
import { getOpenBatches } from "@/lib/home-batches";

async function BatchesContent() {
  await connection();
  const { batches, error } = await getOpenBatches();
  return <BatchesListing batches={batches} error={error} />;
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

export default function BatchesPage() {
  return (
    <Suspense fallback={<BatchesFallback />}>
      <BatchesContent />
    </Suspense>
  );
}
