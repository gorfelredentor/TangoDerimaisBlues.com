import { $, el, picture } from './util.js';

export function initGallery(galeria, recortes) {
  const grid = $('#masonry'), filtros = $('#g-filtros'), rec = $('#recortes'), lb = $('#lb'), cuerpo = $('#lb-cuerpo');
  const cats = ['Todas', ...['En vivo', 'Bandas', 'Retratos', 'Afiches'].filter(c => galeria.some(g => g.cat === c))];
  let cat = 'Todas', actual = [], idx = 0, disparador = null;

  // Items unificados para el visor: galería + recortes
  const itemG = g => ({ img: g.img, titulo: g.desc, cap: `${g.anio} · ${g.lugar} · Crédito: ${g.credito}` });
  const itemR = r => ({ img: r.img, titulo: r.titulo, cap: `${r.medio} · ${r.anio === 's/f' ? 'año no consignado' : r.anio} · Archivo de la banda` });

  const chip = c => el('li', {}, el('button', { class: 'chip', type: 'button', 'aria-pressed': c === cat, text: c, onclick: () => { cat = c; pintarFiltros(); pintar(); } }));
  const pintarFiltros = () => filtros.replaceChildren(...cats.map(chip));
  function boton(items, i, sizes, altTxt) {
    const it = items[i];
    return el('li', {}, el('button', { class: 'gbtn', type: 'button', 'aria-label': `Ampliar: ${it.titulo}`, onclick: e => abrir(items, i, e.currentTarget) },
      picture(it.img, altTxt, { sizes }), el('span', { text: it.cap })));
  }
  function pintar() {
    const lista = galeria.filter(g => cat === 'Todas' || g.cat === cat);
    const items = lista.map(itemG);
    grid.replaceChildren(...items.map((_, i) => boton(items, i, '(min-width:60rem) 22rem,90vw', lista[i].desc)));
  }
  function abrir(items, i, d) { actual = items; idx = i; disparador = d; mostrar(); lb.showModal(); }
  function mostrar() {
    const it = actual[idx];
    $('#lb-t').textContent = it.titulo; $('#lb-cap').textContent = it.cap;
    const p = picture(it.img, it.titulo, { sizes: '96vw', lazy: false });
    p.querySelector('source').setAttribute('srcset', it.img.webp.map(([u, w]) => `${u} ${w}w`).join(', '));
    cuerpo.replaceChildren(p);
    const solo = actual.length < 2; $('#lb-prev').hidden = solo; $('#lb-next').hidden = solo;
  }
  const ir = d => { idx = (idx + d + actual.length) % actual.length; mostrar(); };
  $('#lb-prev').addEventListener('click', () => ir(-1)); $('#lb-next').addEventListener('click', () => ir(1));
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') ir(1); if (e.key === 'ArrowLeft') ir(-1); });
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('[data-cerrar]')) lb.close(); });
  lb.addEventListener('close', () => { cuerpo.replaceChildren(); disparador?.focus(); });
  // swipe en mobile
  let x0 = null;
  cuerpo.addEventListener('pointerdown', e => { x0 = e.clientX; });
  cuerpo.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1); });

  const items = recortes.map(itemR);
  rec.replaceChildren(...items.map((_, i) => boton(items, i, '(min-width:60rem) 22rem,90vw', `Recorte de ${recortes[i].medio}: ${recortes[i].titulo}`)));
  pintarFiltros(); pintar();
}
