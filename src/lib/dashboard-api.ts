export type DashboardOverview = {
  totalOrders?: number;
  activeOrders?: number;
  totalKgPurchased?: number;
  totalSpent?: number;
};

export type BuyerOrder = {
  id: string;
  batchId: string;
  batchTitle: string;
  batchImageUrl: string;
  farmName: string;
  harvestDate: string | null;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
};

export type BuyerPayment = {
  id: string;
  batchTitle: string;
  cropName: string;
  amount: number;
  tranId: string;
  method: string;
  status: string;
  createdAt: string;
};

export async function fetchDashboardData<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`/api/dashboard${path}`, {
    credentials: "include",
    cache: "no-store",
    signal,
  });

  let result: unknown = null;
  try {
    result = await response.json();
  } catch {
    result = null;
  }

  if (!response.ok) {
    const message =
      typeof result === "object" &&
      result !== null &&
      "message" in result &&
      typeof result.message === "string"
        ? result.message
        : "Dashboard data could not be loaded.";
    throw new Error(message);
  }

  return result as T;
}

export function formatDashboardMoney(amount: number): string {
  return `৳${amount.toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;
}
