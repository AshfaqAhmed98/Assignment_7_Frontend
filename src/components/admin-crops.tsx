"use client";

import { ImagePlus, LoaderCircle, Pencil, Plus, Sprout, Trash2, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useDashboardSessionReady } from "@/components/dashboard-session-context";
import { DashboardStatusBadge } from "@/components/dashboard-status-badge";
import { fetchDashboardData, mutateDashboardData } from "@/lib/dashboard-api";
import { formatAdminStatus, type AdminCrop, type AdminCropInput } from "@/lib/admin-dashboard";
import { isValidCropSeason } from "@/lib/crop-season";

const cropCategories = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

const blankCrop: AdminCropInput = {
  name: "",
  category: "",
  season: "",
  description: "",
  imageUrl: "",
  status: "active",
};

const inputClass =
  "h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";

export function AdminCrops() {
  const sessionReady = useDashboardSessionReady();
  const [crops, setCrops] = useState<AdminCrop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<AdminCrop | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<AdminCropInput>(blankCrop);
  const [isSaving, setIsSaving] = useState(false);
  const [deleting, setDeleting] = useState<AdminCrop | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!sessionReady) return;
    const controller = new AbortController();
    void fetchDashboardData<{ crops: AdminCrop[] }>("/admin/crops", controller.signal)
      .then((result) => setCrops(result.crops))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Crops could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [sessionReady]);

  function openCreateForm() {
    setEditing(null);
    setForm(blankCrop);
    setIsFormOpen(true);
  }

  function openEditForm(crop: AdminCrop) {
    setEditing(crop);
    setForm({
      name: crop.name,
      category: crop.category,
      season: crop.season,
      description: crop.description,
      imageUrl: crop.imageUrl,
      status: crop.status,
    });
    setIsFormOpen(true);
  }

  async function saveCrop(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      ...form,
      name: form.name.trim(),
      category: form.category.trim(),
      season: form.season.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
    };
    if (
      !payload.name ||
      !cropCategories.some((category) => category === payload.category) ||
      !payload.season ||
      !payload.imageUrl ||
      (!editing && !payload.description)
    ) {
      toast.error("Enter a name, category, season, image URL, and a description for new crops.");
      return;
    }
    if (!isValidCropSeason(payload.season)) {
      toast.error("Enter a month range such as May to July, or Year-round.");
      return;
    }

    setIsSaving(true);
    try {
      const path = editing
        ? `/admin/crops/${encodeURIComponent(editing.id)}`
        : "/admin/crops";
      const result = await mutateDashboardData<{ crop: AdminCrop }>(
        path,
        editing ? "PATCH" : "POST",
        payload,
      );
      setCrops((current) =>
        editing
          ? current.map((crop) => (crop.id === result.crop.id ? result.crop : crop))
          : [result.crop, ...current],
      );
      setIsFormOpen(false);
      toast.success(editing ? "Crop updated." : "Crop added.");
    } catch (cause: unknown) {
      toast.error(cause instanceof Error ? cause.message : "The crop could not be saved.");
    } finally {
      setIsSaving(false);
    }
  }

  async function changeStatus(crop: AdminCrop) {
    const status = crop.status === "active" ? "inactive" : "active";
    try {
      const result = await mutateDashboardData<{ crop: AdminCrop }>(
        `/admin/crops/${encodeURIComponent(crop.id)}`,
        "PATCH",
        {
          name: crop.name,
          category: crop.category,
          season: crop.season,
          description: crop.description,
          imageUrl: crop.imageUrl,
          status,
        },
      );
      setCrops((current) =>
        current.map((item) => (item.id === result.crop.id ? result.crop : item)),
      );
      toast.success(`${crop.name} ${status === "active" ? "activated" : "deactivated"}.`);
    } catch (cause: unknown) {
      toast.error(cause instanceof Error ? cause.message : "Crop status could not be updated.");
    }
  }

  async function deleteCrop() {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await mutateDashboardData(
        `/admin/crops/${encodeURIComponent(deleting.id)}`,
        "DELETE",
      );
      setCrops((current) => current.filter((crop) => crop.id !== deleting.id));
      toast.success("Crop deleted.");
      setDeleting(null);
    } catch (cause: unknown) {
      toast.error(cause instanceof Error ? cause.message : "Crop could not be deleted.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Marketplace catalog</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-emerald-950">Manage Crops</h2>
          <p className="mt-1 text-sm text-stone-500">Maintain the active crop list used by operators.</p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="kh-button-primary"
        >
          <Plus size={17} aria-hidden="true" /> Add crop
        </button>
      </div>

      {error ? (
        <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-800">{error}</p>
      ) : isLoading ? (
        <div className="flex min-h-52 items-center justify-center rounded-2xl border border-stone-200 bg-white">
          <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
        </div>
      ) : crops.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-14 text-center">
          <Sprout aria-hidden="true" size={36} className="mx-auto text-stone-400" />
          <h3 className="mt-3 font-bold text-emerald-950">No crops have been added</h3>
          <p className="mt-1 text-sm text-stone-500">Add crops to make them available in operator batch forms.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th scope="col" className="px-5 py-4 font-bold">Crop</th>
                  <th scope="col" className="px-4 py-4 font-bold">Category</th>
                  <th scope="col" className="px-4 py-4 font-bold">Season</th>
                  <th scope="col" className="px-4 py-4 font-bold">Status</th>
                  <th scope="col" className="px-4 py-4 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {crops.map((crop) => (
                  <tr key={crop.id}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {crop.imageUrl ? (
                          <Image
                            src={crop.imageUrl}
                            alt=""
                            width={48}
                            height={48}
                            unoptimized
                            className="size-12 rounded-xl object-cover"
                          />
                        ) : (
                          <span className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <ImagePlus size={20} aria-hidden="true" />
                          </span>
                        )}
                        <span>
                          <span className="block font-bold text-stone-900">{crop.name}</span>
                          {crop.description && (
                            <span className="mt-0.5 block max-w-sm text-xs text-stone-500">
                              {crop.description}
                            </span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-stone-700">{crop.category}</td>
                    <td className="px-4 py-3.5 text-stone-700">{crop.season}</td>
                    <td className="px-4 py-3.5">
                      <DashboardStatusBadge status={crop.status} label={formatAdminStatus(crop.status)} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(crop)}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                        >
                          <Pencil size={14} aria-hidden="true" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void changeStatus(crop)}
                          className="min-h-9 rounded-lg border border-emerald-200 px-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                        >
                          {crop.status === "active" ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(crop)}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 px-2.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          <Trash2 size={14} aria-hidden="true" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isFormOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-stone-950/45 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="crop-form-title" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Crop catalog</p>
                <h3 id="crop-form-title" className="mt-1 text-xl font-extrabold text-emerald-950">
                  {editing ? "Edit crop" : "Add crop"}
                </h3>
              </div>
              <button type="button" onClick={() => setIsFormOpen(false)} aria-label="Close crop form" className="rounded-lg p-2 text-stone-500 hover:bg-stone-100">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={(event) => void saveCrop(event)} className="mt-5 space-y-4">
              <div>
                <label htmlFor="crop-name" className="mb-1.5 block text-sm font-semibold text-stone-800">Name</label>
                <input id="crop-name" required maxLength={80} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className={inputClass} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="crop-category" className="mb-1.5 block text-sm font-semibold text-stone-800">Category</label>
                  <select id="crop-category" required value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} className={inputClass}>
                    <option value="" disabled>Select a category</option>
                    {cropCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="crop-season" className="mb-1.5 block text-sm font-semibold text-stone-800">Season</label>
                  <input id="crop-season" required maxLength={80} value={form.season} onChange={(event) => setForm((current) => ({ ...current, season: event.target.value }))} className={inputClass} placeholder="e.g. May to July or Year-round" />
                </div>
              </div>
              <div>
                <label htmlFor="crop-description" className="mb-1.5 block text-sm font-semibold text-stone-800">Description</label>
                <textarea id="crop-description" required={!editing} maxLength={500} rows={3} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10" placeholder="A short description of this crop" />
              </div>
              <div>
                <label htmlFor="crop-image" className="mb-1.5 block text-sm font-semibold text-stone-800">Image URL</label>
                <input id="crop-image" type="url" required maxLength={2048} value={form.imageUrl} onChange={(event) => setForm((current) => ({ ...current, imageUrl: event.target.value }))} className={inputClass} placeholder="https://example.com/crop.jpg" />
              </div>
              <div>
                <label htmlFor="crop-status" className="mb-1.5 block text-sm font-semibold text-stone-800">Status</label>
                <select id="crop-status" value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as AdminCropInput["status"] }))} className={inputClass}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="flex flex-col-reverse gap-3 border-t border-stone-100 pt-4 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setIsFormOpen(false)} className="min-h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold text-stone-700 hover:bg-stone-50">Cancel</button>
                <button type="submit" disabled={isSaving} className="kh-button-primary">
                  {isSaving && <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}
                  {isSaving ? "Saving…" : editing ? "Save changes" : "Add crop"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deleting && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-stone-950/45 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="crop-delete-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 id="crop-delete-title" className="text-xl font-extrabold text-emerald-950">Delete {deleting.name}?</h3>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Crops used by a batch cannot be deleted. If there are no batches using it, this crop will be permanently removed.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" disabled={isDeleting} onClick={() => setDeleting(null)} className="min-h-10 rounded-xl border border-stone-200 px-4 text-sm font-semibold text-stone-700 hover:bg-stone-50">Keep crop</button>
              <button type="button" disabled={isDeleting} onClick={() => void deleteCrop()} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-red-700 px-4 text-sm font-bold text-white hover:bg-red-800 disabled:opacity-60">
                {isDeleting && <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}
                {isDeleting ? "Deleting…" : "Delete crop"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
