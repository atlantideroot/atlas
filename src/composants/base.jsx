/* Petits composants partagés : titres, barres, mix, risque, notes, chiffres, sélecteurs. */
import { D } from "../lib/donnees.js";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { MIX_LABELS, calme, couleur, couleurRisque, fmt, ficheUrl, srcLabel } from "../lib/donnees.js";

/* ---------- Titre : les mots se dévoilent un à un (d'après Loopstack) ; toujours visible au repos ---------- */
export function Titre({ children, as: B = "h1", className = "titre", id }) {
  const mots = String(children).split(" ");
  return <B className={className} id={id} aria-label={children}>{mots.map((m, i) => <span key={i} aria-hidden="true"><span className="mot" style={{ "--i": i }}>{m}</span>{i < mots.length - 1 ? " " : ""}</span>)}</B>;
}
export const Section = ({ children, note, id }) => <h2 className="sec" id={id}>{children}{note && <small>{note}</small>}</h2>;

/* rows : [{ label, value, href, color, display, rang }] */
export function Barres({ rows, digits = 1, max, onChoix }) {
  const m = (max ?? Math.max(...rows.map(r => r.value), 0)) || 1;
  return <div className="bars">{rows.map((r, i) => {
    const lbl = <>{r.rang && <span className="rk">{r.rang}</span>}{r.label}</>;
    return <div className="bar-row" key={r.label + i}>
      {r.iso && onChoix ? <button type="button" className="lbl" onClick={() => onChoix(r.iso)}>{lbl}</button>
        : r.href ? <a className="lbl" href={r.href} title={r.label}>{lbl}</a> : <span className="lbl" title={r.label}>{lbl}</span>}
      <div className="track"><i style={{ width: `${(100 * r.value / m).toFixed(1)}%`, "--c": r.color || couleur() }} /></div>
      <span className="val">{r.display ?? fmt(r.value, digits)}</span>
    </div>;
  })}</div>;
}

/* mix : { cle: pourcentage } ; liens : la légende renvoie aux fiches */
export function Mix({ mix, haut, legende = true, commerce, liens }) {
  const lab = k => commerce ? srcLabel(k) : MIX_LABELS[k] || srcLabel(k);
  const l = Object.entries(mix || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (!l.length) return <p className="faint">Données non disponibles.</p>;
  return <>
    <div className={"stack" + (haut ? " tall" : "")} role="img" aria-label={l.map(([k, v]) => `${lab(k)} ${fmt(v)} %`).join(", ")}>
      {l.map(([k, v]) => <i key={k} style={{ flex: v, "--c": couleur(k) }} title={`${lab(k)} : ${fmt(v)} %`} />)}
    </div>
    {legende && <div className="legend">{l.map(([k, v]) => { const u = liens && ficheUrl(k); return <span key={k} style={{ "--c": couleur(k) }}>{u ? <a href={u}>{lab(k)}</a> : lab(k)} <b>{fmt(v)} %</b></span>; })}</div>}
  </>;
}
export const Risque = ({ n }) => <span className="risk" role="img" aria-label={`Risque ${n} sur 5`} style={{ "--rc": couleurRisque(n) }}>{[1, 2, 3, 4, 5].map(i => <i key={i} className={i <= n ? "on" : ""} />)}</span>;

/* « Titre|Texte|Source » */
export function Note({ texte, c }) {
  const [t, p, src] = String(texte).split("|");
  return <article className="note" style={c && { "--nc": c }}><h3>{t}</h3>{p && <p>{p}</p>}{src && <span className="src">Source : {src}</span>}</article>;
}

export function Courbe({ points, w = 280, h = 110, c = couleur() }) {
  if (!points || points.length < 2) return <p className="faint">Série non disponible.</p>;
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys) * .95, y1 = Math.max(...ys) * 1.02;
  const X = x => 4 + (w - 8) * (x - x0) / (x1 - x0 || 1), Y = y => h - 16 - (h - 26) * (y - y0) / (y1 - y0 || 1);
  const d = points.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join("");
  return <svg className="courbe" viewBox={`0 0 ${w} ${h}`} width="100%" height={h} role="img" aria-label={`Évolution ${points.map(p => `${p[0]} : ${fmt(p[1])}`).join(", ")}`}>
    <path d={`${d}L${X(x1)},${h - 16}L${X(x0)},${h - 16}Z`} fill={c} opacity=".1" />
    <path d={d} fill="none" stroke={c} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    {points.map(p => <circle key={p[0]} cx={X(p[0])} cy={Y(p[1])} r="2.5" fill={c} />)}
    <text x="4" y={h - 2}>{x0}</text><text x={w - 4} y={h - 2} textAnchor="end">{x1}</text>
  </svg>;
}

/* ---------- Nombre : monte jusqu'à sa valeur à la première apparition (Number Ticker, Magic UI) ---------- */
export function Nombre({ v, d = 0, f }) {
  const ecrire = f || (x => fmt(x, d)), e = useRef(null), fait = useRef(calme);
  useEffect(() => {
    if (fait.current || !(v > 0)) return;
    let r;
    const o = new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) return;
      o.disconnect(); fait.current = true; const t0 = performance.now();
      const pas = t => { const k = Math.min(1, (t - t0) / 1000); if (!e.current) return; e.current.textContent = ecrire(k < 1 ? v * (1 - (1 - k) ** 4) : v); if (k < 1) r = requestAnimationFrame(pas); };
      r = requestAnimationFrame(pas);
    }, { threshold: .4 });
    o.observe(e.current);
    return () => { o.disconnect(); cancelAnimationFrame(r); if (e.current) e.current.textContent = ecrire(v); };
  }, [v]);
  return <span ref={e}>{ecrire(v)}</span>;
}
export const Kpi = ({ v, unite, d = 1, f, children, cls = "", c }) => <div className={"kpi " + cls}><b style={c && { color: c }}>{typeof v === "number" ? <Nombre v={v} d={d} f={f} /> : v}{unite && <small>{unite}</small>}</b><span>{children}</span></div>;

