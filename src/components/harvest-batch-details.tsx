import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Leaf,
  MapPin,
  PackageCheck,
  Sprout,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { HarvestBatchDetails } from "@/lib/home-batches";

type HarvestBatchDetailsViewProps = {
  batch: HarvestBatchDetails;
};

export function HarvestBatchDetailsView({ batch }: HarvestBatchDetailsViewProps) {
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
          All harvests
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
                  {batch.cropName}
                </span>
                <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-emerald-950">
                  {batch.category}
                </span>
                {batch.isDemo && (
                  <span className="rounded-full bg-amber-300 px-3 py-1.5 text-xs font-bold text-amber-950">
                    Demo harvest
                  </span>
                )}
              </div>
            </div>
          </div>

          <section aria-labelledby="batch-title" className="rounded-[28px] border border-stone-200 bg-white p-5 shadow-[0_20px_60px_-45px_rgba(20,68,43,0.38)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <span className={`size-2 rounded-full ${soldOut ? "bg-stone-400" : "bg-emerald-500"}`} />
                {soldOut ? "Sold out" : "Open for pre-order"}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm text-stone-600">
                <MapPin aria-hidden="true" size={16} className="text-emerald-700" />
                {batch.district}
              </span>
            </div>

            <h1 id="batch-title" className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-emerald-950 sm:text-4xl">
              {batch.title}
            </h1>
            <p className="mt-4 text-sm leading-7 text-stone-600 sm:text-base">
              {batch.description || `${batch.cropName} grown with care by ${batch.farmName}.`}
            </p>

            <div className="mt-6 flex items-end justify-between gap-4 border-t border-stone-100 pt-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Price per kilogram
                </p>
                <p className="mt-1 text-3xl font-extrabold text-emerald-900">
                  ৳{batch.pricePerKg.toLocaleString("en-BD")}
                  <span className="ml-1 text-sm font-semibold text-stone-500">/ kg</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Harvest date
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-950">
                  <CalendarDays aria-hidden="true" size={16} className="text-emerald-700" />
                  {new Date(batch.harvestDate).toLocaleDateString("en-BD", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-[#f7f8f2] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-emerald-950">Harvest availability</p>
                <p className="text-sm font-extrabold text-emerald-800">
                  {batch.availableKg.toLocaleString("en-BD")} kg{" "}
                  <span className="font-medium text-stone-500">
                    of {totalKg.toLocaleString("en-BD")} kg
                  </span>
                </p>
              </div>
              <div
                className="mt-3 h-2.5 overflow-hidden rounded-full bg-emerald-900/10"
                role="progressbar"
                aria-label="Harvest amount reserved"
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
                {reservedKg.toLocaleString("en-BD")} kg reserved so far
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-stone-100 p-4">
                <p className="text-xs font-medium text-stone-500">Minimum order</p>
                <p className="mt-1 font-extrabold text-emerald-950">
                  {batch.minimumOrderKg.toLocaleString("en-BD")} kg
                </p>
              </div>
              <div className="rounded-2xl border border-stone-100 p-4">
                <p className="text-xs font-medium text-stone-500">Delivery charge</p>
                <p className="mt-1 font-extrabold text-emerald-950">
                  ৳{batch.deliveryCharge.toLocaleString("en-BD")}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled
              className="mt-6 inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-bold text-white opacity-60"
              aria-describedby="order-action-note"
            >
              <PackageCheck aria-hidden="true" size={17} />
              {soldOut ? "Sold Out" : "Pre-ordering coming soon"}
            </button>
            <p id="order-action-note" className="mt-2 text-center text-xs text-stone-500">
              Online ordering will be available soon.
            </p>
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
                Meet the grower
              </p>
              <h2 id="operator-summary-title" className="mt-1 text-lg font-extrabold text-emerald-950">
                Farm and operator
              </h2>
            </div>
          </div>
          <div className="mt-6 grid gap-4 border-t border-stone-100 pt-5 sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Farm</p>
              <p className="mt-1 font-bold text-stone-900">{batch.farmName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                Operator
              </p>
              <p className="mt-1 font-bold text-stone-900">{batch.operatorName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                District
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-bold text-stone-900">
                <MapPin aria-hidden="true" size={15} className="text-emerald-700" />
                {batch.district}
              </p>
            </div>
          </div>
          <p className="mt-5 inline-flex items-center gap-2 text-xs text-stone-500">
            <CheckCircle2 aria-hidden="true" size={15} className="text-emerald-700" />
            {batch.isDemo
              ? "Sample listing for demonstration."
              : "Harvest details provided by the farm operator."}
            <Truck aria-hidden="true" size={15} className="ml-1 text-emerald-700" />
          </p>
        </section>
      </div>
    </main>
  );
}
