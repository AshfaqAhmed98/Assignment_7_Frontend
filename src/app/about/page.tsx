import type { Metadata } from "next";
import { AboutPage } from "@/components/about-page";

export const metadata: Metadata = {
  title: "About KrishiHaat",
  description:
    "Learn how KrishiHaat connects buyers with seasonal harvests and local farm operators across Bangladesh.",
};

export default function AboutRoute() {
  return <AboutPage />;
}
