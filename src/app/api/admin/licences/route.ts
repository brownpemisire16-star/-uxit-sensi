import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { rejectCrossOriginMutation } from "@/lib/security";
import { getAdminService } from "@/lib/supabase/admin-service";

function authError(error?: string) {
  const message = error ?? "Admin database connection is not configured.";
  return NextResponse.json(
    { error: message },
    { status: message === "Not authorised." ? 401 : 503 }
  );
}

export async function GET() {
  const auth = await getAdminService();
  if ("error" in auth) return authError(auth.error);

  const { data, error } = await auth.db
    .from("customer_licences")
    .select("id,customer_name,customer_email,customer_contact,site_slug,licence_key,status,expires_at,notes,created_at,updated_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json({
      error: "Licence database is not ready. Apply the customer licences SQL migration first.",
    }, { status: 503 });
  }

  return NextResponse.json({ licences: data ?? [] });
}

export async function POST(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;

  const auth = await getAdminService();
  if ("error" in auth) return authError(auth.error);

  try {
    const body = await request.json();
    const customerName = typeof body.customerName === "string" ? body.customerName.trim().slice(0, 100) : "";
    const customerEmail = typeof body.customerEmail === "string" ? body.customerEmail.trim().toLowerCase().slice(0, 254) : "";
    const customerContact = typeof body.customerContact === "string" ? body.customerContact.trim().slice(0, 60) : "";
    const siteSlug = typeof body.siteSlug === "string" ? body.siteSlug.trim().toLowerCase() : "";
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 1000) : "";
    const expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

    if (!customerName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return NextResponse.json({ error: "Enter a customer name and valid email address." }, { status: 400 });
    }

    if (siteSlug && !/^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/.test(siteSlug)) {
      return NextResponse.json({ error: "Site slug must use lowercase letters, numbers and hyphens." }, { status: 400 });
    }

    if (body.expiresAt && (!expiresAt || Number.isNaN(expiresAt.getTime()))) {
      return NextResponse.json({ error: "Invalid licence expiry date." }, { status: 400 });
    }

    const licenceKey = `UXIT-${randomBytes(32).toString("hex").toUpperCase()}`;

    const { data, error } = await auth.db
      .from("customer_licences")
      .insert({
        customer_name: customerName,
        customer_email: customerEmail,
        customer_contact: customerContact || null,
        site_slug: siteSlug || null,
        licence_key: licenceKey,
        status: "active",
        expires_at: expiresAt?.toISOString() ?? null,
        notes: notes || null,
        created_by: auth.user.id,
      })
      .select("id,customer_name,customer_email,customer_contact,site_slug,licence_key,status,expires_at,notes,created_at")
      .single();

    if (error) {
      return NextResponse.json({
        error: error.code === "23505"
          ? "That site slug or licence key already exists."
          : "Could not create the licence. Check the database migration.",
      }, { status: 500 });
    }

    await auth.db.from("admin_activity_log").insert({
      actor_id: auth.user.id,
      action: "customer_licence_created",
      details: { licence_id: data.id, customer_email: customerEmail },
    });

    return NextResponse.json({ success: true, licence: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;

  const auth = await getAdminService();
  if ("error" in auth) return authError(auth.error);

  try {
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id : "";
    const allowedStatuses = ["active", "suspended", "revoked"];
    const hasStatus = allowedStatuses.includes(body.status);
    const hasExpiry = Object.prototype.hasOwnProperty.call(body, "expiresAt");

    if (!id || (!hasStatus && !hasExpiry)) {
      return NextResponse.json({ error: "Invalid licence update." }, { status: 400 });
    }

    if (hasStatus && body.status === "active") {
      const { data: current, error: lookupError } = await auth.db
        .from("customer_licences")
        .select("status")
        .eq("id", id)
        .maybeSingle();

      if (lookupError) {
        return NextResponse.json({ error: "Could not verify this licence." }, { status: 500 });
      }
      if (!current) {
        return NextResponse.json({ error: "Licence not found." }, { status: 404 });
      }
      if (current.status === "revoked") {
        return NextResponse.json({ error: "A revoked licence cannot be reactivated." }, { status: 409 });
      }
    }

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };

    if (hasStatus) updates.status = body.status;

    if (hasExpiry) {
      if (body.expiresAt === null || body.expiresAt === "") {
        updates.expires_at = null;
      } else {
        const date = new Date(body.expiresAt);
        if (Number.isNaN(date.getTime())) {
          return NextResponse.json({ error: "Invalid expiry date." }, { status: 400 });
        }
        updates.expires_at = date.toISOString();
      }
    }

    const { data, error } = await auth.db
      .from("customer_licences")
      .update(updates)
      .eq("id", id)
      .select("id,customer_name,customer_email,status,expires_at,updated_at")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: "Could not update this licence." }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ error: "Licence not found." }, { status: 404 });
    }

    await auth.db.from("admin_activity_log").insert({
      actor_id: auth.user.id,
      action: "customer_licence_updated",
      details: { licence_id: id, status: data.status },
    });

    return NextResponse.json({ success: true, licence: data });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
