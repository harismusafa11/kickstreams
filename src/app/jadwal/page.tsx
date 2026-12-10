import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScheduleBoard from "@/components/ScheduleBoard";
import { fetchAllMatches, getMatchStatus } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jadwal Pertandingan Olahraga Hari Ini & Besok",
  description:
    "Jadwal lengkap siaran langsung sepak bola, NBA, UFC, Formula 1, MotoGP, tenis, dan olahraga lainnya dalam waktu Indonesia (WIB).",
};

export default async function JadwalPage() {
  const allMatches = await fetchAllMatches();
  const liveCount = allMatches.filter((m) => getMatchStatus(m) === "live").length;
  const upcomingCount = allMatches.filter(
    (m) => getMatchStatus(m) === "upcoming"
  ).length;

  return (
    <div className="page-wrapper">
      <Navbar />

      <main className="container-editorial" style={{ paddingTop: 32, paddingBottom: 56 }}>
        <header
          style={{
            marginBottom: 24,
            borderBottom: "1px solid var(--border-subtle)",
            paddingBottom: 20,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2rem, 4vw, 3rem)",
                fontWeight: 800,
                textTransform: "uppercase",
                marginBottom: 6,
              }}
            >
              Jadwal Siaran Langsung (WIB)
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: 15, maxWidth: 640 }}>
              Seluruh jadwal pertandingan otomatis dikonversi ke Waktu Indonesia
              Barat (WIB) dan diperbarui setiap menit.
            </p>
          </div>

          <div style={{ display: "flex", gap: 12, fontSize: 13 }}>
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-strong)",
                borderRadius: "var(--radius-sm)",
                padding: "8px 14px",
              }}
            >
              <span style={{ color: "var(--text-secondary)", marginRight: 6 }}>Live:</span>
              <strong style={{ color: "var(--accent-crimson)" }}>{liveCount}</strong>
            </div>
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-strong)",
                borderRadius: "var(--radius-sm)",
                padding: "8px 14px",
              }}
            >
              <span style={{ color: "var(--text-secondary)", marginRight: 6 }}>Mendatang:</span>
              <strong>{upcomingCount}</strong>
            </div>
          </div>
        </header>

        <ScheduleBoard matches={allMatches} />
      </main>

      <Footer />
    </div>
  );
}
