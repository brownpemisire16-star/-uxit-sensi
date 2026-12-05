import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const rawDevice = searchParams.get("device")?.trim() ?? "";

    if (rawDevice.length > 100) {
      return NextResponse.json({ error: "Device search is too long." }, { status: 400 });
    }

    const device = rawDevice.replace(/[\\%_]/g, "");

    let query = supabase
      .from("sensitivity_configs")
      .select(
        "id, device_name, device_slug, ram_gb, refresh_rate_hz, general, red_dot, scope_2x, scope_4x, sniper, free_look, config_type, source_name, source_url, testing_notes, created_at"
      )
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(50);

    if (rawDevice && !device) {
      return NextResponse.json({ error: "Invalid device search." }, { status: 400 });
    }

    if (device) {
      query = query.ilike("device_name", `%${device}%`);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Sensitivity API error:", error.message);

      return NextResponse.json(
        { error: "Could not load sensitivity configurations." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      configurations: data ?? [],
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong while loading sensitivities." },
      { status: 500 }
    );
  }
}
