import { $, el, fmt } from './util.js';

export function initStats(s, contenido) {
  const items = [
    [s.vistas, 'vistas en YouTube'], [s.videos, 'videos verificados'], [s.anios_blues_combo, 'años de Blues Combo'],
    [s.discos, 'discos'], [s.escenarios, 'escenarios'], [s.companeros, 'músicos con los que compartió escenario']];
  const ul = $('#nums');
  ul.replaceChildren(...items.map(([n, t]) => el('li', {}, el('b', { 'data-n': n, text: fmt(n) }), el('span', { text: t }))));
  $('#corte').textContent = `Datos al ${s.corte}. ${s.nota}`;
  const anim = b => {
    const fin = +b.dataset.n, t0 = performance.now(), dur = 1400;
    const paso = t => { const k = Math.min(1, (t - t0) / dur); b.textContent = fmt(Math.round(fin * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  };
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches && 'IntersectionObserver' in window) {
    const bs = ul.querySelectorAll('b'); bs.forEach(b => { b.textContent = '0'; });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { anim(e.target); io.unobserve(e.target); } }), { threshold: .6 });
    bs.forEach(b => io.observe(b));
  }
  // Visitas del sitio (GoatCounter): solo se muestran si hay código y la cuenta tiene el contador público activado
  if (contenido.goatcounter) {
    fetch(`https://${contenido.goatcounter}.goatcounter.com/counter/TOTAL.json`).then(r => r.ok ? r.json() : null).then(j => {
      if (j && j.count && j.count !== '0') { const v = $('#visitas'); v.hidden = false; v.textContent = `Visitas al sitio: ${j.count}`; }
    }).catch(() => {});
  }
}
