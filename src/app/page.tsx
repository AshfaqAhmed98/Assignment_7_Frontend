import { ArrowDownRight, ArrowRight, Leaf, MapPin, Sprout } from "lucide-react";
import Link from "next/link";

const highlights = [
  { value: "Direct", label: "from local farmers" },
  { value: "Seasonal", label: "harvests, pre-ordered" },
  { value: "Local", label: "grown in Bangladesh" },
];

export default function Home() {
  return (
    <main className="flex-1 overflow-hidden bg-[#fbfaf5]">
      <section className="relative isolate">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_35%,rgba(196,220,150,0.28),transparent_38%),linear-gradient(180deg,#fbfaf5_0%,#f4f5e9_100%)]"
        />
        <div className="mx-auto grid min-h-[650px] max-w-[1440px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-12 lg:py-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/75 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-900 shadow-sm">
              <Sprout aria-hidden="true" size={15} className="text-emerald-700" />
              Fresh from Bangladesh
            </div>

            <h1 className="mt-7 max-w-[720px] text-[clamp(2.8rem,6.1vw,5.5rem)] font-extrabold leading-[0.99] tracking-[-0.065em] text-[#123b2b]">
              Pre-order this season&apos;s harvest,{" "}
              <span className="relative inline-block text-emerald-700">
                straight from the farmer.
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2 left-0 h-2 w-[82%] rounded-full bg-lime-400/70"
                />
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-7 text-stone-600 sm:text-lg sm:leading-8">
              Know where your food comes from. Discover upcoming harvests, reserve fresh
              produce directly from local farmers, and support the people who grow it.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/batches"
                className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-emerald-800 px-7 text-sm font-bold text-white shadow-[0_12px_28px_-13px_rgba(6,78,59,0.75)] transition hover:-translate-y-0.5 hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
              >
                Browse Harvests
                <ArrowRight
                  aria-hidden="true"
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-emerald-900/15 bg-white/75 px-7 text-sm font-bold text-emerald-950 transition hover:border-emerald-800/35 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
              >
                <Leaf aria-hidden="true" size={16} className="text-emerald-700" />
                Sell Your Harvest
              </Link>
            </div>

            <div className="mt-12 grid max-w-xl grid-cols-3 border-t border-emerald-950/10 pt-5">
              {highlights.map(({ value, label }, index) => (
                <div
                  key={value}
                  className={index === 1 ? "border-x border-emerald-950/10 px-4 sm:px-6" : "pr-4 sm:pr-6"}
                >
                  <p className="text-sm font-extrabold text-emerald-950 sm:text-base">{value}</p>
                  <p className="mt-1 text-[11px] leading-4 text-stone-500 sm:text-xs">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[590px] lg:ml-auto">
            <div
              aria-hidden="true"
              className="absolute -right-7 -top-8 size-36 rounded-full border border-emerald-900/10"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-8 -left-7 size-28 rounded-full bg-amber-300/30 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-[36px] border border-white/60 bg-[#dbe8c7] p-3 shadow-[0_35px_80px_-40px_rgba(20,68,43,0.5)] sm:p-4">
              <div className="relative flex min-h-[390px] flex-col overflow-hidden rounded-[28px] bg-[#123f2d] p-6 text-white sm:min-h-[490px] sm:p-9">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(190,224,132,0.28),transparent_48%),linear-gradient(160deg,transparent_46%,rgba(9,43,31,0.8)_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-24 top-14 size-72 rounded-full border border-lime-100/15"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-12 top-28 size-52 rounded-full border border-lime-100/15"
                />

                <div className="relative flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-lime-100 backdrop-blur">
                    <span className="size-1.5 rounded-full bg-lime-300" />
                    The season is growing
                  </span>
                  <MapPin aria-hidden="true" size={19} className="text-lime-100" />
                </div>

                <div className="relative flex flex-1 items-center justify-center py-8">
                  <div
                    aria-hidden="true"
                    className="absolute size-[230px] rounded-full bg-lime-200/10 blur-2xl sm:size-[300px]"
                  />
                  <div className="relative flex size-52 flex-col items-center justify-center rounded-full border border-lime-100/25 bg-gradient-to-br from-lime-100/20 to-emerald-950/40 shadow-[inset_0_0_55px_rgba(211,244,154,0.08),0_25px_60px_-30px_rgba(0,0,0,0.6)] backdrop-blur-sm sm:size-64">
                    <div className="absolute inset-4 rounded-full border border-dashed border-lime-100/20" />
                    <div className="flex size-20 items-center justify-center rounded-[28px] bg-lime-300 text-emerald-950 shadow-lg sm:size-24">
                      <Sprout aria-hidden="true" size={48} strokeWidth={1.6} />
                    </div>
                    <p className="mt-5 text-lg font-extrabold tracking-tight sm:text-xl">
                      Grown with care
                    </p>
                    <p className="mt-1 text-xs text-emerald-50/70">Picked for your table</p>
                  </div>

                  <span className="absolute left-[8%] top-[20%] text-3xl" aria-hidden="true">✦</span>
                  <span className="absolute right-[9%] top-[28%] text-xl text-lime-200" aria-hidden="true">✧</span>
                  <span className="absolute bottom-[18%] left-[14%] text-xl text-lime-200" aria-hidden="true">✧</span>
                </div>

                <div className="relative flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md sm:p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-lime-300 text-emerald-950">
                      <Leaf aria-hidden="true" size={21} />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-white sm:text-sm">From farm to home</p>
                      <p className="mt-1 text-[10px] text-emerald-50/70 sm:text-xs">
                        A closer connection to your food
                      </p>
                    </div>
                  </div>
                  <ArrowDownRight aria-hidden="true" size={19} className="shrink-0 text-lime-200" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
