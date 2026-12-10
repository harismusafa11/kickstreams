import fs from "node:fs";
import path from "node:path";
import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import EditorialHero from "@/components/EditorialHero";
import MatchList from "@/components/MatchList";
import Footer from "@/components/Footer";
import AdBanner from "@/components/AdBanner";
import { fetchAllMatches, getMatchStatus } from "@/lib/api";

export const dynamic = "force-dynamic";

function MatchGridSkeleton() {
  return (
    <div className="match-grid" style={{ marginTop: 32 }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton skeleton-line" style={{ width: "38%" }} />
          <div style={{ height: 18 }} />
          <div className="skeleton skeleton-line" style={{ width: "85%" }} />
          <div style={{ height: 10 }} />
          <div className="skeleton skeleton-line" style={{ width: "60%" }} />
        </div>
      ))}
    </div>
  );
}

async function MatchContent() {
  const matches = await fetchAllMatches();
  const liveMatches = matches.filter((m) => getMatchStatus(m) === "live");
  const upcomingMatches = matches.filter((m) => getMatchStatus(m) === "upcoming");

  const featuredMatch =
    liveMatches[0] || upcomingMatches[0] || matches[0] || null;

  const hasForegroundImage = fs.existsSync(
    path.join(process.cwd(), "public", "images", "hero", "athlete-foreground.jpg")
  );

  return (
    <>
      <EditorialHero
        liveCount={liveMatches.length}
        upcomingCount={upcomingMatches.length}
        featuredMatch={featuredMatch}
        hasForegroundImage={hasForegroundImage}
      />

      <MatchList matches={matches} />

      <div className="ad-slot-clean">
        <AdBanner placement="BottomBanner" />
      </div>
    </>
  );
}

export default function HomePage() {
  return (
    <div className="page-wrapper">
      <Navbar />
      <Suspense fallback={<MatchGridSkeleton />}>
        <MatchContent />
      </Suspense>
      <Footer />
    </div>
  );
}
