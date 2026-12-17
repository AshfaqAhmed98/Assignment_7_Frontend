import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CheckCircle2, CircleX, Clock3 } from "lucide-react";

export const metadata: Metadata = {
  title: "Payment status | KrishiHaat",
  description: "Your SSLCommerz checkout result.",
};

type PaymentReturnProps = {
  searchParams: Promise<{ status?: string; tranId?: string }>;
};

async function PaymentReturnContent({ searchParams }: PaymentReturnProps) {
  await connection();
  const { status, tranId } = await searchParams;
  const isPaid = status === "success";
  const isCancelled = status === "cancelled";
  const title = isPaid
    ? "Payment received"
    : isCancelled
      ? "Payment cancelled"
      : "Payment not completed";
  const message = isPaid
    ? "Your pre-order is confirmed. The farm will prepare your harvest."
    : isCancelled
      ? "Your checkout was cancelled. No payment was completed."
      : "We couldn't confirm the payment. If money was deducted, contact support with your transaction reference.";
  const Icon = isPaid ? CheckCircle2 : isCancelled ? Clock3 : CircleX;

  return (
    <main className="flex-1 bg-[#fbfaf5] px-5 py-16 sm:px-8 sm:py-24">
      <section className="mx-auto max-w-xl rounded-[28px] border border-stone-200 bg-white p-7 text-center shadow-[0_24px_70px_-45px_rgba(27,65,41,0.3)] sm:p-10">
        <Icon
          aria-hidden="true"
          size={52}
          className={`mx-auto ${isPaid ? "text-emerald-700" : "text-amber-600"}`}
        />
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-emerald-950">
          {title}
        </h1>
        <p className="mt-3 leading-7 text-stone-600">{message}</p>
        {tranId && (
          <p className="mt-5 rounded-xl bg-stone-50 px-4 py-3 text-sm text-stone-600">
            Transaction reference: <span className="font-bold text-stone-900">{tranId}</span>
          </p>
        )}
        <Link
          href="/batches"
          className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-800 px-6 text-sm font-bold text-white transition hover:bg-emerald-900"
        >
          Browse harvests
        </Link>
      </section>
    </main>
  );
}

export default function PaymentReturnPage(props: PaymentReturnProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-[65vh] flex-1 animate-pulse bg-[#fbfaf5]" aria-label="Loading payment status" />
      }
    >
      <PaymentReturnContent {...props} />
    </Suspense>
  );
}
