import { $, el, picture, fmt, fechaLarga, mediaAbierto } from './util.js';

export function initVideos(videos) {
  const grid = $('#vgrid'), filtros = $('#v-filtros'), busca = $('#v-busca'), cuenta = $('#v-cuenta');
  const modal = $('#vmodal'), marco = $('#vm-marco');
  const tipos = ['Todos', ...new Set(videos.map(v => v.tipo))];
  const anios = [...new Set(videos.map(v => v.anio))].sort();
  let tipo = 'Todos', anio = 'Todos', q = '';
  let ultimo = null;

  const chip = (t, activo, fn) => el('li', {}, el('button', { class: 'chip', type: 'button', 'aria-pressed': activo, text: t, onclick: fn }));
  function pintarFiltros() {
    filtros.replaceChildren(
      ...tipos.map(t => chip(t, t === tipo, () => { tipo = t; pintarFiltros(); pintar(); })),
      ...['Todos los años', ...anios].map(a => chip(String(a), (a === 'Todos los años' ? 'Todos' : a) === anio, () => { anio = a === 'Todos los años' ? 'Todos' : a; pintarFiltros(); pintar(); })));
  }
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  function lista() {
    return videos.filter(v => (tipo === 'Todos' || v.tipo === tipo) && (anio === 'Todos' || v.anio === anio) &&
      (!q || norm([v.titulo, v.titulo_original, v.lugar, v.evento, v.quienes, v.anio, v.canal].join(' ')).includes(norm(q))));
  }
  function pintar() {
    const l = lista();
    cuenta.textContent = `${l.length} ${l.length === 1 ? 'video' : 'videos'}`;
    if (!l.length) { grid.replaceChildren(el('li', { class: 'vacio', text: 'Ningún video coincide con ese filtro.' })); return; }
    grid.replaceChildren(...l.map((v, i) => el('li', { class: 'vcard' + (v.destacado && i === 0 ? ' dest' : '') },
      v.destacado ? el('span', { class: 'vtag', text: 'Destacado' }) : null,
      el('button', { class: 'vbtn', type: 'button', 'aria-label': `Reproducir: ${v.titulo}`, onclick: e => abrir(v, e.currentTarget) },
        el('div', { class: 'vthumb' }, v.thumb ? picture(v.thumb, '', { sizes: '(min-width:48rem) 22rem,90vw' }) : '', el('span', { class: 'play' }), el('span', { class: 'dur', text: v.duracion })),
        el('div', { class: 'vinfo' }, el('b', { text: v.titulo }),
          el('small', { text: `${v.fecha.slice(0, 4)} · ${fmt(v.vistas)} vistas` }),
          el('small', { text: v.evento + (v.lugar ? ' · ' + v.lugar.replace(/\s*\(.*\)/, '') : '') }))))));
  }
  function abrir(v, disparador) {
    ultimo = disparador; mediaAbierto();
    $('#vm-t').textContent = v.titulo;
    marco.replaceChildren(el('iframe', { src: `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`, title: v.titulo, allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' }));
    $('#vm-meta').textContent = `${fechaLarga(v.fecha)} · Canal: ${v.canal}${v.quienes ? ' · ' + v.quienes : ''}`;
    $('#vm-link').href = v.url;
    modal.showModal();
  }
  modal.addEventListener('close', () => { marco.replaceChildren(); ultimo?.focus(); });
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-cerrar]')) modal.close(); });
  document.addEventListener('bg:open', () => { if (modal.open) modal.close(); });
  let t; busca.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { q = busca.value.trim(); pintar(); }, 150); });
  pintarFiltros(); pintar();
}
