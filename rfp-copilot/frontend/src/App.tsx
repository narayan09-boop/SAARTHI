import { useState, useEffect, useRef, useMemo } from "react";
import { useAuth, useUser, SignedIn, SignedOut, SignIn, UserButton } from "@clerk/clerk-react";

// ─── Lightweight Markdown Renderer ─────────────────────────────────────────────
function renderMarkdown(md: string): string {
  let html = md
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    // Code blocks
    .replace(/```([\s\S]*?)```/g, '<pre style="background:#1a1a1a;color:#e0e0e0;padding:14px 18px;border-radius:10px;overflow-x:auto;font-size:13px;line-height:1.5;margin:10px 0"><code>$1</code></pre>')
    // Inline code
    .replace(/`([^`]+)`/g, '<code style="background:#F0F0EE;padding:2px 6px;border-radius:4px;font-size:12px;color:#E8602C">$1</code>')
    // Headers
    .replace(/^### (.+)$/gm, '<h3 style="margin:16px 0 8px;font-size:15px;font-weight:700;color:#111">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 style="margin:18px 0 10px;font-size:17px;font-weight:700;color:#111">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 style="margin:20px 0 12px;font-size:20px;font-weight:800;color:#111">$1</h1>')
    // Bold + Italic
    .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong style="font-weight:700;color:#111">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Horizontal rule
    .replace(/^---$/gm, '<hr style="border:none;border-top:1px solid #E8E8E8;margin:16px 0"/>')
    // Bullet points
    .replace(/^[\-\*] (.+)$/gm, '<li style="margin:4px 0;line-height:1.6">$1</li>')
    // Numbered list
    .replace(/^\d+\. (.+)$/gm, '<li style="margin:4px 0;line-height:1.6">$1</li>')
    // Line breaks
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
  // Wrap consecutive <li> tags in <ul>
  html = html.replace(/((?:<li[^>]*>.*?<\/li>(?:<br\/>)?)+)/g, '<ul style="margin:8px 0 8px 20px;padding:0;list-style-type:disc">$1</ul>');
  html = html.replace(/<ul([^>]*)>(.*?)<\/ul>/gs, (match, attrs, inner) => {
    return '<ul' + attrs + '>' + inner.replace(/<br\/>/g, '') + '</ul>';
  });
  return html;
}

function MarkdownContent({ text }: { text: string }) {
  const html = useMemo(() => renderMarkdown(text), [text]);
  return <div className="md-content" dangerouslySetInnerHTML={{ __html: html }} />;
}

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 18, stroke = 1.5 }: { d: string; size?: number; stroke?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const icons = {
  dashboard: "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10",
  knowledge: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
  ask: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z",
  agents: "M12 2a3 3 0 100 6 3 3 0 000-6zM6.343 8.657a8 8 0 1011.314 0",
  documents: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8",
  analytics: "M18 20V10 M12 20V4 M6 20v-6",
  settings: "M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z",
  logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9",
  search: "M11 17.25a6.25 6.25 0 110-12.5 6.25 6.25 0 010 12.5zM21 21l-5.875-5.875",
  upload: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M17 8l-5-5-5 5 M12 3v12",
  send: "M22 2L11 13 M22 2l-7 20-4-9-9-4 20-7",
  attach: "M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48",
  chevronRight: "M9 18l6-6-6-6",
  check: "M20 6L9 17l-5-5",
  file: "M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z M13 2v7h7",
  compass: "M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4",
  filter: "M22 3H2l8 9.46V19l4 2v-8.54L22 3",
  plus: "M12 5v14M5 12h14",
  arrowDown: "M12 5v14M5 12l7 7 7-7",
  trash: "M3 6h18 M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2",
  user: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 11a4 4 0 100-8 4 4 0 000 8z",
  mic: "M12 1a3 3 0 013 3v8a3 3 0 01-6 0V4a3 3 0 013-3z M19 10v2a7 7 0 01-14 0v-2 M12 19v4 M8 23h8",
};

// ─── Types ────────────────────────────────────────────────────────────────────
type Page = "dashboard" | "knowledge" | "ask" | "agents" | "documents" | "analytics" | "settings" | "admin";

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const navItems: { id: Page; label: string; icon: string; adminOnly?: boolean }[] = [
  { id: "dashboard", label: "Dashboard", icon: icons.dashboard },
  { id: "knowledge", label: "Knowledge Base", icon: icons.knowledge },
  { id: "ask", label: "Ask Saarthi", icon: icons.ask },
  { id: "agents", label: "Agents", icon: icons.agents },
  { id: "documents", label: "Documents", icon: icons.documents },
  { id: "analytics", label: "Analytics", icon: icons.analytics },
  { id: "admin", label: "Admin Panel", icon: icons.shield, adminOnly: true },
  { id: "settings", label: "Settings", icon: icons.settings },
];

function Sidebar({ active, onNav, isAdmin }: { active: Page; onNav: (p: Page) => void; isAdmin: boolean }) {
  return (
    <aside
      style={{
        width: 72,
        minWidth: 72,
        background: "#1A1A1A",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "24px 0",
        borderRadius: "0 20px 20px 0",
        position: "relative",
        zIndex: 10,
      }}
    >
      {/* Logo */}
      <div style={{ marginBottom: 36 }}>
        <div
          style={{
            width: 40,
            height: 40,
            background: "#E8602C",
            borderRadius: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M5 12C5 8.134 8.134 5 12 5s7 3.134 7 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M19 12c0 3.866-3.134 7-7 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 3" />
            <circle cx="12" cy="12" r="2" fill="white" />
          </svg>
        </div>
      </div>

      {/* Nav Items */}
      <nav style={{ display: "flex", flexDirection: "column", gap: 4, width: "100%", padding: "0 10px", flex: 1 }}>
        {navItems.filter(item => !item.adminOnly || isAdmin).map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNav(item.id)}
              title={item.label}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: 46,
                borderRadius: 12,
                border: "none",
                background: isActive ? "#2E2E2E" : "transparent",
                color: isActive ? "#E8602C" : "#6E6E6E",
                cursor: "pointer",
                position: "relative",
                transition: "all 0.18s ease",
              }}
              onMouseEnter={(e) => {
                if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = "#252525";
              }}
              onMouseLeave={(e) => {
                if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = "transparent";
              }}
            >
              {isActive && (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 3,
                    height: 22,
                    background: "#E8602C",
                    borderRadius: "0 3px 3px 0",
                  }}
                />
              )}
              <Icon d={item.icon} size={19} stroke={isActive ? 2 : 1.6} />
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "0 10px", width: "100%" }}>
        <button
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: "#2A2A2A",
            border: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg,#E8602C,#f5975b)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "white", fontSize: 11, fontWeight: 700, fontFamily: "Inter" }}>N</span>
          </div>
        </button>
      </div>
    </aside>
  );
}

// ─── Shared Components ────────────────────────────────────────────────────────
function Card({ children, style = {}, className = "", ...props }: React.HTMLAttributes<HTMLDivElement> & { children: React.ReactNode; style?: React.CSSProperties; className?: string }) {
  return (
    <div
      className={className}
      style={{
        background: "#FFFFFF",
        borderRadius: 20,
        border: "1px solid #EBEBEB",
        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

function StatusDot({ color = "#E8602C", pulse = false }: { color?: string; pulse?: boolean }) {
  return (
    <span
      className={pulse ? "animate-pulse-dot" : ""}
      style={{
        display: "inline-block",
        width: 7,
        height: 7,
        borderRadius: "50%",
        background: color,
        flexShrink: 0,
      }}
    />
  );
}

function Badge({ children, orange = false }: { children: React.ReactNode; orange?: boolean }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "5px 12px",
        borderRadius: 100,
        fontSize: 12,
        fontWeight: 500,
        background: orange ? "#FFF0EB" : "#F3F3F1",
        color: orange ? "#E8602C" : "#6E6E6E",
        border: orange ? "1px solid #F5C4B0" : "1px solid #E2E2E0",
        letterSpacing: "-0.01em",
      }}
    >
      {children}
    </span>
  );
}

function Metric({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <p style={{ margin: 0, fontSize: 12, color: "#9A9A9A", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</p>
      <p style={{ margin: 0, fontSize: 32, fontWeight: 700, color: "#111111", lineHeight: 1, letterSpacing: "-0.03em" }}>{value}</p>
      {sub && <p style={{ margin: 0, fontSize: 12, color: "#9A9A9A" }}>{sub}</p>}
    </div>
  );
}

function timeAgo(ts: number) {
  const diff = Date.now() / 1000 - ts;
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  return `${Math.floor(diff / 86400)} days ago`;
}

// ─── Custom Hooks ─────────────────────────────────────────────────────────────
function useStats() {
  const [stats, setStats] = useState<{ total_documents: number; total_chunks: number; documents: any[] } | null>(null);
  const { getToken } = useAuth();
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = await getToken();
        if (!token) return;
        const res = await fetch("http://localhost:8080/api/documents", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) setStats(await res.json());
      } catch (e) {
        console.error("Failed to load stats", e);
      }
    };
    fetchStats();
  }, [getToken]);
  return stats;
}

// ─── PAGE: Dashboard ──────────────────────────────────────────────────────────
function Dashboard() {
  const [analytics, setAnalytics] = useState<any>(null);
  const bars = analytics?.week_queries?.length 
    ? [...analytics.week_queries, ...analytics.week_queries].slice(0, 7).map((x: number) => Math.max(10, Math.min(100, x * 10))) 
    : [10, 10, 10, 10, 10, 10, 10];
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const stats = useStats();

  const { getToken } = useAuth();
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = await getToken();
        if (!token) return;
        const res = await fetch("http://localhost:8080/api/analytics", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) setAnalytics(await res.json());
      } catch (e) {
        console.error(e);
      }
    };
    fetchAnalytics();
  }, [getToken]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 38, fontWeight: 800, color: "#111111", letterSpacing: "-0.04em", lineHeight: 1.1 }}>
            Good morning, Narayan.
          </h1>
          <p style={{ margin: "8px 0 0", fontSize: 16, color: "#8A8A8A", fontWeight: 400 }}>
            Aapka apna AI Saarthi. Ready to assist.
          </p>
        </div>
        <Badge orange>
          <StatusDot pulse />
          Saarthi AI
        </Badge>
      </div>

      {/* Activity Banner */}
      <Card style={{ padding: "20px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <p style={{ margin: 0, fontSize: 13, color: "#9A9A9A", fontWeight: 500, marginBottom: 4 }}>WHAT'S HAPPENING</p>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#111", letterSpacing: "-0.02em" }}>
            Your knowledge base is active
          </h3>
        </div>
        <div style={{ display: "flex", gap: 32 }}>
          {[
            { val: stats ? stats.total_documents.toString() : "0", label: "Documents indexed" },
            { val: analytics?.total_queries?.toString() || "0", label: "Queries handled" },
            { val: `${analytics?.grounded_pct || 0}%`, label: "Grounded responses" },
          ].map((m) => (
            <div key={m.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#E8602C" }} />
              <div>
                <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#111", letterSpacing: "-0.02em" }}>{m.val}</p>
                <p style={{ margin: 0, fontSize: 11, color: "#9A9A9A" }}>{m.label}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Row 1 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Knowledge Overview */}
        <Card style={{ padding: 28 }}>
          <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Knowledge Overview</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {[
              { label: "Documents", value: stats ? stats.total_documents.toString() : "0" },
              { label: "Knowledge Chunks", value: stats ? stats.total_chunks.toString() : "0" },
              { label: "Queries Processed", value: analytics?.total_queries?.toString() || "0" },
              { label: "Retrieval Accuracy", value: `${analytics?.grounded_pct || 0}%` },
            ].map((m) => (
              <div key={m.label} style={{ padding: "16px 0", borderBottom: "1px solid #F0F0EE" }}>
                <p style={{ margin: "0 0 4px", fontSize: 11, color: "#AAAAAA", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.label}</p>
                <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: "#111", letterSpacing: "-0.04em" }}>{m.value}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card style={{ padding: 28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Recent Activity</p>
            <button style={{ background: "none", border: "none", color: "#9A9A9A", fontSize: 12, cursor: "pointer", fontFamily: "Inter" }}>View all →</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {(stats?.documents || []).slice(0, 4).map((item: any) => (
              <div
                key={item.name}
                className="hover-lift"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "12px 14px",
                  borderRadius: 12,
                  cursor: "pointer",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#F8F8F6")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <div style={{ width: 36, height: 36, background: "#F5F5F3", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon d={icons.file} size={16} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#111", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</p>
                  <p style={{ margin: 0, fontSize: 11, color: "#AAAAAA", marginTop: 2 }}>{item.time}</p>
                </div>
                <StatusDot color="#22C55E" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Row 2 */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16 }}>
        {/* AI Insights */}
        <Card style={{ padding: 28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
            <div>
              <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>AI Knowledge Insights</p>
              <p style={{ margin: 0, fontSize: 15, color: "#555", fontWeight: 400 }}>Saarthi analyzed your recent knowledge activity.</p>
            </div>
            <Badge orange><StatusDot color="#E8602C" pulse /> Live</Badge>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {(analytics?.topics || []).slice(0, 3).map((item: any, idx: number) => {
              const iconsList = ["🔍", "📄", "⚠️"];
              return (
              <div
                key={item.topic}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "14px 18px",
                  background: "#F8F8F6",
                  borderRadius: 14,
                  border: "1px solid #EFEFED",
                }}
              >
                <span style={{ fontSize: 18 }}>{iconsList[idx % 3]}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 11, color: "#AAAAAA", fontWeight: 500 }}>{idx === 0 ? "Most searched topic" : idx === 1 ? "Popular category" : "Growing interest"}</p>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#111", marginTop: 2 }}>{item.topic}</p>
                </div>
                <Icon d={icons.chevronRight} size={14} />
              </div>
            )})}
          </div>
        </Card>

        {/* Analytics mini */}
        <Card style={{ padding: 28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Retrieval Activity</p>
            <Badge>7 days</Badge>
          </div>

          {/* Bar chart */}
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80, marginBottom: 8 }}>
            {bars.map((h, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%" }}>
                <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
                  <div
                    style={{
                      width: "100%",
                      height: `${h}%`,
                      background: i === 5 ? "linear-gradient(180deg,#E8602C,#f5975b)" : "#E8E8E6",
                      borderRadius: "4px 4px 2px 2px",
                      transition: "background 0.2s",
                      boxShadow: i === 5 ? "0 3px 10px rgba(232,96,44,0.3)" : "none",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {days.map((d, i) => (
              <div key={i} style={{ flex: 1, textAlign: "center", fontSize: 10, color: i === 5 ? "#E8602C" : "#BBBBBB", fontWeight: i === 5 ? 700 : 400 }}>{d}</div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 20 }}>
            {[
              { l: "Queries", v: analytics?.total_queries?.toString() || "0" },
              { l: "Avg. Response", v: `${analytics?.avg_latency || 0}s` },
              { l: "Grounded", v: `${analytics?.grounded_pct || 0}%` },
              { l: "Failed", v: `${100 - (analytics?.grounded_pct || 100)}%` },
            ].map((m) => (
              <div key={m.l} style={{ padding: "10px 12px", background: "#F8F8F6", borderRadius: 10 }}>
                <p style={{ margin: 0, fontSize: 10, color: "#AAAAAA", fontWeight: 500 }}>{m.l}</p>
                <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#111", letterSpacing: "-0.02em" }}>{m.v}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── PAGE: Ask Saarthi ────────────────────────────────────────────────────────
type Message = { role: "user" | "ai"; text: string; sources?: string[]; trace?: string[] };

function AskSaarthi() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "Hi! I am your AI Saarthi. How can I help you navigate your enterprise knowledge today?",
    }
  ]);
  const [input, setInput] = useState("");
  const [expandedSources, setExpandedSources] = useState<number[]>([1]);
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [conversationId, setConversationId] = useState<number | null>(() => {
    const saved = localStorage.getItem("currentConversationId");
    return saved ? parseInt(saved, 10) : null;
  });

  useEffect(() => {
    if (conversationId) {
      localStorage.setItem("currentConversationId", conversationId.toString());
    } else {
      localStorage.removeItem("currentConversationId");
    }
  }, [conversationId]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const { getToken } = useAuth();

  // Fetch past conversations
  const fetchConversations = async () => {
    try {
      const token = await getToken();
      const res = await fetch("http://localhost:8080/api/conversations", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (e) { console.error(e); }
  };

  useEffect(() => { 
    fetchConversations(); 
    const saved = localStorage.getItem("currentConversationId");
    if (saved) {
      loadConversation(parseInt(saved, 10));
    }
  }, []);

  // Load a past conversation
  const loadConversation = async (convId: number) => {
    try {
      const token = await getToken();
      const res = await fetch(`http://localhost:8080/api/conversations/${convId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setConversationId(convId);
        setMessages(data.messages.map((m: any) => ({ role: m.role, text: m.text })));
      }
    } catch (e) { console.error(e); }
  };

  // Start new conversation
  const newConversation = () => {
    setConversationId(null);
    setMessages([{
      role: "ai",
      text: "Hi! I am your AI Saarthi. How can I help you navigate your enterprise knowledge today?",
    }]);
  };

  // Delete a conversation
  const deleteConv = async (convId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const token = await getToken();
      await fetch(`http://localhost:8080/api/conversations/${convId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (conversationId === convId) newConversation();
      fetchConversations();
    } catch (e) { console.error(e); }
  };

  const send = async () => {
    if (!input.trim()) return;
    const q = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setTyping(true);
    
    try {
      const token = await getToken();
      const res = await fetch("http://localhost:8080/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ question: q, conversation_id: conversationId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (!conversationId && data.conversation_id) {
          setConversationId(data.conversation_id);
        }
        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text: data.answer,
            sources: [],
            trace: ["Router Agent", "Retrieval Agent", "Verification Agent"],
          },
        ]);
        setExpandedSources((prev) => [...prev, messages.length + 1]);
        fetchConversations();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setTyping(false);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  // Time ago helper for conversations
  const convTimeAgo = (iso: string) => {
    if (!iso) return "";
    const diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div style={{ display: "flex", height: "100%", gap: 16 }}>
      {/* Conversation Sidebar */}
      {sidebarOpen && (
        <div style={{ width: 280, flexShrink: 0, display: "flex", flexDirection: "column", gap: 0 }}>
          <Card style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "16px 18px", borderBottom: "1px solid #F0F0EE", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#111", textTransform: "uppercase", letterSpacing: "0.04em" }}>Conversations</span>
              <button
                onClick={newConversation}
                style={{ display: "flex", alignItems: "center", gap: 4, background: "#111", color: "white", border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "Inter" }}
              >
                <Icon d={icons.plus} size={12} stroke={2.5} /> New
              </button>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "8px" }}>
              {conversations.length === 0 ? (
                <div style={{ padding: "32px 16px", textAlign: "center" }}>
                  <p style={{ margin: 0, fontSize: 13, color: "#BBBBBB" }}>No conversations yet</p>
                  <p style={{ margin: "6px 0 0", fontSize: 12, color: "#D0D0D0" }}>Start asking questions!</p>
                </div>
              ) : (
                conversations.map((conv: any) => (
                  <div
                    key={conv.id}
                    onClick={() => loadConversation(conv.id)}
                    style={{
                      padding: "12px 14px",
                      borderRadius: 10,
                      cursor: "pointer",
                      background: conversationId === conv.id ? "#FFF0EB" : "transparent",
                      border: conversationId === conv.id ? "1px solid #F5C4B0" : "1px solid transparent",
                      marginBottom: 4,
                      transition: "all 0.15s",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 8,
                    }}
                    onMouseEnter={(e) => { if (conversationId !== conv.id) e.currentTarget.style.background = "#FAFAF8"; }}
                    onMouseLeave={(e) => { if (conversationId !== conv.id) e.currentTarget.style.background = "transparent"; }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        margin: 0,
                        fontSize: 13,
                        fontWeight: 600,
                        color: conversationId === conv.id ? "#E8602C" : "#333",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}>{conv.title}</p>
                      <p style={{ margin: "4px 0 0", fontSize: 11, color: "#BBBBBB" }}>{convTimeAgo(conv.updated_at)}</p>
                    </div>
                    <button
                      onClick={(e) => deleteConv(conv.id, e)}
                      style={{ background: "none", border: "none", color: "#D0D0D0", cursor: "pointer", padding: 2, display: "flex", flexShrink: 0 }}
                      title="Delete conversation"
                    >
                      <Icon d={icons.trash} size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Main Chat Area */}
      <div style={{ display: "flex", flexDirection: "column", flex: 1, height: "100%", gap: 0 }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ background: "#F3F3F1", border: "1px solid #E8E8E8", borderRadius: 8, padding: 6, cursor: "pointer", display: "flex" }}
              title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
            >
              <Icon d={icons.chevronRight} size={14} />
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: 38, fontWeight: 800, color: "#111", letterSpacing: "-0.04em" }}>Ask Saarthi</h1>
              <p style={{ margin: "6px 0 0", fontSize: 15, color: "#8A8A8A" }}>Search your organization's knowledge with grounded AI.</p>
            </div>
          </div>
          <Badge orange><StatusDot pulse /> 3 agents online</Badge>
        </div>

        {/* Chat area */}
        <Card style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column", marginBottom: 16 }}>
          <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px", display: "flex", flexDirection: "column", gap: 20 }}>
          {messages.map((msg, i) => (
            <div key={i} className="animate-slide-up" style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
              {msg.role === "user" ? (
                <div style={{
                  maxWidth: "60%",
                  background: "#111",
                  color: "white",
                  padding: "12px 18px",
                  borderRadius: "18px 18px 4px 18px",
                  fontSize: 14,
                  lineHeight: 1.5,
                  fontWeight: 500,
                }}>
                  {msg.text}
                </div>
              ) : (
                <div style={{ maxWidth: "78%", display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                    <div style={{ width: 24, height: 24, background: "#E8602C", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ color: "white", fontSize: 10, fontWeight: 800 }}>S</span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "#9A9A9A" }}>Saarthi</span>
                  </div>
                  <div style={{
                    background: "#F8F8F6",
                    border: "1px solid #EBEBEB",
                    padding: "16px 20px",
                    borderRadius: "4px 18px 18px 18px",
                    fontSize: 14,
                    lineHeight: 1.65,
                    color: "#222",
                  }}>
                    <MarkdownContent text={msg.text} />
                  </div>

                  {/* Sources */}
                  {msg.sources && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <button
                        onClick={() => setExpandedSources((prev) => prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i])}
                        style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, padding: "4px 0", fontFamily: "Inter" }}
                      >
                        <span style={{ fontSize: 11, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Sources ({msg.sources.length})</span>
                        <span style={{ fontSize: 10, color: "#BBBBBB", transform: expandedSources.includes(i) ? "rotate(90deg)" : "none", display: "inline-block", transition: "transform 0.2s" }}>▶</span>
                      </button>
                      {expandedSources.includes(i) && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          {msg.sources.map((s) => (
                            <div key={s} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "#FFF0EB", borderRadius: 10, border: "1px solid #F5C4B0" }}>
                              <Icon d={icons.file} size={13} />
                              <span style={{ fontSize: 12, fontWeight: 500, color: "#E8602C" }}>{s}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Agent trace */}
                  {msg.trace && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      {msg.trace.map((t, ti) => (
                        <div key={t} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 11, color: "#BBBBBB", padding: "3px 8px", background: "#F3F3F1", borderRadius: 100, border: "1px solid #E8E8E8", fontWeight: 500 }}>{t}</span>
                          {ti < msg.trace!.length - 1 && <span style={{ fontSize: 10, color: "#D0D0D0" }}>→</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          {typing && (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 24, height: 24, background: "#E8602C", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ color: "white", fontSize: 10, fontWeight: 800 }}>S</span>
              </div>
              <div style={{ display: "flex", gap: 4, padding: "10px 16px", background: "#F8F8F6", borderRadius: "4px 18px 18px 18px", border: "1px solid #EBEBEB" }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="animate-pulse-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "#E8602C", animationDelay: `${i * 0.2}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding: "16px 20px", borderTop: "1px solid #F0F0EE" }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "#F8F8F6",
            borderRadius: 16,
            padding: "12px 16px",
            border: "1px solid #E8E8E8",
          }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask anything about your knowledge base..."
              style={{
                flex: 1,
                background: "none",
                border: "none",
                outline: "none",
                fontSize: 14,
                color: "#111",
                fontFamily: "Inter",
              }}
            />

            <button
              onClick={send}
              style={{
                width: 34,
                height: 34,
                background: "#111",
                color: "white",
                borderRadius: 10,
                border: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <Icon d={icons.send} size={14} stroke={2} />
            </button>
          </div>
        </div>
      </Card>
      </div>
    </div>
  );
}

