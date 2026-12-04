/* =====================================================================
   TravelBuddy · capa «temas» (paletas de color). Va con css/temas.css.
   - Guarda la paleta en localStorage (tb_palette: clasico | sky | matcha).
   - La pone como atributo en <html> (data-palette). Clásico = sin atributo, así la app
     queda exactamente como siempre. Un mini-script en el <head> de index.html la aplica
     antes de pintar (sin parpadeo); aquí se repite por si ese script no estuviera.
   - Añade a Configuración el panel «Colores de la app»: tres círculos en un radiogroup
     (flechas, Inicio/Fin, Espacio/Intro; foco visible; el elegido lleva ✓ y «Elegido»).
   - Recolorea el logotipo PNG con un filtro SVG y ajusta <meta name="theme-color">.
   Quitar el <script> de este archivo y el <link> de css/temas.css deja la app como antes.
   ===================================================================== */
(function () {
  'use strict';
  const K = 'tb_palette', root = document.documentElement;
  const PALS = [
    ['clasico', 'Clásico', 'Burdeos, azul marino y crema'],
    ['sky', 'Sky', 'Azules claros: cielo y celeste'],
    ['matcha', 'Matcha', 'Marrones suaves y verdes pastel']];
  const META = { clasico: null, sky: '#1d5f9e', matcha: '#4d6b3c' };   /* null = el valor original del <meta> */
  const valid = p => PALS.some(x => x[0] === p);
  const get = () => { let p = null; try { p = localStorage.getItem(K); } catch (e) {} return valid(p) ? p : 'clasico'; };
  const meta = document.querySelector('meta[name=theme-color]');
  const meta0 = meta ? meta.getAttribute('content') : null;

  function apply(p) {
    if (p === 'clasico') root.removeAttribute('data-palette'); else root.setAttribute('data-palette', p);
    if (meta) meta.setAttribute('content', META[p] || meta0);
  }
  apply(get());

  /* Filtros del logotipo: el pin burdeos pasa al color de la paleta y el blanco sigue blanco
     (se usa el canal verde, que es 0 en el pin y 1 en el avión y el globo). */
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
  svg.style.position = 'absolute';
  const mat = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
    return c.map(v => `0 ${(1 - v).toFixed(3)} 0 0 ${v.toFixed(3)}`).join(' ') + ' 0 0 0 1 0'; };
  svg.innerHTML = [['sky', '#1d5f9e'], ['matcha', '#4d6b3c']].map(([n, h]) =>
    `<filter id="tm-logo-${n}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${mat(h)}"/></filter>`).join('');
  document.body.prepend(svg);

  /* ---------- Panel en Configuración ---------- */
  const sec = document.querySelector('[data-page=config]');
  if (!sec || document.getElementById('tmPanel')) return;
  const CK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const a = document.createElement('article'); a.className = 'panel'; a.id = 'tmPanel';
  a.innerHTML = `<h3 id="tmT">Colores de la app</h3><p class="muted sm" id="tmD">Elige la combinación de colores que más te guste. Se guarda en este dispositivo y funciona con el tema claro y el oscuro.</p>
    <div class="tm-rg" role="radiogroup" aria-labelledby="tmT" aria-describedby="tmD">${PALS.map(([k, t, d]) =>
      `<button type="button" class="tm-opt" role="radio" data-pal="${k}" aria-label="${t}: ${d}"><span class="tm-sw" aria-hidden="true"><span class="tm-ck">${CK}</span></span><span class="tm-name" aria-hidden="true">${t}</span><span class="tm-st" aria-hidden="true">Elegido</span></button>`).join('')}</div>`;
  const ref = document.getElementById('cfgTheme'), ap = ref && ref.closest('article');
  if (ap && ap.parentNode === sec) ap.after(a); else { const dev = document.getElementById('devPanel'); dev && dev.parentNode === sec ? sec.insertBefore(a, dev) : sec.appendChild(a); }

  const opts = [...a.querySelectorAll('.tm-opt')];
  function paint() {
    const p = get();
    opts.forEach(o => { const on = o.dataset.pal === p; o.setAttribute('aria-checked', on); o.tabIndex = on ? 0 : -1; });
  }
  function pick(p, focus) {
    try { localStorage.setItem(K, p); } catch (e) {}
    apply(p); paint();
    if (focus) { const o = opts.find(x => x.dataset.pal === p); if (o) o.focus(); }
  }
  a.querySelector('.tm-rg').addEventListener('click', e => { const o = e.target.closest('.tm-opt'); if (o) pick(o.dataset.pal, true); });
  a.querySelector('.tm-rg').addEventListener('keydown', e => {
    const i = opts.indexOf(document.activeElement); if (i < 0) return;
    let j = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % opts.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + opts.length) % opts.length;
    else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = opts.length - 1;
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pick(opts[i].dataset.pal, true); return; }
    if (j === null) return;
    e.preventDefault(); e.stopPropagation(); pick(opts[j].dataset.pal, true);   /* como un radio nativo: la selección sigue al foco */
  });
  /* Si otra pestaña cambia la paleta, esta también */
  addEventListener('storage', e => { if (e.key === K) { apply(get()); paint(); } });
  paint();
})();
