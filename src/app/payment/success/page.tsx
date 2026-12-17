import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaymentSuccess } from "@/components/payment-success";

export const metadata: Metadata = {
  title: "Payment successful | KrishiHaat",
  description: "Your SSLCommerz payment is confirmed.",
};

async function PaymentSuccessContent({
  searchParams,
}: PageProps<"/payment/success">) {
  await connection();
  const { tranId } = await searchParams;
  return <PaymentSuccess tranId={typeof tranId === "string" ? tranId : ""} />;
}

export default function PaymentSuccessPage(props: PageProps<"/payment/success">) {
  return (
    <Suspense fallback={<main className="min-h-[65vh] flex-1 animate-pulse bg-[#fbfaf5]" aria-label="Loading payment confirmation" />}>
      <PaymentSuccessContent {...props} />
    </Suspense>
  );
}
