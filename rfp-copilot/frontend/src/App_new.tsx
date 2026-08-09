import { useState, useEffect, useRef } from "react";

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
  user: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 11a4 4 0 100-8 4 4 0 000 8z",
  mic: "M12 1a3 3 0 013 3v8a3 3 0 01-6 0V4a3 3 0 013-3z M19 10v2a7 7 0 01-14 0v-2 M12 19v4 M8 23h8",
};

// ─── Types ────────────────────────────────────────────────────────────────────
type Page = "dashboard" | "knowledge" | "ask" | "agents" | "documents" | "analytics" | "settings";

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const navItems: { id: Page; label: string; icon: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: icons.dashboard },
  { id: "knowledge", label: "Knowledge Base", icon: icons.knowledge },
  { id: "ask", label: "Ask Saarthi", icon: icons.ask },
  { id: "agents", label: "Agents", icon: icons.agents },
  { id: "documents", label: "Documents", icon: icons.documents },
  { id: "analytics", label: "Analytics", icon: icons.analytics },
  { id: "settings", label: "Settings", icon: icons.settings },
];

function Sidebar({ active, onNav }: { active: Page; onNav: (p: Page) => void }) {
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
        {navItems.map((item) => {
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
function Card({ children, style = {}, className = "" }: { children: React.ReactNode; style?: React.CSSProperties; className?: string }) {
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

// ─── PAGE: Dashboard ──────────────────────────────────────────────────────────
function Dashboard() {
  const bars = [42, 65, 38, 80, 55, 90, 72];
  const days = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 38, fontWeight: 800, color: "#111111", letterSpacing: "-0.04em", lineHeight: 1.1 }}>
            Good morning, Narayan.
          </h1>
          <p style={{ margin: "8px 0 0", fontSize: 16, color: "#8A8A8A", fontWeight: 400 }}>
            Your knowledge workspace is ready.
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
            { val: "12", label: "Documents indexed" },
            { val: "428", label: "Chunks retrieved" },
            { val: "96.4%", label: "Grounded responses" },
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
              { label: "Documents", value: "128" },
              { label: "Knowledge Chunks", value: "4,820" },
              { label: "Active Sources", value: "17" },
              { label: "Retrieval Accuracy", value: "94.8%" },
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
            {[
              { name: "Annual Report 2026.pdf", time: "Indexed 8 minutes ago", status: "ready" },
              { name: "Engineering Handbook.pdf", time: "Indexed 1 hour ago", status: "ready" },
              { name: "Product Documentation.pdf", time: "Updated yesterday", status: "updated" },
              { name: "HR Policy 2026.pdf", time: "Indexed 2 days ago", status: "ready" },
            ].map((item) => (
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
                <StatusDot color={item.status === "updated" ? "#F59E0B" : "#22C55E"} pulse />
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
            {[
              { label: "Most searched topic", value: "Engineering Policies", icon: "🔍" },
              { label: "Most retrieved source", value: "Employee Handbook", icon: "📄" },
              { label: "Knowledge gap detected", value: "Cloud deployment guidelines", icon: "⚠️" },
            ].map((item) => (
              <div
                key={item.label}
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
                <span style={{ fontSize: 18 }}>{item.icon}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 11, color: "#AAAAAA", fontWeight: 500 }}>{item.label}</p>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#111", marginTop: 2 }}>{item.value}</p>
                </div>
                <Icon d={icons.chevronRight} size={14} />
              </div>
            ))}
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
              { l: "Queries", v: "1,248" },
              { l: "Avg. Response", v: "1.8s" },
              { l: "Grounded", v: "96.4%" },
              { l: "Failed", v: "3.1%" },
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
      role: "user",
      text: "What is our remote work policy?",
    },
    {
      role: "ai",
      text: "According to the Employee Handbook, employees can work remotely up to three days per week, subject to team approval. Remote work requests must be submitted at least 48 hours in advance and approved by the direct manager.",
      sources: ["Employee Handbook.pdf · Page 42", "HR Policy 2026.pdf · Page 8"],
      trace: ["Router Agent", "Retrieval Agent", "Verification Agent"],
    },
  ]);
  const [input, setInput] = useState("");
  const [expandedSources, setExpandedSources] = useState<number[]>([1]);
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const send = () => {
    if (!input.trim()) return;
    const q = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Based on your organization's knowledge base, I found relevant information in multiple documents. The answer has been grounded against verified sources with 96.4% confidence.",
          sources: ["Company Policy 2026.pdf · Page 14", "Internal Guidelines.pdf · Page 3"],
          trace: ["Router Agent", "Retrieval Agent", "Verification Agent"],
        },
      ]);
      setExpandedSources((prev) => [...prev, messages.length + 1]);
    }, 1800);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", gap: 0 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 38, fontWeight: 800, color: "#111", letterSpacing: "-0.04em" }}>Ask Saarthi</h1>
          <p style={{ margin: "6px 0 0", fontSize: 15, color: "#8A8A8A" }}>Search your organization's knowledge with grounded AI.</p>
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
                    {msg.text}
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
            <button style={{ background: "none", border: "none", color: "#BBBBBB", cursor: "pointer", display: "flex" }}>
              <Icon d={icons.attach} size={18} />
            </button>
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
            <button style={{ background: "none", border: "none", color: "#BBBBBB", cursor: "pointer", display: "flex" }}>
              <Icon d={icons.mic} size={18} />
            </button>
            <button
              onClick={send}
              style={{
                width: 34,
                height: 34,
                background: "#111",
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
  );
}

