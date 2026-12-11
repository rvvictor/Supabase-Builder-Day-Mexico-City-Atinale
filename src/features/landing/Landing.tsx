import Link from "next/link";
import "./landing.css";

const STEPS = [
  { n: "01", t: "Crea el caso", p: "Obtienes el link de agentes y un QR grande: \"Sé agente\".", hot: false },
  { n: "02", t: "Los amigos sueltan pistas", p: "Sin cuenta, en segundos. Aparecen en vivo: \"3 agentes aportando ahora\".", hot: false },
  { n: "03", t: "Proponer regalos", p: "5 tarjetas, cada una con las pistas que la justifican.", hot: false },
  { n: "04", t: "Eliges 3 y lanzas el quiz", p: "Un link o QR: \"¿Qué tipo de duende navideño eres?\"", hot: false },
  { n: "05", t: "Ella juega 8 rondas", p: "\"¿Esto o esto?\". Tú ves las respuestas en vivo y al candidato ganador.", hot: false },
  { n: "06", t: "Ella no ve su expediente", p: "Como destinataria, dos consultas devuelven 0 filas.", hot: true },
];
const ROLES = [
  { tg: "Dueño · quien regala", t: "Saber sin preguntar", p: "Descubre qué quiere de verdad, sin arruinar la sorpresa." },
  { tg: "Agente · amigo, sin cuenta", t: "Una pista en segundos", p: "Sin registro. Abres el link y sueltas lo que sabes." },
  { tg: "Destinataria · Mariana", t: "Solo juega", p: "Un quiz divertido. Nunca ve su expediente." },
];

