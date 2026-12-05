import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_PLATFORM_SETTINGS, mergePlatformSettings } from "@/lib/site-settings";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ settings: DEFAULT_PLATFORM_SETTINGS }, { headers: { "Cache-Control": "no-store" } });

  const db = createSupabaseClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await db.from("platform_settings").select("key,value");
  if (error) return NextResponse.json({ settings: DEFAULT_PLATFORM_SETTINGS }, { headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ settings: mergePlatformSettings(data) }, { headers: { "Cache-Control": "no-store" } });
}
