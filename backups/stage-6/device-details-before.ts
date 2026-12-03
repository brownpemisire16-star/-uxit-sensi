import { NextResponse } from "next/server";

const API =
  "https://gettechapi.github.io/TechAPI/v1/smartphones/";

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
      `${API}${encodeURIComponent(slug)}`,
      { next: { revalidate: 86400 } }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Device details could not be found." },
        { status: response.status }
      );
    }

    const device = await response.json();

    return NextResponse.json(device);
  } catch {
    return NextResponse.json(
      { error: "Unable to load device specifications." },
      { status: 503 }
    );
  }
}
