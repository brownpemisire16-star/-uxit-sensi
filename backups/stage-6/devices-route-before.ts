import { NextRequest, NextResponse } from "next/server";

const API =
  "https://gettechapi.github.io/TechAPI/v1/smartphones/index.json";

type PhoneRecord = {
  slug: string;
  name: string;
  url: string;
};

let cachedPhones: PhoneRecord[] | null = null;

async function getPhones(): Promise<PhoneRecord[]> {
  if (cachedPhones) return cachedPhones;

  const response = await fetch(API, {
    next: { revalidate: 86400 },
  });

  if (!response.ok) {
    throw new Error("Phone database is currently unavailable.");
  }

  const data = await response.json();
  const phones: PhoneRecord[] = Array.isArray(data.results)
    ? data.results
    : [];

  cachedPhones = phones;
  return phones;
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams
    .get("q")
    ?.trim()
    .toLowerCase() || "";

  if (!query) {
    return NextResponse.json({
      count: 0,
      results: [],
    });
  }

  if (query.length < 2) {
    return NextResponse.json({
      count: 0,
      results: [],
    });
  }

  try {
    const phones = await getPhones();
    const terms = query.split(/\s+/).filter(Boolean);

    const matches = phones
      .map((phone) => {
        const searchable =
          `${phone.name} ${phone.slug.replace(/-/g, " ")}`.toLowerCase();

        const matched = terms.every((term) =>
          searchable.includes(term)
        );

        if (!matched) return null;

        let score = 0;

        if (phone.name.toLowerCase().startsWith(query)) score += 10;
        if (phone.slug.startsWith(query.replace(/\s+/g, "-"))) score += 5;

        return { ...phone, score };
      })
      .filter((phone) => phone !== null)
      .sort((a, b) => b.score - a.score);

    return NextResponse.json({
      count: matches.length,
      results: matches.slice(0, 20).map(({ score, ...phone }) => phone),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to search the phone database right now." },
      { status: 503 }
    );
  }
}
