import { $, $$, el, getJSON, picture, revelar } from './util.js';
import { initVideos } from './videos.js';
import { initPlayer } from './player.js';
import { initGallery } from './gallery.js';
import { initTimeline } from './timeline.js';
import { initStats } from './stats.js';
import { initBgMusic } from './bgmusic.js';

const cargar = async () => {
  const [contenido, videos, cron, discos, galeria, prensa, stats] = await Promise.all(
    ['contenido', 'videos', 'cronologia', 'discos', 'galeria', 'prensa', 'stats'].map(n => getJSON(`data/${n}.json`)));
  return { contenido, videos, cron, discos, galeria, prensa, stats };
};

function initNav() {
  const btn = $('.burger'), ul = $('#menu');
  btn.addEventListener('click', () => { const o = ul.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
  ul.addEventListener('click', e => { if (e.target.closest('a')) { ul.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ul.classList.contains('open')) { ul.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
  // enlace activo
  const links = $$('.nav a.l'), map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { links.forEach(a => a.removeAttribute('aria-current')); map.get(e.target.id)?.setAttribute('aria-current', 'true'); }
  }), { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

function renderBio(c, galeria) {
  if (c.bio_modo === 'primera') {
    const cuerpo = $('#bio-cuerpo'); cuerpo.replaceChildren(...c.bio.primera.map(t => el('p', { text: t })));
  }
  $('#bio-cita').textContent = c.filosofia[0];
  const f = galeria.find(g => g.desc.startsWith('Tango con la guitarra'));
  if (f) $('#bio-foto').append(picture(f.img, 'Tango Derimais con la guitarra, en blanco y negro', { sizes: '(min-width:60rem) 28vw,90vw' }),
    el('figcaption', { text: `${f.credito}, ${f.anio}` }));
  $('#infl-intro').textContent = c.influencias_intro;
  $('#infl').replaceChildren(...c.influencias.map(i => el('li', {}, el('strong', { text: i.n }), el('span', { text: i.t }))));
}

function renderBC(c) {
  $('#bc-intro').replaceChildren(...c.blues_combo.intro.map(t => el('p', { text: t })));
  $('#bc-form').replaceChildren(...c.blues_combo.formaciones.map(f =>
    el('article', { class: 'rv' }, el('h3', { text: f.epoca }), el('p', { text: f.gente }), el('p', { class: 'fu', text: 'Fuente: ' + f.fuente }))));
}

function renderEscenarios(c) {
  $('#esc').replaceChildren(...c.escenarios.map(e => el('li', { class: 'rv' },
    el('b', { text: e.n }), el('span', { class: 'lg', text: e.l + (e.a ? ' · ' + e.a : '') }), el('p', { text: e.t }))));
  $('#afiche').replaceChildren(...c.compartio.map(n => el('li', { text: n })));
  $('#comp-nota').textContent = c.compartio_nota;
  if (c.proximas?.length) {
    $('#prox').hidden = false;
    $('#prox-lista').replaceChildren(...c.proximas.map(p => el('li', { text: `${p.fecha} · ${p.lugar}${p.nota ? ' · ' + p.nota : ''}` })));
  }
  if (c.novedades?.length) {
    $('#hoy').hidden = false;
    $('#hoy-lista').replaceChildren(...c.novedades.map(n => el('li', { text: n.texto })));
  }
}

function renderDiscos(discos) {
  $('#discos-lista').replaceChildren(...discos.map(d => {
    const tapa = d.tapa
      ? el('div', { class: 'tapa' }, picture(d.tapa, `Tapa de ${d.titulo}`, { sizes: '(min-width:30rem) 19rem,90vw' }))
      : el('div', { class: 'tapa vacia', role: 'img', 'aria-label': `Tapa no disponible de ${d.titulo}` }, el('b', { text: d.titulo }), el('span', { text: 'Tapa no disponible' }));
    const temas = d.temas.length
      ? el(d.temas[0].n ? 'ol' : 'ul', {}, d.temas.map(t => el('li', {}, t.t, t.d ? el('small', { text: ' · ' + t.d }) : '', t.nota ? el('small', { text: ' · ' + t.nota }) : '')))
      : null;
    const links = Object.entries(d.links || {}).map(([k, u]) => el('a', { class: 'btn chico', href: u, target: '_blank', rel: 'noopener', text: k }));
    return el('article', { class: 'disco rv' },
      el('div', { class: 'funda' }, el('div', { class: 'vinilo', 'aria-hidden': 'true' }), tapa),
      el('div', {}, el('span', { class: 'meta', text: `${d.tipo} · ${d.anio}` }), el('h3', { text: d.titulo }),
        el('p', { text: d.estado }), temas, d.musicos ? el('p', { class: 'muted', text: 'Músicos: ' + d.musicos }) : null,
        d.nota ? el('p', { class: 'muted', text: d.nota }) : null, links.length ? el('div', { class: 'links' }, links) : null));
  }));
}

function renderPrensa(p) {
  const RES = {
    '57910': 'Anuncia el festejo de los diez años de Blues Combo en la Nave Cultural, con Medina, Gabis, Black Amaya, Robinson y otros invitados.',
    '57918': 'Crónica del show: la banda tocó sus clásicos y temas de su segundo disco, “Sin tiempo ni lugar”.',
    'lanueva': 'Perfil del músico durante su gira como solista por Bahía Blanca.',
    'luis-robinson': 'Anuncia el show con Luis Robinson en el Teatro Independencia, dentro de “Una noche con los blues”.',
    'n45399': 'Sobre “Triángulo”, de Marcelo Zoloa; nombra a Derimais en guitarra slide.',
    'talcomosoy': 'Difunde la salida del EP “Ya no te extraño”.'
  };
  const resumen = u => Object.entries(RES).find(([k]) => u.includes(k))?.[1] || '';
  $('#notas').replaceChildren(...p.notas.map(n => el('li', { class: 'rv' },
    el('span', { class: 'm', text: `${n.medio} · ${n.fecha}` }), el('b', { text: n.titulo }),
    resumen(n.url) ? el('p', { text: resumen(n.url) }) : null,
    el('a', { href: n.url, target: '_blank', rel: 'noopener', text: 'Leer la nota original' }))));
}

const ico = n => el('span', { class: 'ico', 'aria-hidden': 'true', style: `-webkit-mask-image:url(assets/img/icons/${n}.svg);mask-image:url(assets/img/icons/${n}.svg)` });
function renderContacto(c) {
  const b = c.contacto, caja = $('#booking');
  if (b.whatsapp) {
    const url = `https://wa.me/${b.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(b.mensaje || '')}`;
    caja.replaceChildren(el('div', { class: 'wsp rv in' },
      el('h3', { text: b.titulo }), el('p', { text: b.texto }),
      el('a', { class: 'btn-wsp', href: url, target: '_blank', rel: 'noopener', 'aria-label': `Escribir por WhatsApp al ${b.whatsapp_visible}` },
        ico('whatsapp'), el('span', {}, el('b', { text: 'Escribir por WhatsApp' }), el('small', { text: b.whatsapp_visible })))));
  } else caja.replaceChildren(el('p', { class: 'muted', text: b.nota || '' }));
  $('#redes').replaceChildren(...c.redes.map(r => el('li', {}, el('a', { class: 'red', href: r.u, target: '_blank', rel: 'noopener' }, ico(r.i), el('span', { text: r.n })))));
}

function goatcounter(c) {
  if (!c.goatcounter) return;
  const s = document.createElement('script');
  s.async = true; s.dataset.goatcounter = `https://${c.goatcounter}.goatcounter.com/count`; s.src = '//gc.zgo.at/count.js';
  document.head.append(s);
  $('#gc-nota').textContent = ' Medimos visitas, sin cookies, con GoatCounter.';
}

initNav();
cargar().then(d => {
  renderBio(d.contenido, d.galeria); renderBC(d.contenido); renderDiscos(d.discos);
  renderEscenarios(d.contenido); renderPrensa(d.prensa); renderContacto(d.contenido);
  initTimeline(d.cron); initPlayer(d.contenido, d.videos); initVideos(d.videos);
  initGallery(d.galeria, d.prensa.recortes); initStats(d.stats, d.contenido); initBgMusic(d.contenido);
  goatcounter(d.contenido); revelar();
}).catch(err => { console.error(err); $('#contenido').prepend(el('p', { class: 'wrap vacio', text: 'No se pudo cargar el contenido. Probá recargar la página.' })); });
