import { OperatorBatchForm } from "@/components/operator-batch-form";

export default async function EditOperatorBatchPage({
  params,
}: PageProps<"/dashboard/operator/my-batches/[id]/edit">) {
  const { id } = await params;
  return <OperatorBatchForm key={id} batchId={id} />;
}
