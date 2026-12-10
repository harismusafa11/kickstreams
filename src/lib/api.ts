// Multi-mirror StreamFree API client with Indonesia ISP block fallback

export const STREAMFREE_MIRRORS = [
  "https://strmfree.pk",
  "https://strmfree.st",
  "https://streamfree.top",
] as const;

export interface TeamInfo {
  name: string;
  logo?: string;
}

export interface StreamSource {
  quality: "SD" | "HD" | "FHD" | "4K" | string;
  url: string;
  live: boolean;
}

export interface MatchEvent {
  id: string;
  name: string;
  stream_key: string;
  match_timestamp: number; // unix timestamp in seconds
  category: string;
  league?: string;
  team1?: TeamInfo;
  team2?: TeamInfo;
  thumbnail_url?: string;
  viewers?: number;
  is_external?: boolean;
  iframe?: string;
  additional_sources?: StreamSource[];
}

export type SportCategory =
  | "All"
  | "Soccer"
  | "Basketball"
  | "Hockey"
  | "Baseball"
  | "Football"
  | "Combat"
  | "Racing"
  | "Tennis"
  | "Cricket";

export const SPORT_CATEGORIES: SportCategory[] = [
  "All",
  "Soccer",
  "Basketball",
  "Football",
  "Hockey",
  "Baseball",
  "Combat",
  "Racing",
  "Tennis",
  "Cricket",
];

export const CATEGORY_LABELS_ID: Record<string, string> = {
  All: "Semua",
  Soccer: "Sepak Bola",
  Basketball: "Basket",
  Football: "NFL / Football",
  Hockey: "Hoki Es",
  Baseball: "Bisbol",
  Combat: "UFC & Tinju",
  Racing: "Balap / F1 / MotoGP",
  Tennis: "Tenis",
  Cricket: "Kriket",
};

interface StreamsResponse {
  streams: Record<string, MatchEvent[]>;
}

interface SourcesResponse {
  stream_key: string;
  sources: StreamSource[];
}

export async function fetchFromMirrors<T>(
  path: string,
  revalidateSeconds = 60
): Promise<{ data: T | null; mirror: string }> {
  for (const mirror of STREAMFREE_MIRRORS) {
    try {
      const res = await fetch(`${mirror}${path}`, {
        next: revalidateSeconds > 0 ? { revalidate: revalidateSeconds } : undefined,
        cache: revalidateSeconds === 0 ? "no-store" : undefined,
        signal: AbortSignal.timeout(4500),
        headers: {
          Accept: "application/json",
          "User-Agent": "kickTvStreams/2.0",
        },
      });
      if (!res.ok) continue;
      const data = (await res.json()) as T;
      return { data, mirror };
    } catch {
      // Try next mirror
    }
  }
  return { data: null, mirror: STREAMFREE_MIRRORS[0] };
}

interface V1StreamsResponse {
  count?: number;
  streams: MatchEvent[];
}

export async function fetchAllMatches(): Promise<MatchEvent[]> {
  const [groupedRes, v1Res] = await Promise.all([
    fetchFromMirrors<StreamsResponse>("/streams", 30),
    fetchFromMirrors<V1StreamsResponse>("/api/v1/streams", 30),
  ]);

  const byKey = new Map<string, MatchEvent>();

  if (groupedRes.data?.streams) {
    for (const [category, items] of Object.entries(groupedRes.data.streams)) {
      if (Array.isArray(items)) {
        for (const item of items) {
          byKey.set(item.stream_key || item.id, { ...item, category });
        }
      }
    }
  }

  if (v1Res.data?.streams && Array.isArray(v1Res.data.streams)) {
    const activeMirror = v1Res.mirror || groupedRes.mirror;
    for (const item of v1Res.data.streams) {
      const key = item.stream_key || item.id;
      const existing = byKey.get(key);
      const normalizedIframe = item.iframe
        ? rewriteMirrorUrl(item.iframe, activeMirror)
        : existing?.iframe;
      const normalizedSources = Array.isArray(item.additional_sources)
        ? item.additional_sources.map((s) => ({
            ...s,
            url: rewriteMirrorUrl(s.url, activeMirror),
          }))
        : existing?.additional_sources;

      if (existing) {
        byKey.set(key, {
          ...existing,
          viewers: item.viewers ?? existing.viewers,
          iframe: normalizedIframe,
          additional_sources: normalizedSources,
        });
      } else {
        byKey.set(key, {
          ...item,
          id: item.id || item.stream_key,
          iframe: normalizedIframe,
          additional_sources: normalizedSources,
        });
      }
    }
  }

  return Array.from(byKey.values());
}

