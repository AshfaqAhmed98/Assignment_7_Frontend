import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaymentSuccess } from "@/components/payment-success";

export const metadata: Metadata = {
  title: "Payment result | KrishiHaat",
  description: "Your SSLCommerz payment result and order status.",
};

async function PaymentSuccessContent({
  searchParams,
}: PageProps<"/payment/success">) {
  await connection();
  const { tranId, reason } = await searchParams;
  return (
    <PaymentSuccess
      tranId={typeof tranId === "string" ? tranId : ""}
      refundPending={reason === "refund_pending"}
    />
  );
}

export default function PaymentSuccessPage(props: PageProps<"/payment/success">) {
  return (
    <Suspense fallback={<main className="min-h-[65vh] flex-1 animate-pulse bg-[#fbfaf5]" aria-label="Loading payment confirmation" />}>
      <PaymentSuccessContent {...props} />
    </Suspense>
  );
}
