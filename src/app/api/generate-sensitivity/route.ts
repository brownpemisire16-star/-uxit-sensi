import { rejectCrossOriginMutation } from "@/lib/security";
import { hasCustomerAccess } from "@/lib/customer-access";
import { generateApprovedResult, type GenerationInput } from "@/lib/generation-engine";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const fields = [
  "deviceName", "ram", "storage", "refreshRate", "fireButtonSize",
  "fingers", "gyro", "style", "aim", "cursorSpeed",
  "touchAccommodations", "switchControlLoops", "scanningMode",
  "fps", "graphics", "highResolution", "shadow", "system",
] as const;

export async function POST(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;


  if (!(await hasCustomerAccess())) {
    return NextResponse.json(
      { error: "Enter your UXIT SENSI access code to generate sensitivity." },
      { status: 401 }
    );
  }

try {
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Missing generation settings." }, { status: 400 });
    }

    const configuration: Record<string, string> = {};

    for (const field of fields) {
      const value = body[field];
      if (typeof value !== "string" || value.length > 120) {
        return NextResponse.json({ error: "Invalid generation settings." }, { status: 400 });
      }
      configuration[field] = value.trim();
    }

    if (!configuration.deviceName || !configuration.ram ||
        !configuration.refreshRate || !configuration.fingers ||
        !configuration.fireButtonSize) {
      return NextResponse.json({ error: "Complete the required generator settings first." }, { status: 400 });
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceKey) {
      return NextResponse.json({ error: "Generation service is not configured." }, { status: 503 });
    }

    const db = createSupabaseClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const result = await generateApprovedResult(db, configuration as GenerationInput);
    return NextResponse.json({ success: true, result });
  } catch {
    return NextResponse.json(
      { error: "Could not generate sensitivity. Please try again." },
      { status: 500 }
    );
  }
}
