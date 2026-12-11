export function Legend({ items }: { items: string[] }) {
  return <div className="legend">{items.map((i) => <span key={i}><i />{i}</span>)}</div>;
}
