const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

export type YouTubeChannelInfo = {
  channelId: string;
  title: string;
  thumbnailUrl: string;
  totalViews: number;
};

export function extractChannelId(input: string): string | null {
  const trimmed = input.trim();

  if (/^UC[\w-]{22}$/.test(trimmed)) return trimmed;

  const patterns = [
    /youtube\.com\/channel\/(UC[\w-]{22})/,
    /youtube\.com\/@([\w.-]+)/,
    /youtube\.com\/c\/([\w.-]+)/,
    /youtube\.com\/user\/([\w.-]+)/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match) {
      if (trimmed.includes("/channel/")) return match[1];
      return match[1];
    }
  }

  return trimmed.startsWith("@") ? trimmed.slice(1) : null;
}

export async function fetchChannelByHandle(
  handleOrId: string,
  apiKey: string
): Promise<YouTubeChannelInfo | null> {
  if (/^UC[\w-]{22}$/.test(handleOrId)) {
    return fetchChannelsById([handleOrId], apiKey).then((r) => r[0] ?? null);
  }

  const handle = handleOrId.startsWith("@") ? handleOrId : `@${handleOrId}`;
  const url = new URL(`${YOUTUBE_API_BASE}/channels`);
  url.searchParams.set("part", "snippet,statistics");
  url.searchParams.set("forHandle", handle);
  url.searchParams.set("key", apiKey);

  const res = await fetch(url.toString());
  if (!res.ok) return null;
  const data = await res.json();

  if (!data.items?.length) return null;
  return parseChannelItem(data.items[0]);
}

export async function fetchChannelsById(
  channelIds: string[],
  apiKey: string
): Promise<YouTubeChannelInfo[]> {
  const results: YouTubeChannelInfo[] = [];

  for (let i = 0; i < channelIds.length; i += 50) {
    const batch = channelIds.slice(i, i + 50);
    const url = new URL(`${YOUTUBE_API_BASE}/channels`);
    url.searchParams.set("part", "snippet,statistics");
    url.searchParams.set("id", batch.join(","));
    url.searchParams.set("key", apiKey);

    const res = await fetch(url.toString());
    if (!res.ok) continue;
    const data = await res.json();

    if (data.items) {
      for (const item of data.items) {
        const parsed = parseChannelItem(item);
        if (parsed) results.push(parsed);
      }
    }
  }

  return results;
}

function parseChannelItem(item: Record<string, unknown>): YouTubeChannelInfo | null {
  try {
    const snippet = item.snippet as Record<string, unknown>;
    const statistics = item.statistics as Record<string, unknown>;
    const thumbnails = snippet.thumbnails as Record<string, Record<string, string>>;

    return {
      channelId: item.id as string,
      title: snippet.title as string,
      thumbnailUrl:
        thumbnails?.medium?.url ||
        thumbnails?.default?.url ||
        "",
      totalViews: parseInt(statistics.viewCount as string, 10) || 0,
    };
  } catch {
    return null;
  }
}
