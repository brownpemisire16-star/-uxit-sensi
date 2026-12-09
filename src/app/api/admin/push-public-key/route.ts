import { NextResponse } from "next/server";
import { getAdminService } from "@/lib/supabase/admin-service";


export async function GET() {
  const admin = await getAdminService();

  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: 401 });
  }

  const publicKey = process.env.VAPID_PUBLIC_KEY;

  if (!publicKey) {
    return NextResponse.json(
      { error: "Push notifications are not configured yet." },
      { status: 503 },
    );
  }

  return NextResponse.json({ publicKey });
}
