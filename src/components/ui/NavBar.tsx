import Link from "next/link";

const VIEWS = [
  { href: "/caso", label: "TABLERO" },
  { href: "/agente", label: "AGENTE" },
  { href: "/quiz", label: "QUIZ" },
];

/** `bare` hides the owner views (the recipient's quiz shows the brand only). */
export function NavBar({ current, bare }: { current?: string; bare?: boolean }) {
  return (
    <header className="navbar">
      <Link className="brand" href="/"><i />ATÍNALE</Link>
      {!bare && (
        <nav className="seg" aria-label="Vistas">
          {VIEWS.map((v) => (
            <Link key={v.href} href={v.href} aria-current={current === v.href ? "page" : undefined}>{v.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
