import type { SupabaseClient, User } from "@supabase/supabase-js";

export async function getUserOrNull(
  supabase: SupabaseClient,
): Promise<User | null> {
  try {
    const { data, error } = await supabase.auth.getUser();
    if (esSesionAusente(error)) {
      return null;
    }
    if (error) {
      throw error;
    }
    return data.user;
  } catch (error) {
    if (esSesionAusente(error)) {
      return null;
    }
    throw error;
  }
}

function esSesionAusente(error: unknown): boolean {
  return error instanceof Error && error.name === "AuthSessionMissingError";
}
