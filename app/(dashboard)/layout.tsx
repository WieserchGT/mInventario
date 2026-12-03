import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { createClient } from "@/lib/supabase/server";
import { getUserOrNull } from "@/lib/supabase/session";
import { obtenerConteoCaducidad } from "@/lib/productos/data";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  let user;
  try {
    user = await getUserOrNull(supabase);
  } catch (error) {
    console.error("No se pudo verificar la sesión del usuario.", error);
    throw new Error("No se pudo verificar la sesión del usuario.");
  }

  if (!user) {
    redirect("/login");
  }

  const caducidadCount = await obtenerConteoCaducidad(supabase);

  return (
    <AppShell caducidadCount={caducidadCount} email={user.email ?? ""}>
      {children}
    </AppShell>
  );
}
