import Link from "next/link";
import { Tv, Users } from "lucide-react";
import {
  type MatchEvent,
  getMatchStatus,
  formatMatchTime,
  getTeamNames,
  getCategoryDisplayName,
  getProxyImageUrl,
  isChannelEvent,
} from "@/lib/api";

interface MatchCardProps {
  match: MatchEvent;
  index?: number;
}

function getUpcomingCountdown(timestamp: number): string {
  const diffMs = timestamp * 1000 - Date.now();
  if (diffMs <= 0) return "Segera";

  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) {
    return `${diffMins}m lagi`;
  }

  const diffHours = Math.floor(diffMs / 3600000);
  const remainingMins = Math.floor((diffMs % 3600000) / 60000);
  if (diffHours < 24) {
    return `${diffHours}j ${remainingMins}m`;
  }

  const diffDays = Math.floor(diffMs / 86400000);
  const remainingHours = Math.floor((diffMs % 86400000) / 3600000);
  return `${diffDays}h ${remainingHours}j`;
}

export default function MatchCard({ match }: MatchCardProps) {
  const status = getMatchStatus(match);
  const isChannel = isChannelEvent(match);
  const { home, away } = getTeamNames(match);

  const homeLogoUrl = getProxyImageUrl(match.team1?.logo);
  const awayLogoUrl = getProxyImageUrl(match.team2?.logo);

  const cardStateClass =
    status === "live"
      ? "is-live"
      : status === "upcoming"
      ? "is-upcoming"
      : "is-finished";

  return (
    <Link
      href={`/watch/${match.stream_key}`}
      className={`match-card-editorial ${cardStateClass}`}
      id={`match-${match.id}`}
    >
      <div className="mcb-top">
        {isChannel ? (
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span className="mcb-badge-live">
              <span className="mcb-live-dot" />
              LIVE
            </span>
            <span className="mcb-badge-channel">
              <Tv size={11} />
              24/7
            </span>
          </div>
        ) : status === "live" ? (
          <span className="mcb-badge-live">
            <span className="mcb-live-dot" />
            LIVE SEKARANG
          </span>
        ) : status === "upcoming" ? (
          <span className="mcb-badge-upcoming">
            {getUpcomingCountdown(match.match_timestamp)}
          </span>
        ) : (
          <span className="mcb-badge-upcoming">SELESAI</span>
        )}

        {match.viewers !== undefined && match.viewers > 0 ? (
          <div className="mcb-viewers">
            <Users size={12} />
            <span>{match.viewers}</span>
          </div>
        ) : (
          <span className="mcb-cat-tag">
            {getCategoryDisplayName(match.category)}
          </span>
        )}
      </div>

      <div className="mcb-body">

      {isChannel ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "8px 0 14px",
          }}
        >
          {homeLogoUrl ? (
            <img src={homeLogoUrl} alt={home} className="mcb-logo" />
          ) : (
            <div className="mcb-logo-fallback">
              <Tv size={20} />
            </div>
          )}
          <div>
            <h3 className="mcb-title" style={{ marginBottom: 4 }}>
              {match.name}
            </h3>
            <span style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
              Siaran TV Olahraga Langsung
            </span>
          </div>
        </div>
      ) : (
        <>
          <div className="mcb-logos">
            {homeLogoUrl ? (
              <img src={homeLogoUrl} alt={home} className="mcb-logo" />
            ) : (
              <div className="mcb-logo-fallback">
                {home.charAt(0).toUpperCase()}
              </div>
            )}

            <span className="mcb-vs">vs</span>

            {away && awayLogoUrl ? (
              <img src={awayLogoUrl} alt={away} className="mcb-logo" />
            ) : away ? (
              <div className="mcb-logo-fallback">
                {away.charAt(0).toUpperCase()}
              </div>
            ) : (
              <div className="mcb-logo-fallback">-</div>
            )}
          </div>

          <h3 className="mcb-title">
            {home} {away ? `vs ${away}` : ""}
          </h3>
        </>
      )}
      </div>

      <div className="mcb-footer-details">
        <span>{match.league || getCategoryDisplayName(match.category)}</span>
        <span className="mcb-time-text">
          {status === "live"
            ? "Tonton Live"
            : isChannel
            ? "Tersedia Sekarang"
            : formatMatchTime(match.match_timestamp)}
        </span>
      </div>
    </Link>
  );
}
