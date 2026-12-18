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

export async function getActiveCrops(): Promise<{
  crops: ActiveCrop[];
  error?: string;
}> {
  try {
    const response = await fetch(`${backendOrigin}/api/crops`, {
      cache: "no-store",
    });

    if (!response.ok) {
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
    console.error("Loading crops failed:", error);
    return { crops: [], error: "Could not load crops right now. Please try again soon." };
  }
}
