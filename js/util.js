// Utilidades compartidas. Todo el texto entra por textContent (sin innerHTML con datos).
export function el(tag, attrs = {}, ...hijos) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const h of hijos.flat()) if (h != null && h !== false) n.append(h.nodeType ? h : document.createTextNode(h));
  return n;
}
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export async function getJSON(p) {
  const r = await fetch(p);
  if (!r.ok) throw new Error(p + ' ' + r.status);
  return r.json();
}
/** <picture> con webp responsive y jpg de respaldo. o = objeto de imagen de build_data.py */
export function picture(o, alt, { sizes = '(min-width:60rem) 33vw,100vw', lazy = true, cls = '' } = {}) {
  const src = o.webp.map(([p, w]) => `${p} ${w}w`).join(', ');
  const img = el('img', { src: o.jpg, alt, width: o.w, height: o.h, loading: lazy ? 'lazy' : false, decoding: 'async', class: cls });
  return el('picture', {}, el('source', { type: 'image/webp', srcset: src, sizes }), img);
}
export const fmt = n => new Intl.NumberFormat('es-AR').format(n);
export const fechaLarga = iso => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return iso || '';
  return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
};
/** Pausa la música de fondo cuando se abre un video o reproductor embebido. */
export const mediaAbierto = () => document.dispatchEvent(new CustomEvent('media:open'));
/** Revela con IntersectionObserver */
export function revelar(root = document) {
  const els = $$('.rv:not(.in)', root);
  if (!('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  els.forEach(e => io.observe(e));
}
