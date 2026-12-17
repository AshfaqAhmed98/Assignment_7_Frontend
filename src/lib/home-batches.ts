export type OpenHarvestBatch = {
  id: string;
  title: string;
  cropName: string;
  imageUrl: string;
  district: string;
  harvestDate: string;
  pricePerKg: number;
  availableKg: number;
  farmName: string;
  isDemo?: boolean;
};

export type HarvestBatchDetails = OpenHarvestBatch & {
  category: string;
  description: string;
  totalKg: number;
  minimumOrderKg: number;
  deliveryCharge: number;
  operatorName: string;
  status: "open" | "closed" | "completed";
};

type BatchResponse = {
  batches: OpenHarvestBatch[];
};

async function getBatches(path: string): Promise<{
  batches: OpenHarvestBatch[];
  error?: string;
}> {
  const backendOrigin = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
  ).replace(/\/+$/, "");

  try {
    const response = await fetch(`${backendOrigin}/api/batches${path}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(`Loading batches failed with HTTP ${response.status}.`);
      return { batches: [], error: "Harvests are temporarily unavailable. Please try again soon." };
    }

    const result = (await response.json()) as BatchResponse;
    if (!Array.isArray(result.batches)) {
      console.error("Loading batches returned an invalid response.");
      return { batches: [], error: "Harvest data is currently unavailable." };
    }

    return { batches: result.batches };
  } catch (error: unknown) {
    console.error("Loading batches failed:", error);
    return { batches: [], error: "Could not load harvests right now. Please try again soon." };
  }
}

export function getLatestOpenBatches() {
  return getBatches("/featured");
}

export function getOpenBatches() {
  return getBatches("");
}

export async function getBatchDetails(id: string): Promise<HarvestBatchDetails | null> {
  const backendOrigin = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
  ).replace(/\/+$/, "");

  const response = await fetch(
    `${backendOrigin}/api/batches/${encodeURIComponent(id)}`,
    { cache: "no-store" },
  );

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Loading harvest details failed with HTTP ${response.status}.`);
  }

  const result = (await response.json()) as { batch?: HarvestBatchDetails };
  if (!result.batch || result.batch.id !== id) {
    throw new Error("Harvest details response was invalid.");
  }

  return result.batch;
}
