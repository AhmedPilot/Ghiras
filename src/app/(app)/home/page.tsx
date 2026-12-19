import type { Metadata } from "next";
import { Dashboard } from "@/features/home/Dashboard";

export const metadata: Metadata = { title: "الرئيسية" };

export default function HomePage() {
  return <Dashboard />;
}
