"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import AdBanner from "@/components/AdBanner";
import MatchCard from "@/components/MatchCard";
import {
  ArrowLeft,
  Radio,
  Clock,
  MessageSquare,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  Send,
  Play,
  Users,
  Megaphone,
  User,
  CheckCircle,
  ShieldCheck,
  Maximize2,
  Minimize2,
  Share2,
  Copy,
  Check,
} from "lucide-react";
import {
  type MatchEvent,
  type StreamSource,
  getMatchStatus,
  formatMatchTime,
  getTeamNames,
  getCategoryDisplayName,
  getProxyImageUrl,
  rewriteMirrorUrl,
} from "@/lib/api";

interface PlayerViewProps {
  match: MatchEvent;
  relatedMatches?: MatchEvent[];
}

interface MessageData {
  id: string;
  content: string;
  createdAt: string;
  matchId: string;
  user: {
    username: string;
    role: string;
  };
}

interface Announcement {
  id: string;
  content: string;
  matchId: string;
  isActive: boolean;
}

type MirrorMode = "https://strmfree.pk" | "https://strmfree.st" | "proxy";

function buildInitialSources(match: MatchEvent): StreamSource[] {
  const isLive = getMatchStatus(match) === "live";
  const baseEmbedUrl = `https://strmfree.pk/embed/${match.category}/${match.stream_key}`;
  const list: StreamSource[] = [
    { quality: "Server 1", url: baseEmbedUrl, live: isLive },
  ];
  if (match.iframe && !list.some((x) => x.url === match.iframe)) {
    list.push({ quality: "FHD", url: match.iframe, live: isLive });
  }
  if (Array.isArray(match.additional_sources)) {
    for (const s of match.additional_sources) {
      if (!list.some((x) => x.url === s.url)) {
        list.push(s);
      }
    }
  }
  return list;
}

