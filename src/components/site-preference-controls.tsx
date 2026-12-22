"use client";

import { Languages, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useSitePreferences } from "@/components/site-preferences-provider";

export function SitePreferenceControls({
  compact = false,
  showLanguage = true,
  showTheme = true,
  iconOnlyLanguage = false,
}: {
  compact?: boolean;
  showLanguage?: boolean;
  showTheme?: boolean;
  iconOnlyLanguage?: boolean;
}) {
  const { language, theme, toggleLanguage, toggleTheme, t } = useSitePreferences();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setHasMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const translate = (text: string) => hasMounted ? t(text) : text;
  const languageAction =
    hasMounted && language === "bn" ? "Switch to English" : "Switch to Bangla";
  const themeAction =
    hasMounted && theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <div className={`flex items-center gap-1.5 ${compact ? "w-full" : ""}`}>
      {showLanguage && (
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={translate(languageAction)}
          title={translate(languageAction)}
          className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 text-xs font-bold text-stone-700 transition hover:border-emerald-300 hover:text-emerald-900 ${
            compact ? "flex-1 rounded-xl" : ""
          } ${
            iconOnlyLanguage ? "size-10 shrink-0 p-0" : ""
          }`}
        >
          <Languages aria-hidden="true" size={16} />
          {!iconOnlyLanguage && (!hasMounted || language === "en" ? "বাংলা" : "English")}
        </button>
      )}
      {showTheme && (
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={translate(themeAction)}
          title={translate(themeAction)}
          className={`flex size-10 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 transition hover:border-emerald-300 hover:text-emerald-900 ${
            compact ? "rounded-xl" : ""
          }`}
        >
          {!hasMounted || theme === "light" ? (
            <Moon aria-hidden="true" size={16} />
          ) : (
            <Sun aria-hidden="true" size={16} />
          )}
        </button>
      )}
    </div>
  );
}
