/* TravelBuddy · Herramientas de desarrollador — capa devtools.js
   Esconde en Configuración las secciones que solo usa la administradora («Herramientas de demostración» y
   «Vuelos reales», si existe) dentro de un apartado que se desbloquea con el código de administrador
   (el mismo de «Limpiar demo», TB_CONFIG.adminCode). El desbloqueo dura hasta cerrar la pestaña.
   Ojo: es una web estática; esto oculta, no protege (el código se puede leer en config.js).
   Quitar su línea de index.html deja Configuración como estaba. */
(function () {
  'use strict';
  if (window.__tbDevtools) return; window.__tbDevtools = true;
  const K = 'tb_dev_ok';
  const ss = { get() { try { return sessionStorage.getItem(K) === '1'; } catch (e) { return false; } },
               set(v) { try { v ? sessionStorage.setItem(K, '1') : sessionStorage.removeItem(K); } catch (e) {} } };

  function montar() {
    const sec = document.querySelector('[data-page=config]'); if (!sec || document.getElementById('devPanel')) return;
    const demo = document.getElementById('clearForum') && document.getElementById('clearForum').closest('article');
    const rf = document.getElementById('rfPanel');
    const piezas = [demo, rf].filter(Boolean); if (!piezas.length) return;

    const a = document.createElement('article'); a.className = 'panel'; a.id = 'devPanel';
    a.innerHTML = `<h3>Herramientas de desarrollador</h3>
      <div id="devLock"><p class="muted sm">Solo para la administración de TravelBuddy. Escribe el código de administrador para ver estas opciones.</p>
        <label class="dev-lbl" for="devCode">Código de administrador</label>
        <div class="row dev-row"><input id="devCode" type="password" autocomplete="off" spellcheck="false" placeholder="Código de administrador" aria-describedby="devMsg">
        <button class="btn sm" id="devOpen" type="button">Desbloquear</button></div>
        <p class="muted sm" id="devMsg" role="status"></p></div>
      <div id="devBox" hidden><div class="row dev-head"><p class="muted sm">Herramientas desbloqueadas hasta que cierres esta pestaña.</p>
        <button class="btn sm outline" id="devClose" type="button">Bloquear</button></div></div>`;
    sec.appendChild(a);
    const box = a.querySelector('#devBox'), lock = a.querySelector('#devLock'), inp = a.querySelector('#devCode'), msg = a.querySelector('#devMsg');
    piezas.forEach(p => box.appendChild(p));            /* se mueven (no se copian): sus botones siguen funcionando igual */

    const abrir = (foco) => {
      lock.hidden = true; box.hidden = false; ss.set(true);
      const code = inp.value; inp.value = ''; msg.textContent = '';
      /* Para no escribir el código otra vez dentro de cada herramienta */
      if (code) ['admCode', 'rfAdm'].forEach(id => { const x = document.getElementById(id); if (x && !x.value) x.value = code; });
      if (foco) { const t = box.querySelector('h3'); if (t) { t.tabIndex = -1; t.focus(); } }
    };
    const cerrar = () => {
      box.hidden = true; lock.hidden = false; ss.set(false);
      ['admCode', 'rfAdm'].forEach(id => { const x = document.getElementById(id); if (x) x.value = ''; });
      inp.focus();
    };
    a.querySelector('#devOpen').onclick = () => {
      const need = (window.TB_CONFIG || {}).adminCode || '';
      if (need && inp.value !== need) { msg.textContent = 'Código incorrecto.'; inp.focus(); inp.select(); return; }
      abrir(true);
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); a.querySelector('#devOpen').click(); } });
    a.querySelector('#devClose').onclick = cerrar;
    if (ss.get()) abrir(false);
  }
  /* vuelosreales.js crea «Vuelos reales» al cargar: se monta después, en el mismo evento */
  document.addEventListener('DOMContentLoaded', () => setTimeout(montar, 0));
})();
