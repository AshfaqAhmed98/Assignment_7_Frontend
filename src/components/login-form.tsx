"use client";

import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  LoaderCircle,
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
  const [isSubmitting, setIsSubmitting] = useState<"email" | "google" | null>(null);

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

  const emailErrorClass = errors.email ? "border-red-500 focus:border-red-500 focus:ring-red-500/10" : "";
  const passwordErrorClass = errors.password
    ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
    : "";

  return (
    <section className="w-full max-w-[520px] overflow-hidden rounded-[28px] border border-stone-200/80 bg-white shadow-[0_24px_70px_-35px_rgba(27,65,41,0.28)] dark:border-[#355372] dark:bg-[#142338]">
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
              {t("Welcome back")}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-[28px]">
              {t("Log in to KrishiHaat")}
            </h1>
          </div>
        </div>
        <p className="relative mt-4 max-w-md text-sm leading-6 text-sky-50/80">
          {t("Sign in to manage your account and keep up with the harvest.")}
        </p>
      </div>

      <div className="space-y-5 px-5 py-6 sm:px-9 sm:py-8">
        {/* From Uiverse.io by Divyank-Gupta-g - https://uiverse.io/Divyank-Gupta-g/happy-robin-54
            MIT License, Copyright (c) Divyank-Gupta-g (DIVYANK GUPTA) */}
        <button
          type="button"
          disabled={isSubmitting !== null}
          onClick={handleGoogleSignIn}
          className="group inline-flex h-14 w-full overflow-visible rounded-full bg-[linear-gradient(#e9e9e9,#e9e9e9_50%,#fff)] p-1 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#098eed] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[linear-gradient(#2c4057,#172b43_50%,#213a54)]"
        >
          <span className="h-full w-full overflow-hidden rounded-full bg-[linear-gradient(to_top,#ececec,#fff)] p-1 shadow-[0_0_1px_rgba(0,0,0,0.07),0_0_1px_rgba(0,0,0,0.05),0_3px_3px_rgba(0,0,0,0.25),0_1px_3px_rgba(0,0,0,0.12)] transition-shadow duration-300 group-hover:shadow-none dark:bg-[linear-gradient(to_top,#15263a,#1b2f48)] dark:shadow-[0_0_1px_rgba(148,185,220,0.16),0_2px_8px_rgba(9,142,237,0.22)] dark:group-hover:shadow-[0_0_1px_rgba(148,185,220,0.12),0_1px_5px_rgba(9,142,237,0.16)]">
            <span className="inline-flex h-full w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-[linear-gradient(#f4f4f4,#fefefe)] px-4 py-2 text-[15px] font-medium text-[#101010] transition-colors duration-200 group-hover:bg-[linear-gradient(#e2e2e2,#fefefe)] group-hover:text-blue-600 dark:bg-[linear-gradient(#1d3047,#172b43)] dark:text-[#edf4ff] dark:group-hover:bg-[linear-gradient(#23415e,#1b2f48)] dark:group-hover:text-[#8dcfff]">
              {isSubmitting === "google" ? (
                <LoaderCircle aria-hidden="true" size={18} className="animate-spin" />
              ) : (
                <svg
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 64 64"
                  className="size-6 shrink-0"
                >
                  <g fill="none" fillRule="evenodd" stroke="none" strokeWidth="1">
                    <g fillRule="nonzero" transform="translate(3 2)">
                      <path
                        fill="#4285F4"
                        d="M57.812 30.152c0-2.426-.197-4.195-.623-6.03H29.496v10.945h16.256c-.328 2.72-2.098 6.817-6.03 9.57l-.056.366 8.756 6.783.607.06c5.571-5.146 8.783-12.717 8.783-21.696"
                      />
                      <path
                        fill="#34A853"
                        d="M29.496 58.992c7.964 0 14.65-2.622 19.533-7.144l-9.308-7.21c-2.49 1.737-5.833 2.95-10.225 2.95-7.8 0-14.42-5.146-16.78-12.258l-.346.03-9.105 7.046-.119.331c4.85 9.636 14.813 16.255 26.35 16.255"
                      />
                      <path
                        fill="#FBBC05"
                        d="M12.716 35.33a18.7 18.7 0 0 1-.983-5.834c0-2.032.36-3.998.95-5.834l-.017-.39-9.219-7.16-.302.143A29.4 29.4 0 0 0 0 29.496c0 4.752 1.147 9.242 3.146 13.24l9.57-7.406"
                      />
                      <path
                        fill="#EB4335"
                        d="M29.496 11.405c5.539 0 9.275 2.392 11.405 4.392l8.325-8.128C44.113 2.917 37.46 0 29.496 0 17.96 0 7.997 6.62 3.146 16.255l9.537 7.407c2.392-7.112 9.013-12.257 16.813-12.257"
                      />
                    </g>
                  </g>
                </svg>
              )}
              {t("Continue with Google")}
            </span>
          </span>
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