export default function PlayerView({ match, relatedMatches = [] }: PlayerViewProps) {
  const [chatOpen, setChatOpen] = useState(true);
  const [theaterMode, setTheaterMode] = useState(false);
  const [chatMessages, setChatMessages] = useState<MessageData[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [showReport, setShowReport] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  const [userId, setUserId] = useState("");
  const [username, setUsername] = useState("");
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [usernameInput, setUsernameInput] = useState("");

  const [wsStatus, setWsStatus] = useState<"connecting" | "connected" | "polling">("connecting");
  const [errorMsg, setErrorMsg] = useState("");
  const [wsViewers, setWsViewers] = useState<number>(0);

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [sources, setSources] = useState<StreamSource[]>(() => buildInitialSources(match));
  const [selectedSourceIdx, setSelectedSourceIdx] = useState<number>(0);
  const [mirrorMode, setMirrorMode] = useState<MirrorMode>("https://strmfree.pk");
  const [copiedLink, setCopiedLink] = useState(false);
  const [countdownText, setCountdownText] = useState("");

  const socketRef = useRef<WebSocket | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const status = getMatchStatus(match);
  const { home, away } = getTeamNames(match);
  const homeLogo = getProxyImageUrl(match.team1?.logo);
  const awayLogo = getProxyImageUrl(match.team2?.logo);

  const fallbackEmbed = `https://strmfree.pk/embed/${match.category}/${match.stream_key}${
    selectedSourceIdx > 0 ? `?server=${selectedSourceIdx + 1}` : ""
  }`;
  const rawSourceUrl = sources[selectedSourceIdx]?.url || fallbackEmbed;

  const streamUrl =
    mirrorMode === "proxy"
      ? `/api/embed-proxy?url=${encodeURIComponent(
          rewriteMirrorUrl(rawSourceUrl, "https://strmfree.pk")
        )}`
      : rewriteMirrorUrl(rawSourceUrl, mirrorMode);

  useEffect(() => {
    const storedUser = localStorage.getItem("kicktv_user");
    let userObj = storedUser ? JSON.parse(storedUser) : null;
    if (!userObj) {
      const newId = Math.random().toString(36).substring(2, 11);
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      userObj = { id: newId, username: `Penonton_${randomNum}` };
      localStorage.setItem("kicktv_user", JSON.stringify(userObj));
    }
    setUserId(userObj.id);
    setUsername(userObj.username);
    setUsernameInput(userObj.username);

    fetch(`/api/messages?matchId=global`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setChatMessages(data))
      .catch(() => {});

    fetch(`/api/announcements?matchId=${match.stream_key}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setAnnouncements(data))
      .catch(() => {});

    fetch(`/api/sources/${encodeURIComponent(match.stream_key)}`)
      .then((res) => (res.ok ? res.json() : { sources: [] }))
      .then((data) => {
        if (Array.isArray(data.sources) && data.sources.length > 0) {
          setSources((prev) => {
            const merged = [...prev];
            for (const s of data.sources as StreamSource[]) {
              if (!merged.some((x) => x.url === s.url)) {
                merged.push(s);
              }
            }
            return merged;
          });
        }
      })
      .catch(() => {});
  }, [match.stream_key]);

  useEffect(() => {
    if (wsStatus === "connected" || !match.stream_key) return;

    const interval = setInterval(() => {
      fetch(`/api/messages?matchId=global`)
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => setChatMessages(data))
        .catch(() => {});
    }, 3500);

    return () => clearInterval(interval);
  }, [wsStatus, match.stream_key]);

  useEffect(() => {
    if (!userId) return;

    let closedByCleanup = false;

    const connectWebSocket = () => {
      if (closedByCleanup) return;
      setWsStatus("connecting");
      const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${wsProtocol}//${window.location.host}/api/ws`;
      const ws = new WebSocket(wsUrl);
      socketRef.current = ws;

      ws.onopen = () => {
        setWsStatus("connected");
        setErrorMsg("");
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.event === "new_message") {
            const msg: MessageData = payload.data;
            if (msg.matchId === "global") {
              setChatMessages((prev) => [...prev, msg]);
            }
          } else if (payload.event === "viewer_count") {
            setWsViewers(payload.count);
          } else if (payload.event === "error") {
            setErrorMsg(payload.message);
            setTimeout(() => setErrorMsg(""), 4000);
          }
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onclose = () => setWsStatus("polling");
      ws.onerror = () => setWsStatus("polling");
    };

    connectWebSocket();

    return () => {
      closedByCleanup = true;
      if (socketRef.current) socketRef.current.close();
    };
  }, [userId]);

  useEffect(() => {
    if (chatEndRef.current?.parentElement) {
      const parent = chatEndRef.current.parentElement;
      parent.scrollTo({ top: parent.scrollHeight, behavior: "smooth" });
    }
  }, [chatMessages]);

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    const content = chatInput.trim();
    setChatInput("");

    const payload = { content, userId, username, matchId: "global" };

    if (socketRef.current && wsStatus === "connected") {
      socketRef.current.send(JSON.stringify(payload));
    } else {
      try {
        const res = await fetch("/api/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const newMsg: MessageData = await res.json();
          setChatMessages((prev) =>
            prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
          );
        } else {
          const data = await res.json();
          setErrorMsg(data.error || "Gagal mengirim pesan.");
          setTimeout(() => setErrorMsg(""), 4000);
        }
      } catch {
        setErrorMsg("Koneksi chat sedang sibuk.");
      }
    }
  };

  const handleSendReport = async () => {
    setIsSubmittingReport(true);
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId: match.stream_key,
          matchTitle: `${home}${away ? ` vs ${away}` : ""}`,
        }),
      });
      if (res.ok) {
        setReportSubmitted(true);
        setTimeout(() => {
          setShowReport(false);
          setReportSubmitted(false);
        }, 3000);
      }
    } finally {
      setIsSubmittingReport(false);
    }
  };

  useEffect(() => {
    if (status !== "upcoming") return;
    const updateCountdown = () => {
      const diff = match.match_timestamp - Math.floor(Date.now() / 1000);
      if (diff <= 0) {
        setCountdownText("Kick-off segera dimulai! Silakan muat ulang halaman.");
        return;
      }
      const d = Math.floor(diff / 86400);
      const h = Math.floor((diff % 86400) / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = diff % 60;
      const parts = [];
      if (d > 0) parts.push(`${d}h`);
      parts.push(`${String(h).padStart(2, "0")}j`);
      parts.push(`${String(m).padStart(2, "0")}m`);
      parts.push(`${String(s).padStart(2, "0")}d`);
      setCountdownText(parts.join(" : "));
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [status, match.match_timestamp]);

  const handleShareWhatsApp = () => {
    const shareUrl = window.location.href;
    const title = away ? `${home} vs ${away}` : home;
    const text = `Nonton Live Streaming ${title} gratis kualitas HD tanpa VPN di kickTvStreams: ${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const handleSaveUsername = () => {
    if (!usernameInput.trim()) return;
    const cleanUsername = usernameInput.trim();
    setUsername(cleanUsername);
    localStorage.setItem(
      "kicktv_user",
      JSON.stringify({ id: userId, username: cleanUsername })
    );
    setIsEditingUsername(false);
  };

  const sourceButtons =
    sources.length > 0
      ? sources.map((s, idx) => ({
          idx,
          label: `${s.quality || `Server ${idx + 1}`}${s.live ? " (Live)" : ""}`,
        }))
      : [
          { idx: 0, label: "Server 1" },
          { idx: 1, label: "Server 2" },
          { idx: 2, label: "Server 3" },
        ];

  return (
    <div className={`player-layout ${theaterMode ? "theater-mode" : ""}`}>
      <div className="player-main" style={{ width: theaterMode ? "100%" : undefined }}>
        <div className="player-topbar">
          <Link href="/" className="back-link">
            <ArrowLeft size={16} />
            <span>Kembali ke Beranda</span>
          </Link>

          <div className="player-match-info">
            <span className={`match-status ${status}`}>
              {status === "live"
                ? "LIVE"
                : status === "upcoming"
                ? "Akan Datang"
                : "Selesai"}
            </span>
            <span className="match-league-label">
              {match.league || getCategoryDisplayName(match.category)}
            </span>
            <button
              type="button"
              className="source-btn"
              style={{ minHeight: 32, padding: "0 10px", fontSize: 12 }}
              onClick={() => setTheaterMode((prev) => !prev)}
            >
              {theaterMode ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              {theaterMode ? "Mode Normal" : "Mode Bioskop"}
            </button>
          </div>
        </div>

        {/* Video Player */}
        <div className="player-container">
          <div className="player-embed">
            {status !== "upcoming" ? (
              <iframe
                key={streamUrl}
                src={streamUrl}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
                className="player-iframe"
                title={`${home}${away ? ` vs ${away}` : ""} Stream`}
              />
            ) : (
              <div className="player-placeholder">
                <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 18 }}>
                  {homeLogo && <img src={homeLogo} alt={home} style={{ width: 52, height: 52, objectFit: "contain" }} />}
                  {away && <span style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: "var(--text-muted)" }}>VS</span>}
                  {awayLogo && <img src={awayLogo} alt={away} style={{ width: 52, height: 52, objectFit: "contain" }} />}
                </div>
                <Play size={36} style={{ marginBottom: 10, color: "var(--accent-crimson)" }} />
                <h3 style={{ marginBottom: 6 }}>Siaran Belum Dimulai</h3>
                {countdownText && (
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 28,
                      fontWeight: 800,
                      fontVariantNumeric: "tabular-nums",
                      color: "var(--text-primary)",
                      margin: "6px 0",
                    }}
                  >
                    {countdownText}
                  </div>
                )}
                <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
                  Player akan otomatis menyala pada {formatMatchTime(match.match_timestamp)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Studio Control Bar */}
        {status !== "upcoming" && (
          <div className="player-studio-bar">
            <div className="player-actions-bar" style={{ marginTop: 0, alignItems: "center" }}>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: "var(--text-secondary)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  minWidth: 145,
                }}
              >
                <Radio size={14} /> Kualitas &amp; Server:
              </span>
              {sourceButtons.map((btn) => (
                <button
                  key={btn.idx}
                  type="button"
                  className={`source-btn ${selectedSourceIdx === btn.idx ? "active" : ""}`}
                  onClick={() => setSelectedSourceIdx(btn.idx)}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="player-actions-bar" style={{ marginTop: 0, alignItems: "center" }}>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: "var(--text-secondary)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  minWidth: 145,
                }}
              >
                <ShieldCheck size={14} /> Jalur Anti-Blokir:
              </span>
              <button
                type="button"
                className={`source-btn ${mirrorMode === "https://strmfree.pk" ? "active" : ""}`}
                onClick={() => setMirrorMode("https://strmfree.pk")}
              >
                Mirror 1
              </button>
              <button
                type="button"
                className={`source-btn ${mirrorMode === "https://strmfree.st" ? "active" : ""}`}
                onClick={() => setMirrorMode("https://strmfree.st")}
              >
                Mirror 2
              </button>
              <button
                type="button"
                className={`source-btn ${mirrorMode === "proxy" ? "active" : ""}`}
                onClick={() => setMirrorMode("proxy")}
              >
                Mode Proxy Indonesia
              </button>
            </div>
          </div>
        )}

        {/* Match Header & Actions */}
        <div className="player-details">
          <div className="player-title-row">
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              {homeLogo && (
                <img src={homeLogo} alt={home} style={{ width: 42, height: 42, objectFit: "contain" }} />
              )}
              <div>
                <h1 className="player-title">
                  {home}
                  {away ? ` vs ${away}` : ""}
                </h1>
                <div className="player-meta">
                  <span>
                    <Clock size={14} />
                    {formatMatchTime(match.match_timestamp)}
                  </span>
                  <span>{match.league || getCategoryDisplayName(match.category)}</span>
                  {match.viewers !== undefined && match.viewers > 0 && (
                    <span>
                      <Users size={14} />
                      {match.viewers} penonton
                    </span>
                  )}
                </div>
              </div>
              {awayLogo && (
                <img src={awayLogo} alt={away} style={{ width: 42, height: 42, objectFit: "contain" }} />
              )}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <button
                type="button"
                className="source-btn"
                onClick={handleShareWhatsApp}
              >
                <Share2 size={14} />
                Bagikan ke WhatsApp
              </button>
              <button
                type="button"
                className="source-btn"
                onClick={handleCopyLink}
              >
                {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                {copiedLink ? "Link Tersalin" : "Salin Link"}
              </button>
              <button
                type="button"
                className="source-btn"
                onClick={() => setShowReport(!showReport)}
                disabled={reportSubmitted}
              >
                <AlertTriangle size={14} />
                {reportSubmitted ? "Laporan Terkirim" : "Lapor Error"}
              </button>
              <button
                type="button"
                className="source-btn"
                onClick={() => setChatOpen(!chatOpen)}
              >
                <MessageSquare size={14} />
                {chatOpen ? "Tutup Chat" : "Buka Chat"}
                {chatOpen ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
              </button>
            </div>
          </div>

          {showReport && (
            <div
              style={{
                marginTop: 14,
                padding: 16,
                background: "var(--bg-surface)",
                border: "1px solid var(--border-strong)",
                borderRadius: "var(--radius-md)",
              }}
            >
              {reportSubmitted ? (
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#4ade80", fontSize: 14 }}>
                  <CheckCircle size={16} />
                  <span>Terima kasih! Laporan gangguan siaran sudah diteruskan ke moderator.</span>
                </div>
              ) : (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                  <p style={{ fontSize: 13.5, color: "var(--text-secondary)" }}>
                    Siaran macet atau tidak muncul? Coba ganti Mirror atau Mode Proxy Indonesia di atas, atau kirim laporan.
                  </p>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ minHeight: 38, padding: "0 16px" }}
                    onClick={handleSendReport}
                    disabled={isSubmittingReport}
                  >
                    {isSubmittingReport ? "Mengirim..." : "Kirim Laporan"}
                  </button>
                </div>
              )}
            </div>
          )}

          <div style={{ marginTop: 20 }}>
            <AdBanner placement="UnderPlayer" />
          </div>

          {/* SEO Match Guide Box */}
          <div
            style={{
              marginTop: 20,
              padding: "16px 18px",
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-md)",
              fontSize: 13.5,
              color: "var(--text-secondary)",
              lineHeight: 1.65,
            }}
          >
            <strong style={{ color: "var(--text-primary)", display: "block", marginBottom: 4 }}>
              Informasi Siaran Langsung {home}{away ? ` vs ${away}` : ""}
            </strong>
            Saksikan pertandingan {match.league || getCategoryDisplayName(match.category)} secara
            gratis di kickTvStreams pada {formatMatchTime(match.match_timestamp)}.
            Jika siaran terblokir oleh operator internet Anda, aktifkan tombol{" "}
            <strong style={{ color: "var(--text-primary)" }}>Mode Proxy Indonesia</strong> atau
            pindah ke Mirror 2 di atas player.
          </div>

          {/* Related Matches Strip */}
          {relatedMatches.length > 0 && (
            <div className="related-strip">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <h2
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 22,
                    fontWeight: 700,
                    textTransform: "uppercase",
                  }}
                >
                  Pertandingan Lainnya
                </h2>
                <Link
                  href="/jadwal"
                  style={{ fontSize: 13, color: "var(--text-secondary)", textDecoration: "none", fontWeight: 600 }}
                >
                  Lihat Semua Jadwal
                </Link>
              </div>
              <div className="related-grid">
                {relatedMatches.map((rm) => (
                  <MatchCard key={rm.id} match={rm} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Chat & Sidebar Ad Column */}
      {chatOpen && (
        <div className="chat-column">
          <aside className="chat-sidebar" aria-label="Live Chat">
            <div className="chat-header">
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 14 }}>
                <MessageSquare size={15} />
                <span>Live Chat</span>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "2px 8px",
                    borderRadius: 4,
                    background:
                      wsStatus === "connecting"
                        ? "rgba(217, 155, 38, 0.14)"
                        : "var(--accent-emerald-soft)",
                    fontSize: 11,
                    fontWeight: 600,
                    color:
                      wsStatus === "connecting"
                        ? "var(--accent-amber)"
                        : "#94d3b2",
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background:
                        wsStatus === "connecting"
                          ? "var(--accent-amber)"
                          : "var(--accent-emerald)",
                    }}
                  />
                  {wsStatus === "connecting" ? "Menghubungkan" : "Terhubung"}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12.5, color: "var(--text-secondary)" }}>
                <Users size={13} />
                <span>{wsViewers > 0 ? wsViewers : match.viewers || 0}</span>
              </div>
            </div>

            <div
              style={{
                padding: "8px 16px",
                borderBottom: "1px solid var(--border-subtle)",
                background: "var(--bg-canvas)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: 12.5,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-secondary)" }}>
                <User size={13} />
                {isEditingUsername ? (
                  <input
                    type="text"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    maxLength={20}
                    style={{
                      background: "var(--bg-surface)",
                      border: "1px solid var(--border-strong)",
                      borderRadius: 4,
                      padding: "3px 8px",
                      color: "var(--text-primary)",
                      fontSize: 12.5,
                      width: 130,
                    }}
                    onKeyDown={(e) => e.key === "Enter" && handleSaveUsername()}
                    autoFocus
                  />
                ) : (
                  <span>
                    Nama: <strong style={{ color: "var(--text-primary)" }}>{username}</strong>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => (isEditingUsername ? handleSaveUsername() : setIsEditingUsername(true))}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--accent-crimson)",
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                {isEditingUsername ? "Simpan" : "Ubah"}
              </button>
            </div>

            {announcements.length > 0 && (
              <div
                style={{
                  padding: "10px 16px",
                  background: "var(--accent-crimson-soft)",
                  borderBottom: "1px solid var(--border-subtle)",
                  fontSize: 12.5,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                }}
              >
                <Megaphone size={14} style={{ color: "var(--accent-crimson)", flexShrink: 0, marginTop: 2 }} />
                <div>
                  {announcements.map((ann) => (
                    <p key={ann.id}>{ann.content}</p>
                  ))}
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                style={{
                  padding: "8px 16px",
                  background: "var(--accent-crimson-soft)",
                  fontSize: 12.5,
                  color: "#fca5a5",
                  textAlign: "center",
                }}
              >
                {errorMsg}
              </div>
            )}

            <div className="chat-messages">
              {chatMessages.length === 0 ? (
                <div style={{ color: "var(--text-muted)", padding: 20, textAlign: "center", fontSize: 13, marginTop: 32 }}>
                  Belum ada pesan. Mulai obrolan pertandingan di sini.
                </div>
              ) : (
                chatMessages.map((msg) => (
                  <div key={msg.id} style={{ fontSize: 13.5, lineHeight: 1.45 }}>
                    <span
                      style={{
                        fontWeight: 700,
                        marginRight: 6,
                        color:
                          msg.user.role === "ADMIN"
                            ? "var(--accent-amber)"
                            : msg.user.role === "MODERATOR"
                            ? "#4ade80"
                            : "var(--text-primary)",
                      }}
                    >
                      {msg.user.username}:
                    </span>
                    <span style={{ color: "var(--text-secondary)" }}>{msg.content}</span>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="chat-input-area">
              <input
                type="text"
                placeholder="Ketik pesan..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                className="chat-input"
              />
              <button
                type="button"
                className="btn-primary"
                style={{ minHeight: 38, padding: "0 14px" }}
                onClick={handleSendMessage}
                disabled={!chatInput.trim()}
                aria-label="Kirim pesan"
              >
                <Send size={14} />
              </button>
            </div>
          </aside>

          <div style={{ marginTop: 16 }}>
            <AdBanner placement="Sidebar" />
          </div>
        </div>
      )}
    </div>
  );
}
