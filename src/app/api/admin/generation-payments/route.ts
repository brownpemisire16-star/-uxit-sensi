import { rejectCrossOriginMutation } from "@/lib/security";
import { NextResponse } from "next/server";
import { getAdminService } from "@/lib/supabase/admin-service";
import { generateApprovedResult, type GenerationInput } from "@/lib/generation-engine";

function isPaymentReviewStatus(value: unknown): value is "approved" | "rejected" {
  return value === "approved" || value === "rejected";
}

function adminErrorResponse(error: string | undefined) {
  return NextResponse.json(
    { error },
    { status: error === "Not authorised." ? 401 : 503 }
  );
}

export async function GET() {
  const admin = await getAdminService();
  if ("error" in admin) {
    return adminErrorResponse(admin.error);
  }

  const { data, error } = await admin.db
    .from("generation_payments")
    .select("id,device_name,configuration,amount_ngn,status,receipt_path,review_note,created_at,submitted_at,reviewed_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: "Could not load generation payments." }, { status: 500 });
  }

  const payments = await Promise.all((data ?? []).map(async (item) => {
    let receiptUrl: string | null = null;
    if (item.receipt_path) {
      const { data: signed } = await admin.db.storage
        .from("payment-proofs")
        .createSignedUrl(item.receipt_path, 300);
      receiptUrl = signed?.signedUrl ?? null;
    }

    return {
      id: item.id,
      deviceName: item.device_name,
      configuration: item.configuration,
      amount: item.amount_ngn,
      status: item.status,
      receiptUrl,
      reviewNote: item.review_note,
      createdAt: item.created_at,
      submittedAt: item.submitted_at,
      reviewedAt: item.reviewed_at,
    };
  }));

  return NextResponse.json({ success: true, payments });
}

export async function PATCH(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;
  const admin = await getAdminService();
  if ("error" in admin) {
    return adminErrorResponse(admin.error);
  }

  try {
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id : "";
    const status = body.status;
    const rawNote = body.note ?? body.reviewNote;
    const note = typeof rawNote === "string" ? rawNote.trim().slice(0, 500) : "";

    if (!id || !isPaymentReviewStatus(status)) {
      return NextResponse.json({ error: "Invalid payment review request." }, { status: 400 });
    }

    const { data: payment, error: lookupError } = await admin.db
      .from("generation_payments")
      .select("id,configuration,status")
      .eq("id", id)
      .maybeSingle();

    if (lookupError) throw lookupError;
    if (!payment || payment.status !== "pending") {
      return NextResponse.json({ error: "This payment is no longer awaiting review." }, { status: 409 });
    }

    let generationResult = null;
    if (status === "approved") {
      generationResult = await generateApprovedResult(
        admin.db,
        payment.configuration as GenerationInput,
      );
    }

    const { data: reviewed, error: reviewError } = await admin.db.rpc(
      "review_generation_payment",
      {
        p_payment_id: id,
        p_status: status,
        p_reviewed_by: admin.user.id,
        p_review_note: note,
        p_result: generationResult,
      },
    );

    if (reviewError) throw reviewError;
    if (reviewed !== true) {
      return NextResponse.json({ error: "Payment was already reviewed. Refresh the queue." }, { status: 409 });
    }

    const { error: activityError } = await admin.db.from("admin_activity_log").insert({
      actor_id: admin.user.id,
      action: `generation_payment_${status}`,
      details: { payment_id: id, device_name: payment.configuration?.deviceName ?? "" },
    });

    return NextResponse.json({
      success: true,
      status,
      activityLogged: !activityError,
    });
  } catch {
    return NextResponse.json({ error: "Payment review failed. Check the payment record and try again." }, { status: 500 });
  }
}
