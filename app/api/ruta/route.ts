import { database } from "../../../lib/db";
import { handle } from "../../../lib/ruta";
import { handleSupabase } from "../../../lib/ruta-supabase";
import { isSupabaseEnabled } from "../../../lib/supabase/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (isSupabaseEnabled()) {
    return handleSupabase(request);
  }
  return handle(request, database());
}
