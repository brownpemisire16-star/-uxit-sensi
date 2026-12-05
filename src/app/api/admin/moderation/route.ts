import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";


async function getAdminService() {
  const session = await createClient();
  const { data: { user } } = await session.auth.getUser();
  const approvedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!user || !approvedEmail || user.email?.trim().toLowerCase() !== approvedEmail) {
    return { error: NextResponse.json({ error: "Not authorised." }, { status: 401 }) };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return { error: NextResponse.json({ error: "Admin database connection is not configured." }, { status: 503 }) };
  }

  const db = createSupabaseClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return { db, user };
}

export async function GET() {
  const result = await getAdminService();
  if (result.error) return result.error;

  const { db } = result;

  const [evidenceResult, sensitivityResult] = await Promise.all([
    db.from("evidence_submissions")
      .select("id,device_name,device_slug,specification_name,specification_value,status,submitted_by,reviewed_by,review_notes,reviewed_at,created_at,updated_at")
      .order("created_at", { ascending: false })
      .limit(100),
    db.from("sensitivity_configs")
      .select("id,device_name,device_slug,ram_gb,refresh_rate_hz,general,red_dot,scope_2x,scope_4x,sniper,free_look,config_type,status,source_name,source_url,testing_notes,created_at")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  if (evidenceResult.error || sensitivityResult.error) {
    return NextResponse.json({
      error: "Moderation database query failed.",
      evidence: evidenceResult.error ? {
        message: evidenceResult.error.message,
        code: evidenceResult.error.code,
        details: evidenceResult.error.details,
        hint: evidenceResult.error.hint,
      } : null,
      sensitivities: sensitivityResult.error ? {
        message: sensitivityResult.error.message,
        code: sensitivityResult.error.code,
        details: sensitivityResult.error.details,
        hint: sensitivityResult.error.hint,
      } : null,
    }, { status: 500 });
  }

  const evidence = evidenceResult.data ?? [];
  const ids = evidence.map((item) => item.id);

  let sources: Array<{
    id: string;
    submission_id: string;
    source_name: string;
    source_url: string;
    evidence_notes: string | null;
  }> = [];

  if (ids.length) {
    const sourceResult = await db.from("evidence_sources")
      .select("id,submission_id,source_name,source_url,evidence_notes")
      .in("submission_id", ids);

    if (sourceResult.error) {
      return NextResponse.json({ error: "Could not load evidence sources." }, { status: 500 });
    }

    sources = sourceResult.data ?? [];
  }

  return NextResponse.json({
    evidence,
    sources,
    sensitivities: sensitivityResult.data ?? [],
  });
}

export async function PATCH(request: Request) {
  const result = await getAdminService();
  if (result.error) return result.error;

  try {
    const body = await request.json();
    const { db, user } = result;

    const type = body.type;
    const id = typeof body.id === "string" ? body.id : "";
    const status = body.status;
    const reviewNotes = typeof body.reviewNotes === "string"
      ? body.reviewNotes.trim().slice(0, 2000)
      : "";

    if (!id || !["approved", "rejected", "pending"].includes(status)) {
      return NextResponse.json({ error: "Invalid moderation request." }, { status: 400 });
    }

    if (type === "evidence") {
      const { data, error } = await db.from("evidence_submissions")
        .update({
          status,
          reviewed_by: user.id,
          review_notes: reviewNotes || null,
          reviewed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select("id,status")
        .maybeSingle();

      if (error) {
        return NextResponse.json({ error: "Evidence review failed." }, { status: 500 });
      }
      if (!data) {
        return NextResponse.json({ error: "Evidence submission not found." }, { status: 404 });
      }

      await db.from("admin_activity_log").insert({
        actor_id: user.id,
        action: `evidence_${status}`,
        details: { record_id: id },
      });
      return NextResponse.json({ success: true, record: data });
    }

    if (type === "sensitivity") {
      const { data, error } = await db.from("sensitivity_configs")
        .update({ status })
        .eq("id", id)
        .select("id,status")
        .maybeSingle();

      if (error) {
        return NextResponse.json({ error: "Sensitivity review failed." }, { status: 500 });
      }
      if (!data) {
        return NextResponse.json({ error: "Sensitivity configuration not found." }, { status: 404 });
      }

      await db.from("admin_activity_log").insert({
        actor_id: user.id,
        action: `sensitivity_${status}`,
        details: { record_id: id },
      });
      return NextResponse.json({ success: true, record: data });
    }

    return NextResponse.json({ error: "Unknown record type." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
