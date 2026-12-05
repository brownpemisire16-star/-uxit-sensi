import { NextRequest, NextResponse } from "next/server";
import {
  DEVICE_DATABASE_SOURCE,
  DeviceIndexRecord,
  DeviceIndexResponse,
  isValidDeviceRecord,
} from "@/data/device-database";

let cachedPhones: DeviceIndexRecord[] | null = null;
let cachedTotal = 0;
let cachedPhonesAt = 0;
const DEVICE_CACHE_TTL = 24 * 60 * 60 * 1000;

async function getPhones() {
  if (cachedPhones && Date.now() - cachedPhonesAt < DEVICE_CACHE_TTL) {
    return { phones: cachedPhones, total: cachedTotal };
  }

  const response = await fetch(DEVICE_DATABASE_SOURCE.indexUrl, {
    next: { revalidate: 86400 },
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) {
    throw new Error(`Device provider returned ${response.status}`);
  }

  const data = (await response.json()) as DeviceIndexResponse;

  if (!Array.isArray(data.results)) {
    throw new Error("Device provider returned an invalid index.");
  }

  const phones = data.results.filter(isValidDeviceRecord);

  cachedPhones = phones;
  cachedPhonesAt = Date.now();
  cachedTotal =
    typeof data.count === "number" ? data.count : phones.length;

  return { phones, total: cachedTotal };
}

export async function GET(request: NextRequest) {
  const query =
    request.nextUrl.searchParams.get("q")?.trim().toLowerCase() || "";

  if (query.length > 100) {
    return NextResponse.json({ error: "Device search is too long." }, { status: 400 });
  }

  if (!query || query.length < 2) {
    return NextResponse.json({
      count: 0,
      totalInProvider: null,
      results: [],
      source: DEVICE_DATABASE_SOURCE,
    });
  }

  const requestedLimit = Number(request.nextUrl.searchParams.get("limit"));
  const limit =
    Number.isFinite(requestedLimit) && requestedLimit > 0
      ? Math.min(Math.floor(requestedLimit), 50)
      : 20;

  try {
    const { phones, total } = await getPhones();
    const terms = query.split(/\s+/).filter(Boolean);

    const matches = phones
      .map((phone) => {
        const searchable =
          `${phone.name} ${phone.slug.replace(/-/g, " ")}`.toLowerCase();

        if (!terms.every((term) => searchable.includes(term))) return null;

        let score = 0;

        if (phone.name.toLowerCase() === query) score += 100;
        if (phone.name.toLowerCase().startsWith(query)) score += 30;
        if (phone.slug.toLowerCase().startsWith(query.replace(/\s+/g, "-"))) {
          score += 20;
        }

        return { phone, score };
      })
      .filter(
        (item): item is { phone: DeviceIndexRecord; score: number } =>
          item !== null
      )
      .sort((a, b) => b.score - a.score || a.phone.name.localeCompare(b.phone.name));

    return NextResponse.json({
      count: matches.length,
      totalInProvider: total,
      results: matches.slice(0, limit).map(({ phone }) => phone),
      source: DEVICE_DATABASE_SOURCE,
    });
  } catch (error) {
    console.error("Device search failed:", error);

    return NextResponse.json(
      {
        error: "The device database is temporarily unavailable.",
        source: DEVICE_DATABASE_SOURCE,
      },
      { status: 503 }
    );
  }
}