export async function fetchMatchById(
  id: string
): Promise<MatchEvent | null> {
  const all = await fetchAllMatches();
  return all.find((m) => m.id === id || m.stream_key === id) || null;
}

export async function fetchMatchSources(
  streamKey: string
): Promise<{ sources: StreamSource[]; activeMirror: string }> {
  const { data, mirror } = await fetchFromMirrors<SourcesResponse>(
    `/api/v1/sources/${encodeURIComponent(streamKey)}`,
    0
  );
  if (data?.sources && Array.isArray(data.sources) && data.sources.length > 0) {
    return {
      sources: data.sources.map((s) => ({
        ...s,
        url: rewriteMirrorUrl(s.url, mirror),
      })),
      activeMirror: mirror,
    };
  }
  return { sources: [], activeMirror: mirror };
}

export function rewriteMirrorUrl(rawUrl: string, targetMirror: string): string {
  try {
    const parsed = new URL(rawUrl);
    const target = new URL(targetMirror);
    const isKnownMirror = STREAMFREE_MIRRORS.some((m) =>
      new URL(m).hostname === parsed.hostname
    );
    if (isKnownMirror) {
      parsed.protocol = target.protocol;
      parsed.host = target.host;
      return parsed.toString();
    }
    return rawUrl;
  } catch {
    if (rawUrl.startsWith("/")) {
      return `${targetMirror}${rawUrl}`;
    }
    return rawUrl;
  }
}

export function getProxyImageUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  if (rawUrl.startsWith("https://a.espncdn.com") || rawUrl.startsWith("https://espncdn.com")) {
    return rawUrl;
  }
  return `/api/proxy-image?url=${encodeURIComponent(rawUrl)}`;
}

export function isChannelEvent(match: MatchEvent): boolean {
  const hasVsDelimiter = [" vs ", " v ", " VS ", " Vs "].some((d) =>
    match.name?.includes(d)
  );
  if (hasVsDelimiter) return false;
  if (match.team1?.name && match.team2?.name) return false;
  return true;
}

export function getMatchStatus(
  match: MatchEvent
): "live" | "upcoming" | "finished" {
  // 24/7 TV channels (e.g. Sky Sports F1, Willow, RedZone) are always live
  if (isChannelEvent(match)) {
    return "live";
  }

  // If upstream API explicitly flags any source as live, treat the match as live
  if (match.additional_sources?.some((s) => s.live === true)) {
    return "live";
  }

  const now = Math.floor(Date.now() / 1000);
  const matchTime = match.match_timestamp;
  const nineMinutes = 9 * 60;
  const threeHours = 3 * 60 * 60;

  if (now >= matchTime - nineMinutes && now <= matchTime + threeHours) {
    return "live";
  }
  if (now < matchTime - nineMinutes) {
    return "upcoming";
  }
  return "finished";
}

export function formatMatchTime(timestamp: number): string {
  const date = new Date(timestamp * 1000);

  const timeStr = date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  });

  const getJakartaDateString = (d: Date) =>
    d.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" });

  const todayStr = getJakartaDateString(new Date());
  const matchDateStr = getJakartaDateString(date);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = getJakartaDateString(tomorrow);

  if (matchDateStr === todayStr) {
    return `Hari ini, ${timeStr} WIB`;
  }
  if (matchDateStr === tomorrowStr) {
    return `Besok, ${timeStr} WIB`;
  }

  const dateStr = date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Jakarta",
  });

  return `${dateStr}, ${timeStr} WIB`;
}

export function parseTeams(name?: string): { home: string; away: string } {
  if (!name) return { home: "TBD", away: "" };
  const delimiters = [" vs ", " v ", " VS ", " Vs "];
  for (const d of delimiters) {
    if (name.includes(d)) {
      const parts = name.split(d);
      return {
        home: parts[0]?.trim() || "TBD",
        away: parts.slice(1).join(d).trim() || "TBD",
      };
    }
  }
  return { home: name, away: "" };
}

export function getTeamNames(match: MatchEvent): { home: string; away: string } {
  if (match.team1?.name && match.team2?.name) {
    return { home: match.team1.name, away: match.team2.name };
  }
  if (match.team1?.name) {
    return { home: match.team1.name, away: "" };
  }
  return parseTeams(match.name);
}

export function getCategoryDisplayName(category: string): string {
  const cap = category.charAt(0).toUpperCase() + category.slice(1);
  return CATEGORY_LABELS_ID[cap] || cap;
}
