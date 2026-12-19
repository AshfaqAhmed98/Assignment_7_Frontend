"use client";

import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  LoaderCircle,
  Sprout,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { refreshAuthToken } from "@/lib/auth-token";
import { getSafeReturnTo, getUserDashboardPath } from "@/lib/auth-redirect";
import { useSitePreferences } from "@/components/site-preferences-provider";

const fieldClassName =
  "h-12 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 hover:border-stone-300 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";

type LoginErrors = {
  email?: string;
  password?: string;
};

type DemoAccount = {
  id: "demo-user" | "demo-operator" | "demo-operator-2";
  label: string;
  role: "user" | "operator";
  name: string;
  email: string;
  password: string;
  phone: string;
  district: string;
  farmName?: string;
};

const demoAccounts: DemoAccount[] =
  process.env.NODE_ENV === "development"
    ? [
        {
          id: "demo-user",
          label: "Demo buyer",
          role: "user",
          name: "KrishiHaat Demo Buyer",
          email: "demo.buyer@example.com",
          password: "KrishiDemo2026!",
          phone: "+8801700000101",
          district: "Dhaka",
        },
        {
          id: "demo-operator",
          label: "Demo operator",
          role: "operator",
          name: "KrishiHaat Demo Operator",
          email: "demo.operator@example.com",
          password: "KrishiDemo2026!",
          phone: "+8801700000102",
          district: "Rajshahi",
          farmName: "Demo Green Farm",
        },
        {
          id: "demo-operator-2",
          label: "Demo operator 2",
          role: "operator",
          name: "Nusrat Jahan",
          email: "demo.operator2@example.com",
          password: "KrishiDemo2026!",
          phone: "+8801700000103",
          district: "Bogura",
          farmName: "Shobuj Krishi Group",
        },
      ]
    : [];

