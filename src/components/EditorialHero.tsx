"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Play, Calendar, Radio } from "lucide-react";
import {
  type MatchEvent,
  getTeamNames,
  formatMatchTime,
  getCategoryDisplayName,
  getProxyImageUrl,
} from "@/lib/api";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface EditorialHeroProps {
  liveCount: number;
  upcomingCount: number;
  featuredMatch?: MatchEvent | null;
  hasForegroundImage?: boolean;
}

export default function EditorialHero({
  liveCount,
  upcomingCount,
  featuredMatch,
  hasForegroundImage = false,
}: EditorialHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const midgroundRef = useRef<HTMLDivElement>(null);
  const foregroundImgRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Entrance animation on all screen sizes
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (copyRef.current) {
          gsap.from(copyRef.current.children, {
            y: 26,
            opacity: 0,
            duration: 0.75,
            stagger: 0.09,
            ease: "power3.out",
            clearProps: "transform",
          });
        }
        if (cardRef.current) {
          gsap.from(cardRef.current, {
            y: 32,
            opacity: 0,
            duration: 0.8,
            delay: 0.2,
            ease: "power3.out",
            clearProps: "transform",
          });
        }
      });

      // Smooth unpinned multi-layer parallax choreography on desktop (never covers schedule below)
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: heroRef.current,
              start: "top 68px",
              end: "bottom top",
              scrub: 0.5,
            },
          });

          if (backdropRef.current) {
            tl.fromTo(
              backdropRef.current,
              { scale: 1.12, yPercent: -4 },
              { scale: 1.0, yPercent: 18, ease: "none" },
              0
            );
          }

          if (midgroundRef.current) {
            tl.fromTo(
              midgroundRef.current,
              { xPercent: -4, yPercent: 0, opacity: 0.45 },
              { xPercent: 6, yPercent: -16, opacity: 0.85, ease: "none" },
              0
            );
          }

          if (foregroundImgRef.current) {
            tl.fromTo(
              foregroundImgRef.current,
              { yPercent: 6, scale: 0.98 },
              { yPercent: -20, scale: 1.12, ease: "none" },
              0
            );
          }

          if (cardRef.current) {
            tl.to(
              cardRef.current,
              { yPercent: -12, ease: "none" },
              0
            );
          }

          if (copyRef.current) {
            tl.to(
              copyRef.current,
              { yPercent: -8, ease: "none" },
              0
            );
          }
        }
      );

      // Lightweight unpinned parallax on mobile/tablet
      mm.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          if (backdropRef.current) {
            gsap.to(backdropRef.current, {
              yPercent: 16,
              ease: "none",
              scrollTrigger: {
                trigger: heroRef.current,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            });
          }
        }
      );
    },
    { scope: heroRef }
  );

  const featuredTeams = featuredMatch ? getTeamNames(featuredMatch) : null;

  return (
    <section className="editorial-hero" id="hero" ref={heroRef}>
      {/* Layer 1 & 2: Stadium Backdrop + Architectural Pitch Midground */}
      <div className="hero-parallax-stage" aria-hidden="true">
        <div ref={backdropRef} className="hero-layer hero-layer-backdrop">
          <img
            src="/images/hero/stadium-backdrop.jpg"
            alt=""
            className="hero-layer-img"
          />
        </div>

        <div ref={midgroundRef} className="hero-layer hero-layer-midground">
          <svg
            viewBox="0 0 800 500"
            fill="none"
            className="hero-pitch-svg"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M60 460 L220 120 L760 120 L790 460 Z"
              stroke="#F4F1EA"
              strokeWidth="1.8"
              strokeOpacity="0.4"
            />
            <line
              x1="440"
              y1="120"
              x2="420"
              y2="460"
              stroke="#F4F1EA"
              strokeWidth="1.4"
              strokeOpacity="0.32"
            />
            <ellipse
              cx="430"
              cy="285"
              rx="85"
              ry="42"
              stroke="#F4F1EA"
              strokeWidth="1.4"
              strokeOpacity="0.32"
            />
            <path
              d="M640 210 L772 210 L784 360 L632 360 Z"
              stroke="#1B8A5A"
              strokeWidth="2"
              strokeOpacity="0.65"
            />
          </svg>
        </div>
      </div>

      {/* Left-focused directional scrim so right stadium & foreground stay crisp */}
      <div className="hero-scrim" aria-hidden="true" />

      {/* Layer 3: Foreground Action Layer ABOVE the scrim for dramatic depth */}
      {hasForegroundImage && (
        <div
          ref={foregroundImgRef}
          className="hero-foreground-visual"
          aria-hidden="true"
        >
          <img
            src="/images/hero/athlete-foreground.jpg"
            alt=""
            className="hero-foreground-img"
          />
        </div>
      )}

      <div className="hero-content">
        <div ref={copyRef}>
          <div className="hero-kicker">
            {liveCount > 0 ? (
              <>
                <span className="hero-live-dot" />
                <span>{liveCount} Siaran Sedang Berlangsung</span>
              </>
            ) : (
              <span>{upcomingCount} Jadwal Pertandingan Tersedia</span>
            )}
          </div>

          <h1 className="hero-title">
            Siaran Langsung Olahraga <span>Tanpa Batas</span>
          </h1>

          <p className="hero-subtitle">
            Tonton pertandingan sepak bola, basket NBA, UFC, Formula 1, dan
            MotoGP dalam kualitas HD. Tanpa VPN, akses multi-mirror langsung
            dari Indonesia, lengkap dengan live chat penonton.
          </p>

          <div className="hero-actions">
            <a href="#live-section" className="btn-primary">
              <Play size={16} />
              Tonton Sekarang
            </a>
            <Link href="/jadwal" className="btn-secondary">
              <Calendar size={16} />
              Jadwal Lengkap
            </Link>
          </div>
        </div>

        {/* Right Foreground Editorial Matchday Card */}
        {featuredMatch && featuredTeams && (
          <div ref={cardRef} className="hero-foreground-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                paddingBottom: 12,
                marginBottom: 14,
                borderBottom: "1px solid var(--border-subtle)",
              }}
            >
              <span className="mcb-badge-live">
                <Radio size={12} />
                Sorotan Utama
              </span>
              <span
                style={{
                  fontSize: 12,
                  color: "var(--text-secondary)",
                  fontWeight: 600,
                  textAlign: "right",
                }}
              >
                {featuredMatch.league ||
                  getCategoryDisplayName(featuredMatch.category)}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 12,
              }}
            >
              {getProxyImageUrl(featuredMatch.team1?.logo) && (
                <img
                  src={getProxyImageUrl(featuredMatch.team1?.logo)!}
                  alt={featuredTeams.home}
                  style={{ width: 36, height: 36, objectFit: "contain", flexShrink: 0 }}
                />
              )}
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  lineHeight: 1.3,
                  color: "var(--text-primary)",
                  flex: 1,
                }}
              >
                {featuredTeams.away
                  ? `${featuredTeams.home} vs ${featuredTeams.away}`
                  : featuredTeams.home}
              </div>
              {featuredTeams.away && getProxyImageUrl(featuredMatch.team2?.logo) && (
                <img
                  src={getProxyImageUrl(featuredMatch.team2?.logo)!}
                  alt={featuredTeams.away}
                  style={{ width: 36, height: 36, objectFit: "contain", flexShrink: 0 }}
                />
              )}
            </div>

            <div
              style={{
                fontSize: 13,
                color: "var(--text-secondary)",
                marginBottom: 16,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {formatMatchTime(featuredMatch.match_timestamp)}
            </div>

            <Link
              href={`/watch/${featuredMatch.stream_key}`}
              className="btn-primary"
              style={{ width: "100%" }}
            >
              <Play size={15} />
              Buka Siaran
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
