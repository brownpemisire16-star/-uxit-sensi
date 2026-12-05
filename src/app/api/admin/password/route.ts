import { rejectCrossOriginMutation } from "@/lib/security";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const approvedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (!user || !approvedEmail || user.email?.toLowerCase() !== approvedEmail) {
      return NextResponse.json({ error: "Not authorised." }, { status: 401 });
    }

    const body = await request.json();
    const password = typeof body.password === "string" ? body.password : "";

    if (password.length < 10) {
      return NextResponse.json({ error: "Password must contain at least 10 characters." }, { status: 400 });
    }

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      return NextResponse.json({ error: "Password update failed. Request a new reset link or sign in again." }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
