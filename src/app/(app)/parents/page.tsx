import type { Metadata } from "next";
import { ParentDashboard } from "@/features/parents/ParentDashboard";
import { PinGate } from "@/features/parents/PinGate";

export const metadata: Metadata = { title: "لوحة الوالدين" };

export default function ParentsPage() {
  return (
    <PinGate>
      <ParentDashboard />
    </PinGate>
  );
}
