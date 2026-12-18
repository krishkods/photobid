import { NextRequest, NextResponse } from "next/server";
import { connectDb } from "@/lib/mongodb";
import Country, { ICountry } from "@/models/Country";
import { COUNTRIES, getFlagUrl } from "@/lib/countries";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim().toLowerCase() || "";
    const region = searchParams.get("region")?.trim() || "";

    await connectDb();

    // Fetch existing country records from DB
    const dbCountries = await Country.find({}).lean() as unknown as ICountry[];
    const dbMap = new Map<string, ICountry>(
      dbCountries.map((c) => [c.code.toUpperCase(), c])
    );

    // Merge static list with DB records
    const all = COUNTRIES.map((c) => {
      const recorded = dbMap.get(c.code.toUpperCase());
      const votes = recorded?.votes ?? 0;
      const totalAmountUsd = recorded?.totalAmountUsd ?? votes;
      const lastVotedAt = recorded?.lastVotedAt ? new Date(recorded.lastVotedAt).toISOString() : null;

      return {
        code: c.code,
        name: c.name,
        flagEmoji: c.flagEmoji,
        region: c.region,
        flagUrl: getFlagUrl(c.code),
        votes,
        totalAmountUsd,
        lastVotedAt,
      };
    });

    // Sort by votes DESC, then lastVotedAt DESC, then name ASC
    all.sort((a, b) => {
      if (b.votes !== a.votes) {
        return b.votes - a.votes;
      }
      if (a.lastVotedAt && b.lastVotedAt) {
        return new Date(b.lastVotedAt).getTime() - new Date(a.lastVotedAt).getTime();
      }
      if (b.lastVotedAt) return 1;
      if (a.lastVotedAt) return -1;
      return a.name.localeCompare(b.name);
    });

    // Assign global ranks
    const ranked = all.map((c, index) => ({
      ...c,
      rank: index + 1,
    }));

    const totalVotes = ranked.reduce((acc, c) => acc + c.votes, 0);
    const topCountry = ranked[0];

    // Filter if search query or region is provided
    const filtered = ranked.filter((c) => {
      const matchesQuery =
        !query ||
        c.name.toLowerCase().includes(query) ||
        c.code.toLowerCase().includes(query);
      const matchesRegion = !region || region === "All" || c.region === region;
      return matchesQuery && matchesRegion;
    });

    return NextResponse.json(
      {
        countries: filtered,
        totalCountries: ranked.length,
        totalVotes,
        leader: topCountry?.votes > 0 ? topCountry : null,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=5, stale-while-revalidate=15",
        },
      }
    );
  } catch (error) {
    console.error("Failed to load country rankings:", error);
    return NextResponse.json(
      { error: "Could not load country rankings." },
      { status: 500 }
    );
  }
}
