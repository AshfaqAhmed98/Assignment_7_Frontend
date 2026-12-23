export type AdminOverviewData = {
  totalUsers: number;
  totalOperators: number;
  operatorsAwaitingVerification: number;
  totalBatches: number;
  totalRevenue: number;
  chart?: Array<{ label: string; value: number; paymentCount?: number }>;
  monthlyRevenue?: Array<{
    label: string;
    revenue: number;
    payments: number;
  }>;
};

export type AdminCrop = {
  id: string;
  name: string;
  category: AdminCropInput["category"];
  season: string;
  description: string;
  imageUrl: string;
  status: "active" | "inactive";
  createdAt?: string;
  updatedAt?: string;
};

export type AdminCropInput = {
  name: string;
  category: string;
  season: string;
  description: string;
  imageUrl: string;
  status: "active" | "inactive";
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: "user" | "operator" | "admin";
  district: string;
  joinedAt: string | null;
  isVerified: boolean;
};

export type AdminBatch = {
  id: string;
  title: string;
  crop: {
    name: string;
    category: string;
  };
  operator: {
    id: string;
    name: string;
    farmName: string;
  };
  harvestDate: string;
  soldKg: number;
  totalKg: number;
  status: string;
};

export type AdminTransaction = {
  id: string;
  tranId: string;
  batchId: string;
  batchTitle: string;
  amount: number;
  method: string;
  status: string;
  createdAt: string;
  buyer: {
    id: string;
    name: string;
    email: string;
    district: string;
  } | null;
  operator: {
    id: string;
    name: string;
  } | null;
  crop: {
    name: string;
    category: string;
  };
  quantityKg: number | null;
};

export function formatAdminStatus(status: string): string {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function formatAdminDate(value: string | null): string {
  if (!value) return "Not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not set"
    : date.toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" });
}
