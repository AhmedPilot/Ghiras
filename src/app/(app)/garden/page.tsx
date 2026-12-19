import type { Metadata } from "next";
import { GardenView } from "@/features/garden/GardenView";

export const metadata: Metadata = { title: "حديقتي" };

export default function GardenPage() {
  return <GardenView />;
}
