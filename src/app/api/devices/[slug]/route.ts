import { NextResponse } from "next/server";
import { DEVICE_DATABASE_SOURCE } from "@/data/device-database";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  if (!/^[a-zA-Z0-9-]+$/.test(slug)) {
    return NextResponse.json(
      { error: "Invalid device identifier." },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(
      `${DEVICE_DATABASE_SOURCE.detailsUrl}${encodeURIComponent(slug)}`,
      {
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(15000),
      }
    );

    if (response.status === 404) {
      return NextResponse.json(
        { error: "This exact device record was not found." },
        { status: 404 }
      );
    }

    if (!response.ok) {
      throw new Error(`Device provider returned ${response.status}`);
    }

    const device = await response.json();

    return NextResponse.json({
      ...device,
      database_source: DEVICE_DATABASE_SOURCE,
      data_notice:
        "Only specifications supplied by the source are displayed. Missing fields are unknown, not estimated.",
    });
  } catch (error) {
    console.error("Device details request failed:", error);

    return NextResponse.json(
      { error: "Device specifications are temporarily unavailable." },
      { status: 503 }
    );
  }
}
