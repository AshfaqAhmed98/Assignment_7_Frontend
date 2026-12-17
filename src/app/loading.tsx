import { Sprout } from "lucide-react";

export default function Loading() {
  return (
    <main
      role="status"
      aria-label="Loading page"
      className="min-h-[65vh] flex-1 bg-[#fbfaf5] px-5 py-12 sm:px-8 sm:py-16"
    >
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
            <Sprout aria-hidden="true" size={25} />
          </span>
          <span className="mt-5 h-8 w-56 rounded-lg bg-emerald-900/10" />
          <span className="mt-3 h-4 w-full max-w-md rounded bg-stone-900/5" />
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-3xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <div className="h-48 rounded-2xl bg-emerald-900/10" />
              <div className="mt-5 h-5 w-3/4 rounded bg-stone-900/10" />
              <div className="mt-3 h-4 w-1/2 rounded bg-stone-900/5" />
              <div className="mt-6 h-10 rounded-xl bg-emerald-900/10" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading KrishiHaat content…</span>
    </main>
  );
}
