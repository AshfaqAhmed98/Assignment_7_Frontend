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
  rating: {
    average: number;
    count: number;
  };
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
  total?: number;
  page?: number;
  totalPages?: number;
};

export type PaginatedOpenBatches = {
  batches: OpenHarvestBatch[];
  total: number;
  page: number;
  totalPages: number;
  error?: string;
};

export type BatchFilterOptions = {
  categories: string[];
  districts: string[];
};

function getBackendOrigin(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");
}

async function getBatches(path: string): Promise<{
  batches: OpenHarvestBatch[];
  total?: number;
  page?: number;
  totalPages?: number;
  error?: string;
}> {
  try {
    const response = await fetch(`${getBackendOrigin()}/api/batches${path}`, {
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

    return {
      batches: result.batches,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
    };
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

export async function getFilteredOpenBatches(
  searchParams: URLSearchParams,
): Promise<PaginatedOpenBatches> {
  const query = searchParams.toString();
  const result = await getBatches(query ? `?${query}` : "");
  if (result.error) {
    return { batches: [], total: 0, page: 1, totalPages: 0, error: result.error };
  }
  if (
    typeof result.total !== "number" ||
    !Number.isInteger(result.total) ||
    typeof result.page !== "number" ||
    !Number.isInteger(result.page) ||
    typeof result.totalPages !== "number" ||
    !Number.isInteger(result.totalPages)
  ) {
    console.error("Loading paginated batches returned an invalid response.");
    return {
      batches: [],
      total: 0,
      page: 1,
      totalPages: 0,
      error: "Harvest data is currently unavailable.",
    };
  }
  return {
    batches: result.batches,
    total: result.total,
    page: result.page,
    totalPages: result.totalPages,
  };
}

export async function getBatchFilterOptions(): Promise<{
  filters: BatchFilterOptions;
  error?: string;
}> {
  try {
    const response = await fetch(`${getBackendOrigin()}/api/batches/filters`, {
      cache: "no-store",
    });
    if (!response.ok) {
      console.error(`Loading batch filter options failed with HTTP ${response.status}.`);
      return {
        filters: { categories: [], districts: [] },
        error: "Harvest filters are temporarily unavailable.",
      };
    }

    const result = (await response.json()) as { filters?: BatchFilterOptions };
    if (
      !Array.isArray(result.filters?.categories) ||
      !Array.isArray(result.filters?.districts)
    ) {
      console.error("Loading batch filter options returned an invalid response.");
      return {
        filters: { categories: [], districts: [] },
        error: "Harvest filters are currently unavailable.",
      };
    }
    return { filters: result.filters };
  } catch (error: unknown) {
    console.error("Loading batch filter options failed:", error);
    return {
      filters: { categories: [], districts: [] },
      error: "Could not load harvest filters right now.",
    };
  }
}

export async function getBatchDetails(id: string): Promise<HarvestBatchDetails | null> {
  const response = await fetch(
    `${getBackendOrigin()}/api/batches/${encodeURIComponent(id)}`,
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
