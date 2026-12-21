import { connection } from "next/server";
import { Suspense } from "react";
import { HomePage } from "@/components/home-page";
import { getLatestOpenBatches } from "@/lib/home-batches";
import { getActiveCrops } from "@/lib/crops";

async function HomeContent() {
  await connection();
  const currentMonth = Number(
    new Intl.DateTimeFormat("en-US", {
      month: "numeric",
      timeZone: "Asia/Dhaka",
    }).format(new Date()),
  );
  const [batchResult, cropResult] = await Promise.all([
    getLatestOpenBatches(),
    getActiveCrops(),
  ]);
  return (
    <HomePage
      batches={batchResult.batches}
      batchesError={batchResult.error}
      crops={cropResult.crops}
      cropsError={cropResult.error}
      currentMonth={currentMonth}
    />
  );
}

function HomeFallback() {
  return (
    <main className="min-h-[70vh] flex-1 animate-pulse bg-[#fbfaf5]" aria-label="Loading homepage">
      <div className="mx-auto grid min-h-[650px] max-w-[1440px] items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:px-12">
        <div className="space-y-5">
          <div className="h-8 w-48 rounded-full bg-emerald-900/10" />
          <div className="h-28 max-w-xl rounded-2xl bg-emerald-900/10" />
          <div className="h-16 max-w-lg rounded-2xl bg-stone-900/5" />
          <div className="h-14 w-64 rounded-full bg-emerald-900/10" />
        </div>
        <div className="hidden min-h-[460px] rounded-[36px] bg-emerald-900/10 lg:block" />
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}
