export const axisProps = {
  stroke: "var(--chart-text)",
  tick: { fill: "var(--chart-text)", fontSize: 12 },
  tickLine: false,
  axisLine: false,
} as const;

export const tooltipStyle = {
  contentStyle: {
    background: "rgba(15, 18, 26, 0.95)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 12,
    color: "#f1f5f9",
    fontSize: 12,
    boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
  },
  labelStyle: { color: "#94a3b8", marginBottom: 4 },
  itemStyle: { color: "#f1f5f9", padding: 0 },
  cursor: { fill: "rgba(100,116,139,0.08)" },
} as const;
