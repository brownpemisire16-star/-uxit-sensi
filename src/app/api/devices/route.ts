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

function normalize(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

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
  const rawQuery = request.nextUrl.searchParams.get("q")?.trim() || "";

  if (rawQuery.length > 100) {
    return NextResponse.json(
      { error: "Device search is too long." },
      { status: 400 }
    );
  }

  const query = normalize(rawQuery);

  if (query.length < 2) {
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
    const terms = query.split(" ");

    const matches = phones
      .map((phone) => {
        const name = normalize(phone.name);
        const slug = normalize(phone.slug.replace(/-/g, " "));
        const searchable = `${name} ${slug}`;

        if (!terms.every((term) => searchable.includes(term))) {
          return null;
        }

        let score = 0;

        if (name === query || slug === query) score += 1000;
        if (name.startsWith(query)) score += 700;
        if (slug.startsWith(query)) score += 650;
        if (name.includes(query)) score += 550;
        if (slug.includes(query)) score += 500;

        for (const term of terms) {
          if (name.split(" ").includes(term)) score += 60;
          else if (slug.split(" ").includes(term)) score += 50;
          else score += 10;
        }

        return { phone, score };
      })
      .filter(
        (item): item is { phone: DeviceIndexRecord; score: number } =>
          item !== null
      )
      .sort(
        (a, b) =>
          b.score - a.score ||
          a.phone.name.localeCompare(b.phone.name)
      );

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
