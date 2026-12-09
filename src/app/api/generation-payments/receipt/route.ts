import { rejectCrossOriginMutation } from "@/lib/security";
import { notifyAdminDevices } from "@/lib/push-notifications";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Payment database is not configured.");
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function POST(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;
  let uploadedPath: string | null = null;

  try {
    const form = await request.formData();
    const token = String(form.get("token") ?? "");
    const file = form.get("receipt");

    if (!/^[a-f0-9]{64}$/.test(token) || !(file instanceof File)) {
      return NextResponse.json({ error: "Choose a valid receipt image." }, { status: 400 });
    }

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type) || file.size < 1 || file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Receipt must be JPG, PNG or WebP and no larger than 5 MB." }, { status: 400 });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());

  const isJpeg =
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff;

  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;

  const isWebp =
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";

  if (
    (file.type === "image/jpeg" && !isJpeg) ||
    (file.type === "image/png" && !isPng) ||
    (file.type === "image/webp" && !isWebp)
  ) {
    return NextResponse.json(
      { error: "The selected file is not a valid image of the declared type." },
      { status: 400 }
    );
  }

  const db = serviceClient();
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const { data: payment, error: lookupError } = await db
      .from("generation_payments")
      .select("id,status,receipt_path")
      .eq("token_hash", tokenHash)
      .maybeSingle();

    if (lookupError) throw lookupError;
    if (!payment) return NextResponse.json({ error: "Payment request not found." }, { status: 404 });
    if (!["awaiting_proof", "rejected"].includes(payment.status)) {
      return NextResponse.json({ error: "This payment request cannot accept another receipt." }, { status: 409 });
    }

    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    uploadedPath = `${payment.id}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await db.storage
      .from("payment-proofs")
      .upload(uploadedPath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data: updated, error: updateError } = await db
      .from("generation_payments")
      .update({
        status: "pending",
        receipt_path: uploadedPath,
        receipt_mime_type: file.type,
        submitted_at: new Date().toISOString(),
        review_note: null,
      })
      .eq("id", payment.id)
      .in("status", ["awaiting_proof", "rejected"])
      .select("id,status")
      .maybeSingle();

    if (updateError || !updated) {
      await db.storage.from("payment-proofs").remove([uploadedPath]);
      return NextResponse.json({ error: "Receipt could not be submitted. Refresh and try again." }, { status: 409 });
    }

    if (payment.receipt_path) {
      await db.storage.from("payment-proofs").remove([payment.receipt_path]);
    }

    await notifyAdminDevices({
      title: "New payment proof received",
      body: "A player submitted payment proof. Tap to review.",
      url: "/admin#payments",
    });

    return NextResponse.json({ success: true, status: updated.status });
  } catch {
    if (uploadedPath) {
      try {
        const db = serviceClient();
        await db.storage.from("payment-proofs").remove([uploadedPath]);
      } catch {}
    }
    return NextResponse.json({ error: "Receipt upload failed." }, { status: 500 });
  }
}
