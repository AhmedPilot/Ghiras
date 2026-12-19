import type { Metadata } from "next";
import { FavoritesView } from "@/features/settings/FavoritesView";

export const metadata: Metadata = { title: "المفضلة" };

export default function Page() {
  return <FavoritesView />;
}
