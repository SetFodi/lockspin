import { NextResponse } from "next/server";

/** Deadlock Steam app id. */
const APP_ID = 1422450;

export type PatchItem = {
  gid: string;
  title: string;
  url: string;
  date: number; // unix seconds
  feedlabel: string;
  /** Cleaned plain-text body (bbcode stripped). */
  body: string;
  /** Image URLs lifted out of [img] tags so the UI can show a hero shot. */
  images: string[];
};

type SteamNewsItem = {
  gid: string;
  title: string;
  url: string;
  date: number;
  contents: string;
  feedlabel: string;
};

type SteamResponse = {
  appnews?: {
    newsitems?: SteamNewsItem[];
  };
};

const STEAM_CLAN = "https://clan.cloudflare.steamstatic.com/images";

function expandSteamPlaceholders(src: string): string {
  return src.replace("{STEAM_CLAN_IMAGE}", STEAM_CLAN);
}

function stripBbcode(input: string): { text: string; images: string[] } {
  const images: string[] = [];

  // Pull image URLs out first
  let working = input.replace(/\[img\]([\s\S]*?)\[\/img\]/g, (_, src: string) => {
    const url = expandSteamPlaceholders(src.trim());
    if (url) images.push(url);
    return "";
  });

  // Replace common BBCode block tags with newlines
  working = working
    .replace(/\[p\]\s*\[\/p\]/g, "\n")
    .replace(/\[\/?p\]/g, "\n")
    .replace(/\[\/?h[1-6]\]/g, "\n")
    .replace(/\[\/?list\]/g, "\n")
    .replace(/\[\*\]/g, "\n• ")
    .replace(/\[\/?b\]/g, "")
    .replace(/\[\/?i\]/g, "")
    .replace(/\[\/?u\]/g, "")
    .replace(/\[\/?strong\]/g, "")
    .replace(/\[\/?em\]/g, "")
    .replace(/\[hr\]/g, "\n———\n")
    .replace(/\[url=[^\]]+\]([\s\S]*?)\[\/url\]/g, "$1")
    .replace(/\[\/?[a-z]+(?:=[^\]]+)?\]/gi, ""); // any remaining tags

  // Decode literal "\[" and "\]" (Steam returns escaped brackets in JSON)
  working = working.replace(/\\(\[|\])/g, "$1");

  // Collapse excessive whitespace
  working = working
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return { text: working, images };
}

const PRIORITY_FEEDS = new Set(["steam_community_announcements", "Community Announcements"]);

const MAJOR_TITLE_PATTERNS = [
  /gameplay update/i,
  /introducing/i,
  /^[A-Z][a-z]+ - /i, // "Apollo - A Cut Above"
  /a cut above/i,
  /patch/i,
];

function isMajor(item: SteamNewsItem): boolean {
  if (PRIORITY_FEEDS.has(item.feedlabel)) return true;
  return MAJOR_TITLE_PATTERNS.some((p) => p.test(item.title));
}

/** Cache: revalidate every hour. */
export const revalidate = 3600;

export async function GET() {
  try {
    const res = await fetch(
      `https://api.steampowered.com/ISteamNews/GetNewsForApp/v0002/?appid=${APP_ID}&count=30&format=json`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) {
      return NextResponse.json(
        { error: `Steam returned ${res.status}` },
        { status: 502 }
      );
    }
    const json = (await res.json()) as SteamResponse;
    const items = json.appnews?.newsitems ?? [];

    const patches: PatchItem[] = items
      .filter(isMajor)
      .map((item) => {
        const { text, images } = stripBbcode(item.contents ?? "");
        return {
          gid: item.gid,
          title: item.title,
          url: item.url,
          date: item.date,
          feedlabel: item.feedlabel,
          body: text,
          images,
        };
      });

    return NextResponse.json({ patches }, {
      headers: {
        // Even with revalidate, hint CDN it's safe to cache for an hour
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
