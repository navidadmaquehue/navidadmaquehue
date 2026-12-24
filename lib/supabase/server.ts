import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "./config";

export async function createServerSupabase() {
  const { url, anonKey, enabled } = getSupabaseConfig();
  if (!enabled) {
    throw new Error("Supabase no está configurado en las variables de entorno.");
  }

  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Ignorar cuando se invoca desde un Server Component de solo lectura
        }
      },
    },
  });
}
