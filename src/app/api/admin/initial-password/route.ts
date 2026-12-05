import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { timingSafeEqual } from "node:crypto";

export async function POST(request: Request) {
  try {
    const expected = process.env.ADMIN_PASSWORD_RESET_TOKEN;
    const supplied = request.headers.get("x-admin-reset-token") || "";

    if (!expected || supplied.length !== expected.length ||
        !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
      return NextResponse.json({ error: "Not authorised." }, { status: 401 });
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceKey) {
      return NextResponse.json({ error: "Server configuration missing." }, { status: 500 });
    }

    const body = await request.json();
    const password = typeof body.password === "string" ? body.password : "";

    if (password.length < 10) {
      return NextResponse.json({ error: "Password must contain at least 10 characters." }, { status: 400 });
    }

    const supabase = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { error } = await supabase.auth.admin.updateUserById(
      "a65866a3-beee-45f8-9256-2f3215e77f9c",
      { password }
    );

    if (error) {
      return NextResponse.json({ error: "Password update failed." }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
