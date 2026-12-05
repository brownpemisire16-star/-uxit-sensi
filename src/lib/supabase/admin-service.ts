import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function getAdminService() {
  const session = await createClient();
  const { data: { user } } = await session.auth.getUser();
  const approvedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!user || !approvedEmail || user.email?.trim().toLowerCase() !== approvedEmail) {
    return { error: "Not authorised." as const };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return { error: "Admin database connection is not configured." as const };

  const db = createSupabaseClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return { db, user };
}
