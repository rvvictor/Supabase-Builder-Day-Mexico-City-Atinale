/** One layout per recipe: dashboard (board + side panel) and flow (single column). */
export function PageLayout({ recipe, children }: { recipe: "dashboard" | "flow"; children: React.ReactNode }) {
  return <main className="page"><div className={`layout-${recipe}`}>{children}</div></main>;
}
