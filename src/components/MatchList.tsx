"use client";

import { useState, useMemo, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  type MatchEvent,
  type SportCategory,
  getMatchStatus,
  isChannelEvent,
  SPORT_CATEGORIES,
  getCategoryDisplayName,
} from "@/lib/api";
import SportTabs from "@/components/SportTabs";
import MatchCard from "@/components/MatchCard";
import AdBanner from "@/components/AdBanner";
import { Tv, ChevronDown, ChevronUp } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface MatchListProps {
  matches: MatchEvent[];
}

function MatchListContent({ matches }: MatchListProps) {
  const [activeCategory, setActiveCategory] = useState<SportCategory>("All");
  const [showFinished, setShowFinished] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    counts["All"] = matches.length;
    for (const cat of SPORT_CATEGORIES) {
      if (cat === "All") continue;
      counts[cat] = matches.filter(
        (m) => m.category?.toLowerCase() === cat.toLowerCase()
      ).length;
    }
    return counts;
  }, [matches]);

  const filtered = useMemo(() => {
    let list = matches;

    if (activeCategory !== "All") {
      list = list.filter(
        (m) => m.category?.toLowerCase() === activeCategory.toLowerCase()
      );
    }

    if (query.trim()) {
      const lowerQuery = query.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(lowerQuery) ||
          m.league?.toLowerCase().includes(lowerQuery) ||
          m.category.toLowerCase().includes(lowerQuery)
      );
    }

    return [...list].sort((a, b) => {
      const statusOrder = { live: 0, upcoming: 1, finished: 2 };
      const sa = statusOrder[getMatchStatus(a)];
      const sb = statusOrder[getMatchStatus(b)];
      if (sa !== sb) return sa - sb;
      return a.match_timestamp - b.match_timestamp;
    });
  }, [matches, activeCategory, query]);

  const channelMatches = filtered.filter((m) => isChannelEvent(m));
  const liveMatches = filtered.filter(
    (m) => !isChannelEvent(m) && getMatchStatus(m) === "live"
  );
  const upcomingMatches = filtered.filter(
    (m) => !isChannelEvent(m) && getMatchStatus(m) === "upcoming"
  );
  const finishedMatches = filtered.filter(
    (m) => !isChannelEvent(m) && getMatchStatus(m) === "finished"
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".match-card-editorial");
        if (cards.length === 0) return;

        gsap.from(cards.slice(0, 12), {
          y: 20,
          opacity: 0,
          duration: 0.45,
          stagger: 0.04,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 85%",
            once: true,
          },
        });
      });
    },
    { scope: containerRef, dependencies: [activeCategory, query] }
  );

  return (
    <div ref={containerRef}>
      <SportTabs
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        counts={categoryCounts}
      />

      {/* Live Now Section */}
      <div className="section-header" id="live-section">
        <h2 className="section-title">
          <span className="hero-live-dot" />
          Sedang Berlangsung
        </h2>
        <span className="section-count">{liveMatches.length} Siaran</span>
      </div>

      <div className="match-grid">
        {liveMatches.length > 0 ? (
          liveMatches.map((match, i) => (
            <MatchCard key={`live-${match.id}`} match={match} index={i} />
          ))
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Tv size={22} />
            </div>
            <h3>Belum Ada Pertandingan Live Saat Ini</h3>
            <p>
              Pertandingan berikutnya akan otomatis berstatus LIVE 9 menit
              sebelum kick-off. Cek daftar jadwal di bawah ini.
            </p>
          </div>
        )}
      </div>

      {/* In-Feed High-Viewability Native Ad */}
      <div className="ad-slot-clean">
        <AdBanner placement="TopNative" />
      </div>

      {/* Upcoming Schedule Section */}
      {upcomingMatches.length > 0 && (
        <>
          <div className="section-header" id="schedule-section">
            <h2 className="section-title">
              {query
                ? `Hasil Pencarian "${query}"`
                : activeCategory === "All"
                ? "Jadwal Mendatang"
                : `Jadwal ${getCategoryDisplayName(activeCategory)}`}
            </h2>
            <span className="section-count">
              {upcomingMatches.length} Pertandingan
            </span>
          </div>
          <div className="match-grid">
            {upcomingMatches.map((match, i) => (
              <MatchCard key={`upcoming-${match.id}`} match={match} index={i} />
            ))}
          </div>
        </>
      )}

      {/* Channel TV 24/7 Section */}
      {channelMatches.length > 0 && (
        <>
          <div className="section-header" id="channels-section">
            <h2 className="section-title">Channel TV Olahraga 24/7</h2>
            <span className="section-count">{channelMatches.length} Channel</span>
          </div>
          <div className="match-grid">
            {channelMatches.map((match, i) => (
              <MatchCard key={`ch-${match.id}`} match={match} index={i} />
            ))}
          </div>
        </>
      )}

      {/* Finished Matches (Collapsible, no replay) */}
      {finishedMatches.length > 0 && (
        <>
          <div className="section-header" id="finished-section">
            <h2 className="section-title">Pertandingan Selesai</h2>
            <button
              type="button"
              onClick={() => setShowFinished((prev) => !prev)}
              className="source-btn"
            >
              {showFinished ? (
                <>
                  Sembunyikan ({finishedMatches.length})
                  <ChevronUp size={15} />
                </>
              ) : (
                <>
                  Tampilkan ({finishedMatches.length})
                  <ChevronDown size={15} />
                </>
              )}
            </button>
          </div>

          {(showFinished || (liveMatches.length === 0 && upcomingMatches.length === 0 && channelMatches.length === 0)) && (
            <div className="match-grid">
              {finishedMatches.map((match, i) => (
                <MatchCard key={`finished-${match.id}`} match={match} index={i} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function MatchList({ matches }: MatchListProps) {
  return (
    <Suspense
      fallback={
        <div className="match-grid" style={{ marginTop: 24 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton skeleton-line" style={{ width: "40%" }} />
              <div style={{ height: 18 }} />
              <div className="skeleton skeleton-line" style={{ width: "80%" }} />
            </div>
          ))}
        </div>
      }
    >
      <MatchListContent matches={matches} />
    </Suspense>
  );
}
