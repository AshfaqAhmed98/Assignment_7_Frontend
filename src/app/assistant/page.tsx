import type { Metadata } from "next";
import { HarvestAssistant } from "@/components/harvest-assistant";

export const metadata: Metadata = {
  title: "Harvest Assistant | KrishiHaat",
  description: "Get helpful harvest recommendations grounded in current KrishiHaat listings.",
};

export default function AssistantPage() {
  return <HarvestAssistant />;
}
