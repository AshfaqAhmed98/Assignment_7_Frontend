import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaymentOutcome } from "@/components/payment-outcome";

export const metadata: Metadata = {
  title: "Payment not completed | KrishiHaat",
  description: "Your SSLCommerz checkout was not completed.",
};

async function PaymentFailContent({
  searchParams,
}: PageProps<"/payment/fail">) {
  await connection();
  const { batchId, reason } = await searchParams;
  return (
    <PaymentOutcome
      kind="fail"
      batchId={typeof batchId === "string" ? batchId : undefined}
      refundPending={typeof reason === "string" && reason === "refund_pending"}
    />
  );
}

export default function PaymentFailPage(props: PageProps<"/payment/fail">) {
  return (
    <Suspense fallback={<main className="min-h-[65vh] flex-1 animate-pulse bg-[#fbfaf5]" aria-label="Loading payment result" />}>
      <PaymentFailContent {...props} />
    </Suspense>
  );
}
