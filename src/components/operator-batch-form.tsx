"use client";

import { ArrowLeft, LoaderCircle, Sprout } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  notifyDashboardPathChange,
  useDashboardSession,
} from "@/components/dashboard-session-context";
import { fetchDashboardData, mutateDashboardData } from "@/lib/dashboard-api";
import type { OperatorBatch, OperatorBatchInput } from "@/lib/operator-dashboard";

type FormValues = {
  cropName: string;
  title: string;
  description: string;
  imageUrl: string;
  district: string;
  harvestDate: string;
  totalKg: string;
  pricePerKg: string;
  minimumOrderKg: string;
  deliveryCharge: string;
};

const blankForm: FormValues = {
  cropName: "",
  title: "",
  description: "",
  imageUrl: "",
  district: "",
  harvestDate: "",
  totalKg: "",
  pricePerKg: "",
  minimumOrderKg: "1",
  deliveryCharge: "1",
};

const fieldClassName =
  "h-12 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 hover:border-stone-300 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";
const labelClassName = "mb-1.5 block text-sm font-semibold text-stone-800";

function toFormValues(batch: OperatorBatch): FormValues {
  return {
    cropName: batch.cropName,
    title: batch.title,
    description: batch.description,
    imageUrl: batch.imageUrl,
    district: batch.district,
    harvestDate: batch.harvestDate.slice(0, 10),
    totalKg: String(batch.totalKg),
    pricePerKg: String(batch.pricePerKg),
    minimumOrderKg: String(batch.minimumOrderKg),
    deliveryCharge: String(batch.deliveryCharge),
  };
}

