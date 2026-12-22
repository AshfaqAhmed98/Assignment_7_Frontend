"use client";

import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Leaf, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { refreshAuthToken } from "@/lib/auth-token";
import { useSitePreferences } from "@/components/site-preferences-provider";

const districtsByDivision = [
  {
    division: "Barishal",
    districts: ["Barguna", "Barishal", "Bhola", "Jhalokati", "Patuakhali", "Pirojpur"],
  },
  {
    division: "Chattogram",
    districts: [
      "Bandarban",
      "Brahmanbaria",
      "Chandpur",
      "Chattogram",
      "Cumilla",
      "Cox's Bazar",
      "Feni",
      "Khagrachhari",
      "Lakshmipur",
      "Noakhali",
      "Rangamati",
    ],
  },
  {
    division: "Dhaka",
    districts: [
      "Dhaka",
      "Faridpur",
      "Gazipur",
      "Gopalganj",
      "Kishoreganj",
      "Madaripur",
      "Manikganj",
      "Munshiganj",
      "Narayanganj",
      "Narsingdi",
      "Rajbari",
      "Shariatpur",
      "Tangail",
    ],
  },
  {
    division: "Khulna",
    districts: [
      "Bagerhat",
      "Chuadanga",
      "Jashore",
      "Jhenaidah",
      "Khulna",
      "Kushtia",
      "Magura",
      "Meherpur",
      "Narail",
      "Satkhira",
    ],
  },
  {
    division: "Mymensingh",
    districts: ["Jamalpur", "Mymensingh", "Netrokona", "Sherpur"],
  },
  {
    division: "Rajshahi",
    districts: [
      "Bogura",
      "Joypurhat",
      "Naogaon",
      "Natore",
      "Chapainawabganj",
      "Pabna",
      "Rajshahi",
      "Sirajganj",
    ],
  },
  {
    division: "Rangpur",
    districts: [
      "Dinajpur",
      "Gaibandha",
      "Kurigram",
      "Lalmonirhat",
      "Nilphamari",
      "Panchagarh",
      "Rangpur",
      "Thakurgaon",
    ],
  },
  {
    division: "Sylhet",
    districts: ["Habiganj", "Moulvibazar", "Sunamganj", "Sylhet"],
  },
];

const dashboardPaths = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
} as const;

const fieldClassName =
  "h-12 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 hover:border-stone-300 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";
const fieldErrorClassName = "mt-1.5 text-xs font-medium text-red-600";

type AccountType = keyof typeof dashboardPaths;
type FormFields = {
  name: string;
  email: string;
  password: string;
  phone: string;
  district: string;
  farmName: string;
};
type FormErrors = Partial<Record<keyof FormFields, string>>;
type SignUpResponse = {
  message?: string;
  error?: { message?: string };
};

const initialForm: FormFields = {
  name: "",
  email: "",
  password: "",
  phone: "",
  district: "",
  farmName: "",
};

function getPasswordError(password: string): string | undefined {
  const issues = [];

  if (password.length < 6) {
    issues.push("Use at least 6 characters.");
  }
  if (!/[A-Z]/.test(password)) {
    issues.push("Add at least one uppercase letter.");
  }
  if (!/[a-z]/.test(password)) {
    issues.push("Add at least one lowercase letter.");
  }

  return issues.length > 0 ? issues.join(" ") : undefined;
}

