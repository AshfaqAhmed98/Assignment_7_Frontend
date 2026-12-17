import { OperatorBatchOrders } from "@/components/operator-batch-orders";

export default async function OperatorBatchOrdersPage({
  params,
}: PageProps<"/dashboard/operator/my-batches/[id]">) {
  const { id } = await params;
  return <OperatorBatchOrders batchId={id} />;
}
