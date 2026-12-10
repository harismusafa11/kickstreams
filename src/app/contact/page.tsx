import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { MessageSquare, Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "Hubungi Kami",
  description:
    "Hubungi tim kickTvStreams untuk laporan kendala siaran, kerja sama, atau pertanyaan DMCA.",
};

export default function ContactPage() {
  return (
    <div className="page-wrapper">
      <Navbar />
      <main
        className="container-editorial"
        style={{ paddingTop: 40, paddingBottom: 56, maxWidth: 820 }}
      >
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "2.4rem",
            fontWeight: 800,
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          Hubungi Kami
        </h1>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: 15,
            lineHeight: 1.7,
            marginBottom: 28,
          }}
        >
          Jika Anda mengalami kendala pemutaran stream, ingin melaporkan tautan
          yang mati, atau mengajukan permohonan terkait hak cipta, silakan
          hubungi kami melalui kanal resmi berikut:
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 16,
          }}
        >
          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-strong)",
              borderRadius: "var(--radius-md)",
              padding: 24,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <MessageSquare size={18} color="var(--accent-crimson)" />
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>Komunitas Discord</h2>
            </div>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 16 }}>
              Respon tercepat untuk request pertandingan dan laporan link error.
            </p>
            <a
              href="https://discord.gg/XkkAQ2PEDz"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ minHeight: 40 }}
            >
              Gabung Discord
            </a>
          </div>

          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-strong)",
              borderRadius: "var(--radius-md)",
              padding: 24,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <Mail size={18} color="var(--accent-crimson)" />
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>Email Resmi</h2>
            </div>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 16 }}>
              Untuk keperluan kemitraan iklan atau pemberitahuan DMCA resmi.
            </p>
            <a
              href="mailto:admin@kicktvstreams.my.id"
              className="btn-secondary"
              style={{ minHeight: 40 }}
            >
              admin@kicktvstreams.my.id
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
