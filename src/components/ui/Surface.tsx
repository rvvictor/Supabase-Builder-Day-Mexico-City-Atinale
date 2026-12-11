export function Surface({ size = "md", children }: { size?: "sm" | "md"; children: React.ReactNode }) {
  return <div className={`surface ${size === "sm" ? "sm" : ""}`}>{children}</div>;
}
