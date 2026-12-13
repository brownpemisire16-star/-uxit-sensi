import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { rejectCrossOriginMutation } from "@/lib/security";
import {
  CUSTOMER_ACCESS_COOKIE,
  getAccessDatabase,
  hashAccessToken,
  hasCustomerAccess,
} from "@/lib/customer-access";

const SESSION_DAYS = 30;

export async function GET() {
  return NextResponse.json({
    authorized: await hasCustomerAccess(),
  });
}

export async function POST(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;

  try {
    const body = await request.json();
    const licenceKey =
      typeof body.licenceKey === "string"
        ? body.licenceKey.trim().toUpperCase()
        : "";

    if (!/^UXIT-[A-F0-9]{64}$/.test(licenceKey)) {
      return NextResponse.json(
        { error: "Enter a valid access code." },
        { status: 400 }
      );
    }

    const db = getAccessDatabase();

    if (!db) {
      return NextResponse.json(
        { error: "Access service is not configured." },
        { status: 503 }
      );
    }

    const { data: licence, error } = await db
      .from("customer_licences")
      .select("id,status,expires_at")
      .eq("licence_key", licenceKey)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Could not verify access. Please try again." },
        { status: 503 }
      );
    }

    if (!licence || licence.status !== "active") {
      return NextResponse.json(
        { error: "This access code is invalid or inactive." },
        { status: 403 }
      );
    }

    if (
      licence.expires_at &&
      new Date(licence.expires_at).getTime() <= Date.now()
    ) {
      return NextResponse.json(
        { error: "This access code has expired. Contact the owner." },
        { status: 403 }
      );
    }

    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(
      Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
    );

    // One active browser session per licence.
    const { error: sessionError } = await db
      .from("customer_access_sessions")
      .upsert(
        {
          licence_id: licence.id,
          token_hash: hashAccessToken(token),
          expires_at: expiresAt.toISOString(),
          created_at: new Date().toISOString(),
        },
        { onConflict: "licence_id" }
      );

    if (sessionError) {
      return NextResponse.json(
        { error: "Could not create your access session." },
        { status: 503 }
      );
    }

    const cookieStore = await cookies();

    cookieStore.set(CUSTOMER_ACCESS_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Invalid access request." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;

  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_ACCESS_COOKIE)?.value;
  const db = getAccessDatabase();

  if (token && db) {
    await db
      .from("customer_access_sessions")
      .delete()
      .eq("token_hash", hashAccessToken(token));
  }

  cookieStore.set(CUSTOMER_ACCESS_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return NextResponse.json({ success: true });
}