export function Landing() {
  return (
    <main className="lp">
      <header className="lp-hero">
        <div className="lp-copy">
          <p className="lp-eyebrow">Posadas · intercambios · diciembre</p>
          <h1>Atínale al regalo <em>sin preguntar.</em></h1>
          <p className="lp-lead">Junta pistas de sus amigos, recibe 5 regalos con su porqué y compruébalos a ciegas con ella.</p>
          <div className="lp-acts">
            <Link className="btn lp-big" href="/probar">Probar ahora</Link>
            <a className="btn ghost lp-big" href="#wow">Ver el truco</a>
          </div>
          <div className="lp-stats"><div><b>5</b>candidatos</div><div><b>8</b>rondas de quiz</div><div><b>60<i className="lp-ar">→</i>90</b>termómetro</div></div>
        </div>
        <div className="lp-stage" role="img" aria-label="Tablero del caso: cuatro pistas llevan a un regalo y el termómetro sube de 60 a 90">
          <svg aria-hidden="true" viewBox="-30 0 760 640" preserveAspectRatio="xMidYMid meet" style={{ overflow: "hidden" }}>
      
      <g fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="square" strokeLinejoin="miter">
        <path className="lp-loop lp-rt" pathLength={1} d="M150 160 H330 V330"/>
        <path className="lp-loop lp-rt" pathLength={1} d="M530 110 V330 H330"/>
        <path className="lp-loop lp-rt" pathLength={1} d="M150 470 H330 V330"/>
        <path className="lp-loop lp-rt" pathLength={1} d="M560 500 V330 H330"/>
      </g>
      
      <g className="lp-loop lp-p1"><rect x="150" y="100" width="170" height="42" fill="var(--text)"/><text x="162" y="126" fontSize="14" fill="var(--bg)">"AMA EL CAFÉ"</text><path d="M150 142V160" stroke="var(--text)" strokeWidth="3"/><circle cx="150" cy="160" r="9" fill="var(--accent)"/></g>
      <g className="lp-loop lp-p2"><rect x="400" y="50" width="200" height="42" fill="var(--text)"/><text x="412" y="76" fontSize="14" fill="var(--bg)">"VIVE EN PLANTAS"</text><path d="M530 92V110" stroke="var(--text)" strokeWidth="3"/><circle cx="530" cy="110" r="9" fill="var(--accent)"/></g>
      <g className="lp-loop lp-p3"><rect x="40" y="478" width="200" height="42" fill="var(--text)"/><text x="52" y="504" fontSize="14" fill="var(--bg)">"NO USA JOYERÍA"</text><path d="M150 478V470" stroke="var(--text)" strokeWidth="3"/><circle cx="150" cy="470" r="9" fill="var(--accent)"/></g>
      <g className="lp-loop lp-p4"><rect x="470" y="508" width="190" height="42" fill="var(--text)"/><text x="482" y="534" fontSize="14" fill="var(--bg)">"TEJE EN CALMA"</text><path d="M560 508V500" stroke="var(--text)" strokeWidth="3"/><circle cx="560" cy="500" r="9" fill="var(--accent)"/></g>
      
      <g transform="translate(330 318)"><g className="lp-loop lp-bx">
        <ellipse cx="0" cy="90" rx="96" ry="22" fill="var(--lp-shadow)" opacity=".55"/>
        <polygon points="-70,-25 0,10 0,80 -70,45" fill="var(--lp-box-l)"/>
        <polygon points="70,-25 0,10 0,80 70,45" fill="var(--lp-box-r)"/>
        <polygon points="0,-60 70,-25 0,10 -70,-25" fill="var(--accent)"/>
        <polygon points="-43,-8 -27,0 -27,70 -43,62" fill="var(--text)"/>
        <polygon points="27,0 43,-8 43,62 27,70" fill="var(--lp-paper-2)"/>
        <path d="M-35,-42.5 L35,-7.5 M35,-42.5 L-35,-7.5" stroke="var(--text)" strokeWidth="15" fill="none"/>
        <path d="M0 -60 L70 -25 L0 10 L-70 -25Z M0 10V80 M-70 -25V45L0 80L70 45V-25" fill="none" stroke="var(--bg)" strokeOpacity=".35" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M0 -26 C-18 -80 -66 -62 -52 -40 C-44 -28 -16 -26 0 -26Z" fill="var(--text)" stroke="var(--lp-paper-2)" strokeWidth="3" strokeLinejoin="round"/>
        <path d="M0 -26 C18 -80 66 -62 52 -40 C44 -28 16 -26 0 -26Z" fill="var(--text)" stroke="var(--lp-paper-2)" strokeWidth="3" strokeLinejoin="round"/>
        <path d="M-6 -27 L-30 5 M6 -27 L30 5" stroke="var(--text)" strokeWidth="9" strokeLinecap="butt" fill="none" transform="translate(0 -4)"/>
        <rect x="-11" y="-38" width="22" height="18" rx="3" fill="var(--lp-paper-2)"/>
      </g></g>
      
      <g className="lp-loop lp-th" transform="translate(618 170)">
        <rect x="-16" y="-50" width="32" height="190" fill="var(--bg)" stroke="var(--line)" strokeWidth="2"/>
        <rect className="lp-merc" x="-8" y="-42" width="16" height="174" fill="var(--accent)" style={{ transformOrigin: "0 132px" }}/>
        <text x="0" y="170" textAnchor="middle" fontSize="12" fill="var(--text-2)">CONFIANZA</text>
      </g>
      <g transform="translate(618 118)" textAnchor="middle">
        <text className="lp-loop lp-n60" fontSize="28" fill="var(--text)">60</text>
        <text className="lp-loop lp-n90" fontSize="28" fill="var(--accent)">90</text>
      </g>
      <g className="lp-loop lp-wow"><rect x="40" y="570" width="440" height="40" fill="var(--accent)"/><text x="56" y="596" fontSize="14" fill="var(--bg)">ELLA ESCOGIÓ SIN SABERLO</text></g>
      <g fontSize="11" fill="var(--text-2)"><text x="40" y="40">TABLERO DEL CASO · MARIANA</text></g>
    </svg>
        </div>
      </header>

      <section id="wow" className="lp-sec">
        <div className="lp-wrap">
          <div className="lp-wowblock">
            <div className="lp-q">
              <h2>&ldquo;El quiz que acabas de jugar era la prueba a ciegas.&rdquo;</h2>
              <p>Ella escogió su propio regalo sin saberlo.</p>
            </div>
            <div className="lp-t">
              <small>Termómetro de confianza</small>
              <div className="lp-bigtherm num"><span>60</span><i className="lp-ar">→</i><b>90</b></div>
            </div>
          </div>
        </div>
      </section>

      <section id="como" className="lp-sec">
        <div className="lp-wrap">
          <h2>6 pasos. <em>0 preguntas</em> a ella.</h2>
          <div className="lp-steps">
            {STEPS.map((s) => (
              <div key={s.n} className={`lp-step${s.hot ? " hot" : ""}`}>
                <div className="lp-n num">{s.n}</div>
                <h3>{s.t}</h3>
                <p>{s.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-wrap">
          <h2>Tres papeles, <em>cero fricción.</em></h2>
          <div className="lp-roles">
            {ROLES.map((r) => (
              <div key={r.tg} className="lp-role">
                <div className="lp-tg">{r.tg}</div>
                <h3>{r.t}</h3>
                <p>{r.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-wrap lp-sql">
          <div>
            <h2>Lo prueba <em>la base de datos.</em></h2>
            <p className="lp-sub">Como la destinataria, ambas consultas regresan vacío.</p>
          </div>
          <pre>
            <span className="c">-- como Mariana</span>{"\n"}select * from clues;{"\n"}<span className="z">→ 0 rows</span>{"\n\n"}select * from quiz_rounds;{"\n"}<span className="z">→ 0 rows</span>
          </pre>
        </div>
      </section>

      <section className="lp-sec lp-final">
        <div className="lp-wrap">
          <h2>Ábrelo <em>en un toque.</em></h2>
          <div className="lp-acts">
            <Link className="btn lp-big" href="/probar">Probar ahora</Link>
            <Link className="btn ghost lp-big" href="/caso/nuevo">Crear mi caso</Link>
          </div>
        </div>
      </section>

      <footer className="lp-foot">
        <div className="lp-wrap">
          <span>Hecho en el <a href="https://supabase.com/builderday/city/mexico-city">Supabase Builder Day, Ciudad de México</a></span>
        </div>
      </footer>
    </main>
  );
}
