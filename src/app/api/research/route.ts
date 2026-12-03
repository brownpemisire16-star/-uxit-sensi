import { NextResponse } from "next/server";
import { DEVICE_DATABASE_SOURCE } from "@/data/device-database";


export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();

  if (q.length < 2) {
    return NextResponse.json({
      query: q,
      deviceMatches: [],
      referenceResults: [],
      researchLinks: [],
      notice: "Enter at least two characters to begin research.",
    });
  }

  if (q.length > 100) {
    return NextResponse.json(
      { error: "Search query is too long." },
      { status: 400 }
    );
  }

  const researchLinks = [
    {
      title: "Search for official manufacturer specifications",
      source: "Google Search",
      url: `https://www.google.com/search?q=${encodeURIComponent(
        `"${q}" official specifications smartphone`
      )}`,
    },
    {
      title: "Search manufacturer support pages",
      source: "Google Search",
      url: `https://www.google.com/search?q=${encodeURIComponent(
        `"${q}" site:support.* OR site:*.com specifications`
      )}`,
    },
    {
      title: "Search additional technical references",
      source: "Bing Search",
      url: `https://www.bing.com/search?q=${encodeURIComponent(
        `${q} phone specifications RAM processor display refresh rate`
      )}`,
    },
  ];

  try {
    const wikiUrl = new URL("https://en.wikipedia.org/w/api.php");
    wikiUrl.search = new URLSearchParams({
      action: "query",
      list: "search",
      srsearch: `${q} smartphone`,
      format: "json",
      utf8: "1",
      srlimit: "6",
    }).toString();

    const [deviceResponse, wikiResponse] = await Promise.all([
      fetch(DEVICE_DATABASE_SOURCE.indexUrl, {
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(20000),
      }),
      fetch(wikiUrl, {
        headers: { Accept: "application/json" },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(12000),
      }),
    ]);

    let deviceMatches: Array<{
      name: string;
      slug: string;
      detailUrl: string;
      sourceUrl: string;
      status: string;
    }> = [];

    if (deviceResponse.ok) {
      const data = await deviceResponse.json();
      const records = Array.isArray(data.results) ? data.results : [];
      const terms = q.toLowerCase().match(/[a-z0-9]+/g) || [];

      deviceMatches = records
        .filter((item: { name?: string; slug?: string }) => {
          const text = `${item.name || ""} ${(item.slug || "").replace(/-/g, " ")}`.toLowerCase();
          const words: string[] = text.match(/[a-z0-9]+/g) || [];
          return terms.every((term: string) => words.includes(term));
        })
        .slice(0, 12)
        .map((item: { name: string; slug: string; url: string }) => ({
          name: item.name,
          slug: item.slug,
          detailUrl: `${DEVICE_DATABASE_SOURCE.detailsUrl}${encodeURIComponent(item.slug)}`,
          sourceUrl: new URL(item.url.replace(/^\/+/, ""), DEVICE_DATABASE_SOURCE.projectUrl).toString(),
          status: "Needs review",
        }));
    }

    let referenceResults: Array<{
      title: string;
      excerpt: string;
      url: string;
      source: string;
      status: string;
    }> = [];

    if (wikiResponse.ok) {
      const wikiData = await wikiResponse.json();
      const results = wikiData?.query?.search || [];

      referenceResults = results.map(
        (item: { title: string; snippet: string }) => ({
          title: item.title,
          excerpt: (item.snippet || "").replace(/<[^>]*>/g, ""),
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(
            item.title.replace(/ /g, "_")
          )}`,
          source: "Wikipedia",
          status: "Needs review",
        })
      );
    }

    return NextResponse.json({
      query: q,
      deviceMatches,
      referenceResults,
      researchLinks,
      sources: {
        deviceDatabase: DEVICE_DATABASE_SOURCE.name,
        referenceSearch: "Wikipedia",
      },
      notice:
        "Search results are leads for research, not verified specifications. Open and review each source before using its information. Missing information must remain unknown.",
    });
  } catch (error) {
    console.error("Research search failed:", error);

    return NextResponse.json(
      {
        error: "Research is temporarily unavailable. Please try again.",
      },
      { status: 503 }
    );
  }
}
