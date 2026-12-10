import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MatchCard from "@/components/MatchCard";
import {
  fetchAllMatches,
  getCategoryDisplayName,
  getMatchStatus,
  SPORT_CATEGORIES,
} from "@/lib/api";
import { Tv, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const label = getCategoryDisplayName(slug);

  return {
    title: `Live Streaming ${label} Gratis Hari Ini`,
    description: `Nonton siaran langsung ${label} gratis kualitas HD tanpa VPN. Jadwal lengkap, link streaming anti-blokir, dan live chat penonton di kickTvStreams.`,
  };
}

export default async function CategoryPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const normalized = slug.toLowerCase();
  const label = getCategoryDisplayName(slug);
  const allMatches = await fetchAllMatches();

  const matches = allMatches
    .filter((m) => m.category?.toLowerCase() === normalized)
    .sort((a, b) => {
      const order = { live: 0, upcoming: 1, finished: 2 };
      const diff = order[getMatchStatus(a)] - order[getMatchStatus(b)];
      return diff !== 0 ? diff : a.match_timestamp - b.match_timestamp;
    });

  return (
    <div className="page-wrapper">
      <Navbar />

      <main className="container-editorial" style={{ paddingTop: 32, paddingBottom: 48 }}>
        <Link href="/" className="back-link" style={{ marginBottom: 16 }}>
          <ArrowLeft size={16} />
          <span>Kembali ke Beranda</span>
        </Link>

        <header style={{ marginBottom: 28, borderBottom: "1px solid var(--border-subtle)", paddingBottom: 20 }}>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(2rem, 4vw, 3rem)",
              fontWeight: 800,
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            Live Streaming {label}
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 15, maxWidth: 680 }}>
            Daftar siaran langsung dan jadwal pertandingan {label} terbaru hari
            ini. Pilih pertandingan untuk menonton melalui multi-mirror tanpa VPN.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 18 }}>
            {SPORT_CATEGORIES.filter((c) => c !== "All").map((cat) => {
              const catSlug = cat.toLowerCase();
              const active = catSlug === normalized;
              return (
                <Link
                  key={cat}
                  href={`/kategori/${catSlug}`}
                  className={`sport-tab ${active ? "active" : ""}`}
                  style={{ textDecoration: "none" }}
                >
                  {getCategoryDisplayName(cat)}
                </Link>
              );
            })}
          </div>
        </header>

        <div className="match-grid" style={{ padding: 0 }}>
          {matches.length > 0 ? (
            matches.map((match, i) => (
              <MatchCard key={match.id} match={match} index={i} />
            ))
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Tv size={22} />
              </div>
              <h3>Belum Ada Jadwal {label} Saat Ini</h3>
              <p>
                Jadwal pertandingan diperbarui otomatis setiap menit. Silakan
                cek kategori olahraga lainnya.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
