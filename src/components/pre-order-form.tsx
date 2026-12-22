"use client";

import { ArrowRight, LoaderCircle, LockKeyhole, ShoppingBasket } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { authenticatedFetch } from "@/lib/auth-token";
import { authClient } from "@/lib/auth-client";
import { useSitePreferences } from "@/components/site-preferences-provider";

type PreOrderBatch = {
  id: string;
  title: string;
  pricePerKg: number;
  availableKg: number;
  minimumOrderKg: number;
  deliveryCharge: number;
};

type BuyerProfile = {
  name: string;
  email: string;
  role: string;
  phone: string;
  district: string;
  address: string;
};

type FormFields = {
  phone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
  quantityKg: string;
};

type PaymentProvider = "sslcommerz" | "stripe";

const fieldClassName =
  "h-12 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 hover:border-stone-300 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readProfileString(user: unknown, key: string): string {
  if (!isRecord(user) || typeof user[key] !== "string") {
    return "";
  }
  return user[key].trim();
}

function formatTaka(amount: number, language: "en" | "bn"): string {
  return `৳${amount.toLocaleString(language === "bn" ? "bn-BD" : "en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function isCreateOrderResponse(value: unknown): value is {
  paymentUrl: string;
  tranId: string;
  paymentProvider: PaymentProvider;
} {
  return (
    isRecord(value) &&
    typeof value.paymentUrl === "string" &&
    typeof value.tranId === "string" &&
    (value.paymentProvider === "sslcommerz" || value.paymentProvider === "stripe")
  );
}

export function PreOrderForm({ batch }: { batch: PreOrderBatch }) {
  const { language, t } = useSitePreferences();
  const [profile, setProfile] = useState<BuyerProfile | null>(null);
  const [authState, setAuthState] = useState<"loading" | "guest" | "ready" | "error">("loading");
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentProvider, setPaymentProvider] = useState<PaymentProvider>("sslcommerz");
  const [fields, setFields] = useState<FormFields>({
    phone: "",
    deliveryDistrict: "",
    deliveryAddress: "",
    quantityKg: "",
  });
  const [quantityError, setQuantityError] = useState("");

  useEffect(() => {
    let active = true;
    void authClient
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setAuthState("error");
          return;
        }
        if (!data?.user) {
          setAuthState("guest");
          return;
        }

        const user = data.user;
        const nextProfile = {
          name: user.name,
          email: user.email,
          role: readProfileString(user, "role") || "unknown",
          phone: readProfileString(user, "phone"),
          district: readProfileString(user, "district"),
          address: readProfileString(user, "address"),
        };
        setProfile(nextProfile);
        setFields((current) => ({
          ...current,
          phone: nextProfile.phone,
          deliveryDistrict: nextProfile.district,
          deliveryAddress: nextProfile.address,
        }));
        setAuthState("ready");
      })
      .catch(() => {
        if (active) setAuthState("error");
      });

    return () => {
      active = false;
    };
  }, []);

  const quantity = Number(fields.quantityKg);
  const hasPreviewQuantity =
    fields.quantityKg.trim() !== "" && Number.isFinite(quantity) && quantity > 0;
  const isWholeQuantity = Number.isSafeInteger(quantity) && quantity > 0;
  const subtotal = hasPreviewQuantity ? quantity * batch.pricePerKg : 0;
  const total = subtotal + batch.deliveryCharge;

  function updateField(field: keyof FormFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    if (field === "quantityKg") setQuantityError("");
  }

  function validateQuantity(): boolean {
    if (!isWholeQuantity) {
      setQuantityError(t("Enter a whole number of kilograms."));
      return false;
    }
    if (quantity < batch.minimumOrderKg) {
      setQuantityError(t("The minimum order is {kg} kg.").replace("{kg}", String(batch.minimumOrderKg)));
      return false;
    }
    if (quantity > batch.availableKg) {
      setQuantityError(t("Only {kg} kg are available.").replace("{kg}", String(batch.availableKg)));
      return false;
    }
    setQuantityError("");
    return true;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateQuantity()) return;

    setIsSubmitting(true);
    try {
      const response = await authenticatedFetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          batchId: batch.id,
          quantityKg: quantity,
          phone: fields.phone.trim(),
          deliveryDistrict: fields.deliveryDistrict.trim(),
          deliveryAddress: fields.deliveryAddress.trim(),
          paymentProvider,
        }),
      });

      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const message =
          isRecord(payload) && typeof payload.message === "string"
            ? payload.message
            : "We couldn't start your pre-order. Please try again.";
        throw new Error(message);
      }
      if (!isCreateOrderResponse(payload)) {
        throw new Error("The payment service returned an invalid response.");
      }

      const paymentUrl = new URL(payload.paymentUrl);
      const allowedHosts = payload.paymentProvider === "stripe"
        ? ["checkout.stripe.com"]
        : ["sandbox.sslcommerz.com", "securepay.sslcommerz.com"];
      if (
        paymentUrl.protocol !== "https:" ||
        !allowedHosts.includes(paymentUrl.hostname)
      ) {
        throw new Error("The payment service returned an unsafe checkout link.");
      }

      window.location.assign(paymentUrl.toString());
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "We couldn't start your pre-order.",
      );
      setIsSubmitting(false);
    }
  }

  if (batch.availableKg <= 0) {
    return (
      <button
        type="button"
        disabled
        className="mt-6 inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center rounded-xl bg-stone-200 px-5 text-sm font-bold text-stone-500"
      >
        {t("Sold Out")}
      </button>
    );
  }

  if (authState === "loading") {
    return (
      <div className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-50 text-sm font-semibold text-emerald-800">
        <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
        {t("Checking your account...")}
      </div>
    );
  }

  if (authState === "error") {
    return (
      <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        {t("We couldn't verify your account. Refresh the page and try again.")}
      </p>
    );
  }

  if (authState === "guest") {
    return (
      <Link
        href={`/login?callbackUrl=${encodeURIComponent(`/batches/${batch.id}`)}`}
        className="kh-button-primary mt-6 w-full"
      >
        {t("Log in to pre-order")} <ArrowRight aria-hidden="true" size={17} />
      </Link>
    );
  }

  if (profile?.role !== "user") {
    return (
      <p className="mt-6 rounded-xl bg-stone-50 p-4 text-sm leading-6 text-stone-600">
        {t("Pre-orders are available to buyer accounts only.")}
      </p>
    );
  }

  if (!isExpanded) {
    return (
      <button
        type="button"
        onClick={() => setIsExpanded(true)}
        className="kh-button-primary mt-6 w-full"
      >
        <ShoppingBasket aria-hidden="true" size={18} />
        {t("Pre-order Now")}
      </button>
    );
  }

  return (
    <form className="mt-6 space-y-4 border-t border-stone-100 pt-6" onSubmit={handleSubmit}>
      <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
        <LockKeyhole aria-hidden="true" size={16} className="text-emerald-700" />
        {t("Buyer and delivery details")}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="order-buyer-name" className="mb-1.5 block text-sm font-medium text-stone-800">
            {t("Name")}
          </label>
          <input
            id="order-buyer-name"
            value={profile.name}
            readOnly
            className={`${fieldClassName} bg-stone-50 text-stone-500`}
          />
        </div>
        <div>
          <label htmlFor="order-buyer-email" className="mb-1.5 block text-sm font-medium text-stone-800">
            {t("Email address")}
          </label>
          <input
            id="order-buyer-email"
            type="email"
            value={profile.email}
            readOnly
            className={`${fieldClassName} bg-stone-50 text-stone-500`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="order-phone" className="mb-1.5 block text-sm font-medium text-stone-800">
          {t("Phone")}
        </label>
        <input
          id="order-phone"
          type="tel"
          autoComplete="tel"
          required
          minLength={5}
          maxLength={25}
          value={fields.phone}
          onChange={(event) => updateField("phone", event.target.value)}
          className={fieldClassName}
          placeholder="+880 1XXX-XXXXXX"
        />
      </div>

      <div>
        <label htmlFor="order-district" className="mb-1.5 block text-sm font-medium text-stone-800">
          {t("Delivery District")}
        </label>
        <input
          id="order-district"
          autoComplete="address-level2"
          required
          maxLength={100}
          value={fields.deliveryDistrict}
          onChange={(event) => updateField("deliveryDistrict", event.target.value)}
          className={fieldClassName}
          placeholder="e.g. Dhaka"
        />
      </div>

      <div>
        <label htmlFor="order-address" className="mb-1.5 block text-sm font-medium text-stone-800">
          {t("Delivery Address")}
        </label>
        <textarea
          id="order-address"
          autoComplete="street-address"
          required
          minLength={5}
          maxLength={500}
          rows={3}
          value={fields.deliveryAddress}
          onChange={(event) => updateField("deliveryAddress", event.target.value)}
          className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 hover:border-stone-300 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          placeholder={t("House, road, area, and any delivery instructions")}
        />
      </div>

      <div>
        <label htmlFor="order-quantity" className="mb-1.5 block text-sm font-medium text-stone-800">
          {t("Quantity (kg)")}
        </label>
        <input
          id="order-quantity"
          type="number"
          inputMode="numeric"
          step="any"
          required
          value={fields.quantityKg}
          onChange={(event) => updateField("quantityKg", event.target.value)}
          onBlur={validateQuantity}
          aria-invalid={Boolean(quantityError)}
          aria-describedby={quantityError ? "order-quantity-error" : "order-quantity-help"}
          className={`${fieldClassName} ${quantityError ? "border-red-500 focus:border-red-500 focus:ring-red-500/10" : ""}`}
          placeholder={`${batch.minimumOrderKg} kg minimum`}
        />
        {quantityError ? (
          <p id="order-quantity-error" className="mt-1.5 text-xs font-medium text-red-600">
            {quantityError}
          </p>
        ) : (
          <p id="order-quantity-help" className="mt-1.5 text-xs text-stone-500">
            {t("{kg} kg available · minimum {minimum} kg")
              .replace("{kg}", String(batch.availableKg))
              .replace("{minimum}", String(batch.minimumOrderKg))}
          </p>
        )}
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold text-stone-800">
          {t("Payment method")}
        </legend>
        <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
          paymentProvider === "sslcommerz"
            ? "border-emerald-700 bg-emerald-50"
            : "border-stone-200 bg-white"
        }`}>
          <input
            type="radio"
            name="paymentProvider"
            value="sslcommerz"
            checked={paymentProvider === "sslcommerz"}
            onChange={() => setPaymentProvider("sslcommerz")}
            className="mt-1 accent-emerald-800"
          />
          <span>
            <span className="block text-sm font-bold text-stone-800">SSLCommerz</span>
            <span className="mt-0.5 block text-xs text-stone-500">
              {t("Pay using SSLCommerz")}
            </span>
          </span>
        </label>
        <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
          paymentProvider === "stripe"
            ? "border-indigo-600 bg-indigo-50 dark:border-indigo-400 dark:bg-[#1b2a3c]"
            : "border-stone-200 bg-white"
        }`}>
          <input
            type="radio"
            name="paymentProvider"
            value="stripe"
            checked={paymentProvider === "stripe"}
            onChange={() => setPaymentProvider("stripe")}
            className="mt-1 accent-indigo-700"
          />
          <span>
            <span className="block text-sm font-bold text-stone-800 dark:text-[#edf4ff]">
              {t("Stripe")}
            </span>
            <span className="mt-0.5 block text-xs text-stone-500 dark:text-[#b8c9dd]">
              {t("Pay by card using Stripe")}
            </span>
          </span>
        </label>
      </fieldset>

      <section
        aria-label="Live price summary"
        className="space-y-2 rounded-2xl bg-[#f7f8f2] p-4 text-sm"
      >
        <div className="flex justify-between gap-3 text-stone-600">
          <span>
            {hasPreviewQuantity
              ? `${fields.quantityKg} kg × ${formatTaka(batch.pricePerKg, language)}`
              : t("Harvest subtotal")}
          </span>
          <span>{formatTaka(subtotal, language)}</span>
        </div>
        <div className="flex justify-between gap-3 text-stone-600">
          <span>{t("Delivery charge")}</span>
          <span>{formatTaka(batch.deliveryCharge, language)}</span>
        </div>
        <div className="flex justify-between gap-3 border-t border-stone-200 pt-2 font-extrabold text-emerald-950">
          <span>{t("Total to pay")}</span>
          <span>{formatTaka(total, language)}</span>
        </div>
      </section>

      <button
        type="submit"
        disabled={isSubmitting}
        className="kh-button-primary w-full"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle aria-hidden="true" size={18} className="animate-spin" />
            {t("Starting secure payment...")}
          </>
        ) : (
          <>
            {t(paymentProvider === "stripe" ? "Continue with Stripe" : "Continue to SSLCommerz")}
            <ArrowRight aria-hidden="true" size={17} />
          </>
        )}
      </button>
    </form>
  );
}
