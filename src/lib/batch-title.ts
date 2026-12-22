import type { OpenHarvestBatch } from "@/lib/home-batches";

type BatchTitleFields = Pick<OpenHarvestBatch, "title" | "cropName" | "district">;

function addGenitiveSuffix(value: string) {
  return /[ািীুূৃেৈোৌ]$/u.test(value) ? `${value}র` : `${value}এর`;
}

export function getLocalizedBatchTitle(
  batch: BatchTitleFields,
  isBangla: boolean,
  t: (text: string) => string,
) {
  if (!isBangla) return batch.title;
  return `${addGenitiveSuffix(t(batch.district))} ${addGenitiveSuffix(t(batch.cropName))} ফসল`;
}
