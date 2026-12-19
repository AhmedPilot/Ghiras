import type { Metadata } from "next";
import { ProfilesView } from "@/features/profiles/ProfilesView";

export const metadata: Metadata = { title: "اختيار الملف" };

export default function ProfilesPage() {
  return <ProfilesView />;
}
