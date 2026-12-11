export function Chip({ tone, size = "md", children }: { tone?: "ok" | "warn" | "bad"; size?: "sm" | "md"; children: React.ReactNode }) {
  return <span className={`chip ${tone ?? ""} ${size === "sm" ? "sm" : ""}`}>{children}</span>;
}
