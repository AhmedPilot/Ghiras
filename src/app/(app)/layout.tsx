import { AppShell } from "@/components/layout/AppShell";

export default function ChildAppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
