import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { Footer } from "@/components/footer";
import { PageTransition } from "@/components/page-transition";
import { PublicFooter, PublicHeader } from "@/components/public-chrome";
import { SitePreferencesProvider } from "@/components/site-preferences-provider";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KrishiHaat",
  description: "A marketplace connecting farmers and buyers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("krishihaat-theme");if(!t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.classList.toggle("dark",t==="dark");document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <SitePreferencesProvider>
          <Suspense
            fallback={
              <div className="h-[83px] shrink-0 border-b border-emerald-950/[0.08]" aria-hidden="true" />
            }
          >
            <PublicHeader />
          </Suspense>
          <Suspense
            fallback={
              <main
                role="status"
                aria-label="Loading page"
                className="min-h-[65vh] flex-1 animate-pulse bg-[#fbfaf5]"
              />
            }
          >
            <PageTransition>{children}</PageTransition>
          </Suspense>
          <Suspense fallback={null}>
            <PublicFooter>
              <Footer />
            </PublicFooter>
          </Suspense>
          <Toaster position="top-right" richColors />
        </SitePreferencesProvider>
      </body>
    </html>
  );
}