export function OperatorBatchForm({ batchId }: { batchId?: string }) {
  const router = useRouter();
  const session = useDashboardSession();
  const [values, setValues] = useState<FormValues>(blankForm);
  const [crops, setCrops] = useState<string[]>([]);
  const [batch, setBatch] = useState<OperatorBatch | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session) return;
    const controller = new AbortController();

    const cropRequest = fetchDashboardData<{ crops: string[] }>(
      "/operator/crops",
      controller.signal,
    );
    const batchRequest = batchId
      ? fetchDashboardData<{ batches: OperatorBatch[] }>("/operator/batches", controller.signal)
      : Promise.resolve(null);

    void Promise.all([cropRequest, batchRequest])
      .then(([cropResult, batchResult]) => {
        setCrops(cropResult.crops);
        if (batchId) {
          const existing = batchResult?.batches.find((item) => item.id === batchId);
          if (!existing) throw new Error("This batch could not be found.");
          if (existing.status !== "open") {
            throw new Error("Only open batches can be edited.");
          }
          setBatch(existing);
          setValues(toFormValues(existing));
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "The batch form could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [batchId, session]);

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    if (!batchId && !session.isVerified) {
      setError("Your operator account must be verified before you can add a batch.");
      return;
    }

    const totalKg = Number(values.totalKg);
    const pricePerKg = Number(values.pricePerKg);
    const minimumOrderKg = Number(values.minimumOrderKg);
    const deliveryCharge = Number(values.deliveryCharge);
    const harvestDate = new Date(`${values.harvestDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if ([totalKg, pricePerKg, minimumOrderKg, deliveryCharge].some((value) => !Number.isFinite(value) || value <= 0)) {
      setError("Total kilograms, price, minimum order, and delivery charge must all be positive numbers.");
      return;
    }
    if (totalKg < (batch?.soldKg ?? 0)) {
      setError(`Total kilograms cannot be less than the ${batch?.soldKg ?? 0} kg already sold.`);
      return;
    }
    if (minimumOrderKg > totalKg) {
      setError("The minimum order cannot exceed the total batch quantity.");
      return;
    }
    if (Number.isNaN(harvestDate.getTime()) || harvestDate <= today) {
      setError("Choose a harvest date in the future.");
      return;
    }

    const payload: OperatorBatchInput = {
      cropName: values.cropName,
      title: values.title.trim(),
      description: values.description.trim(),
      imageUrl: values.imageUrl.trim(),
      district: values.district.trim(),
      harvestDate: values.harvestDate,
      totalKg,
      pricePerKg,
      minimumOrderKg,
      deliveryCharge,
    };

    setIsSaving(true);
    setError("");
    try {
      await mutateDashboardData<{ batch: OperatorBatch }>(
        batchId ? `/operator/batches/${encodeURIComponent(batchId)}` : "/operator/batches",
        batchId ? "PATCH" : "POST",
        payload,
      );
      toast.success(batchId ? "Batch updated successfully." : "Batch created successfully.");
      notifyDashboardPathChange("/dashboard/operator/my-batches");
      router.push("/dashboard/operator/my-batches");
    } catch (cause: unknown) {
      const message = cause instanceof Error ? cause.message : "The batch could not be saved.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  if (!batchId && session && !session.isVerified) {
    return (
      <section className="mx-auto max-w-3xl rounded-3xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-800">
          <Sprout size={24} aria-hidden="true" />
        </div>
        <h2 className="mt-5 text-2xl font-extrabold text-emerald-950">Verification required</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
          New batch listings are available to verified operators. Your account is still under review.
          You can return here once your operator verification is complete.
        </p>
        <Link
          href="/dashboard/operator"
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-800 px-4 text-sm font-bold text-white hover:bg-emerald-900"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to overview
        </Link>
      </section>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-52 items-center justify-center rounded-2xl border border-stone-200 bg-white">
        <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
      </div>
    );
  }

  if (error && (!crops.length || (batchId && !batch))) {
    return (
      <section className="space-y-4">
        <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-800">
          {error}
        </p>
        <Link href="/dashboard/operator/my-batches" className="text-sm font-bold text-emerald-800 hover:text-emerald-950">
          Back to my batches
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <div>
        <p className="text-sm font-semibold text-emerald-700">{batchId ? "Batch management" : "Grow your harvest reach"}</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-emerald-950">
          {batchId ? "Edit batch" : "Add a Batch"}
        </h2>
        <p className="mt-1 text-sm text-stone-500">
          {batchId
            ? "Update the details for this open listing."
            : "Share your upcoming harvest with buyers across Bangladesh."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}
        {!crops.length && (
          <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            There are no active crops available right now. Please try again later.
          </p>
        )}

        <div>
          <h3 className="font-bold text-emerald-950">Batch details</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="batch-crop" className={labelClassName}>Crop</label>
              <select id="batch-crop" required value={values.cropName} onChange={(event) => updateField("cropName", event.target.value)} className={fieldClassName}>
                <option value="">Select an active crop</option>
                {crops.map((crop) => <option key={crop} value={crop}>{crop}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="batch-title" className={labelClassName}>Batch title</label>
              <input id="batch-title" required maxLength={120} value={values.title} onChange={(event) => updateField("title", event.target.value)} className={fieldClassName} placeholder="e.g. Fresh Rajshahi mangoes" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="batch-description" className={labelClassName}>Description</label>
              <textarea id="batch-description" required maxLength={2000} rows={4} value={values.description} onChange={(event) => updateField("description", event.target.value)} className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10" placeholder="Describe the harvest, quality, and how it was grown." />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="batch-image" className={labelClassName}>Image URL</label>
              <input id="batch-image" type="url" required value={values.imageUrl} onChange={(event) => updateField("imageUrl", event.target.value)} className={fieldClassName} placeholder="https://example.com/harvest.jpg" />
              <p className="mt-1.5 text-xs text-stone-500">Enter a public image URL. Image uploads are not available.</p>
            </div>
            <div>
              <label htmlFor="batch-district" className={labelClassName}>District</label>
              <input id="batch-district" required value={values.district} onChange={(event) => updateField("district", event.target.value)} className={fieldClassName} placeholder="e.g. Rajshahi" />
            </div>
            <div>
              <label htmlFor="batch-harvest-date" className={labelClassName}>Harvest date</label>
              <input id="batch-harvest-date" type="date" required value={values.harvestDate} onChange={(event) => updateField("harvestDate", event.target.value)} className={fieldClassName} />
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-bold text-emerald-950">Quantity and pricing</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="batch-total-kg" className={labelClassName}>Total quantity (kg)</label>
              <input id="batch-total-kg" type="number" inputMode="decimal" min={Math.max(0.01, batch?.soldKg ?? 0)} step="any" required value={values.totalKg} onChange={(event) => updateField("totalKg", event.target.value)} className={fieldClassName} />
              {batch && <p className="mt-1.5 text-xs text-stone-500">{batch.soldKg} kg has already been sold.</p>}
            </div>
            <div>
              <label htmlFor="batch-price" className={labelClassName}>Price per kg (৳)</label>
              <input id="batch-price" type="number" inputMode="decimal" min="0.01" step="any" required value={values.pricePerKg} onChange={(event) => updateField("pricePerKg", event.target.value)} className={fieldClassName} />
            </div>
            <div>
              <label htmlFor="batch-minimum" className={labelClassName}>Minimum order (kg)</label>
              <input id="batch-minimum" type="number" inputMode="decimal" min="0.01" step="any" required value={values.minimumOrderKg} onChange={(event) => updateField("minimumOrderKg", event.target.value)} className={fieldClassName} />
            </div>
            <div>
              <label htmlFor="batch-delivery" className={labelClassName}>Delivery charge (৳)</label>
              <input id="batch-delivery" type="number" inputMode="decimal" min="0.01" step="any" required value={values.deliveryCharge} onChange={(event) => updateField("deliveryCharge", event.target.value)} className={fieldClassName} />
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-bold text-emerald-950">Operator account</h3>
          <p className="mt-1 text-xs text-stone-500">These details come from your account and cannot be changed here.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="operator-name" className={labelClassName}>Operator name</label>
              <input id="operator-name" readOnly value={session?.name ?? ""} className={`${fieldClassName} bg-stone-50 text-stone-500`} />
            </div>
            <div>
              <label htmlFor="operator-email" className={labelClassName}>Email</label>
              <input id="operator-email" readOnly value={session?.email ?? ""} className={`${fieldClassName} bg-stone-50 text-stone-500`} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="operator-farm" className={labelClassName}>Farm / group name</label>
              <input id="operator-farm" readOnly value={session?.farmName ?? ""} className={`${fieldClassName} bg-stone-50 text-stone-500`} />
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-stone-100 pt-5 sm:flex-row sm:justify-end">
          <Link href="/dashboard/operator/my-batches" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-stone-200 px-5 text-sm font-semibold text-stone-700 hover:bg-stone-50">
            Cancel
          </Link>
          <button type="submit" disabled={isSaving || !values.cropName || !crops.length} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-bold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60">
            {isSaving && <LoaderCircle aria-hidden="true" size={16} className="animate-spin" />}
            {isSaving ? "Saving…" : batchId ? "Save changes" : "Create batch"}
          </button>
        </div>
      </form>
    </section>
  );
}