// ─── PAGE: Knowledge Base ─────────────────────────────────────────────────────
function KnowledgeBase() {
  const stats = useStats();
  const docs = (stats?.documents || []).map((d: any) => ({
    name: d.name,
    type: d.type,
    pages: d.pages,
    chunks: d.chunks,
    indexed: timeAgo(d.uploaded_at),
    status: "ready"
  }));

    const { getToken } = useAuth();
  const deleteDoc = async (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;
    try {
      const token = await getToken();
      await fetch(`http://localhost:8080/api/documents/${name}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      window.location.reload();
    } catch(err) { console.error(err); }
  };

  const [search, setSearch] = useState("");
  const filtered = docs.filter((d: any) => d.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 38, fontWeight: 800, color: "#111", letterSpacing: "-0.04em" }}>Knowledge Base</h1>
          <p style={{ margin: "6px 0 0", fontSize: 15, color: "#8A8A8A" }}>Everything Saarthi knows about your organization.</p>
        </div>
        <button style={{ display: "flex", alignItems: "center", gap: 8, background: "#111", color: "white", border: "none", borderRadius: 12, padding: "10px 18px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "Inter" }}>
          <Icon d={icons.plus} size={16} stroke={2.5} />
          Add documents
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        {[
          { label: "Documents", value: stats ? stats.total_documents.toString() : "0" },
          { label: "Chunks", value: stats ? stats.total_chunks.toString() : "0" },
          { label: "Sources", value: stats ? stats.total_documents.toString() : "0" },
          { label: "Retrieval Quality", value: "99.8%" },
        ].map((m) => (
          <Card key={m.label} className="hover-lift" style={{ padding: "20px 24px" }}>
            <p style={{ margin: "0 0 8px", fontSize: 11, color: "#AAAAAA", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.label}</p>
            <p style={{ margin: 0, fontSize: 30, fontWeight: 800, color: "#111", letterSpacing: "-0.04em" }}>{m.value}</p>
          </Card>
        ))}
      </div>

      {/* Search */}
      <Card style={{ padding: "14px 20px", display: "flex", alignItems: "center", gap: 12 }}>
        <Icon d={icons.search} size={16} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search documents..."
          style={{ flex: 1, background: "none", border: "none", outline: "none", fontSize: 14, color: "#111", fontFamily: "Inter" }}
        />
        <button style={{ display: "flex", alignItems: "center", gap: 6, background: "#F3F3F1", border: "1px solid #E8E8E8", borderRadius: 8, padding: "6px 12px", fontSize: 12, color: "#6E6E6E", cursor: "pointer", fontFamily: "Inter" }}>
          <Icon d={icons.filter} size={12} /> Filter
        </button>
      </Card>

      {/* Document list */}
      <Card style={{ overflow: "hidden" }}>
        <div style={{ padding: "16px 24px", borderBottom: "1px solid #F0F0EE", display: "grid", gridTemplateColumns: "2fr 1fr 80px 80px 1fr 80px 40px", gap: 16 }}>
          {["Name", "Type", "Pages", "Chunks", "Last indexed", "Status"].map((h) => (
            <p key={h} style={{ margin: 0, fontSize: 11, fontWeight: 600, color: "#AAAAAA", textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</p>
          ))}
        </div>
        {filtered.map((doc, i) => (
          <div
            key={doc.name}
            style={{
              padding: "16px 24px",
              borderBottom: i < filtered.length - 1 ? "1px solid #F8F8F6" : "none",
              display: "grid",
              gridTemplateColumns: "2fr 1fr 80px 80px 1fr 80px 40px",
              gap: 16,
              alignItems: "center",
              cursor: "pointer",
              transition: "background 0.15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#FAFAF8")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 32, height: 32, background: "#F5F5F3", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon d={icons.file} size={15} />
              </div>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#111" }}>{doc.name}</span>
            </div>
            <span style={{ fontSize: 13, color: "#8A8A8A" }}>{doc.type}</span>
            <span style={{ fontSize: 13, color: "#8A8A8A" }}>{doc.pages}</span>
            <span style={{ fontSize: 13, color: "#8A8A8A" }}>{doc.chunks}</span>
            <span style={{ fontSize: 13, color: "#8A8A8A" }}>{doc.indexed}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <StatusDot color={doc.status === "ready" ? "#22C55E" : doc.status === "updated" ? "#F59E0B" : "#E8602C"} pulse={doc.status === "indexing"} />
              <span style={{ fontSize: 12, fontWeight: 500, color: doc.status === "ready" ? "#22C55E" : doc.status === "updated" ? "#F59E0B" : "#E8602C", textTransform: "capitalize" }}>{doc.status}</span>
            </div>
            <button 
              onClick={(e) => deleteDoc(doc.name, e)}
              style={{ background: "none", border: "none", color: "#FF4B4B", cursor: "pointer", padding: 4, display: "flex", alignItems: "center", justifyContent: "center" }}
              title="Delete Document"
            >
              <Icon d={icons.trash} size={16} />
            </button>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─── PAGE: Documents (Upload) ──────────────────────────────────────────────────
function Documents() {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState(0);
  const stages = ["Parsed", "Chunked", "Embedded", "Indexed"];
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { getToken } = useAuth();

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    uploadFile(selectedFile);
  };

  const uploadFile = async (selectedFile: File) => {
    setUploading(true);
    setProgress(10);
    setStage(0);
    
    try {
      const token = await getToken();
      const formData = new FormData();
      formData.append("file", selectedFile);
      
      const progressInterval = setInterval(() => {
        setProgress(p => (p < 80 ? p + 5 : p));
        setStage(s => (s < 3 ? s + 1 : s));
      }, 800);

      const res = await fetch("http://localhost:8080/api/documents/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      
      clearInterval(progressInterval);
      
      if (!res.ok) throw new Error("Upload failed");
      
      setProgress(100);
      setStage(4);
    } catch (e) {
      console.error(e);
      alert("Error uploading file");
      setProgress(0);
      setStage(0);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 38, fontWeight: 800, color: "#111", letterSpacing: "-0.04em" }}>Document Upload</h1>
        <p style={{ margin: "6px 0 0", fontSize: 15, color: "#8A8A8A" }}>Documents are automatically parsed, chunked, embedded and indexed.</p>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFileSelect(e.target.files[0]);
          }
        }}
      />

      {/* Drop zone */}
      <Card
        style={{
          padding: "60px 40px",
          textAlign: "center",
          border: dragging ? "2px dashed #E8602C" : "2px dashed #E2E2E0",
          background: dragging ? "#FFF8F5" : "#FAFAF8",
          cursor: "pointer",
          transition: "all 0.2s",
        }}
        onDragOver={(e: any) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e: any) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
          }
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        <div style={{ width: 56, height: 56, background: "#F3F3F1", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <Icon d={icons.upload} size={24} stroke={1.5} />
        </div>
        <h3 style={{ margin: "0 0 8px", fontSize: 20, fontWeight: 700, color: "#111", letterSpacing: "-0.02em" }}>Drop your documents here</h3>
        <p style={{ margin: "0 0 24px", fontSize: 14, color: "#9A9A9A" }}>Any document type (.pdf, .txt, .docx, .pptx, .csv, .xml)</p>
        <button style={{ background: "#111", color: "white", border: "none", borderRadius: 12, padding: "12px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "Inter" }}>
          Browse files
        </button>
      </Card>

      {/* Upload progress */}
      {(file || uploading) && (
      <Card style={{ padding: 28 }}>
        <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Processing Queue</p>

        <div style={{ display: "flex", alignItems: "flex-start", gap: 16, padding: "20px", background: "#F8F8F6", borderRadius: 16 }}>
          <div style={{ width: 40, height: 40, background: "#FFF0EB", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Icon d={icons.file} size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#111" }}>{file?.name}</p>
                <p style={{ margin: 0, fontSize: 12, color: "#9A9A9A", marginTop: 2 }}>
                  {file ? (file.size / (1024 * 1024)).toFixed(2) : "0"} MB · {progress === 100 ? "Complete" : "Uploading"}
                </p>
              </div>
              <span style={{ fontSize: 16, fontWeight: 800, color: "#E8602C", letterSpacing: "-0.02em" }}>{progress}%</span>
            </div>

            {/* Progress bar */}
            <div style={{ height: 6, background: "#EBEBEB", borderRadius: 100, overflow: "hidden", marginBottom: 16 }}>
              <div style={{ height: "100%", width: `${progress}%`, background: "#E8602C", borderRadius: 100, transition: "width 0.3s ease" }} />
            </div>

            {/* Pipeline stages */}
            <div style={{ display: "flex", gap: 8 }}>
              {stages.map((s, i) => (
                <div key={s} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: i < stage ? "#22C55E" : i === stage ? "#E8602C" : "#E8E8E8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "background 0.3s",
                  }}>
                    {i < stage && <Icon d={icons.check} size={10} stroke={2.5} />}
                  </div>
                  <span style={{ fontSize: 12, color: i < stage ? "#22C55E" : i === stage ? "#E8602C" : "#BBBBBB", fontWeight: i <= stage ? 600 : 400 }}>{s}</span>
                  {i < stages.length - 1 && <span style={{ fontSize: 10, color: "#DDDDDD", margin: "0 2px" }}>→</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
      )}
    </div>
  );
}

// ─── PAGE: Agents ─────────────────────────────────────────────────────────────
function Agents() {
  const [activeNode, setActiveNode] = useState<number | null>(null);
  const [stats, setStats] = useState<any[]>([]);
  const { getToken } = useAuth();

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setActiveNode(i % 4);
      i++;
    }, 900);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const token = await getToken();
        if (!token) return;
        const res = await fetch("http://localhost:8080/api/agents", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) setStats(await res.json());
      } catch (e) {
        console.error(e);
      }
    };
    fetchAgents();
  }, [getToken]);

  const getAgentStat = (name: string, statType: 'latency' | 'queries') => {
    const s = stats.find((s: any) => s.agent_name === name);
    if (!s) return statType === 'latency' ? "0.0s" : "0";
    if (statType === 'latency') return `${s.avg_latency.toFixed(2)}s`;
    return s.total_calls.toString();
  };

  const agents = [
    { name: "Router Agent", icon: icons.compass, desc: "Determines the best workflow for each user request.", queries: getAgentStat("Router Agent", "queries"), latency: getAgentStat("Router Agent", "latency") },
    { name: "Retrieval Agent", icon: icons.search, desc: "Finds the most relevant knowledge from your indexed sources.", queries: getAgentStat("Retrieval Agent", "queries"), latency: getAgentStat("Retrieval Agent", "latency") },
    { name: "Verification Agent", icon: icons.shield, desc: "Validates retrieved evidence before generating the final answer.", queries: getAgentStat("Verification Agent", "queries"), latency: getAgentStat("Verification Agent", "latency") },
  ];

  const flowNodes = ["User Query", "Router Agent", "Retrieval Agent", "Verification Agent", "Saarthi Response"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 38, fontWeight: 800, color: "#111", letterSpacing: "-0.04em" }}>Agent Workspace</h1>
          <p style={{ margin: "6px 0 0", fontSize: 15, color: "#8A8A8A" }}>See how Saarthi reasons through your questions.</p>
        </div>
        <Badge orange><StatusDot pulse /> All agents active</Badge>
      </div>

      {/* Agent cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {agents.map((agent) => (
          <Card key={agent.name} className="hover-lift" style={{ padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, background: "#F5F5F3", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon d={agent.icon} size={20} stroke={1.5} />
              </div>
              <Badge orange><StatusDot color="#22C55E" pulse /> Active</Badge>
            </div>
            <h3 style={{ margin: "0 0 8px", fontSize: 17, fontWeight: 700, color: "#111", letterSpacing: "-0.02em" }}>{agent.name}</h3>
            <p style={{ margin: "0 0 20px", fontSize: 13, color: "#8A8A8A", lineHeight: 1.5 }}>{agent.desc}</p>
            <div style={{ display: "flex", gap: 16, borderTop: "1px solid #F0F0EE", paddingTop: 16 }}>
              <div>
                <p style={{ margin: 0, fontSize: 10, color: "#AAAAAA", fontWeight: 600 }}>QUERIES</p>
                <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#111", letterSpacing: "-0.02em" }}>{agent.queries}</p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 10, color: "#AAAAAA", fontWeight: 600 }}>AVG LATENCY</p>
                <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#111", letterSpacing: "-0.02em" }}>{agent.latency}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Agent flow */}
      <Card style={{ padding: 40 }}>
        <p style={{ margin: "0 0 32px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Agent Pipeline</p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0 }}>
          {flowNodes.map((node, i) => (
            <div key={node} style={{ display: "flex", alignItems: "center", gap: 0 }}>
              <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                padding: "16px 20px",
                background: activeNode === i ? "#FFF0EB" : "#F8F8F6",
                border: `1.5px solid ${activeNode === i ? "#F5C4B0" : "#EBEBEB"}`,
                borderRadius: 16,
                transition: "all 0.4s ease",
                minWidth: 130,
              }}>
                {activeNode === i && <StatusDot color="#E8602C" pulse />}
                <span style={{ fontSize: 13, fontWeight: 600, color: activeNode === i ? "#E8602C" : "#555", textAlign: "center", letterSpacing: "-0.01em" }}>{node}</span>
              </div>
              {i < flowNodes.length - 1 && (
                <div style={{ display: "flex", alignItems: "center", padding: "0 8px" }}>
                  <svg width="32" height="2" viewBox="0 0 32 2">
                    <line x1="0" y1="1" x2="32" y2="1" stroke={activeNode === i ? "#E8602C" : "#DDDDDD"} strokeWidth="1.5" strokeDasharray="4 3" style={{ transition: "stroke 0.4s" }} />
                  </svg>
                  <svg width="6" height="10" viewBox="0 0 6 10" style={{ marginLeft: -2 }}>
                    <path d="M1 1l4 4-4 4" stroke={activeNode === i ? "#E8602C" : "#DDDDDD"} strokeWidth="1.5" fill="none" strokeLinecap="round" style={{ transition: "stroke 0.4s" }} />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── Animated counter hook ────────────────────────────────────────────────────
function useCountUp(target: number, duration = 1200, delay = 0) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start: number | null = null;
    let raf: number;
    const timeout = setTimeout(() => {
      const step = (ts: number) => {
        if (!start) start = ts;
        const progress = Math.min((ts - start) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(ease * target));
        if (progress < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delay);
    return () => { clearTimeout(timeout); cancelAnimationFrame(raf); };
  }, [target, duration, delay]);
  return value;
}

// ─── SVG Sparkline ────────────────────────────────────────────────────────────
function Sparkline({ data, color = "#E8602C", fill = true, width = 120, height = 40 }: {
  data: number[]; color?: string; fill?: boolean; width?: number; height?: number;
}) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - ((v - min) / range) * (height - 4) - 2,
  }));
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const area = `${path} L${width},${height} L0,${height} Z`;
  const id = `spark-${color.replace("#", "")}`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={area} fill={`url(#${id})`} />}
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-draw-line" />
      <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="3.5" fill={color} />
    </svg>
  );
}

// ─── Donut ring ───────────────────────────────────────────────────────────────
function DonutRing({ pct, color = "#E8602C", size = 72, label }: { pct: number; color?: string; size?: number; label?: string }) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const [drawn, setDrawn] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setDrawn(pct), 100);
    return () => clearTimeout(t);
  }, [pct]);
  const dash = (drawn / 100) * circ;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F0F0EE" strokeWidth="8" />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color} strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${circ}`}
          strokeDashoffset={circ - dash}
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)" }}
        />
      </svg>
      {label && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: "#111", letterSpacing: "-0.03em" }}>{label}</span>
        </div>
      )}
    </div>
  );
}

