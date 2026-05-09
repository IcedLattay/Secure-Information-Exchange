// ─── Shared UI Primitives ─────────────────────────────────────────────────────
// Reusable low-level building blocks used across all step panels.

const PINK_GRAD   = "linear-gradient(180deg,#ff9fc6 0%,#ff4488 30%,#e8005a 70%,#cc0050 100%)";
const CHROME_GRAD = "linear-gradient(180deg,#e8e8e8 0%,#c8c8c8 50%,#b0b0b0 100%)";

// ── Glossy gel-style button (pink or chrome variant) ──────────────────────────
export function GlossButton({ onClick, disabled, children, variant = "pink", style = {} }) {
  const variantStyles = variant === "pink"
    ? {
        background: PINK_GRAD,
        border: "2px solid #990038",
        color: "#fff",
        textShadow: "0 1px 2px rgba(0,0,0,0.35)",
        boxShadow: "0 4px 12px rgba(232,0,90,0.45), inset 0 1px 0 rgba(255,255,255,0.4)",
      }
    : {
        background: CHROME_GRAD,
        border: "2px solid #888",
        color: "#333",
        boxShadow: "0 3px 8px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.7)",
      };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "inline-flex", alignItems: "center", gap: 8,
        padding: "10px 26px", borderRadius: 30,
        fontFamily: "'Nunito', sans-serif", fontSize: 13,
        fontWeight: 800, letterSpacing: 1,
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.4 : 1,
        transition: "filter 0.1s, transform 0.1s",
        ...variantStyles,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

// ── Section label (small pink all-caps heading) ───────────────────────────────
export function SectionLabel({ children }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 800, letterSpacing: 2,
      color: "#cc0050", marginBottom: 8, textTransform: "uppercase",
    }}>
      {children}
    </div>
  );
}

// ── Pink gradient divider line ────────────────────────────────────────────────
export function Divider() {
  return (
    <div style={{
      height: 2, margin: "18px 0", borderRadius: 2,
      background: "linear-gradient(90deg, transparent, #ffb0cc 20%, #e8005a 50%, #ffb0cc 80%, transparent)",
    }} />
  );
}

// ── Monospace formula row with pink left border ───────────────────────────────
export function Formula({ children }) {
  return (
    <div style={{
      background: "linear-gradient(90deg, #fff6f9, #ffe8f0)",
      border: "1px solid #ffb0cc", borderLeft: "4px solid #e8005a",
      borderRadius: "0 8px 8px 0", padding: "10px 16px",
      fontFamily: "'Courier New', monospace", fontSize: 13,
      fontWeight: 700, color: "#333", marginBottom: 10, lineHeight: 1.5,
    }}>
      {children}
    </div>
  );
}

// ── Accent span for highlighted values inside Formula ─────────────────────────
export function Accent({ children }) {
  return <span style={{ color: "#e8005a", fontWeight: 800 }}>{children}</span>;
}

// ── Success / error badge ─────────────────────────────────────────────────────
export function StatusTag({ ok, children }) {
  return (
    <div style={{
      display: "inline-block", padding: "6px 18px", borderRadius: 30,
      fontFamily: "'Nunito', sans-serif", fontSize: 12, fontWeight: 800,
      marginTop: 12,
      background: ok
        ? "linear-gradient(180deg, #b6f5cc, #4cde7a)"
        : "linear-gradient(180deg, #ffb0b0, #ff4444)",
      border: ok ? "2px solid #22aa55" : "2px solid #cc0000",
      color: ok ? "#0a5523" : "#fff",
      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
    }}>
      {children}
    </div>
  );
}

// ── Info stat card (label + big number) ──────────────────────────────────────
export function InfoCard({ label, value }) {
  return (
    <div style={{
      background: "linear-gradient(180deg, #fff 0%, #f0f0f0 100%)",
      border: "2px solid #ccc", borderRadius: 14, padding: "12px 10px",
      textAlign: "center",
      boxShadow: "0 3px 10px rgba(0,0,0,0.1), inset 0 1px 0 #fff",
    }}>
      <div style={{ fontSize: 10, fontWeight: 800, color: "#cc0050", letterSpacing: 1, marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: "#222" }}>{value}</div>
    </div>
  );
}

// ── Block card (used in Encrypt and Decrypt steps) ────────────────────────────
export function BlockCard({ index, badgeColor, children }) {
  const isGreen = badgeColor === "green";
  return (
    <div style={{
      background: "linear-gradient(180deg, #fff, #f5f5f5)",
      border: "2px solid #e0e0e0",
      borderTop: `3px solid ${isGreen ? "#66dd99" : "#ff80aa"}`,
      borderRadius: 12, padding: "14px 18px", marginBottom: 12,
      boxShadow: "0 3px 10px rgba(0,0,0,0.07), inset 0 1px 0 #fff",
    }}>
      <div style={{
        display: "inline-block",
        background: isGreen
          ? "linear-gradient(180deg,#88eebb,#22aa66)"
          : "linear-gradient(180deg,#ff9fc6,#e8005a)",
        color: "#fff", fontSize: 10, fontWeight: 800,
        padding: "3px 12px", borderRadius: 20, marginBottom: 10,
        letterSpacing: 1,
        boxShadow: isGreen
          ? "0 2px 6px rgba(0,180,80,0.35)"
          : "0 2px 6px rgba(232,0,90,0.35)",
      }}>
        BLOCK {index + 1}
      </div>
      {children}
    </div>
  );
}

// ── Two-column layout used inside block cards ─────────────────────────────────
export function BlockGrid({ children }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
      {children}
    </div>
  );
}

// ── Column inside a BlockGrid ─────────────────────────────────────────────────
export function BlockColumn({ label, children }) {
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 800, color: "#aaa", letterSpacing: 1, marginBottom: 4 }}>
        {label}
      </div>
      {children}
    </div>
  );
}

// ── Chrome-style text input ───────────────────────────────────────────────────
export function ChromeInput({ value, onChange, type = "text", style = {} }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      style={{
        background: "linear-gradient(180deg, #d8d8d8 0%, #f8f8f8 15%, #fff 100%)",
        border: "2px solid #aaa", borderRadius: 8,
        padding: "9px 14px",
        fontFamily: "'Nunito', sans-serif", fontSize: 14, color: "#333",
        boxShadow: "inset 0 2px 6px rgba(0,0,0,0.12)",
        outline: "none", width: "100%",
        ...style,
      }}
    />
  );
}

// ── Small hint text below inputs ──────────────────────────────────────────────
export function HintText({ children }) {
  return (
    <div style={{ fontSize: 12, color: "#888", marginTop: 5, fontWeight: 600 }}>
      {children}
    </div>
  );
}
