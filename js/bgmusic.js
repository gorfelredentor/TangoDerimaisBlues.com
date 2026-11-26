// Música de fondo: NUNCA arranca sola, solo con el clic del visitante. Dos modos (data/contenido.json):
//  1) musica_fondo: ruta a un archivo propio de Tango en assets/audio/ (se reproduce con <audio>).
//  2) musica_soundcloud: URL de un tema de SU cuenta de SoundCloud, con el reproductor oficial (se carga solo tras el clic).
// Nunca se aloja ni se rippea audio de plataformas. Se pausa sola cuando se abre un video u otro reproductor y no se reanuda sola.
import { $, el } from './util.js';

const KEY = 'blues-musica';
export async function initBgMusic(contenido) {
  const heroBtn = $('#btn-blues'), flot = $('#musica'), txt = $('#musica-t');
  const archivo = contenido.musica_fondo || '', sc = contenido.musica_soundcloud || '';
  if (!archivo && !sc) {   // sin tema configurado: el botón lleva al reproductor oficial
    heroBtn.textContent = 'Escuchar el EP'; heroBtn.removeAttribute('aria-pressed');
    heroBtn.addEventListener('click', () => { location.hash = '#escucha'; });
    return;
  }
  let sonando = false, motor = null;
  const ui = on => {
    sonando = on;
    flot.classList.toggle('sonando', on); flot.setAttribute('aria-pressed', on); heroBtn.setAttribute('aria-pressed', on);
    const t = on ? 'Apagar el blues' : 'Encender el blues'; txt.textContent = t; heroBtn.textContent = t;
    flot.setAttribute('aria-label', on ? 'Apagar la música de fondo' : 'Encender la música de fondo');
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* sin storage */ }
  };

  // ---------- modo archivo propio
  const motorArchivo = () => {
    const audio = new Audio(archivo); audio.loop = true; audio.preload = 'none'; audio.volume = 0;
    let fade = null;
    const ramp = (a, b, ms, fin) => { clearInterval(fade); let i = 0; audio.volume = a; fade = setInterval(() => { i++; audio.volume = Math.max(0, Math.min(1, a + (b - a) * i / 20)); if (i >= 20) { clearInterval(fade); fin?.(); } }, ms / 20); };
    return {
      async on() { try { await audio.play(); ramp(0, .25, 1500); return true; } catch (e) { return false; } },
      off() { ramp(audio.volume, 0, 600, () => audio.pause()); }
    };
  };

  // ---------- modo SoundCloud (reproductor oficial, visible en un panel flotante).
  // Apagar = quitar el reproductor del DOM: es la forma segura de garantizar el silencio, sin depender de la API de SoundCloud.
  const motorSC = () => {
    let panel = null;
    return {
      async on() {
        const url = `https://w.soundcloud.com/player/?url=${encodeURIComponent(sc)}&color=%23e8a33d&auto_play=true&show_teaser=false&hide_related=true&show_comments=false&visual=false`;
        const ifr = el('iframe', { src: url, title: 'Reproductor de SoundCloud: música de fondo', height: 166, allow: 'autoplay', style: 'width:100%;border:0;display:block' });
        panel = el('aside', { class: 'musica-panel', 'aria-label': 'Música de fondo' },
          el('div', { class: 'mp-cab' }, el('span', { class: 'mono', text: 'Sonando en SoundCloud' }),
            el('button', { class: 'cerrar', type: 'button', text: 'Apagar', onclick: () => alternar() })), ifr);
        document.body.append(panel);
        document.dispatchEvent(new CustomEvent('bg:open'));
        return true;
      },
      off() { panel?.remove(); panel = null; }
    };
  };

  motor = archivo ? motorArchivo() : motorSC();
  const alternar = async () => {
    if (!sonando) { const ok = await motor.on(); ui(!!ok); }
    else { motor.off(); ui(false); }
  };
  flot.hidden = false;
  [flot, heroBtn].forEach(b => b.addEventListener('click', alternar));
  document.addEventListener('keydown', e => { if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) alternar(); });
  // Se pausa al abrir un video o reproductor; NO se reanuda sola.
  document.addEventListener('media:open', () => { if (sonando) { motor.off(); ui(false); } });
}
