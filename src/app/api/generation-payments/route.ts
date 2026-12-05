import { rejectCrossOriginMutation } from "@/lib/security";
import { createHash, randomBytes } from "node:crypto";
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

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

const fields = [
  "deviceName", "ram", "storage", "refreshRate", "fireButtonSize",
  "fingers", "gyro", "style", "aim", "cursorSpeed",
  "touchAccommodations", "switchControlLoops", "scanningMode",
  "fps", "graphics", "highResolution", "shadow", "system",
] as const;

export async function POST(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;
  try {
    const body = await request.json();
    const input = body?.configuration ?? body;

    if (!input || typeof input !== "object" || Array.isArray(input)) {
      return NextResponse.json({ error: "Missing generation settings." }, { status: 400 });
    }

    const configuration: Record<string, string> = {};
    for (const field of fields) {
      const value = input[field];
      if (typeof value !== "string" || value.length > 120) {
        return NextResponse.json({ error: "Invalid generation settings." }, { status: 400 });
      }
      configuration[field] = value.trim();
    }

    if (!configuration.deviceName || !configuration.ram ||
        !configuration.refreshRate || !configuration.fingers) {
      return NextResponse.json({ error: "Complete the required generator settings first." }, { status: 400 });
    }

    const db = serviceClient();
    const { data: settings, error: settingsError } = await db
      .from("platform_settings")
      .select("value")
      .eq("key", "pricing")
      .maybeSingle();

    if (settingsError) throw settingsError;

    const pricing = settings?.value && typeof settings.value === "object"
      ? settings.value as Record<string, unknown>
      : {};

    const amount = Number(pricing.sensitivityPrice ?? 3100);
    if (pricing.paymentsEnabled !== true) {
      return NextResponse.json({
        error: "Sensitivity payments are temporarily unavailable. Please try again later.",
      }, { status: 503 });
    }
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > 1000000) {
      return NextResponse.json({ error: "The generation price is not configured correctly." }, { status: 503 });
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = hashToken(token);

    const { data, error } = await db
      .from("generation_payments")
      .insert({
        token_hash: tokenHash,
        device_name: configuration.deviceName,
        configuration,
        amount_ngn: amount,
        status: "awaiting_proof",
      })
      .select("id,amount_ngn,status,created_at")
      .single();

    if (error || !data) throw error ?? new Error("Could not create payment request.");

    return NextResponse.json({
      success: true,
      payment: data,
      token,
      paymentDetails: {
        bank: typeof pricing.paymentBank === "string" ? pricing.paymentBank : "OPay",
        accountName: typeof pricing.paymentAccountName === "string" ? pricing.paymentAccountName : "Favour",
        accountNumber: typeof pricing.paymentAccountNumber === "string" ? pricing.paymentAccountNumber : "9014279449",
        currency: "NGN",
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not start the payment request." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const token = new URL(request.url).searchParams.get("token") ?? "";
    if (!/^[a-f0-9]{64}$/.test(token)) {
      return NextResponse.json({ error: "Invalid payment link." }, { status: 400 });
    }

    const db = serviceClient();
    const { data, error } = await db
      .from("generation_payments")
      .select("id,device_name,amount_ngn,status,result,review_note,created_at,reviewed_at")
      .eq("token_hash", hashToken(token))
      .maybeSingle();

    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Payment request not found." }, { status: 404 });

    return NextResponse.json({
      success: true,
      payment: {
        id: data.id,
        deviceName: data.device_name,
        amount: data.amount_ngn,
        status: data.status,
        result: data.status === "approved" ? data.result : null,
        reviewNote: data.review_note,
        createdAt: data.created_at,
        reviewedAt: data.reviewed_at,
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not check payment status." }, { status: 500 });
  }
}
