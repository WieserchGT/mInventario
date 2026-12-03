import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    throw new Error(`No se pudo verificar la sesión: ${error.message}`);
  }

  if (!data.user) {
    redirect("/login");
  }

  return <AppShell email={data.user.email ?? ""}>{children}</AppShell>;
}