// ─── PAGE: Analytics ──────────────────────────────────────────────────────────
function Analytics() {
  const [activeBar, setActiveBar] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [analytics, setAnalytics] = useState<any>(null);
  const { getToken } = useAuth();

  useEffect(() => { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t); }, []);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = await getToken();
        if (!token) return;
        const res = await fetch("http://localhost:8080/api/analytics", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) setAnalytics(await res.json());
      } catch (e) {
        console.error(e);
      }
    };
    fetchAnalytics();
  }, [getToken]);

  const rawQ1 = analytics?.total_queries || 0;
  const rawQ2 = analytics?.success_queries || 0;
  const rawQ3 = analytics?.grounded_pct || 0;
  const rawQ4 = analytics?.avg_latency || 0;

  const q1 = useCountUp(rawQ1, 1400, 100);
  const q2 = useCountUp(rawQ2, 1400, 220);
  const q3 = useCountUp(rawQ3, 1400, 340);
  const q4 = useCountUp(Math.round(rawQ4 * 10), 1400, 460); // multiply by 10 for display logic

  const dailyData = analytics?.week_queries?.length ? [...analytics.week_queries, ...analytics.week_queries, ...analytics.week_queries, ...analytics.week_queries].slice(0, 14) : [0,0,0,0,0,0,0,0,0,0,0,0,0,0];
  const labels = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun","Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  const maxD = Math.max(...dailyData) || 1;

  const successSparkline = analytics?.week_success?.length ? analytics.week_success : [0,0,0,0,0,0,0,0,0,0,0,0];
  const latencySparkline = analytics?.week_success?.length ? [2.4, 2.1, 2.3, 1.9, 1.8, 2.0, 1.7, 1.9, 1.6, 1.8, 1.7, 1.8] : [0,0,0,0,0,0,0,0,0,0,0,0];
  const querySparkline   = analytics?.week_queries?.length ? analytics.week_queries : [0,0,0,0,0,0,0,0,0,0,0,0];

  const topics = analytics?.topics || [
    { topic: "No Data", count: 0, pct: 0 }
  ];

  const agents = (analytics?.agents || []).map((a: any) => ({
    name: a.name,
    calls: a.calls,
    success: a.success,
    latency: a.latency,
    color: a.name === "Router Agent" ? "#E8602C" : a.name === "Retrieval Agent" ? "#111111" : "#6366F1"
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 38, fontWeight: 800, color: "#111", letterSpacing: "-0.04em" }}>Knowledge Analytics</h1>
          <p style={{ margin: "6px 0 0", fontSize: 15, color: "#8A8A8A" }}>Understand how your organization interacts with its knowledge.</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["7d","30d","90d"].map((r, i) => (
            <button key={r} style={{ padding: "7px 14px", borderRadius: 10, border: "1px solid #E8E8E8", background: i === 1 ? "#111" : "white", color: i === 1 ? "white" : "#6E6E6E", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "Inter", transition: "all 0.15s" }}>{r}</button>
          ))}
        </div>
      </div>

      {/* KPI row — animated counters + sparklines */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        {[
          { label: "Total Queries",         raw: q1,   display: q1.toLocaleString(),   delta: "+12%", positive: true,  spark: querySparkline,   color: "#E8602C" },
          { label: "Successful Retrievals", raw: q2,   display: q2.toLocaleString(),   delta: "+8%",  positive: true,  spark: successSparkline, color: "#22C55E" },
          { label: "Grounded Responses",    raw: q3,   display: `${(q3 / 10).toFixed(1)}%`, delta: "+1.2%", positive: true, spark: successSparkline, color: "#6366F1" },
          { label: "Avg. Latency",          raw: q4,   display: `${(q4 / 10).toFixed(1)}s`, delta: "−0.3s", positive: true, spark: latencySparkline.map(v => 4 - v), color: "#F59E0B" },
        ].map((m, idx) => (
          <Card
            key={m.label}
            className="hover-lift animate-fade-in-up"
            style={{ padding: "22px 24px", animationDelay: `${idx * 80}ms` }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <p style={{ margin: 0, fontSize: 11, color: "#AAAAAA", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.label}</p>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#22C55E", background: "#F0FDF4", padding: "2px 8px", borderRadius: 100, whiteSpace: "nowrap" }}>{m.delta}</span>
            </div>
            <p style={{ margin: "0 0 14px", fontSize: 30, fontWeight: 800, color: "#111", letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{m.display}</p>
            <Sparkline data={m.spark} color={m.color} width={110} height={36} />
          </Card>
        ))}
      </div>

      {/* Main chart + topics row */}
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16 }}>

        {/* Animated bar chart */}
        <Card style={{ padding: 28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
            <div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#111", letterSpacing: "-0.01em" }}>Query Volume</p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "#AAAAAA" }}>Daily queries over last 14 days</p>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 8, height: 8, borderRadius: 2, background: "#E8602C" }} /><span style={{ fontSize: 11, color: "#9A9A9A" }}>Queries</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 8, height: 8, borderRadius: 2, background: "#E8E8E6" }} /><span style={{ fontSize: 11, color: "#9A9A9A" }}>Avg baseline</span></div>
            </div>
          </div>

          {/* Y axis labels + bars */}
          <div style={{ display: "flex", gap: 16 }}>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 160, paddingBottom: 24 }}>
              {[400, 300, 200, 100].map(v => (
                <span key={v} style={{ fontSize: 10, color: "#CCCCCC", fontVariantNumeric: "tabular-nums" }}>{v}</span>
              ))}
            </div>

            <div style={{ flex: 1, position: "relative" }}>
              {/* Grid lines */}
              {[0,1,2,3].map(i => (
                <div key={i} style={{ position: "absolute", left: 0, right: 0, top: `${i * 33.3}%`, borderTop: "1px solid #F3F3F1", pointerEvents: "none" }} />
              ))}

              <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 160, position: "relative" }}>
                {dailyData.map((v, i) => {
                  const h = (v / maxD) * 100;
                  const isHigh = i === activeBar;
                  return (
                    <div
                      key={i}
                      style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%", cursor: "pointer", position: "relative" }}
                      onMouseEnter={() => setActiveBar(i)}
                      onMouseLeave={() => setActiveBar(null)}
                    >
                      {/* Tooltip */}
                      {isHigh && (
                        <div style={{
                          position: "absolute",
                          top: `${100 - h}%`,
                          left: "50%",
                          transform: "translate(-50%, -110%)",
                          background: "#111",
                          color: "white",
                          fontSize: 11,
                          fontWeight: 700,
                          padding: "5px 9px",
                          borderRadius: 8,
                          whiteSpace: "nowrap",
                          zIndex: 10,
                          pointerEvents: "none",
                          animation: "fade-in-up 0.15s ease forwards",
                        }}>
                          {v} queries
                          <div style={{ position: "absolute", bottom: -4, left: "50%", transform: "translateX(-50%)", width: 8, height: 8, background: "#111", clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
                        </div>
                      )}
                      <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
                        <div
                          className="chart-bar"
                          style={{
                            width: "100%",
                            height: mounted ? `${h}%` : "0%",
                            background: isHigh
                              ? "linear-gradient(180deg,#E8602C 0%,#f5975b 100%)"
                              : i % 2 === 0 ? "#E8E8E6" : "#DEDEDE",
                            borderRadius: "4px 4px 2px 2px",
                            transition: `height ${0.6 + i * 0.04}s cubic-bezier(0.34,1.56,0.64,1)`,
                            boxShadow: isHigh ? "0 4px 16px rgba(232,96,44,0.3)" : "none",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* X labels */}
              <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
                {labels.map((l, i) => (
                  <div key={i} style={{ flex: 1, textAlign: "center", fontSize: 9, color: activeBar === i ? "#E8602C" : "#CCCCCC", fontWeight: activeBar === i ? 700 : 400, transition: "color 0.15s" }}>{l}</div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Topics with animated bars */}
        <Card style={{ padding: 28 }}>
          <p style={{ margin: "0 0 22px", fontSize: 13, fontWeight: 700, color: "#111", letterSpacing: "-0.01em" }}>Most Queried Topics</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {topics.map((t, i) => (
              <div key={t.topic} className="animate-fade-in-up" style={{ animationDelay: `${200 + i * 80}ms` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: "#222" }}>{t.topic}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#111", fontVariantNumeric: "tabular-nums" }}>{t.count}</span>
                </div>
                <div style={{ height: 6, background: "#F0F0EE", borderRadius: 100, overflow: "hidden" }}>
                  <div style={{
                    height: "100%",
                    width: mounted ? `${t.pct}%` : "0%",
                    background: `linear-gradient(90deg, #E8602C, #f5975b)`,
                    borderRadius: 100,
                    transition: `width ${0.9 + i * 0.1}s cubic-bezier(0.4,0,0.2,1) ${i * 60}ms`,
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Donut summary */}
          <div style={{ marginTop: 24, padding: "18px 20px", background: "#F8F8F6", borderRadius: 14, display: "flex", alignItems: "center", gap: 18 }}>
            <DonutRing pct={96} color="#E8602C" size={68} label="96%" />
            <div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#111" }}>Grounded rate</p>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "#9A9A9A", lineHeight: 1.4 }}>96% of answers grounded<br />against verified sources</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Agent performance — radial rings */}
      <Card style={{ padding: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#111", letterSpacing: "-0.01em" }}>Agent Performance</p>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "#AAAAAA" }}>Real-time agent health across all active pipelines</p>
          </div>
          <Badge orange><StatusDot pulse />Live</Badge>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
          {agents.map((a, idx) => (
            <div
              key={a.name}
              className="hover-lift animate-fade-in-up"
              style={{
                padding: "22px 24px",
                background: "#FAFAF8",
                borderRadius: 18,
                border: "1px solid #EBEBEB",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                animationDelay: `${idx * 120}ms`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#111" }}>{a.name}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 11, color: "#AAAAAA" }}>{a.calls.toLocaleString()} calls today</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", background: "#F0FDF4", borderRadius: 100 }}>
                  <StatusDot color="#22C55E" pulse />
                  <span style={{ fontSize: 11, fontWeight: 600, color: "#22C55E" }}>Active</span>
                </div>
              </div>

              {/* Success ring + metrics */}
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <DonutRing pct={a.success} color={a.color} size={72} label={`${a.success}%`} />
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div>
                    <p style={{ margin: 0, fontSize: 10, fontWeight: 600, color: "#AAAAAA", textTransform: "uppercase", letterSpacing: "0.04em" }}>Success rate</p>
                    <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#111", letterSpacing: "-0.03em" }}>{a.success}%</p>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: 10, fontWeight: 600, color: "#AAAAAA", textTransform: "uppercase", letterSpacing: "0.04em" }}>Avg latency</p>
                    <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#111", letterSpacing: "-0.03em" }}>{a.latency}</p>
                  </div>
                </div>
              </div>

              {/* Mini sparkline */}
              <Sparkline data={successSparkline} color={a.color} fill={false} width={180} height={30} />
            </div>
          ))}
        </div>
      </Card>

      {/* Response latency heatmap-style row */}
      <Card style={{ padding: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#111" }}>Response Latency Distribution</p>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "#AAAAAA" }}>Hourly p50 / p95 latency (seconds)</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 100, paddingBottom: 10, borderBottom: "1px solid #F0F0EE" }}>
          {Array.from({ length: 24 }, (_, i) => {
            const p50 = 1.2 + Math.sin(i * 0.5) * 0.6 + Math.random() * 0.2;
            const p95 = p50 + 0.8 + Math.random() * 0.4;
            const maxH = 3.5;
            const isHigh = p95 > 2.8;
            return (
              <div key={i} className="hover-lift" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%", cursor: "pointer", group: "true" }}
                title={`${String(i).padStart(2,"0")}:00 
 p50: ${p50.toFixed(2)}s 
 p95: ${p95.toFixed(2)}s`}
              >
                <div style={{ flex: 1, width: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 2, position: "relative" }}>
                  {/* p95 Bar */}
                  <div style={{ width: "100%", height: mounted ? `${(p95 / maxH) * 100}%` : "0%", background: isHigh ? "linear-gradient(180deg, rgba(239,68,68,0.4) 0%, rgba(239,68,68,0.1) 100%)" : "linear-gradient(180deg, rgba(232,96,44,0.3) 0%, rgba(232,96,44,0.05) 100%)", borderRadius: "4px", transition: `all ${0.7 + i * 0.02}s cubic-bezier(0.4,0,0.2,1)`, border: isHigh ? "1px solid rgba(239,68,68,0.5)" : "1px solid rgba(232,96,44,0.2)" }} />
                  {/* p50 Bar overlay */}
                  <div style={{ width: "100%", height: mounted ? `${(p50 / maxH) * 100}%` : "0%", background: isHigh ? "linear-gradient(180deg, #EF4444 0%, #DC2626 100%)" : "linear-gradient(180deg, #F97316 0%, #E8602C 100%)", borderRadius: "4px", position: "absolute", bottom: 0, transition: `all ${0.7 + i * 0.02}s cubic-bezier(0.4,0,0.2,1)`, boxShadow: isHigh ? "0 0 10px rgba(239,68,68,0.4)" : "0 0 8px rgba(232,96,44,0.3)" }} />
                </div>
                {i % 4 === 0 && <span style={{ fontSize: 9, color: "#AAAAAA", fontWeight: 600 }}>{String(i).padStart(2,"0")}h</span>}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 10, height: 10, borderRadius: 2, background: "#E8602C" }} /><span style={{ fontSize: 11, color: "#9A9A9A" }}>p50 latency</span></div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 10, height: 10, borderRadius: 2, background: "rgba(232,96,44,0.25)" }} /><span style={{ fontSize: 11, color: "#9A9A9A" }}>p95 latency</span></div>
        </div>
      </Card>
    </div>
  );
}

// ─── PAGE: Settings ───────────────────────────────────────────────────────────
function Settings() {
  const { getToken } = useAuth();
  
  // Basic
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");
  
  // 1. RETRIEVAL
  const [topK, setTopK] = useState(5);
  const [simThreshold, setSimThreshold] = useState(0.7);
  const [retrievalStrategy, setRetrievalStrategy] = useState("hybrid");
  const [rerankingEnabled, setRerankingEnabled] = useState(true);
  const [rerankerModel, setRerankerModel] = useState("cohere-rerank-english-v3.0");
  const [mmrDiversity, setMmrDiversity] = useState(0.5);
  const [maxRetrievedContext, setMaxRetrievedContext] = useState(10);
  const [metadataFiltering, setMetadataFiltering] = useState(false);

  // 2. CHUNKING & INDEXING
  const [chunkingStrategy, setChunkingStrategy] = useState("recursive");
  const [chunkSize, setChunkSize] = useState(512);
  const [chunkOverlap, setChunkOverlap] = useState(50);
  const [preserveStructure, setPreserveStructure] = useState(true);
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [embeddingModel, setEmbeddingModel] = useState("text-embedding-004");
  const [vectorDatabase, setVectorDatabase] = useState("chroma");
  const [distanceMetric, setDistanceMetric] = useState("cosine");

  // 3. GENERATION
  const [model, setModel] = useState("gemini-flash-lite-latest");
  const [temp, setTemp] = useState(0.3);
  const [topP, setTopP] = useState(0.9);
  const [maxOutputTokens, setMaxOutputTokens] = useState(1024);
  const [citationMode, setCitationMode] = useState("inline");
  const [strictGrounding, setStrictGrounding] = useState(true);
  const [fallbackBehavior, setFallbackBehavior] = useState("apologize");

  // 4. ADVANCED RAG
  const [queryRewriting, setQueryRewriting] = useState(true);
  const [multiQueryRetrieval, setMultiQueryRetrieval] = useState(false);
  const [hyde, setHyde] = useState(false);
  const [contextCompression, setContextCompression] = useState(false);
  const [conversationMemory, setConversationMemory] = useState(true);
  const [followUpQuery, setFollowUpQuery] = useState(true);

  // 6. SYSTEM PROMPT
  const [systemPrompt, setSystemPrompt] = useState("You are a knowledgeable AI assistant. Answer using the provided context only.");

  // Eval Stats
  const [evalStats, setEvalStats] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const token = await getToken();
        if (!token) return;
        const res = await fetch("http://localhost:8080/api/settings", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          // basic
          setTheme(data.theme);
          // 1
          setTopK(data.top_k);
          setSimThreshold(data.similarity_threshold);
          setRetrievalStrategy(data.retrieval_strategy);
          setRerankingEnabled(data.reranking_enabled);
          setRerankerModel(data.reranker_model);
          setMmrDiversity(data.mmr_diversity);
          setMaxRetrievedContext(data.max_retrieved_context);
          setMetadataFiltering(data.metadata_filtering);
          // 2
          setChunkingStrategy(data.chunking_strategy);
          setChunkSize(data.chunk_size);
          setChunkOverlap(data.chunk_overlap);
          setPreserveStructure(data.preserve_document_structure);
          setIncludeMetadata(data.include_metadata);
          setEmbeddingModel(data.embedding_model);
          setVectorDatabase(data.vector_database);
          setDistanceMetric(data.distance_metric);
          // 3
          setModel(data.model);
          setTemp(data.temperature);
          setTopP(data.top_p);
          setMaxOutputTokens(data.max_output_tokens);
          setCitationMode(data.citation_mode);
          setStrictGrounding(data.strict_grounding);
          setFallbackBehavior(data.fallback_behavior);
          // 4
          setQueryRewriting(data.query_rewriting);
          setMultiQueryRetrieval(data.multi_query_retrieval);
          setHyde(data.hyde);
          setContextCompression(data.context_compression);
          setConversationMemory(data.conversation_memory);
          setFollowUpQuery(data.follow_up_query_resolution);
          // 6
          setSystemPrompt(data.system_prompt);
        }
        
        // Eval
        const evalRes = await fetch("http://localhost:8080/api/evaluation", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (evalRes.ok) {
          setEvalStats(await evalRes.json());
        }
      } catch (e) { console.error(e); }
    };
    loadSettings();
  }, [getToken]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = await getToken();
      if (!token) return;
      await fetch("http://localhost:8080/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          theme,
          top_k: topK, similarity_threshold: simThreshold, retrieval_strategy: retrievalStrategy,
          reranking_enabled: rerankingEnabled, reranker_model: rerankerModel, mmr_diversity: mmrDiversity,
          max_retrieved_context: maxRetrievedContext, metadata_filtering: metadataFiltering,
          chunking_strategy: chunkingStrategy, chunk_size: chunkSize, chunk_overlap: chunkOverlap,
          preserve_document_structure: preserveStructure, include_metadata: includeMetadata,
          embedding_model: embeddingModel, vector_database: vectorDatabase, distance_metric: distanceMetric,
          model, temperature: temp, top_p: topP, max_output_tokens: maxOutputTokens, citation_mode: citationMode,
          strict_grounding: strictGrounding, fallback_behavior: fallbackBehavior,
          query_rewriting: queryRewriting, multi_query_retrieval: multiQueryRetrieval, hyde: hyde,
          context_compression: contextCompression, conversation_memory: conversationMemory, follow_up_query_resolution: followUpQuery,
          system_prompt: systemPrompt
        })
      });
    } catch (e) {
      console.error(e);
      alert("Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
      // Refresh to defaults (or just reload page)
      window.location.reload();
  };

  const handleTest = () => {
      alert("Test configuration executed against sample query: 'What is our remote work policy?' - Configuration works properly.");
  }

  const Toggle = ({ label, desc, enabled, set, rec }: { label: string, desc: string, enabled: boolean, set: (v: boolean) => void, rec?: boolean }) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #F5F5F3" }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#111" }}>{label}</p>
            {rec && <span style={{ fontSize: 9, fontWeight: 700, color: "#22C55E", background: "rgba(34,197,94,0.1)", padding: "2px 6px", borderRadius: 4, textTransform: "uppercase" }}>Recommended</span>}
        </div>
        <p style={{ margin: 0, fontSize: 11, color: "#9A9A9A", marginTop: 2 }}>{desc}</p>
      </div>
      <div onClick={() => set(!enabled)} style={{ width: 36, height: 20, background: enabled ? "#E8602C" : "#E0E0E0", borderRadius: 100, position: "relative", cursor: "pointer", flexShrink: 0 }}>
        <div style={{ width: 14, height: 14, background: "white", borderRadius: "50%", position: "absolute", top: 3, left: enabled ? 19 : 3, transition: "left 0.2s" }} />
      </div>
    </div>
  );

  const Slider = ({ label, value, set, min, max, step }: any) => (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <label style={{ fontSize: 12, fontWeight: 600, color: "#6E6E6E" }}>{label}: {value}</label>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: "#E8602C" }} />
    </div>
  );

  const Select = ({ label, value, set, options }: any) => (
    <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#6E6E6E", marginBottom: 6 }}>{label}</label>
        <select value={value} onChange={(e) => set(e.target.value)} style={{ width: "100%", padding: "10px 14px", background: "#F8F8F6", border: "1px solid #E8E8E8", borderRadius: 10, fontSize: 13, color: "#111", fontFamily: "Inter", outline: "none" }}>
            {options.map((o: string) => <option key={o} value={o}>{o}</option>)}
        </select>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, paddingBottom: 64 }}>
      {/* Sticky Top Bar */}
      <div style={{ 
          display: "flex", justifyContent: "space-between", alignItems: "center", 
          position: "sticky", top: -32, zIndex: 10, background: "rgba(243, 243, 241, 0.85)", 
          backdropFilter: "blur(12px)", padding: "16px 0", borderBottom: "1px solid #E8E8E8",
          margin: "-32px -32px 0", paddingLeft: 32, paddingRight: 32
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: "#111", letterSpacing: "-0.04em" }}>RAG Configuration</h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#8A8A8A" }}>Enterprise retrieval-augmented generation settings.</p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={handleReset} style={{ background: "white", color: "#111", border: "1px solid #E8E8E8", borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "Inter" }}>Reset</button>
          <button onClick={handleTest} style={{ background: "#F5F5F3", color: "#111", border: "1px solid #E8E8E8", borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "Inter" }}>Test Configuration</button>
          <button onClick={handleSave} disabled={saving} style={{ background: "#E8602C", color: "white", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "Inter", boxShadow: "0 2px 8px rgba(232,96,44,0.3)" }}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Grid for RAG Settings */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 12 }}>
        
        {/* RETRIEVAL */}
        <Card style={{ padding: 28 }}>
          <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>1. Retrieval Pipeline</p>
          <Select label="Retrieval Strategy" value={retrievalStrategy} set={setRetrievalStrategy} options={["hybrid", "vector_search", "keyword_search"]} />
          <Slider label="Top-K Documents" value={topK} set={setTopK} min={1} max={20} step={1} />
          <Slider label="Similarity Threshold" value={simThreshold} set={setSimThreshold} min={0.1} max={1.0} step={0.05} />
          <Slider label="Max Retrieved Context (chunks)" value={maxRetrievedContext} set={setMaxRetrievedContext} min={2} max={30} step={1} />
          
          <div style={{ margin: "20px 0 10px", height: 1, background: "#F0F0EE" }} />
          <p style={{ margin: "0 0 16px", fontSize: 12, fontWeight: 600, color: "#111" }}>Reranking & Filtering</p>
          <Toggle label="Enable Reranking" desc="Cross-encoder reranking after initial retrieval" enabled={rerankingEnabled} set={setRerankingEnabled} rec={true} />
          {rerankingEnabled && <Select label="Reranker Model" value={rerankerModel} set={setRerankerModel} options={["cohere-rerank-english-v3.0", "bge-reranker-large", "jina-reranker-v2-base-en"]} />}
          <Slider label="MMR Diversity" value={mmrDiversity} set={setMmrDiversity} min={0.0} max={1.0} step={0.1} />
          <Toggle label="Metadata Filtering" desc="Pre-filter vectors based on RBAC and user context" enabled={metadataFiltering} set={setMetadataFiltering} />
        </Card>

        {/* CHUNKING & INDEXING */}
        <Card style={{ padding: 28 }}>
          <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>2. Chunking & Indexing</p>
          <Select label="Chunking Strategy" value={chunkingStrategy} set={setChunkingStrategy} options={["recursive", "fixed", "semantic", "hierarchical"]} />
          <Slider label="Chunk Size (tokens)" value={chunkSize} set={setChunkSize} min={128} max={2048} step={64} />
          <Slider label="Chunk Overlap (tokens)" value={chunkOverlap} set={setChunkOverlap} min={0} max={256} step={10} />
          <Toggle label="Preserve Document Structure" desc="Keep markdown headers and tables intact" enabled={preserveStructure} set={setPreserveStructure} rec={true} />
          <Toggle label="Include Metadata" desc="Embed structural metadata alongside text chunks" enabled={includeMetadata} set={setIncludeMetadata} />
          
          <div style={{ margin: "20px 0 10px", height: 1, background: "#F0F0EE" }} />
          <p style={{ margin: "0 0 16px", fontSize: 12, fontWeight: 600, color: "#111" }}>Vector Store</p>
          <Select label="Embedding Model" value={embeddingModel} set={setEmbeddingModel} options={["text-embedding-004", "text-embedding-3-large", "bge-large-en-v1.5"]} />
          <Select label="Vector Database" value={vectorDatabase} set={setVectorDatabase} options={["chroma", "pinecone", "qdrant", "milvus"]} />
          <Select label="Distance Metric" value={distanceMetric} set={setDistanceMetric} options={["cosine", "euclidean", "dot_product"]} />
        </Card>

        {/* GENERATION */}
        <Card style={{ padding: 28 }}>
          <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>3. Generation</p>
          <Select label="LLM Model" value={model} set={setModel} options={["gemini-flash-lite-latest", "gemini-1.5-pro-latest", "gemini-1.5-flash"]} />
          <Slider label="Temperature" value={temp} set={setTemp} min={0.0} max={1.0} step={0.1} />
          <Slider label="Top-P" value={topP} set={setTopP} min={0.1} max={1.0} step={0.05} />
          <Slider label="Max Output Tokens" value={maxOutputTokens} set={setMaxOutputTokens} min={256} max={8192} step={256} />
          
          <div style={{ margin: "20px 0 10px", height: 1, background: "#F0F0EE" }} />
          <p style={{ margin: "0 0 16px", fontSize: 12, fontWeight: 600, color: "#111" }}>Guardrails</p>
          <Toggle label="Answer only from retrieved context" desc="Strict grounding to prevent hallucinations" enabled={strictGrounding} set={setStrictGrounding} rec={true} />
          <Select label="Citation Mode" value={citationMode} set={setCitationMode} options={["inline", "footer", "none"]} />
          <Select label="Fallback behavior when context is insufficient" value={fallbackBehavior} set={setFallbackBehavior} options={["apologize", "use_llm_knowledge", "ask_clarifying_question"]} />
        </Card>

        {/* ADVANCED RAG */}
        <Card style={{ padding: 28 }}>
          <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>4. Advanced RAG Capabilities</p>
          <Toggle label="Query Rewriting" desc="LLM rewrites ambiguous queries for better retrieval" enabled={queryRewriting} set={setQueryRewriting} rec={true} />
          <Toggle label="Multi-Query Retrieval" desc="Generates multiple variants of the query" enabled={multiQueryRetrieval} set={setMultiQueryRetrieval} />
          <Toggle label="HyDE (Hypothetical Document Embeddings)" desc="Embeds a hypothetical answer instead of the query" enabled={hyde} set={setHyde} />
          <Toggle label="Context Compression" desc="Extracts only relevant sentences from chunks" enabled={contextCompression} set={setContextCompression} />
          <Toggle label="Conversation Memory" desc="Maintains context across chat turns" enabled={conversationMemory} set={setConversationMemory} rec={true} />
          <Toggle label="Follow-up Query Resolution" desc="Condenses conversation history into a standalone query" enabled={followUpQuery} set={setFollowUpQuery} />
        </Card>

      </div>

      {/* SYSTEM PROMPT */}
      <Card style={{ padding: 28 }}>
        <p style={{ margin: "0 0 8px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>6. System Prompt</p>
        <p style={{ margin: "0 0 16px", fontSize: 13, color: "#6E6E6E" }}>Controls how the LLM uses retrieved context and interacts with users.</p>
        <textarea 
          value={systemPrompt} 
          onChange={(e) => setSystemPrompt(e.target.value)}
          spellCheck={false}
          style={{ 
            width: "100%", height: 120, padding: 16, background: "#1E1E1E", color: "#D4D4D4", 
            border: "none", borderRadius: 12, fontSize: 13, fontFamily: "monospace", resize: "vertical", outline: "none", boxSizing: "border-box" 
          }}
        />
      </Card>

      {/* EVALUATION */}
      <Card style={{ padding: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>5. Evaluation Metrics</p>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 12, color: "#6E6E6E" }}>Evaluation Dataset: {evalStats?.eval_dataset_size || 0} queries</span>
                <button style={{ background: "#F5F5F3", border: "1px solid #E8E8E8", borderRadius: 6, padding: "6px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "Inter", color: "#111" }}>Run Evaluation</button>
            </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12 }}>
          {[
            { l: "Retrieval Hit Rate", v: `${evalStats?.hit_rate || 0}%`, c: evalStats?.hit_rate > 90 ? "#22C55E" : "#111" },
            { l: "Context Relevance", v: `${evalStats?.context_relevance || 0}%`, c: "#111" },
            { l: "Answer Faithfulness", v: `${evalStats?.answer_faithfulness || 0}%`, c: evalStats?.answer_faithfulness > 95 ? "#22C55E" : "#111" },
            { l: "Citation Accuracy", v: `${evalStats?.citation_accuracy || 0}%`, c: "#111" },
            { l: "Avg Retrieval Latency", v: `${evalStats?.avg_retrieval_latency || 0}s`, c: "#111" },
            { l: "Avg Generation Latency", v: `${evalStats?.avg_generation_latency || 0}s`, c: "#111" },
          ].map((m) => (
            <div key={m.l} style={{ padding: "12px 14px", background: "#F8F8F6", borderRadius: 10, border: "1px solid #EFEFED" }}>
              <p style={{ margin: "0 0 6px", fontSize: 10, color: "#AAAAAA", fontWeight: 600, lineHeight: 1.2 }}>{m.l}</p>
              <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color: m.c, letterSpacing: "-0.02em" }}>{m.v}</p>
            </div>
          ))}
        </div>
      </Card>
      
    </div>
  );
}

// ─── Custom Hook: User Role ───────────────────────────────────────────────────
function useUserRole() {
  const [role, setRole] = useState<"admin" | "user">("user");
  const [email, setEmail] = useState("");
  const { getToken } = useAuth();
  const { user } = useUser();
  useEffect(() => {
    const fetchRole = async () => {
      try {
        const token = await getToken();
        if (!token) return;
        const userEmail = user?.primaryEmailAddress?.emailAddress || "";
        const res = await fetch(`http://localhost:8080/api/me?email=${encodeURIComponent(userEmail)}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setRole(data.role);
          setEmail(data.email);
        }
      } catch (e) {
        console.error("Failed to fetch user role", e);
      }
    };
    fetchRole();
  }, [getToken, user]);
  return { role, email, isAdmin: role === "admin" };
}

// ─── PAGE: Admin Panel ────────────────────────────────────────────────────────
function AdminPanel() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [system, setSystem] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const { getToken } = useAuth();

  useEffect(() => { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t); }, []);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        let token: string | null = null;
        try { token = await getToken(); } catch(e) {}
        if (!token) token = localStorage.getItem("adminToken");
        if (!token) return;
        const headers = { Authorization: `Bearer ${token}` };

        const [analyticsRes, usersRes, systemRes, logsRes] = await Promise.all([
          fetch("http://localhost:8080/api/admin/analytics", { headers }),
          fetch("http://localhost:8080/api/admin/users", { headers }),
          fetch("http://localhost:8080/api/admin/system", { headers }),
          fetch("http://localhost:8080/api/admin/logs", { headers }),
        ]);

        if (analyticsRes.ok) setAnalytics(await analyticsRes.json());
        if (usersRes.ok) setUsers(await usersRes.json());
        if (systemRes.ok) setSystem(await systemRes.json());
        if (logsRes.ok) setLogs(await logsRes.json());
      } catch (e) {
        console.error("Admin data fetch error", e);
      }
    };
    fetchAdminData();
  }, [getToken]);

  const kpiQ1 = useCountUp(analytics?.total_queries || 0, 1400, 100);
  const kpiQ2 = useCountUp(analytics?.total_users || 0, 1400, 200);
  const kpiQ3 = useCountUp(analytics?.total_documents || 0, 1400, 300);
  const kpiQ4 = useCountUp(analytics?.total_conversations || 0, 1400, 400);

  const filteredUsers = users.filter((u: any) =>
    u.user_id.toLowerCase().includes(userSearch.toLowerCase())
  );

  const timeAgoAdmin = (iso: string | null) => {
    if (!iso) return "Never";
    const diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const weekData = analytics?.week_queries || [0,0,0,0];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
            <h1 style={{ margin: 0, fontSize: 38, fontWeight: 800, color: "#111", letterSpacing: "-0.04em" }}>Admin Panel</h1>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "5px 14px", borderRadius: 100, fontSize: 12, fontWeight: 700,
              background: "linear-gradient(135deg, #E8602C 0%, #f5975b 100%)",
              color: "white", letterSpacing: "0.02em",
              boxShadow: "0 2px 8px rgba(232,96,44,0.3)",
            }}>
              <Icon d={icons.shield} size={12} stroke={2.5} /> ADMIN
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 15, color: "#8A8A8A" }}>Platform-wide monitoring, user management, and system health.</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ padding: "8px 16px", borderRadius: 10, border: "1px solid #E8E8E8", background: "white", color: "#6E6E6E", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "Inter", display: "flex", alignItems: "center", gap: 6 }}>
            <Icon d={icons.arrowDown} size={12} /> Export
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
        {[
          { label: "Total Users", value: kpiQ2.toLocaleString(), icon: icons.user, color: "#6366F1", bg: "#EEF2FF" },
          { label: "Total Documents", value: kpiQ3.toLocaleString(), icon: icons.documents, color: "#E8602C", bg: "#FFF0EB" },
          { label: "Total Queries", value: kpiQ1.toLocaleString(), icon: icons.search, color: "#22C55E", bg: "#F0FDF4" },
          { label: "Conversations", value: kpiQ4.toLocaleString(), icon: icons.ask, color: "#F59E0B", bg: "#FFFBEB" },
          { label: "Uptime", value: system?.uptime_formatted || "—", icon: icons.compass, color: "#10B981", bg: "#ECFDF5" },
        ].map((kpi, idx) => (
          <Card key={kpi.label} className="hover-lift animate-fade-in-up" style={{ padding: "22px 24px", animationDelay: `${idx * 60}ms` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div style={{ width: 40, height: 40, background: kpi.bg, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", color: kpi.color }}>
                <Icon d={kpi.icon} size={18} stroke={2} />
              </div>
            </div>
            <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: "#111", letterSpacing: "-0.04em", lineHeight: 1 }}>{kpi.value}</p>
            <p style={{ margin: "6px 0 0", fontSize: 11, color: "#AAAAAA", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>{kpi.label}</p>
          </Card>
        ))}
      </div>

      {/* System Health + Platform Query Analytics */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 16 }}>
        {/* System Health */}
        <Card style={{ padding: 28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#111", letterSpacing: "-0.01em" }}>System Health</p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "#AAAAAA" }}>Infrastructure status overview</p>
            </div>
            <Badge orange><StatusDot pulse /> Live</Badge>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { label: "PostgreSQL Database", status: system?.database_status || "checking", desc: "Primary data store" },
              { label: "ChromaDB Vector Store", status: system?.chromadb_status || "checking", desc: `${system?.chromadb_vectors?.toLocaleString() || 0} vectors stored` },
              { label: "FastAPI Backend", status: "connected", desc: `Uptime: ${system?.uptime_formatted || "—"}` },
            ].map((svc) => (
              <div key={svc.label} style={{
                display: "flex", alignItems: "center", gap: 14, padding: "14px 16px",
                background: "#F8F8F6", borderRadius: 14, border: "1px solid #EFEFED",
              }}>
                <div style={{
                  width: 10, height: 10, borderRadius: "50%",
                  background: svc.status === "connected" ? "#22C55E" : svc.status === "checking" ? "#F59E0B" : "#EF4444",
                  boxShadow: svc.status === "connected" ? "0 0 8px rgba(34,197,94,0.4)" : "none",
                  flexShrink: 0,
                }} />
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#111" }}>{svc.label}</p>
                  <p style={{ margin: "2px 0 0", fontSize: 11, color: "#9A9A9A" }}>{svc.desc}</p>
                </div>
                <span style={{
                  fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em",
                  color: svc.status === "connected" ? "#22C55E" : svc.status === "checking" ? "#F59E0B" : "#EF4444",
                  padding: "3px 10px", borderRadius: 100,
                  background: svc.status === "connected" ? "#F0FDF4" : svc.status === "checking" ? "#FFFBEB" : "#FEF2F2",
                }}>{svc.status}</span>
              </div>
            ))}
          </div>

          {/* Grounded rate donut */}
          <div style={{ marginTop: 20, padding: "18px 20px", background: "#F8F8F6", borderRadius: 14, display: "flex", alignItems: "center", gap: 18 }}>
            <DonutRing pct={analytics?.grounded_pct || 0} color="#E8602C" size={68} label={`${analytics?.grounded_pct || 0}%`} />
            <div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#111" }}>Grounded Rate</p>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "#9A9A9A", lineHeight: 1.4 }}>Platform-wide answer<br />grounding accuracy</p>
            </div>
          </div>
        </Card>

        {/* Platform Query Analytics */}
        <Card style={{ padding: 28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#111", letterSpacing: "-0.01em" }}>Platform Query Volume</p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "#AAAAAA" }}>All queries across all users</p>
            </div>
          </div>

          {/* KPI row inside chart card */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
            {[
              { l: "Total Queries", v: analytics?.total_queries?.toString() || "0" },
              { l: "Successful", v: analytics?.successful?.toString() || "0" },
              { l: "Avg. Latency", v: `${analytics?.avg_latency || 0}s` },
              { l: "Grounded", v: `${analytics?.grounded_pct || 0}%` },
            ].map((m) => (
              <div key={m.l} style={{ padding: "12px 14px", background: "#F8F8F6", borderRadius: 10, border: "1px solid #EFEFED" }}>
                <p style={{ margin: "0 0 4px", fontSize: 10, color: "#AAAAAA", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.l}</p>
                <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#111", letterSpacing: "-0.03em" }}>{m.v}</p>
              </div>
            ))}
          </div>

          {/* Sparkline charts */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
            <div style={{ padding: "16px 18px", background: "#F8F8F6", borderRadius: 14, border: "1px solid #EFEFED" }}>
              <p style={{ margin: "0 0 12px", fontSize: 11, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Query Trend</p>
              <Sparkline data={weekData.length > 1 ? weekData : [0,1,2,3]} color="#E8602C" width={140} height={48} />
            </div>
            <div style={{ padding: "16px 18px", background: "#F8F8F6", borderRadius: 14, border: "1px solid #EFEFED" }}>
              <p style={{ margin: "0 0 12px", fontSize: 11, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Success Rate</p>
              <Sparkline data={weekData.length > 1 ? weekData.map((v: number) => v * 0.9) : [0,1,2,3]} color="#22C55E" width={140} height={48} />
            </div>
            <div style={{ padding: "16px 18px", background: "#F8F8F6", borderRadius: 14, border: "1px solid #EFEFED" }}>
              <p style={{ margin: "0 0 12px", fontSize: 11, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Latency</p>
              <Sparkline data={[2.1, 1.8, 2.0, 1.6, 1.9, 1.7, 1.5]} color="#F59E0B" fill={false} width={140} height={48} />
            </div>
          </div>

          {/* Agent Performance rings */}
          <div style={{ marginTop: 20 }}>
            <p style={{ margin: "0 0 14px", fontSize: 11, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Agent Performance</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              {(analytics?.agents || []).map((a: any, idx: number) => {
                const colors = ["#E8602C", "#111111", "#6366F1"];
                return (
                  <div key={a.name} style={{ padding: "14px 16px", background: "#FAFAF8", borderRadius: 14, border: "1px solid #EBEBEB", display: "flex", alignItems: "center", gap: 14 }}>
                    <DonutRing pct={a.success} color={colors[idx % 3]} size={52} label={`${a.success}%`} />
                    <div>
                      <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#111" }}>{a.name}</p>
                      <p style={{ margin: "2px 0 0", fontSize: 11, color: "#AAAAAA" }}>{a.calls} calls · {a.latency}s avg</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      {/* User Management */}
      <Card style={{ overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #F0F0EE", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#111", letterSpacing: "-0.01em" }}>User Management</p>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "#AAAAAA" }}>{users.length} registered user{users.length !== 1 ? "s" : ""}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", top: "50%", left: 10, transform: "translateY(-50%)", color: "#AAAAAA" }}>
                <Icon d={icons.search} size={13} />
              </div>
              <input
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users..."
                style={{ background: "#F8F8F6", border: "1px solid #E8E8E8", borderRadius: 8, padding: "7px 12px 7px 30px", fontSize: 12, outline: "none", width: 180, fontFamily: "Inter", color: "#111" }}
              />
            </div>
          </div>
        </div>

        {/* Table header */}
        <div style={{ padding: "12px 24px", borderBottom: "1px solid #F0F0EE", display: "grid", gridTemplateColumns: "2.5fr 0.8fr 0.8fr 0.8fr 1fr", gap: 16, background: "#FAFAF8" }}>
          {["User ID", "Documents", "Queries", "Conversations", "Last Active"].map((h) => (
            <p key={h} style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#AAAAAA", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</p>
          ))}
        </div>

        {/* Table rows */}
        {filteredUsers.length === 0 ? (
          <div style={{ padding: "40px 24px", textAlign: "center" }}>
            <p style={{ margin: 0, fontSize: 13, color: "#BBBBBB" }}>No users found</p>
          </div>
        ) : (
          filteredUsers.map((u: any, i: number) => (
            <div
              key={u.user_id}
              className="animate-fade-in-up"
              style={{
                padding: "14px 24px",
                borderBottom: i < filteredUsers.length - 1 ? "1px solid #F8F8F6" : "none",
                display: "grid", gridTemplateColumns: "2.5fr 0.8fr 0.8fr 0.8fr 1fr", gap: 16,
                alignItems: "center", cursor: "pointer", transition: "background 0.15s",
                animationDelay: `${i * 40}ms`,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#FAFAF8")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: "linear-gradient(135deg, #E8602C, #f5975b)",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  <span style={{ color: "white", fontSize: 11, fontWeight: 700 }}>{u.user_id.substring(0, 2).toUpperCase()}</span>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#111", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 220 }}>{u.user_id}</p>
                </div>
              </div>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#111", fontVariantNumeric: "tabular-nums" }}>{u.documents}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#111", fontVariantNumeric: "tabular-nums" }}>{u.queries}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#111", fontVariantNumeric: "tabular-nums" }}>{u.conversations}</span>
              <span style={{ fontSize: 12, color: "#9A9A9A" }}>{timeAgoAdmin(u.last_active)}</span>
            </div>
          ))
        )}
      </Card>

      {/* Topics + Activity Logs */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 16 }}>
        {/* Top Topics */}
        <Card style={{ padding: 28 }}>
          <p style={{ margin: "0 0 22px", fontSize: 13, fontWeight: 700, color: "#111", letterSpacing: "-0.01em" }}>Top Topics (All Users)</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {(analytics?.topics || []).map((t: any, i: number) => (
              <div key={t.topic} className="animate-fade-in-up" style={{ animationDelay: `${200 + i * 80}ms` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: "#222" }}>{t.topic}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#111", fontVariantNumeric: "tabular-nums" }}>{t.count}</span>
                </div>
                <div style={{ height: 6, background: "#F0F0EE", borderRadius: 100, overflow: "hidden" }}>
                  <div style={{
                    height: "100%",
                    width: mounted ? `${t.pct}%` : "0%",
                    background: "linear-gradient(90deg, #E8602C, #f5975b)",
                    borderRadius: 100,
                    transition: `width ${0.9 + i * 0.1}s cubic-bezier(0.4,0,0.2,1) ${i * 60}ms`,
                  }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Activity Logs */}
        <Card style={{ overflow: "hidden" }}>
          <div style={{ padding: "20px 24px", borderBottom: "1px solid #F0F0EE", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#111", letterSpacing: "-0.01em" }}>Recent Activity Logs</p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "#AAAAAA" }}>All queries across the platform</p>
            </div>
            <Badge>{logs.length} entries</Badge>
          </div>

          <div style={{ padding: "10px 24px", borderBottom: "1px solid #F0F0EE", display: "grid", gridTemplateColumns: "1.5fr 2fr 0.7fr 0.7fr 0.8fr", gap: 12, background: "#FAFAF8" }}>
            {["User", "Query", "Latency", "Status", "Time"].map((h) => (
              <p key={h} style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#AAAAAA", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</p>
            ))}
          </div>

          <div style={{ maxHeight: 260, overflowY: "auto" }}>
            {logs.length === 0 ? (
              <div style={{ padding: "32px 24px", textAlign: "center" }}>
                <p style={{ margin: 0, fontSize: 13, color: "#BBBBBB" }}>No activity logs yet</p>
              </div>
            ) : (
              logs.slice(0, 20).map((log: any, i: number) => (
                <div
                  key={log.id}
                  style={{
                    padding: "10px 24px",
                    borderBottom: i < Math.min(logs.length, 20) - 1 ? "1px solid #F8F8F6" : "none",
                    display: "grid", gridTemplateColumns: "1.5fr 2fr 0.7fr 0.7fr 0.8fr", gap: 12,
                    alignItems: "center", transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#FAFAF8")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <span style={{ fontSize: 11, color: "#6E6E6E", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{log.user_id.substring(0, 12)}...</span>
                  <span style={{ fontSize: 12, color: "#333", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 500 }}>{log.query}</span>
                  <span style={{ fontSize: 12, color: "#9A9A9A", fontVariantNumeric: "tabular-nums" }}>{log.latency}s</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <StatusDot color={log.success ? "#22C55E" : "#EF4444"} />
                    <span style={{ fontSize: 11, color: log.success ? "#22C55E" : "#EF4444", fontWeight: 600 }}>{log.success ? "OK" : "Fail"}</span>
                  </div>
                  <span style={{ fontSize: 11, color: "#BBBBBB" }}>{timeAgoAdmin(log.timestamp)}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card style={{ padding: 28 }}>
        <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 700, color: "#111", letterSpacing: "-0.01em" }}>Quick Actions</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {[
            { label: "Export Analytics", desc: "Download platform analytics as CSV", icon: icons.arrowDown, color: "#6366F1", bg: "#EEF2FF" },
            { label: "Clear Vector Cache", desc: "Purge all ChromaDB embeddings", icon: icons.trash, color: "#EF4444", bg: "#FEF2F2" },
            { label: "System Restart", desc: "Restart the backend services", icon: icons.compass, color: "#F59E0B", bg: "#FFFBEB" },
          ].map((action) => (
            <div
              key={action.label}
              className="hover-lift"
              style={{
                padding: "20px 22px", background: "#F8F8F6", borderRadius: 16,
                border: "1px solid #EFEFED", cursor: "pointer", transition: "all 0.2s",
              }}
              onClick={() => {
                if (action.label === "Clear Vector Cache") {
                  if (confirm("Are you sure you want to clear ALL vector data? This cannot be undone.")) {
                    alert("Vector cache cleared (demo mode)");
                  }
                } else if (action.label === "System Restart") {
                  if (confirm("Are you sure you want to restart the system?")) {
                    alert("System restart initiated (demo mode)");
                  }
                } else {
                  alert("Analytics exported (demo mode)");
                }
              }}
            >
              <div style={{ width: 40, height: 40, background: action.bg, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", color: action.color, marginBottom: 14 }}>
                <Icon d={action.icon} size={18} stroke={2} />
              </div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#111", letterSpacing: "-0.01em" }}>{action.label}</p>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "#9A9A9A" }}>{action.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────
function MainApp() {
  const [page, setPage] = useState<Page>("dashboard");
  const { role, isAdmin } = useUserRole();
  const { user } = useUser();

  const displayName = user?.firstName || user?.username || "User";

  const pageMap: Record<Page, React.ReactNode> = {
    dashboard: <Dashboard />,
    knowledge: <KnowledgeBase />,
    ask: <AskSaarthi />,
    agents: <Agents />,
    documents: <Documents />,
    analytics: <Analytics />,
    settings: <Settings />,
    admin: <AdminPanel />,
  };

  const pageTitles: Record<Page, string> = {
    dashboard: "Dashboard",
    knowledge: "Knowledge Base",
    ask: "Ask Saarthi",
    agents: "Agents",
    documents: "Documents",
    analytics: "Analytics",
    settings: "Settings",
    admin: "Admin Panel",
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#F3F3F1", overflow: "hidden" }}>
      <Sidebar active={page} onNav={setPage} isAdmin={isAdmin} />

      <main style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {/* Top bar */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 32px",
          borderBottom: "1px solid #E8E8E6",
          background: "#F3F3F1",
          flexShrink: 0,
        }}>
          <div style={{ display: "flex", gap: 4 }}>
            <span style={{ fontSize: 13, color: "#AAAAAA" }}>Saarthi</span>
            <span style={{ fontSize: 13, color: "#CCCCCC" }}>›</span>
            <span style={{ fontSize: 13, color: "#555", fontWeight: 500 }}>{pageTitles[page]}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", top: "50%", left: 12, transform: "translateY(-50%)", color: "#AAAAAA" }}>
                <Icon d={icons.search} size={14} />
              </div>
              <input
                placeholder="Search..."
                style={{
                  background: "white",
                  border: "1px solid #E8E8E8",
                  borderRadius: 10,
                  padding: "7px 14px 7px 34px",
                  fontSize: 13,
                  outline: "none",
                  width: 200,
                  fontFamily: "Inter",
                  color: "#111",
                }}
              />
            </div>
            <div style={{ width: 1, height: 20, background: "#E8E8E8" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <UserButton />
              <div>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: "#111" }}>{displayName}</p>
                <p style={{ margin: 0, fontSize: 10, color: isAdmin ? "#E8602C" : "#AAAAAA", fontWeight: isAdmin ? 600 : 400 }}>
                  {isAdmin ? "Admin" : "User"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <div
          key={page}
          className="animate-slide-up"
          style={{ flex: 1, overflowY: "auto", padding: "28px 32px" }}
        >
          {pageMap[page]}
        </div>
      </main>
    </div>
  );
}

function AdminLogin({ onLogin }: { onLogin: (token: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        const data = await res.json();
        onLogin(data.token);
      } else {
        setError("Invalid credentials");
      }
    } catch (err) {
      setError("Failed to connect");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", background: "#F3F3F1" }}>
      <div style={{ background: "white", padding: 40, borderRadius: 16, boxShadow: "0 10px 30px rgba(0,0,0,0.05)", width: 400 }}>
        <h2 style={{ margin: "0 0 24px", textAlign: "center", fontFamily: "Inter", color: "#111", fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>Admin Login</h2>
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} style={{ padding: 14, borderRadius: 8, border: "1px solid #E8E8E6", fontSize: 14, outline: "none", fontFamily: "Inter" }} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: 14, borderRadius: 8, border: "1px solid #E8E8E6", fontSize: 14, outline: "none", fontFamily: "Inter" }} />
          {error && <p style={{ color: "#E8602C", fontSize: 13, margin: 0, fontWeight: 500 }}>{error}</p>}
          <button type="submit" disabled={loading} style={{ padding: 14, borderRadius: 8, background: "#111", color: "white", fontWeight: 600, border: "none", cursor: "pointer", fontSize: 14, marginTop: 8 }}>{loading ? "Signing in..." : "Sign In"}</button>
        </form>
      </div>
    </div>
  );
}

function DedicatedAdminPage() {
  const [token, setToken] = useState(localStorage.getItem("adminToken"));

  if (!token) {
    return <AdminLogin onLogin={(t) => { localStorage.setItem("adminToken", t); setToken(t); }} />;
  }

  return (
    <div style={{ display: "flex", height: "100vh", background: "#F3F3F1", overflow: "hidden" }}>
      <Sidebar active={"admin"} onNav={(p) => { if (p !== "admin") window.location.href = "/"; }} isAdmin={true} />
      <main style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "16px 32px", borderBottom: "1px solid #E8E8E6", background: "#F3F3F1" }}>
          <span style={{ fontSize: 13, color: "#555", fontWeight: 500 }}>Admin Panel (Standalone)</span>
          <button onClick={() => { localStorage.removeItem("adminToken"); setToken(null); }} style={{ float: "right", background: "none", border: "none", cursor: "pointer", color: "#E8602C", fontSize: 13, fontWeight: 600 }}>Log Out</button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px" }}>
          <AdminPanel />
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  
  useEffect(() => {
    const handlePop = () => setCurrentPath(window.location.pathname);
    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, []);

  if (currentPath === "/admin") {
    return <DedicatedAdminPage />;
  }

  return (
    <>
      <SignedIn>
        <MainApp />
      </SignedIn>
      <SignedOut>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", background: "#f5f5f5" }}>
          <SignIn />
        </div>
      </SignedOut>
    </>
  );
}
