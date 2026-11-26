import { $, el, fechaLarga } from './util.js';

export function initTimeline(cron) {
  const ol = $('#tl'), filtros = $('#tl-filtros');
  const cats = ['Todo', 'Bandas', 'Discos', 'Shows', 'Premios'].filter(c => c === 'Todo' || cron.some(e => e.cat === c));
  let cat = 'Todo';
  const orden = e => (e.fecha && /^\d{4}/.test(e.fecha) ? e.fecha : (String(e.anio).match(/\d{4}/) ? String(e.anio).match(/\d{4}/)[0] : String(e.anio).startsWith('199') ? '1990' : '2005'));
  const lista = [...cron].sort((a, b) => orden(a).localeCompare(orden(b)));
  const chip = c => el('li', {}, el('button', { class: 'chip', type: 'button', 'aria-pressed': c === cat, text: c, onclick: () => { cat = c; pintarFiltros(); pintar(); } }));
  const pintarFiltros = () => filtros.replaceChildren(...cats.map(chip));
  function pintar() {
    ol.replaceChildren(...lista.filter(e => cat === 'Todo' || e.cat === cat).map(e => {
      const f = /^\d{4}-\d{2}-\d{2}$/.test(e.fecha) ? fechaLarga(e.fecha) : (e.fecha && e.fecha !== e.anio ? e.fecha : '');
      return el('li', { class: 'rv in' },
        el('span', { class: 'anio', text: String(e.anio).replace('~', '') }), f ? el('span', { class: 'fecha', text: f }) : null,
        el('p', {}, el('span', { class: 'tag', text: e.cat }), e.hecho),
        el('span', { class: 'fu' }, 'Fuente: ', e.fuente_url && /^https?:/.test(e.fuente_url) ? el('a', { href: e.fuente_url, target: '_blank', rel: 'noopener', text: e.fuente }) : e.fuente));
    }));
  }
  pintarFiltros(); pintar();
}
