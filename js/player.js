// Escuchá: reproductores oficiales embebidos. Los iframes se crean SOLO al hacer clic (fachada).
import { $, el, mediaAbierto } from './util.js';

const PLAT = [
  { id: 'deezer', n: 'Deezer', alto: 300, src: 'https://widget.deezer.com/widget/dark/album/564296662?tracklist=true', txt: 'Álbum “Ya no te extraño” en Deezer' },
  { id: 'apple', n: 'Apple Music', alto: 450, src: 'https://embed.music.apple.com/ar/album/ya-no-te-extra%C3%B1o-ep/1737644065', txt: 'EP “Ya no te extraño” en Apple Music' },
  { id: 'yt', n: 'YouTube', txt: 'Videos oficiales del EP, en el canal de la banda' }
];
const SC = [
  ['Buenos Aires Shuffle', 'https://soundcloud.com/daniel-tango-derimais/buenos-aires-shuffle'],
  ['Como chancho pa’ la feria', 'https://soundcloud.com/daniel-tango-derimais/como-chancho-pa-la-feria']
];

function fachada(texto, plataforma, alCargar) {
  const b = el('button', { class: 'btn sol', type: 'button', text: `Cargar reproductor de ${plataforma}` });
  const f = el('div', { class: 'fachada' }, el('div', {}, b, el('p', { text: `${texto}. Al cargarlo, ${plataforma} puede guardar cookies según su propia política.` })));
  b.addEventListener('click', () => { mediaAbierto(); alCargar(f); });
  return f;
}
const iframe = (src, alto, titulo) => el('iframe', { src, height: alto, title: titulo, loading: 'lazy', allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture', style: 'min-height:' + alto + 'px' });

function construir(contenido, videos) {
  const plat = [...PLAT];
  if (contenido.spotify_album_id) plat.unshift({ id: 'spotify', n: 'Spotify', alto: 352, src: `https://open.spotify.com/embed/album/${contenido.spotify_album_id}`, txt: 'EP “Ya no te extraño” en Spotify' });
  const tabs = $('#tabs'), paneles = $('#paneles');
  tabs.replaceChildren(); paneles.replaceChildren(); $('#sc').replaceChildren();
  const ep = videos.filter(v => v.tipo === 'EP oficial');

  plat.forEach((p, i) => {
    const t = el('button', { class: 'tab', role: 'tab', id: 'tab-' + p.id, 'aria-controls': 'p-' + p.id, 'aria-selected': i === 0, tabindex: i === 0 ? 0 : -1, type: 'button', text: p.n });
    const pan = el('div', { class: 'panel', role: 'tabpanel', id: 'p-' + p.id, 'aria-labelledby': 'tab-' + p.id, hidden: i !== 0 });
    if (p.id === 'yt') {
      const cont = el('div'); const lista = el('ul', { class: 'lista-yt' });
      const cargar = id => cont.replaceChildren(iframe(`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, 360, 'Video oficial'));
      ep.forEach(v => lista.append(el('li', {}, el('button', { type: 'button', text: '▶  ' + v.titulo, onclick: e => { mediaAbierto(); lista.querySelectorAll('button').forEach(b => b.removeAttribute('aria-current')); e.currentTarget.setAttribute('aria-current', 'true'); cargar(v.id); } }))));
      pan.append(lista, cont);
    } else {
      pan.append(fachada(p.txt, p.n, f => f.replaceWith(iframe(p.src, p.alto, p.txt))));
    }
    tabs.append(t); paneles.append(pan);
  });
  // teclado en pestañas (flechas)
  tabs.onkeydown = e => {
    const ts = [...tabs.children], i = ts.indexOf(document.activeElement);
    if (i < 0 || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? ts.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + ts.length) % ts.length;
    ts[n].focus(); activar(ts[n]);
  };
  tabs.onclick = e => { const t = e.target.closest('[role=tab]'); if (t) activar(t); };
  function activar(t) {
    [...tabs.children].forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  }
  // SoundCloud
  const sc = $('#sc'); sc.append(el('h3', { text: 'En SoundCloud' }));
  SC.forEach(([t, u]) => sc.append(fachada(`“${t}”`, 'SoundCloud', f => f.replaceWith(iframe(`https://w.soundcloud.com/player/?url=${encodeURIComponent(u)}&color=%23e8a33d&auto_play=true&show_teaser=false`, 166, t)))));
}

// Nunca suenan dos cosas a la vez: al encender la música de fondo, los reproductores vuelven a su fachada.
export function initPlayer(contenido, videos) {
  construir(contenido, videos);
  document.addEventListener('bg:open', () => construir(contenido, videos));
}
