import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer" id="footer">
      <div className="footer-inner">
        <div>
          <Image
            src="/log0.webp"
            alt="kickTvStreams"
            width={120}
            height={38}
            style={{ height: 34, width: "auto", marginBottom: 12 }}
          />
          <p
            style={{
              fontSize: 13.5,
              color: "var(--text-secondary)",
              lineHeight: 1.65,
              maxWidth: 360,
              marginBottom: 14,
            }}
          >
            kickTvStreams adalah portal siaran langsung olahraga gratis dengan
            dukungan multi-mirror dan jalur anti-blokir untuk penonton di
            Indonesia.
          </p>
          <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
            &copy; {currentYear} kickTvStreams. Seluruh hak cipta dilindungi.
          </p>
        </div>

        <div>
          <h4
            style={{
              fontSize: 13,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: 12,
              color: "var(--text-primary)",
            }}
          >
            Kategori Populer
          </h4>
          <ul
            style={{
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              fontSize: 13.5,
            }}
          >
            <li>
              <Link href="/kategori/soccer" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
                Streaming Sepak Bola
              </Link>
            </li>
            <li>
              <Link href="/kategori/basketball" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
                Streaming Basket NBA
              </Link>
            </li>
            <li>
              <Link href="/kategori/combat" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
                UFC &amp; Tinju Dunia
              </Link>
            </li>
            <li>
              <Link href="/kategori/racing" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
                Formula 1 &amp; MotoGP
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4
            style={{
              fontSize: 13,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: 12,
              color: "var(--text-primary)",
            }}
          >
            Informasi &amp; Komunitas
          </h4>
          <ul
            style={{
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              fontSize: 13.5,
            }}
          >
            <li>
              <Link href="/jadwal" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
                Jadwal Pertandingan
              </Link>
            </li>
            <li>
              <a
                href="https://discord.gg/XkkAQ2PEDz"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--text-secondary)", textDecoration: "none" }}
              >
                Komunitas Discord
              </a>
            </li>
            <li>
              <Link href="/dmca" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
                Kebijakan DMCA
              </Link>
            </li>
            <li>
              <Link href="/contact" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
                Hubungi Kami
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
