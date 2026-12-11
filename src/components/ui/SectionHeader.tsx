export function SectionHeader({ title, right }: { title: string; right?: React.ReactNode }) {
  return <div className="section-h"><h2>{title}</h2>{right}</div>;
}
