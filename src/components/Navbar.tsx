"use client";

import { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Menu, X, Tv, Home, Calendar, Layers } from "lucide-react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

function SearchInput() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState("");

  useEffect(() => {
    setSearchValue(searchParams.get("q") || "");
  }, [searchParams]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchValue(val);
    if (val.trim()) {
      router.push(`/?q=${encodeURIComponent(val)}`);
    } else {
      router.push("/");
    }
  };

  return (
    <div className="navbar-search" id="search-bar">
      <Search size={15} color="var(--text-muted)" />
      <input
        type="text"
        placeholder="Cari tim atau liga..."
        value={searchValue}
        onChange={handleSearchChange}
        id="search-input"
        aria-label="Cari pertandingan"
      />
    </div>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar-inner">
        <Link href="/" className="navbar-brand" id="brand-link">
          <Image
            src="/log0.webp"
            alt="kickTvStreams"
            width={120}
            height={38}
            priority
            style={{ height: 34, width: "auto" }}
          />
        </Link>

        <ul className={`navbar-nav ${menuOpen ? "open" : ""}`} id="nav-menu">
          <li>
            <Link
              href="/"
              className={`nav-link ${pathname === "/" ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              <Home size={15} />
              Beranda
            </Link>
          </li>
          <li>
            <Link
              href="/#live-section"
              className="nav-link"
              onClick={() => setMenuOpen(false)}
            >
              <Tv size={15} />
              Live Sekarang
            </Link>
          </li>
          <li>
            <Link
              href="/jadwal"
              className={`nav-link ${pathname === "/jadwal" ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              <Calendar size={15} />
              Jadwal
            </Link>
          </li>
          <li>
            <Link
              href="/kategori/soccer"
              className={`nav-link ${pathname?.startsWith("/kategori") ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              <Layers size={15} />
              Sepak Bola
            </Link>
          </li>
        </ul>

        <div className="navbar-actions">
          <Suspense
            fallback={
              <div className="navbar-search" id="search-bar">
                <Search size={15} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Cari tim atau liga..."
                  id="search-input"
                  disabled
                />
              </div>
            }
          >
            <SearchInput />
          </Suspense>

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Buka menu navigasi"
            id="menu-toggle-btn"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </nav>
  );
}
