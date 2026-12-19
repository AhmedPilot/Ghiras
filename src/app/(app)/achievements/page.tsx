import type { Metadata } from "next";
import { AchievementsView } from "@/features/settings/AchievementsView";

export const metadata: Metadata = { title: "إنجازاتي" };

export default function Page() {
  return <AchievementsView />;
}
