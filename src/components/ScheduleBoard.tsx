"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  type MatchEvent,
  type SportCategory,
  SPORT_CATEGORIES,
  CATEGORY_LABELS_ID,
  getMatchStatus,
  getTeamNames,
  getCategoryDisplayName,
  getProxyImageUrl,
  isChannelEvent,
} from "@/lib/api";
import { Search, Tv, Users, Play, Calendar } from "lucide-react";

interface ScheduleBoardProps {
  matches: MatchEvent[];
}

type DayFilter = "all" | "today" | "tomorrow" | "later";

function getJakartaDateKey(timestampSec: number): string {
  return new Date(timestampSec * 1000).toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });
}

function getJakartaTime(timestampSec: number): string {
  return (
    new Date(timestampSec * 1000).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    }) + " WIB"
  );
}

function getJakartaDayHeading(dateKey: string, todayKey: string, tomorrowKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const formatted = dt.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Jakarta",
  });

  if (dateKey === todayKey) return `Hari Ini | ${formatted}`;
  if (dateKey === tomorrowKey) return `Besok | ${formatted}`;
  return formatted;
}

export default function ScheduleBoard({ matches }: ScheduleBoardProps) {
  const [dayFilter, setDayFilter] = useState<DayFilter>("all");
  const [category, setCategory] = useState<SportCategory>("All");
  const [search, setSearch] = useState("");

  const now = new Date();
  const todayKey = now.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const tomorrowDate = new Date(now.getTime() + 86400000);
  const tomorrowKey = tomorrowDate.toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });

  const filtered = useMemo(() => {
    return matches
      .filter((m) => {
        if (category !== "All" && m.category?.toLowerCase() !== category.toLowerCase()) {
          return false;
        }
        if (search.trim()) {
          const q = search.toLowerCase();
          const matchHit =
            m.name.toLowerCase().includes(q) ||
            m.league?.toLowerCase().includes(q) ||
            m.category.toLowerCase().includes(q);
          if (!matchHit) return false;
        }
        const key = getJakartaDateKey(m.match_timestamp);
        if (dayFilter === "today") return key === todayKey;
        if (dayFilter === "tomorrow") return key === tomorrowKey;
        if (dayFilter === "later") return key > tomorrowKey;
        return true;
      })
      .sort((a, b) => {
        const order = { live: 0, upcoming: 1, finished: 2 };
        const sa = order[getMatchStatus(a)];
        const sb = order[getMatchStatus(b)];
        if (sa !== sb) return sa - sb;
        return a.match_timestamp - b.match_timestamp;
      });
  }, [matches, category, search, dayFilter, todayKey, tomorrowKey]);

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, MatchEvent[]>();
    for (const m of filtered) {
      const key = getJakartaDateKey(m.match_timestamp);
      const list = groups.get(key) || [];
      list.push(m);
      groups.set(key, list);
    }
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  return (
    <div>
      {/* Controls Panel */}
      <div className="schedule-controls">
        <div className="schedule-top-row">
          <div className="schedule-day-tabs" role="tablist" aria-label="Filter Hari">
            {(
              [
                { id: "all", label: "Semua Jadwal" },
                { id: "today", label: "Hari Ini" },
                { id: "tomorrow", label: "Besok" },
                { id: "later", label: "Mendatang" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={dayFilter === tab.id}
                className={`sport-tab ${dayFilter === tab.id ? "active" : ""}`}
                onClick={() => setDayFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="navbar-search" style={{ width: 260 }}>
            <Search size={15} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Filter tim atau liga..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Filter jadwal pertandingan"
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
          {SPORT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`source-btn ${category === cat ? "active" : ""}`}
              onClick={() => setCategory(cat)}
              style={{ whiteSpace: "nowrap" }}
            >
              {CATEGORY_LABELS_ID[cat] || cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped Matchday Timeline */}
      {groupedByDate.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Calendar size={22} />
          </div>
          <h3>Tidak Ada Jadwal yang Cocok</h3>
          <p>
            Ubah filter hari, kategori olahraga, atau kata kunci pencarian untuk
            melihat pertandingan lainnya.
          </p>
        </div>
      ) : (
        groupedByDate.map(([dateKey, items]) => (
          <section key={dateKey} className="schedule-group">
            <div className="schedule-group-header">
              <h2 className="schedule-group-title">
                {getJakartaDayHeading(dateKey, todayKey, tomorrowKey)}
              </h2>
              <span className="section-count">{items.length} Siaran</span>
            </div>

            <div className="schedule-list">
              {items.map((match) => {
                const status = getMatchStatus(match);
                const isChannel = isChannelEvent(match);
                const { home, away } = getTeamNames(match);
                const homeLogo = getProxyImageUrl(match.team1?.logo);
                const awayLogo = getProxyImageUrl(match.team2?.logo);

                return (
                  <Link
                    key={match.id}
                    href={`/watch/${match.stream_key}`}
                    className="fixture-row"
                  >
                    <div className="fixture-time-col">
                      <span className="fixture-clock">
                        {isChannel ? "24/7" : getJakartaTime(match.match_timestamp)}
                      </span>
                      {isChannel ? (
                        <span className="mcb-badge-channel" style={{ width: "fit-content" }}>
                          <Tv size={11} /> CHANNEL
                        </span>
                      ) : status === "live" ? (
                        <span className="mcb-badge-live" style={{ width: "fit-content" }}>
                          LIVE
                        </span>
                      ) : status === "upcoming" ? (
                        <span className="mcb-badge-upcoming" style={{ width: "fit-content" }}>
                          TERJADWAL
                        </span>
                      ) : (
                        <span className="mcb-badge-upcoming" style={{ width: "fit-content" }}>
                          SELESAI
                        </span>
                      )}
                    </div>

                    <div className="fixture-match-col">
                      <div className="fixture-teams">
                        {homeLogo && (
                          <img src={homeLogo} alt={home} className="fixture-crest" />
                        )}
                        <span>{home}</span>
                        {away && (
                          <>
                            <span style={{ color: "var(--text-muted)", fontSize: 13 }}>vs</span>
                            {awayLogo && (
                              <img src={awayLogo} alt={away} className="fixture-crest" />
                            )}
                            <span>{away}</span>
                          </>
                        )}
                      </div>
                      <div className="fixture-meta">
                        <span>{match.league || getCategoryDisplayName(match.category)}</span>
                        <span>|</span>
                        <span>{getCategoryDisplayName(match.category)}</span>
                      </div>
                    </div>

                    <div className="fixture-cta-col">
                      {match.viewers !== undefined && match.viewers > 0 && (
                        <span className="mcb-viewers">
                          <Users size={13} />
                          {match.viewers}
                        </span>
                      )}
                      <span
                        className={status === "live" ? "btn-primary" : "btn-secondary"}
                        style={{ minHeight: 38, padding: "0 14px", fontSize: 13 }}
                      >
                        <Play size={13} />
                        {status === "live" ? "Tonton Live" : "Buka Stream"}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
