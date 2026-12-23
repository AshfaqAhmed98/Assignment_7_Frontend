export type OperatorOverview = {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
  batchRevenue?: Array<{ label: string; value: number; kilograms?: number }>;
  monthlyPerformance?: Array<{
    label: string;
    revenue: number;
    kilograms: number;
  }>;
};

export type OperatorBatch = {
  id: string;
  title: string;
  cropName: string;
  category: string;
  description: string;
  imageUrl: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  soldKg: number;
  pricePerKg: number;
  minimumOrderKg: number;
  deliveryCharge: number;
  status: string;
};

export type OperatorBatchInput = {
  cropName: string;
  title: string;
  description: string;
  imageUrl: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  pricePerKg: number;
  minimumOrderKg: number;
  deliveryCharge: number;
};

export type OperatorBatchOrder = {
  id: string;
  buyerName: string;
  phone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
};

export type OperatorBatchOrdersSummary = {
  totalOrders: number;
  totalKgSold: number;
  kgLeft: number;
  revenue: number;
};

export function formatOperatorStatus(status: string): string {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function formatOperatorDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not set"
    : date.toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" });
}
