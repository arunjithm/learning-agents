import { ImageResponse } from "next/og";

export const alt = "Learning Agents: an illustrated course on how AI agents work";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function OG() {
  const parts = [["Foundations", "#818cf8"], ["Orchestration", "#2dd4bf"], ["Knowledge & tools", "#fbbf24"], ["SE agents", "#c084fc"], ["Governance & build", "#fb7185"]];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0b1020", color: "#e5e7eb", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30, color: "#a5b4fc" }}>
          <div style={{ width: 40, height: 40, borderRadius: 20, border: "4px dashed #818cf8" }} />
          Learning Agents
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 78, fontWeight: 800, lineHeight: 1.05 }}>Learn how AI agents</div>
          <div style={{ fontSize: 78, fontWeight: 800, lineHeight: 1.05, color: "#2dd4bf" }}>really work.</div>
          <div style={{ marginTop: 24, fontSize: 30, color: "#9ca3af" }}>16 illustrated lessons, from first principles to a working multi-agent system.</div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {parts.map(([n, c]) => (
            <div key={n} style={{ display: "flex", padding: "10px 18px", borderRadius: 999, border: `2px solid ${c}`, color: c, fontSize: 22 }}>{n}</div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
