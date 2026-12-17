import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HarvestBatchDetailsView } from "@/components/harvest-batch-details";
import { getBatchDetails } from "@/lib/home-batches";

export const metadata: Metadata = {
  title: "Harvest details | KrishiHaat",
  description: "Learn about this upcoming harvest and the farm growing it.",
};

type BatchDetailsPageProps = {
  params: Promise<{ id: string }>;
};

async function BatchDetailsContent({ params }: BatchDetailsPageProps) {
  await connection();
  const { id } = await params;
  const batch = await getBatchDetails(id);

  if (!batch) {
    notFound();
  }

  return <HarvestBatchDetailsView batch={batch} />;
}

function BatchDetailsFallback() {
  return (
    <main
      className="min-h-[65vh] flex-1 animate-pulse bg-[#fbfaf5] px-5 py-8 sm:px-8 sm:py-12 lg:px-12"
      aria-label="Loading harvest details"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="h-5 w-28 rounded bg-emerald-900/10" />
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="min-h-[400px] rounded-[28px] bg-emerald-900/10" />
          <div className="min-h-[540px] rounded-[28px] bg-emerald-900/10" />
        </div>
      </div>
    </main>
  );
}

export default function BatchDetailsPage({ params }: BatchDetailsPageProps) {
  return (
    <Suspense fallback={<BatchDetailsFallback />}>
      <BatchDetailsContent params={params} />
    </Suspense>
  );
}
