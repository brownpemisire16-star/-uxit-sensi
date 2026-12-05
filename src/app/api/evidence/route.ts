import { rejectCrossOriginMutation } from "@/lib/security";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("evidence_submissions")
    .select(
      "id, device_name, device_slug, specification_name, specification_value, created_at"
    )
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json(
      { error: "Could not load approved evidence." },
      { status: 500 }
    );
  }

  const ids = (data ?? []).map((item) => item.id);
  let sources: {
    id: string;
    submission_id: string;
    source_name: string;
    source_url: string;
    evidence_notes: string | null;
  }[] = [];

  if (ids.length) {
    const result = await supabase
      .from("evidence_sources")
      .select("id, submission_id, source_name, source_url, evidence_notes")
      .in("submission_id", ids);

    if (result.error) {
      return NextResponse.json(
        { error: "Could not load evidence sources." },
        { status: 500 }
      );
    }

    sources = result.data ?? [];
  }

  return NextResponse.json({ submissions: data ?? [], sources });
}

export async function POST(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;
  try {
    const body = await request.json();

    const deviceName = String(body.deviceName ?? "").trim();
    const deviceSlug = String(body.deviceSlug ?? "").trim();
    const specificationName = String(body.specificationName ?? "").trim();
    const specificationValue = String(body.specificationValue ?? "").trim();
    const sourceName = String(body.sourceName ?? "").trim();
    const sourceUrl = String(body.sourceUrl ?? "").trim();
    const evidenceNotes = String(body.evidenceNotes ?? "").trim();

    if (
      deviceName.length < 2 || deviceName.length > 100 ||
      deviceSlug.length > 150 ||
      specificationName.length < 2 || specificationName.length > 100 ||
      specificationValue.length < 1 || specificationValue.length > 500 ||
      sourceName.length < 2 || sourceName.length > 100 ||
      sourceUrl.length < 10 || sourceUrl.length > 2048 ||
      evidenceNotes.length > 1000
    ) {
      return NextResponse.json(
        { error: "Please check the form fields and their lengths." },
        { status: 400 }
      );
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(sourceUrl);
    } catch {
      return NextResponse.json(
        { error: "Enter a valid evidence URL." },
        { status: 400 }
      );
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return NextResponse.json(
        { error: "Evidence links must use HTTP or HTTPS." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const { data, error } = await supabase.rpc("submit_evidence", {
      p_device_name: deviceName,
      p_device_slug: deviceSlug || null,
      p_specification_name: specificationName,
      p_specification_value: specificationValue,
      p_source_name: sourceName,
      p_source_url: sourceUrl,
      p_evidence_notes: evidenceNotes || null,
    });

    if (error) {
      console.error("Evidence submission failed:", error.message);
      return NextResponse.json(
        { error: "Submission could not be saved. Please try again." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        id: data,
        message: "Evidence submitted for review.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request. Please try again." },
      { status: 400 }
    );
  }
}
