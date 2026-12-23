import { toast } from "sonner";
import { authenticatedFetch } from "@/lib/auth-token";

export type DashboardOverview = {
  totalOrders?: number;
  activeOrders?: number;
  totalKgPurchased?: number;
  totalSpent?: number;
  monthlySpend?: Array<{
    label: string;
    value: number;
    orders?: number;
    kilograms?: number;
  }>;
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
  tranId: string;
  status: string;
  paymentStatus: string;
  review: {
    rating: number;
    comment: string;
  } | null;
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

function waitForRetry(delayMs: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new DOMException("The request was aborted.", "AbortError"));
      return;
    }

    const timeout = globalThis.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, delayMs);
    const onAbort = () => {
      globalThis.clearTimeout(timeout);
      signal?.removeEventListener("abort", onAbort);
      reject(signal?.reason ?? new DOMException("The request was aborted.", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export async function fetchDashboardData<T>(
  path: string,
  signal?: AbortSignal,
  options: { retries?: number } = {},
): Promise<T> {
  let response: Response;
  const retries = Math.max(0, Math.floor(options.retries ?? 0));
  for (let attempt = 0; ; attempt += 1) {
    try {
      response = await authenticatedFetch(`/api/dashboard${path}`, {
        credentials: "include",
        cache: "no-store",
        signal,
      });
    } catch (error: unknown) {
      if (signal?.aborted) throw error;
      if (attempt < retries) {
        await waitForRetry(250 * 2 ** attempt, signal);
        continue;
      }
      toast.error("Dashboard data could not be loaded. Check your connection and try again.");
      throw error;
    }

    if (
      attempt < retries &&
      (response.status === 429 || response.status >= 500)
    ) {
      await response.body?.cancel();
      await waitForRetry(250 * 2 ** attempt, signal);
      continue;
    }
    break;
  }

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
    toast.error(message);
    throw new Error(message);
  }

  return result as T;
}

export async function mutateDashboardData<T>(
  path: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<T> {
  const response = await authenticatedFetch(`/api/dashboard${path}`, {
    method,
    credentials: "include",
    cache: "no-store",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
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
        : "Dashboard update could not be completed.";
    throw new Error(message);
  }

  return result as T;
}

export function formatDashboardMoney(amount: number): string {
  return `৳${amount.toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;
}