// ─── PAGE: Knowledge Base ─────────────────────────────────────────────────────
function KnowledgeBase() {
  const docs = [
    { name: "Employee Handbook 2026", type: "PDF", pages: 84, chunks: 342, indexed: "12 min ago", status: "ready" },
    { name: "Engineering Handbook", type: "PDF", pages: 156, chunks: 628, indexed: "1 hour ago", status: "ready" },
    { name: "Annual Report 2026", type: "PDF", pages: 48, chunks: 195, indexed: "8 min ago", status: "ready" },
    { name: "Product Documentation", type: "PDF", pages: 210, chunks: 840, indexed: "Yesterday", status: "updated" },
    { name: "HR Policy 2026", type: "PDF", pages: 32, chunks: 128, indexed: "2 days ago", status: "ready" },
    { name: "Cloud Architecture Guide", type: "PDF", pages: 94, chunks: 376, indexed: "3 days ago", status: "indexing" },
  ];

  const [search, setSearch] = useState("");
  const filtered = docs.filter((d) => d.name.toLowerCase().includes(search.toLowerCase()));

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
          { label: "Documents", value: "128" },
          { label: "Chunks", value: "4,820" },
          { label: "Sources", value: "17" },
          { label: "Retrieval Quality", value: "94.8%" },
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
        <div style={{ padding: "16px 24px", borderBottom: "1px solid #F0F0EE", display: "grid", gridTemplateColumns: "2fr 1fr 80px 80px 1fr 80px", gap: 16 }}>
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
              gridTemplateColumns: "2fr 1fr 80px 80px 1fr 80px",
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
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─── PAGE: Documents (Upload) ──────────────────────────────────────────────────
function Documents() {
  const [progress, setProgress] = useState(82);
  const [stage, setStage] = useState(3);
  const stages = ["Parsed", "Chunked", "Embedded", "Indexed"];
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (progress < 100) {
      const t = setTimeout(() => {
        setProgress((p) => Math.min(100, p + 3));
        setStage((s) => Math.min(4, Math.floor((progress + 3) / 25)));
      }, 300);
      return () => clearTimeout(t);
    }
  }, [progress]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 38, fontWeight: 800, color: "#111", letterSpacing: "-0.04em" }}>Document Upload</h1>
        <p style={{ margin: "6px 0 0", fontSize: 15, color: "#8A8A8A" }}>Documents are automatically parsed, chunked, embedded and indexed.</p>
      </div>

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
        onDrop={() => setDragging(false)}
      >
        <div style={{ width: 56, height: 56, background: "#F3F3F1", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <Icon d={icons.upload} size={24} stroke={1.5} />
        </div>
        <h3 style={{ margin: "0 0 8px", fontSize: 20, fontWeight: 700, color: "#111", letterSpacing: "-0.02em" }}>Drop your documents here</h3>
        <p style={{ margin: "0 0 24px", fontSize: 14, color: "#9A9A9A" }}>PDF, DOCX, TXT, CSV</p>
        <button style={{ background: "#111", color: "white", border: "none", borderRadius: 12, padding: "12px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "Inter" }}>
          Browse files
        </button>
      </Card>

      {/* Upload progress */}
      <Card style={{ padding: 28 }}>
        <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Processing Queue</p>

        <div style={{ display: "flex", alignItems: "flex-start", gap: 16, padding: "20px", background: "#F8F8F6", borderRadius: 16 }}>
          <div style={{ width: 40, height: 40, background: "#FFF0EB", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Icon d={icons.file} size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#111" }}>Employee_Handbook.pdf</p>
                <p style={{ margin: 0, fontSize: 12, color: "#9A9A9A", marginTop: 2 }}>2.4 MB · Uploading</p>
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
    </div>
  );
}

// ─── PAGE: Agents ─────────────────────────────────────────────────────────────
function Agents() {
  const [activeNode, setActiveNode] = useState<number | null>(null);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setActiveNode(i % 4);
      i++;
    }, 900);
    return () => clearInterval(interval);
  }, []);

  const agents = [
    { name: "Router Agent", icon: icons.compass, desc: "Determines the best workflow for each user request.", queries: "1,248", latency: "0.2s" },
    { name: "Retrieval Agent", icon: icons.search, desc: "Finds the most relevant knowledge from your indexed sources.", queries: "1,207", latency: "1.2s" },
    { name: "Verification Agent", icon: icons.shield, desc: "Validates retrieved evidence before generating the final answer.", queries: "1,201", latency: "0.4s" },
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
  useEffect(() => { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t); }, []);

  const q1 = useCountUp(1248, 1400, 100);
  const q2 = useCountUp(1207, 1400, 220);
  const q3 = useCountUp(964, 1400, 340);
  const q4 = useCountUp(18, 1400, 460);

  const dailyData = [142, 198, 167, 244, 289, 201, 307, 248, 322, 267, 418, 380, 291, 350];
  const labels = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun","Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  const maxD = Math.max(...dailyData);

  const successSparkline = [88, 91, 89, 94, 96, 93, 97, 95, 96, 98, 97, 96];
  const latencySparkline = [2.4, 2.1, 2.3, 1.9, 1.8, 2.0, 1.7, 1.9, 1.6, 1.8, 1.7, 1.8];
  const querySparkline   = [190, 220, 180, 260, 290, 210, 310, 250, 330, 270, 418, 380];

  const topics = [
    { topic: "Engineering Policies",    count: 312, pct: 78 },
    { topic: "Remote Work Guidelines",  count: 248, pct: 63 },
    { topic: "Employee Benefits",       count: 198, pct: 50 },
    { topic: "IT Security Protocols",   count: 156, pct: 39 },
    { topic: "Expense Reimbursement",   count: 124, pct: 31 },
  ];

  const agents = [
    { name: "Router Agent",       calls: 1248, success: 99.8, latency: "0.2s", color: "#E8602C" },
    { name: "Retrieval Agent",    calls: 1207, success: 96.8, latency: "1.2s", color: "#111111" },
    { name: "Verification Agent", calls: 1201, success: 97.1, latency: "0.4s", color: "#6366F1" },
  ];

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
        <div style={{ display: "flex", gap: 3, alignItems: "flex-end", height: 80 }}>
          {Array.from({ length: 24 }, (_, i) => {
            const p50 = 1.2 + Math.sin(i * 0.5) * 0.6 + Math.random() * 0.2;
            const p95 = p50 + 0.8 + Math.random() * 0.4;
            const maxH = 3.5;
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, height: "100%", cursor: "default" }}
                title={`${String(i).padStart(2,"0")}:00 — p50: ${p50.toFixed(1)}s, p95: ${p95.toFixed(1)}s`}
              >
                <div style={{ flex: 1, width: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 1 }}>
                  <div style={{ width: "100%", height: mounted ? `${(p95 / maxH) * 100}%` : "0%", background: "rgba(232,96,44,0.18)", borderRadius: "3px 3px 0 0", transition: `height ${0.7 + i * 0.02}s cubic-bezier(0.4,0,0.2,1)` }} />
                  <div style={{ width: "100%", height: mounted ? `${(p50 / maxH) * 100}%` : "0%", background: "#E8602C", borderRadius: "3px 3px 0 0", position: "relative", top: 0, marginTop: -Math.round((p50 / maxH) * 80), transition: `height ${0.7 + i * 0.02}s cubic-bezier(0.4,0,0.2,1)` }} />
                </div>
                {i % 6 === 0 && <span style={{ fontSize: 9, color: "#CCCCCC" }}>{String(i).padStart(2,"0")}h</span>}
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
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");
  const [topK, setTopK] = useState(5);
  const [chunkSize, setChunkSize] = useState(512);
  const [temp, setTemp] = useState(0.3);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 38, fontWeight: 800, color: "#111", letterSpacing: "-0.04em" }}>Settings</h1>
        <p style={{ margin: "6px 0 0", fontSize: 15, color: "#8A8A8A" }}>Configure your workspace and AI preferences.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Workspace */}
        <Card style={{ padding: 28 }}>
          <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Workspace</p>
          {[
            { label: "Workspace Name", value: "Narayan's Org" },
            { label: "Organization", value: "Cognizant" },
          ].map((f) => (
            <div key={f.label} style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#6E6E6E", marginBottom: 6 }}>{f.label}</label>
              <input
                defaultValue={f.value}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  background: "#F8F8F6",
                  border: "1px solid #E8E8E8",
                  borderRadius: 10,
                  fontSize: 14,
                  color: "#111",
                  outline: "none",
                  fontFamily: "Inter",
                  boxSizing: "border-box",
                }}
              />
            </div>
          ))}
          <div style={{ marginTop: 8, padding: "14px 16px", background: "#F8F8F6", borderRadius: 12, border: "1px solid #EBEBEB", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#111" }}>Members</p>
              <p style={{ margin: 0, fontSize: 12, color: "#9A9A9A" }}>8 members in this workspace</p>
            </div>
            <button style={{ background: "#111", color: "white", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "Inter" }}>Manage</button>
          </div>
        </Card>

        {/* AI Configuration */}
        <Card style={{ padding: 28 }}>
          <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>AI Configuration</p>

          <div style={{ marginBottom: 18 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#6E6E6E", marginBottom: 6 }}>Model</label>
            <select style={{ width: "100%", padding: "10px 14px", background: "#F8F8F6", border: "1px solid #E8E8E8", borderRadius: 10, fontSize: 14, color: "#111", fontFamily: "Inter", outline: "none", appearance: "none" }}>
              <option>claude-sonnet-5</option>
              <option>claude-opus-5</option>
              <option>claude-haiku-4-5</option>
            </select>
          </div>

          {[
            { label: `Temperature: ${temp}`, value: temp, min: 0, max: 1, step: 0.1, set: setTemp },
            { label: `Retrieval Top-K: ${topK}`, value: topK, min: 1, max: 20, step: 1, set: setTopK },
            { label: `Chunk Size: ${chunkSize} tokens`, value: chunkSize, min: 128, max: 1024, step: 64, set: setChunkSize },
          ].map((s) => (
            <div key={s.label} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#6E6E6E" }}>{s.label}</label>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.value}
                onChange={(e) => s.set(Number(e.target.value) as never)}
                style={{ width: "100%", accentColor: "#E8602C" }}
              />
            </div>
          ))}
        </Card>

        {/* Security */}
        <Card style={{ padding: 28 }}>
          <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Security</p>
          {[
            { label: "Authentication", desc: "SSO via Google Workspace", enabled: true },
            { label: "API Access", desc: "REST + GraphQL endpoints active", enabled: true },
            { label: "Role Permissions", desc: "Admin, Editor, Viewer roles", enabled: true },
          ].map((s) => (
            <div key={s.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: "1px solid #F5F5F3" }}>
              <div>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#111" }}>{s.label}</p>
                <p style={{ margin: 0, fontSize: 12, color: "#9A9A9A" }}>{s.desc}</p>
              </div>
              <div style={{ width: 36, height: 20, background: s.enabled ? "#E8602C" : "#E0E0E0", borderRadius: 100, position: "relative", cursor: "pointer" }}>
                <div style={{ width: 14, height: 14, background: "white", borderRadius: "50%", position: "absolute", top: 3, left: s.enabled ? 19 : 3, transition: "left 0.2s" }} />
              </div>
            </div>
          ))}
        </Card>

        {/* Appearance */}
        <Card style={{ padding: 28 }}>
          <p style={{ margin: "0 0 20px", fontSize: 13, fontWeight: 600, color: "#9A9A9A", textTransform: "uppercase", letterSpacing: "0.04em" }}>Appearance</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            {(["light", "dark", "system"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                style={{
                  padding: "14px 0",
                  borderRadius: 12,
                  border: theme === t ? "2px solid #E8602C" : "2px solid #E8E8E8",
                  background: theme === t ? "#FFF0EB" : "#F8F8F6",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                  color: theme === t ? "#E8602C" : "#6E6E6E",
                  textTransform: "capitalize",
                  fontFamily: "Inter",
                  transition: "all 0.15s",
                }}
              >
                {t === "light" ? "☀️" : t === "dark" ? "🌙" : "💻"} {t}
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState<Page>("dashboard");

  const pageMap: Record<Page, React.ReactNode> = {
    dashboard: <Dashboard />,
    knowledge: <KnowledgeBase />,
    ask: <AskSaarthi />,
    agents: <Agents />,
    documents: <Documents />,
    analytics: <Analytics />,
    settings: <Settings />,
  };

  const pageTitles: Record<Page, string> = {
    dashboard: "Dashboard",
    knowledge: "Knowledge Base",
    ask: "Ask Saarthi",
    agents: "Agents",
    documents: "Documents",
    analytics: "Analytics",
    settings: "Settings",
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#F3F3F1", overflow: "hidden" }}>
      <Sidebar active={page} onNav={setPage} />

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
              <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#E8602C,#f5975b)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ color: "white", fontSize: 12, fontWeight: 700 }}>N</span>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: "#111" }}>Narayan</p>
                <p style={{ margin: 0, fontSize: 10, color: "#AAAAAA" }}>Admin</p>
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