/* ---------- Chiffres qui roulent vers leur nouvelle valeur (Delta Number Ticker, DHxWhy) ---------- */
export function Roule({ texte }) {
  if (calme) return texte;
  return <><span className="sr">{texte}</span><span className="roule" aria-hidden="true">{[...texte].map((c, i) => /\d/.test(c)
    ? <i key={texte.length - i} style={{ "--d": c }}><u>0<br />1<br />2<br />3<br />4<br />5<br />6<br />7<br />8<br />9</u></i> : <s key={texte.length - i}>{c}</s>)}</span></>;
}

/* ---------- Sélecteur à pastille glissante (Glide Pill Tabs, Henrique) ---------- */
export function Segments({ options, valeur, onChoix, label, className = "seg", radio }) {
  const b = useRef(null), [g, poser] = useState(null);
  useLayoutEffect(() => {
    const mesurer = () => { const c = b.current?.querySelector('[data-actif="true"]'); poser(c?.offsetWidth ? { width: c.offsetWidth, height: c.offsetHeight, transform: `translate(${c.offsetLeft}px,${c.offsetTop}px)`, opacity: 1 } : null); };
    mesurer(); const o = new ResizeObserver(mesurer); o.observe(b.current); return () => o.disconnect();
  }, [valeur, options.length]);
  const clavier = e => {
    if (!radio || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault(); const i = options.findIndex(o => o[0] === valeur), n = (i + (e.key === "ArrowRight" ? 1 : options.length - 1)) % options.length;
    onChoix(options[n][0]); b.current.querySelectorAll("button")[n].focus();
  };
  return <div className={className} ref={b} role={radio ? "radiogroup" : "group"} aria-label={label} onKeyDown={clavier}>
    <span className="glisse" aria-hidden="true" style={g || { opacity: 0 }} />
    {options.map(([v, l]) => { const on = v === valeur; return <button key={v} type="button" data-actif={on} {...(radio ? { role: "radio", "aria-checked": on, tabIndex: on ? 0 : -1 } : { "aria-pressed": on })} onClick={() => onChoix(v)}>{l}</button>; })}
  </div>;
}
export const Puce = ({ on, c, children, ...p }) => <button type="button" className="chip" aria-pressed={on} style={c && { "--c": c }} {...p}>{children}</button>;
export const Interrupteur = ({ on, onChange, children }) => <label className="switch"><input type="checkbox" checked={on} onChange={e => onChange(e.target.checked)} /><span />{children}</label>;

/* ---------- Image d'illustration : Wikimedia Commons, licence libre, hébergée ici (assets/data/images.js) ----------
   L'auteur et la licence sont toujours accessibles : en clair sur les grandes images, par un lien « © » sur les vignettes. */
export const cheminImage = (k, petite) => `assets/img/actus/${k}${petite ? "-s" : ""}.webp`;
export function Photo({ img, className = "ph", eager, petite }) {
  const i = D.images[img]; if (!i) return null;
  const credit = `Illustration : ${i.auteur}, ${i.licence}, via Wikimedia Commons`;
  return <figure className={className}><img src={cheminImage(img, petite)} srcSet={petite ? undefined : `${cheminImage(img, 1)} 330w, ${cheminImage(img)} 960w`} sizes={petite ? undefined : eager ? "(max-width: 900px) 100vw, 700px" : "(max-width: 700px) 100vw, 400px"}
    alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
    {petite ? <a className="credit mini" href={"credits.html#" + img} title={credit} aria-label={credit}>©</a>
      : <figcaption className="credit">Illustration : <Lien href={i.page}>{i.auteur}</Lien>, {i.licenceUrl ? <Lien href={i.licenceUrl}>{i.licence}</Lien> : i.licence}</figcaption>}</figure>;
}

/* Titre d'une fiche actif au défilement : renvoie la clé de la première section visible */
export function useSectionActive(ids, rootMargin = "-30% 0px -60% 0px") {
  const [actif, poser] = useState(ids[0]), cle = ids.join();
  useEffect(() => {
    const vu = new Map(), o = new IntersectionObserver(l => { l.forEach(e => vu.set(e.target.id, e.isIntersecting)); const a = ids.find(i => vu.get(i)); if (a) poser(a); }, { rootMargin });
    ids.forEach(i => { const e = document.getElementById(i); if (e) o.observe(e); });
    return () => o.disconnect();
  }, [cle]);
  return actif;
}
/* Le contenu arrive après les données : on rejoint l'ancre demandée une fois la page construite */
export const useAncre = () => useEffect(() => { if (location.hash) requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()); }, []);
export const useIndex = f => useMemo(f, []);
export const Lien = ({ href, children, ...p }) => <a href={href} target="_blank" rel="noopener noreferrer" {...p}>{children}</a>;
export const Fleche = ({ d = "droite" }) => <svg className="fl" width="13" height="13" viewBox="0 0 14 14" aria-hidden="true" style={{ transform: `rotate(${{ droite: 0, bas: 90, gauche: 180, haut: -90, coin: -45 }[d]}deg)` }}><path d="M2.5 7h9M7.8 3.2 11.5 7l-3.7 3.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export const Croix = () => <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 2 8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
