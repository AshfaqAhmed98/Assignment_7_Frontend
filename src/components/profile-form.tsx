"use client";

import { LoaderCircle, UserRound } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/image-upload";
import {
  notifyDashboardProfileChange,
  useDashboardSession,
  type DashboardUser,
} from "@/components/dashboard-session-context";
import { authClient } from "@/lib/auth-client";

type ProfileValues = {
  name: string;
  image: string;
  phone: string;
  district: string;
  address: string;
  farmName: string;
};

const inputClass =
  "h-12 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 hover:border-stone-300 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";
const labelClass = "mb-1.5 block text-sm font-semibold text-stone-800";

function roleLabel(role: DashboardUser["role"]) {
  return role === "user" ? "Buyer" : role === "operator" ? "Operator" : "Admin";
}

function ProfileFields({ session }: { session: DashboardUser }) {
  const [values, setValues] = useState<ProfileValues>({
    name: session.name,
    image: session.image ?? "",
    phone: session.phone,
    district: session.district,
    address: session.address,
    farmName: session.farmName,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [googleAccountStatus, setGoogleAccountStatus] = useState<
    "loading" | "linked" | "unlinked" | "error"
  >("loading");
  const [googleAccountError, setGoogleAccountError] = useState("");
  const [isLinkingGoogle, setIsLinkingGoogle] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void authClient
      .listAccounts()
      .then(({ data, error: accountError }) => {
        if (cancelled) return;
        if (accountError) {
          setGoogleAccountError(
            accountError.message || "Could not check connected sign-in methods.",
          );
          setGoogleAccountStatus("error");
          return;
        }
        setGoogleAccountStatus(
          data?.some((account) => account.providerId === "google")
            ? "linked"
            : "unlinked",
        );
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setGoogleAccountError(
          cause instanceof Error
            ? cause.message
            : "Could not check connected sign-in methods.",
        );
        setGoogleAccountStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function updateField(field: keyof ProfileValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const updated = {
      name: values.name.trim(),
      image: values.image.trim() || null,
      phone: values.phone.trim(),
      district: values.district.trim(),
      address: values.address.trim(),
      farmName: values.farmName.trim(),
    };

    if (!updated.name || !updated.phone || !updated.district) {
      setError("Name, phone number, and district are required.");
      return;
    }
    if (session.role === "operator" && !updated.farmName) {
      setError("Farm or group name is required for operator accounts.");
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      const { error: updateError } = await authClient.$fetch("/update-user", {
        method: "POST",
        body: {
          name: updated.name,
          image: updated.image,
          phone: updated.phone,
          district: updated.district,
          address: updated.address,
          ...(session.role === "operator" ? { farmName: updated.farmName } : {}),
        },
      });
      if (updateError) {
        throw new Error(updateError.message || "Profile update failed.");
      }

      notifyDashboardProfileChange({
        ...updated,
        image: updated.image,
      });
      toast.success("Profile updated.");
    } catch (cause: unknown) {
      const message = cause instanceof Error ? cause.message : "Profile update failed.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function linkGoogleAccount() {
    setIsLinkingGoogle(true);
    try {
      const { error: linkError } = await authClient.linkSocial({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard/profile`,
      });
      if (linkError) {
        throw new Error(linkError.message || "Could not connect your Google account.");
      }
    } catch (cause: unknown) {
      const message =
        cause instanceof Error ? cause.message : "Could not connect your Google account.";
      toast.error(message);
      setIsLinkingGoogle(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <div>
        <p className="text-sm font-semibold text-emerald-700">Account settings</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-emerald-950">Profile</h2>
        <p className="mt-1 text-sm text-stone-500">Keep your contact and profile details up to date.</p>
      </div>

      <form onSubmit={(event) => void saveProfile(event)} className="space-y-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}

        <div className="flex items-center gap-4 rounded-2xl bg-stone-50 p-4">
          {values.image ? (
            <Image
              src={values.image}
              alt={`${values.name || "Profile"} photo`}
              width={64}
              height={64}
              unoptimized
              className="size-16 rounded-full object-cover"
            />
          ) : (
            <span className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
              <UserRound size={28} aria-hidden="true" />
            </span>
          )}
          <div>
            <p className="font-bold text-stone-900">{values.name || session.name}</p>
            <p className="mt-0.5 text-sm text-stone-500">{roleLabel(session.role)}</p>
          </div>
        </div>

        <div>
          <h3 className="font-bold text-emerald-950">Personal details</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className={labelClass}>Name</label>
              <input
                id="profile-name"
                required
                maxLength={100}
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="profile-email" className={labelClass}>Email</label>
              <input
                id="profile-email"
                readOnly
                value={session.email}
                className={`${inputClass} bg-stone-50 text-stone-500`}
              />
            </div>
            <div>
              <label htmlFor="profile-phone" className={labelClass}>Phone</label>
              <input
                id="profile-phone"
                type="tel"
                required
                minLength={5}
                maxLength={25}
                value={values.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="profile-district" className={labelClass}>District</label>
              <input
                id="profile-district"
                required
                maxLength={100}
                value={values.district}
                onChange={(event) => updateField("district", event.target.value)}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="profile-address" className={labelClass}>Address</label>
              <textarea
                id="profile-address"
                maxLength={500}
                rows={3}
                value={values.address}
                onChange={(event) => updateField("address", event.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
              />
            </div>
            <div className="sm:col-span-2">
              <p className={labelClass}>Profile photo</p>
              <ImageUpload
                endpoint="/api/dashboard/profile/photo"
                onUploaded={(imageUrl) => updateField("image", imageUrl)}
              />
              <label htmlFor="profile-photo" className={`${labelClass} mt-3`}>Or enter a photo URL</label>
              <input
                id="profile-photo"
                type="url"
                maxLength={2048}
                value={values.image}
                onChange={(event) => updateField("image", event.target.value)}
                className={inputClass}
                placeholder="https://example.com/photo.jpg"
              />
              <p className="mt-1.5 text-xs text-stone-500">Leave the URL blank to remove your profile photo. Uploaded photos are saved when you save your profile.</p>
            </div>
            {session.role === "operator" && (
              <div className="sm:col-span-2">
                <label htmlFor="profile-farm-name" className={labelClass}>Farm name</label>
                <input
                  id="profile-farm-name"
                  required
                  maxLength={120}
                  value={values.farmName}
                  onChange={(event) => updateField("farmName", event.target.value)}
                  className={inputClass}
                />
              </div>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-bold text-emerald-950">Account role</h3>
          <div className="mt-3 flex min-h-12 items-center rounded-xl border border-stone-200 bg-stone-50 px-3.5 text-sm text-stone-600">
            {roleLabel(session.role)}
          </div>
          <p className="mt-1.5 text-xs text-stone-500">Your account role cannot be changed here.</p>
        </div>

        <div className="flex justify-end border-t border-stone-100 pt-5">
          <button
            type="submit"
            disabled={isSaving}
            className="kh-button-primary"
          >
            {isSaving && <LoaderCircle aria-hidden="true" size={16} className="animate-spin" />}
            {isSaving ? "Saving…" : "Save profile"}
          </button>
        </div>
      </form>

      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
        <h3 className="font-bold text-emerald-950">Google sign-in</h3>
        <p className="mt-1 text-sm text-stone-600">
          Connect the Google account with the same email as this profile. After connecting it once,
          you can use Google to sign in next time.
        </p>
        {googleAccountStatus === "loading" ? (
          <p className="mt-4 inline-flex items-center gap-2 text-sm text-stone-600">
            <LoaderCircle aria-hidden="true" size={16} className="animate-spin" />
            Checking connected accounts…
          </p>
        ) : googleAccountStatus === "linked" ? (
          <p className="mt-4 text-sm font-semibold text-emerald-800">
            Google is connected to this account.
          </p>
        ) : googleAccountStatus === "error" ? (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {googleAccountError}
          </p>
        ) : (
          <button
            type="button"
            disabled={isLinkingGoogle}
            onClick={() => void linkGoogleAccount()}
            className="kh-button-primary mt-4"
          >
            {isLinkingGoogle && (
              <LoaderCircle aria-hidden="true" size={16} className="animate-spin" />
            )}
            {isLinkingGoogle ? "Connecting…" : "Connect Google account"}
          </button>
        )}
      </section>
    </section>
  );
}

export function ProfileForm() {
  const session = useDashboardSession();

  if (!session) {
    return (
      <div className="flex min-h-52 items-center justify-center rounded-2xl border border-stone-200 bg-white">
        <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
      </div>
    );
  }

  return <ProfileFields key={session.email} session={session} />;
}