export function LoginForm() {
  const { t } = useSitePreferences();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? undefined;
  const authError = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState<
    "email" | "google" | DemoAccount["id"] | null
  >(null);

  useEffect(() => {
    if (authError) {
      toast.error("Google sign-in couldn't be completed. Please try again.");
      router.replace("/login");
    }
  }, [authError, router]);

  function validateForm(): boolean {
    const nextErrors: LoginErrors = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password) {
      nextErrors.password = "Enter your password.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting("email");
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        toast.error(error.message || "Invalid email or password.");
        return;
      }

      const { data: session, error: sessionError } = await authClient.getSession();
      if (sessionError || !session?.user) {
        toast.error("You signed in, but we couldn't load your session. Please try again.");
        return;
      }

      await refreshAuthToken();
      toast.success("Welcome back.");
      router.replace(
        getSafeReturnTo(callbackUrl) ?? getUserDashboardPath(session.user),
      );
      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Unable to sign in. Please try again.",
      );
    } finally {
      setIsSubmitting(null);
    }
  }

  async function handleGoogleSignIn() {
    setIsSubmitting("google");
    try {
      const returnTo = getSafeReturnTo(callbackUrl);
      const callbackURL =
        returnTo ?? new URL("/auth/callback", window.location.origin).toString();
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
        errorCallbackURL: new URL("/login?error=oauth_failed", window.location.origin).toString(),
      });

      if (error) {
        toast.error(error.message || "Google sign-in failed. Please try again.");
        setIsSubmitting(null);
      }
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Google sign-in failed. Please try again.",
      );
      setIsSubmitting(null);
    }
  }

  async function handleDemoLogin(account: DemoAccount) {
    setIsSubmitting(account.id);
    try {
      const signUpResponse = await fetch("/api/auth/sign-up/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: account.name,
          email: account.email,
          password: account.password,
          phone: account.phone,
          district: account.district,
          role: account.role,
          ...(account.farmName ? { farmName: account.farmName } : {}),
        }),
      });

      if (!signUpResponse.ok) {
        const { error } = await authClient.signIn.email({
          email: account.email,
          password: account.password,
        });
        if (error) {
          throw new Error(
            "Demo sign-in failed. Check that the backend is running and try again.",
          );
        }
      }

      const { data: session, error: sessionError } = await authClient.getSession();
      if (sessionError || !session?.user) {
        throw new Error("Demo sign-in succeeded, but we couldn't load your session.");
      }

      await refreshAuthToken();
      toast.success(`Signed in as ${account.label.toLowerCase()}.`);
      router.replace(
        getSafeReturnTo(callbackUrl) ?? getUserDashboardPath(session.user),
      );
      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Demo sign-in failed. Please try again.",
      );
    } finally {
      setIsSubmitting(null);
    }
  }

  const emailErrorClass = errors.email ? "border-red-500 focus:border-red-500 focus:ring-red-500/10" : "";
  const passwordErrorClass = errors.password
    ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
    : "";

  return (
    <section className="w-full max-w-[520px] overflow-hidden rounded-[28px] border border-stone-200/80 bg-white shadow-[0_24px_70px_-35px_rgba(27,65,41,0.28)] dark:border-[#35443a] dark:bg-[#182019]">
      <div className="relative overflow-hidden bg-[#073d2c] px-6 py-7 text-white sm:px-9 sm:py-8">
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-20 size-56 rounded-full bg-lime-300/10 blur-3xl"
        />
        <div className="relative flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-lime-300 text-emerald-950">
            <Leaf aria-hidden="true" size={22} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime-200">
              {t("Welcome back")}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-[28px]">
              {t("Log in to KrishiHaat")}
            </h1>
          </div>
        </div>
        <p className="relative mt-4 max-w-md text-sm leading-6 text-emerald-50/75">
          {t("Sign in to manage your account and keep up with the harvest.")}
        </p>
      </div>

      <div className="space-y-5 px-5 py-6 sm:px-9 sm:py-8">
        <button
          type="button"
          disabled={isSubmitting !== null}
          onClick={handleGoogleSignIn}
          className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-stone-200 bg-white text-sm font-semibold text-stone-800 transition hover:border-stone-300 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting === "google" ? (
            <LoaderCircle aria-hidden="true" size={18} className="animate-spin" />
          ) : (
            <span aria-hidden="true" className="font-bold text-blue-600">G</span>
          )}
          {t("Continue with Google")}
        </button>

        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-stone-200" />
          <span className="text-xs font-medium uppercase tracking-wide text-stone-400">{t("or email")}</span>
          <span className="h-px flex-1 bg-stone-200" />
        </div>

        <form className="space-y-4" noValidate onSubmit={handleEmailSubmit}>
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-stone-800">
              {t("Email address")}
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors((current) => ({ ...current, email: undefined }));
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              className={`${fieldClassName} ${emailErrorClass}`}
              placeholder="you@example.com"
            />
            {errors.email && (
              <p id="login-email-error" className="mt-1.5 text-xs font-medium text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-stone-800">
              {t("Password")}
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setErrors((current) => ({ ...current, password: undefined }));
                }}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "login-password-error" : undefined}
                className={`${fieldClassName} pr-12 ${passwordErrorClass}`}
                placeholder={t("Enter your password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={t(showPassword ? "Hide password" : "Show password")}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-stone-500 transition hover:text-emerald-800"
              >
                {showPassword ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
              </button>
            </div>
            {errors.password && (
              <p id="login-password-error" className="mt-1.5 text-xs font-medium text-red-600">
                {errors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting !== null}
            className="kh-button-primary h-12 w-full"
          >
            {isSubmitting === "email" ? (
              <LoaderCircle aria-hidden="true" size={18} className="animate-spin" />
            ) : (
              <>
                {t("Log in")}
                <ArrowRight
                  aria-hidden="true"
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </>
            )}
          </button>
        </form>

        {demoAccounts.length > 0 && (
          <div className="space-y-3 border-t border-stone-100 pt-5">
            <p className="text-center text-xs font-semibold uppercase tracking-wide text-stone-500">
              {t("Or try a demo account")}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {demoAccounts.map((account) => {
                const isActive = isSubmitting === account.id;
                const Icon = account.role === "user" ? UserRound : Sprout;

                return (
                  <button
                    key={account.id}
                    type="button"
                    disabled={isSubmitting !== null}
                    onClick={() => void handleDemoLogin(account)}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-900 transition hover:border-emerald-400 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isActive ? (
                      <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
                    ) : (
                      <Icon aria-hidden="true" size={17} />
                    )}
                    {t(account.label)}
                  </button>
                );
              })}
            </div>
            <p className="text-center text-xs text-stone-500">
              {t("Development only. Demo accounts are created on first use.")}
            </p>
          </div>
        )}

        <p className="text-center text-sm text-stone-600">
          {t("New to KrishiHaat?")}{" "}
          <Link href="/register" className="font-semibold text-emerald-800 hover:text-emerald-950">
            {t("Create an account")}
          </Link>
        </p>
      </div>
    </section>
  );
}