export function RegisterForm() {
  const { t } = useSitePreferences();
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [accountType, setAccountType] = useState<AccountType>("user");
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof FormFields, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validateForm(): boolean {
    const nextErrors: FormErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    nextErrors.password = getPasswordError(form.password);
    if (!form.phone.trim()) {
      nextErrors.phone = "Enter your phone number.";
    }
    if (!form.district) {
      nextErrors.district = "Choose your district.";
    }
    if (accountType === "operator" && !form.farmName.trim()) {
      nextErrors.farmName = "Enter your farm or group name.";
    }

    setErrors(nextErrors);
    return Object.values(nextErrors).every((error) => !error);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/sign-up/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim(),
          district: form.district,
          role: accountType,
          ...(accountType === "operator" ? { farmName: form.farmName.trim() } : {}),
        }),
      });

      const result = (await response.json().catch(() => null)) as SignUpResponse | null;
      if (!response.ok) {
        throw new Error(
          result?.message ?? result?.error?.message ?? "We couldn't create your account.",
        );
      }

      await refreshAuthToken();
      toast.success("Your KrishiHaat account is ready.");
      router.replace(dashboardPaths[accountType]);
      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "We couldn't create your account. Try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="w-full max-w-[620px] overflow-hidden rounded-[28px] border border-stone-200/80 bg-white shadow-[0_24px_70px_-35px_rgba(27,65,41,0.28)] dark:border-[#355372] dark:bg-[#142338]">
      <div className="relative overflow-hidden bg-[linear-gradient(125deg,#0b3958_0%,#075985_54%,#0b3958_100%)] px-6 py-7 text-white sm:px-9 sm:py-8">
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-20 size-56 rounded-full bg-lime-300/10 blur-3xl"
        />
        <div className="relative flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-[#098eed] text-white shadow-[0_8px_24px_-12px_rgba(9,142,237,0.7)]">
            <Leaf aria-hidden="true" size={22} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-200">
              {t("Join the harvest")}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-[28px]">
              {t("Create your account")}
            </h1>
          </div>
        </div>
        <p className="relative mt-4 max-w-md text-sm leading-6 text-sky-50/80">
          {t("Connect with local harvests as a buyer, or grow your farmer group with KrishiHaat.")}
        </p>
      </div>

      <form className="space-y-5 px-5 py-6 sm:px-9 sm:py-8" noValidate onSubmit={handleSubmit}>
        <fieldset>
          <legend className="text-sm font-semibold text-stone-900">{t("I'm joining as")}</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {([
              {
                value: "user",
                title: "User",
                subtitle: "Buyer",
              },
              {
                value: "operator",
                title: "Operator",
                subtitle: "Farmer group",
              },
            ] as const).map(({ value, title, subtitle }) => {
              const isSelected = accountType === value;

              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setAccountType(value);
                    setErrors((current) => ({ ...current, farmName: undefined }));
                  }}
                  className={`flex min-h-[76px] items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                    isSelected
                      ? "border-emerald-700 bg-emerald-50/80 shadow-[0_0_0_1px_rgba(4,120,87,0.12)] dark:border-[#55b4ff] dark:bg-[#123247]"
                      : "border-stone-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/30 dark:border-[#355372] dark:bg-[#142338] dark:hover:border-[#55b4ff] dark:hover:bg-[#213a54]"
                  }`}
                >
                  <span>
                    <span className="block text-sm font-bold text-stone-900">{t(title)}</span>
                    <span className="mt-1 block text-xs text-stone-500">{t(subtitle)}</span>
                  </span>
                  <span
                    className={`flex size-5 items-center justify-center rounded-full border ${
                      isSelected
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-stone-300 bg-white"
                    }`}
                  >
                    {isSelected && <Check aria-hidden="true" size={12} strokeWidth={3} />}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="register-name" className="mb-1.5 block text-sm font-medium text-stone-800">
              {t("Full name")}
            </label>
            <input
              id="register-name"
              name="name"
              autoComplete="name"
              className={fieldClassName}
              placeholder={t("Your full name")}
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "register-name-error" : undefined}
            />
            {errors.name && <p id="register-name-error" className={fieldErrorClassName}>{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="register-email" className="mb-1.5 block text-sm font-medium text-stone-800">
              {t("Email address")}
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              className={fieldClassName}
              placeholder="you@example.com"
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "register-email-error" : undefined}
            />
            {errors.email && <p id="register-email-error" className={fieldErrorClassName}>{errors.email}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="register-password" className="mb-1.5 block text-sm font-medium text-stone-800">
            {t("Password")}
          </label>
          <div className="relative">
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className={`${fieldClassName} pr-12`}
              placeholder={t("Create a strong password")}
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "register-password-error" : "password-hint"}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-stone-500 transition-colors hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              {showPassword ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
            </button>
          </div>
          {errors.password ? (
            <p id="register-password-error" className={fieldErrorClassName}>
              {errors.password}
            </p>
          ) : (
            <p id="password-hint" className="mt-1.5 text-xs text-stone-500">
              {t("At least 6 characters, with uppercase and lowercase letters.")}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="register-phone" className="mb-1.5 block text-sm font-medium text-stone-800">
              {t("Phone number")}
            </label>
            <input
              id="register-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              className={fieldClassName}
              placeholder="+880 1XXX-XXXXXX"
              value={form.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "register-phone-error" : undefined}
            />
            {errors.phone && <p id="register-phone-error" className={fieldErrorClassName}>{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="register-district" className="mb-1.5 block text-sm font-medium text-stone-800">
              {t("District")}
            </label>
            <select
              id="register-district"
              name="district"
              autoComplete="address-level2"
              className={`${fieldClassName} ${form.district ? "" : "text-stone-400"}`}
              value={form.district}
              onChange={(event) => updateField("district", event.target.value)}
              aria-invalid={Boolean(errors.district)}
              aria-describedby={errors.district ? "register-district-error" : undefined}
            >
              <option value="">{t("Select your district")}</option>
              {districtsByDivision.map(({ division, districts }) => (
                <optgroup key={division} label={division}>
                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            {errors.district && <p id="register-district-error" className={fieldErrorClassName}>{errors.district}</p>}
          </div>
        </div>

        {accountType === "operator" && (
          <div>
            <label htmlFor="register-farm-name" className="mb-1.5 block text-sm font-medium text-stone-800">
              {t("Farm / group name")}
            </label>
            <input
              id="register-farm-name"
              name="farmName"
              autoComplete="organization"
              className={fieldClassName}
              placeholder="e.g. Barind Mango Growers"
              value={form.farmName}
              onChange={(event) => updateField("farmName", event.target.value)}
              aria-invalid={Boolean(errors.farmName)}
              aria-describedby={errors.farmName ? "register-farm-name-error" : undefined}
            />
            {errors.farmName && (
              <p id="register-farm-name-error" className={fieldErrorClassName}>
                {errors.farmName}
              </p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="kh-button-primary h-12 w-full"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
              {t("Creating your account...")}
            </>
          ) : (
            <>
              {t("Create account")}
              <ArrowRight
                aria-hidden="true"
                size={17}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </>
          )}
        </button>

        <p className="text-center text-sm text-stone-500">
          {t("Already have an account?")}{" "}
          <Link href="/login" className="font-semibold text-emerald-800 hover:text-emerald-950">
            {t("Sign in")}
          </Link>
        </p>
        <Link
          href="/"
          className="mx-auto inline-flex items-center gap-1.5 text-xs font-medium text-stone-400 transition-colors hover:text-emerald-800"
        >
          <ArrowLeft aria-hidden="true" size={13} />
          {t("Back to KrishiHaat")}
        </Link>
      </form>
    </section>
  );
}
