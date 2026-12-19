"use client";

import { Languages, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useSitePreferences } from "@/components/site-preferences-provider";

const subscribeToMounted = () => () => {};
const getMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;

export function SitePreferenceControls({
  compact = false,
  showLanguage = true,
}: {
  compact?: boolean;
  showLanguage?: boolean;
}) {
  const { language, theme, toggleLanguage, toggleTheme, t } = useSitePreferences();
  const hasMounted = useSyncExternalStore(
    subscribeToMounted,
    getMountedSnapshot,
    getServerMountedSnapshot,
  );

  return (
    <div className={`flex items-center gap-1.5 ${compact ? "w-full" : ""}`}>
      {showLanguage && (
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={t(!hasMounted || language === "en" ? "Switch to Bangla" : "Switch to English")}
          title={t(!hasMounted || language === "en" ? "Switch to Bangla" : "Switch to English")}
          className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 text-xs font-bold text-stone-700 transition hover:border-emerald-300 hover:text-emerald-900 ${
            compact ? "flex-1 rounded-xl" : ""
          }`}
        >
          <Languages aria-hidden="true" size={16} />
          {!hasMounted || language === "en" ? "বাংলা" : "English"}
        </button>
      )}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={
          t(
            !hasMounted || theme === "light"
              ? "Switch to dark mode"
              : "Switch to light mode",
          )
        }
        title={
          t(
            !hasMounted || theme === "light"
              ? "Switch to dark mode"
              : "Switch to light mode",
          )
        }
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
    </div>
  );
}
