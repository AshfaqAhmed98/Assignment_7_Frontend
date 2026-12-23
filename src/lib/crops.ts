export type ActiveCrop = {
  id: string;
  imageUrl: string;
  name: string;
  category: string;
  season: string;
};

const backendOrigin = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");
const retryDelaysMs = [250, 750];

function waitBeforeRetry(delayMs: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

export async function getActiveCrops(): Promise<{
  crops: ActiveCrop[];
  error?: string;
}> {
  for (let attempt = 0; attempt <= retryDelaysMs.length; attempt += 1) {
    try {
      const response = await fetch(`${backendOrigin}/api/crops`, {
        next: { revalidate: 30 },
        signal: AbortSignal.timeout(8_000),
      });

      if (!response.ok) {
        if (
          attempt < retryDelaysMs.length &&
          (response.status === 429 || response.status >= 500)
        ) {
          await waitBeforeRetry(retryDelaysMs[attempt]);
          continue;
        }
        console.error(`Loading crops failed with HTTP ${response.status}.`);
        return { crops: [], error: "Crops are temporarily unavailable. Please try again soon." };
      }

      const result = (await response.json()) as { crops?: unknown };
      if (
        !Array.isArray(result.crops) ||
        !result.crops.every(
          (crop): crop is ActiveCrop =>
            typeof crop === "object" &&
            crop !== null &&
            "id" in crop &&
            typeof crop.id === "string" &&
            "imageUrl" in crop &&
            typeof crop.imageUrl === "string" &&
            "name" in crop &&
            typeof crop.name === "string" &&
            "category" in crop &&
            typeof crop.category === "string" &&
            "season" in crop &&
            typeof crop.season === "string",
        )
      ) {
        console.error("Loading crops returned an invalid response.");
        return { crops: [], error: "Crop information is currently unavailable." };
      }

      return { crops: result.crops };
    } catch (error: unknown) {
      if (attempt < retryDelaysMs.length) {
        await waitBeforeRetry(retryDelaysMs[attempt]);
        continue;
      }
      console.error("Loading crops failed after retries:", error);
      return { crops: [], error: "Could not load crops right now. Please try again soon." };
    }
  }

  return { crops: [], error: "Could not load crops right now. Please try again soon." };
}
