import { ArrowLeft, Home } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-1 items-center bg-[#fbfaf5] px-5 py-14 sm:px-8">
      <section className="mx-auto grid w-full max-w-5xl items-center gap-8 rounded-[32px] border border-stone-200 bg-white p-6 shadow-[0_24px_70px_-45px_rgba(27,65,41,0.3)] sm:p-10 lg:grid-cols-2 lg:gap-12">
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">
            A path not planted
          </p>
          <p className="mt-4 text-7xl font-black tracking-tighter text-emerald-950 sm:text-8xl">
            404
          </p>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl">
            This harvest path is missing
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-stone-600 lg:mx-0">
            The page may have moved, or the harvest may no longer be listed. Let&apos;s get you
            back to the market.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-bold text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            <Home aria-hidden="true" size={17} />
            Back to Home
            <ArrowLeft aria-hidden="true" size={16} className="rotate-180" />
          </Link>
        </div>

        <div className="order-1 mx-auto w-full max-w-md lg:order-2">
          <svg
            viewBox="0 0 440 330"
            role="img"
            aria-labelledby="farm-not-found-title"
            className="w-full"
          >
            <title id="farm-not-found-title">A quiet farm with empty fields</title>
            <circle cx="345" cy="72" r="34" fill="#FDE68A" />
            <path d="M25 250c72-56 134-48 200-8s120 31 190-15v103H25z" fill="#D9EAD0" />
            <path d="M25 278c87-47 152-31 215 5s113 24 175-13v60H25z" fill="#91B88A" />
            <path d="M142 221v-82l79-53 79 53v82z" fill="#FFFDF8" stroke="#1B6144" strokeWidth="7" strokeLinejoin="round" />
            <path d="m128 143 93-66 93 66" fill="#D99557" stroke="#1B6144" strokeWidth="8" strokeLinejoin="round" />
            <path d="M198 221v-57a23 23 0 0 1 46 0v57" fill="#B7D7C3" stroke="#1B6144" strokeWidth="7" />
            <path d="M167 163h18m77 0h18" stroke="#1B6144" strokeWidth="7" strokeLinecap="round" />
            <path d="M36 280c47-22 93-22 140 0m18 0c52-25 104-25 156 0m12-2c17-8 31-10 48-7" fill="none" stroke="#F7F2DF" strokeWidth="6" strokeLinecap="round" />
            <path d="M77 244v-26m-12 26 12-15 12 15m-12-9 12-13m205 28v-31m-13 31 13-16 13 16m-13-9 13-14" fill="none" stroke="#2B714B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M39 72c12-12 28-12 40 0m7 0c12-12 28-12 40 0" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
          </svg>
        </div>
      </section>
    </main>
  );
}
