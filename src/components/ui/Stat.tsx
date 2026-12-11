export function Stat({ value, label, size = "md" }: { value: string | number; label: string; size?: "sm" | "md" }) {
  return <div className={`stat ${size === "sm" ? "sm" : ""}`}><b>{value}</b><span>{label}</span></div>;
}
