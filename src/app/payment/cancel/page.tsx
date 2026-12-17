import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaymentOutcome } from "@/components/payment-outcome";

export const metadata: Metadata = {
  title: "Payment cancelled | KrishiHaat",
  description: "Your SSLCommerz checkout was cancelled.",
};

async function PaymentCancelContent({
  searchParams,
}: PageProps<"/payment/cancel">) {
  await connection();
  const { batchId } = await searchParams;
  return (
    <PaymentOutcome
      kind="cancel"
      batchId={typeof batchId === "string" ? batchId : undefined}
    />
  );
}

export default function PaymentCancelPage(props: PageProps<"/payment/cancel">) {
  return (
    <Suspense fallback={<main className="min-h-[65vh] flex-1 animate-pulse bg-[#fbfaf5]" aria-label="Loading payment result" />}>
      <PaymentCancelContent {...props} />
    </Suspense>
  );
}
