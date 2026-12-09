import { NextRequest, NextResponse } from "next/server";
import { getAdminService } from "@/lib/supabase/admin-service";


function validSubscription(value: unknown): value is {
  endpoint: string;
  keys: { p256dh: string; auth: string };
} {
  if (!value || typeof value !== "object") return false;

  const item = value as Record<string, unknown>;
  const keys = item.keys as Record<string, unknown> | undefined;

  return (
    typeof item.endpoint === "string" &&
    item.endpoint.startsWith("https://") &&
    item.endpoint.length <= 4096 &&
    !!keys &&
    typeof keys.p256dh === "string" &&
    typeof keys.auth === "string" &&
    keys.p256dh.length <= 512 &&
    keys.auth.length <= 512
  );
}

export async function POST(request: NextRequest) {
  const admin = await getAdminService();

  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!validSubscription(body)) {
    return NextResponse.json(
      { error: "Invalid push subscription." },
      { status: 400 },
    );
  }

  const { error } = await admin.db
    .from("admin_push_subscriptions")
    .upsert(
      {
        user_id: admin.user.id,
        endpoint: body.endpoint,
        subscription: body,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "endpoint" },
    );

  if (error) {
    console.error("Admin push subscription save failed.");
    return NextResponse.json(
      { error: "Could not save this device subscription." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const admin = await getAdminService();

  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const endpoint =
    body && typeof body === "object"
      ? (body as Record<string, unknown>).endpoint
      : null;

  if (typeof endpoint !== "string" || !endpoint.startsWith("https://")) {
    return NextResponse.json({ error: "Invalid endpoint." }, { status: 400 });
  }

  const { error } = await admin.db
    .from("admin_push_subscriptions")
    .delete()
    .eq("user_id", admin.user.id)
    .eq("endpoint", endpoint);

  if (error) {
    return NextResponse.json(
      { error: "Could not remove this device subscription." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
