"use client";

import { CircleX, Clock3 } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { toast } from "sonner";

export function PaymentOutcome({
  kind,
  batchId,
  refundPending = false,
}: {
  kind: "fail" | "cancel";
  batchId?: string;
  refundPending?: boolean;
}) {
  const isCancelled = kind === "cancel";
  const Icon = isCancelled ? Clock3 : CircleX;
  const title = refundPending
    ? "Refund pending"
    : isCancelled
      ? "Payment cancelled"
      : "Payment not completed";
  const message = refundPending
    ? "Your payment was validated, but the harvest no longer has enough stock. The order is cancelled and a refund is pending."
    : isCancelled
      ? "You cancelled checkout. Nothing was charged."
      : "The payment could not be completed. Nothing was charged.";
  const returnHref =
    batchId && /^[a-f\d]{24}$/i.test(batchId)
      ? `/batches/${encodeURIComponent(batchId)}`
      : "/batches";

  useEffect(() => {
    const toastId = `payment-${kind}-${batchId ?? "unknown"}-${refundPending ? "refund" : "result"}`;
    if (refundPending) {
      toast.error(message, { id: toastId });
    } else if (isCancelled) {
      toast.info(message, { id: toastId });
    } else {
      toast.error(message, { id: toastId });
    }
  }, [batchId, isCancelled, kind, message, refundPending]);

  return (
    <main className="flex-1 bg-[#fbfaf5] px-5 py-16 sm:px-8 sm:py-24">
      <section className="mx-auto max-w-xl rounded-[28px] border border-stone-200 bg-white p-7 text-center shadow-[0_24px_70px_-45px_rgba(27,65,41,0.3)] sm:p-10">
        <Icon aria-hidden="true" size={52} className={`mx-auto ${refundPending ? "text-violet-700" : "text-amber-600"}`} />
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-emerald-950">{title}</h1>
        <p className="mt-3 leading-7 text-stone-600">{message}</p>
        <Link
          href={returnHref}
          className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-800 px-6 text-sm font-bold text-white transition hover:bg-emerald-900"
        >
          Back to harvest
        </Link>
      </section>
    </main>
  );
}
