import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const CUSTOMER_ACCESS_COOKIE = "uxit_customer_access";

function getDatabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) return null;

  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function hashAccessToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function hasCustomerAccess(): Promise<boolean> {
  try {
    // The authenticated owner can always use the generator.
    const session = await createClient();
    const { data: { user } } = await session.auth.getUser();

    const ownerEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (
      user &&
      ownerEmail &&
      user.email?.trim().toLowerCase() === ownerEmail
    ) {
      return true;
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(CUSTOMER_ACCESS_COOKIE)?.value;

    if (!token || !/^[a-f0-9]{64}$/.test(token)) return false;

    const db = getDatabase();
    if (!db) return false;

    const { data: accessSession, error } = await db
      .from("customer_access_sessions")
      .select("id,licence_id,expires_at")
      .eq("token_hash", hashAccessToken(token))
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    if (error || !accessSession) return false;

    const { data: licence, error: licenceError } = await db
      .from("customer_licences")
      .select("status,expires_at")
      .eq("id", accessSession.licence_id)
      .maybeSingle();

    if (licenceError || !licence || licence.status !== "active") {
      return false;
    }

    if (
      licence.expires_at &&
      new Date(licence.expires_at).getTime() <= Date.now()
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export function getAccessDatabase() {
  return getDatabase();
}
