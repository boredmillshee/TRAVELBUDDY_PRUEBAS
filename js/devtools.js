/* TravelBuddy · Herramientas de desarrollador — capa devtools.js
   Esconde en Configuración las secciones que solo usa la administradora («Herramientas de demostración» y
   «Vuelos reales», si existe) dentro de un apartado que se desbloquea con el código de administrador
   (el mismo de «Limpiar demo»; se comprueba con su huella en js/seguridad.js). El desbloqueo dura hasta cerrar la pestaña.
   Quitar su línea de index.html deja Configuración como estaba. */
(function () {
  'use strict';
  if (window.__tbDevtools) return; window.__tbDevtools = true;
  const K = 'tb_dev_ok';
  /* Se guarda (solo en esta pestaña) la llave derivada del código, nunca el código; sin ella no se desbloquea */
  const ss = { get() { try { return sessionStorage.getItem(K) || ''; } catch (e) { return ''; } },
               set(v) { try { v ? sessionStorage.setItem(K, v) : sessionStorage.removeItem(K); } catch (e) {} } };
  let llave = '';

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
        <button class="btn sm outline" id="devClose" type="button">Bloquear</button></div>
        <article class="panel" id="devApi"><h3>Obtener API</h3>
          <p class="muted sm">Muestra la clave de Aviationstack de TravelBuddy para copiarla o usarla en «Vuelos reales».</p>
          <div class="row dev-row"><button class="btn sm" id="devApiVer" type="button" aria-expanded="false" aria-controls="devApiOut">Obtener API</button></div>
          <div id="devApiOut" hidden><label class="dev-lbl" for="devApiKey">Clave de la API</label>
            <div class="row dev-row"><input id="devApiKey" type="text" readonly spellcheck="false">
            <button class="btn sm" id="devApiCopy" type="button">Copiar</button>
            <button class="btn sm outline" id="devApiUsar" type="button">Usar en este navegador</button></div>
            <p class="muted sm" id="devApiMsg" role="status"></p></div></article></div>`;
    sec.appendChild(a);
    const box = a.querySelector('#devBox'), lock = a.querySelector('#devLock'), inp = a.querySelector('#devCode'), msg = a.querySelector('#devMsg');
    piezas.forEach(p => box.appendChild(p));            /* se mueven (no se copian): sus botones siguen funcionando igual */

    const abrir = (foco, l) => {
      llave = l || ''; lock.hidden = true; box.hidden = false; ss.set(llave);
      const code = inp.value; inp.value = ''; msg.textContent = '';
      /* Para no escribir el código otra vez dentro de cada herramienta */
      if (code) ['admCode', 'rfAdm'].forEach(id => { const x = document.getElementById(id); if (x && !x.value) x.value = code; });
      if (foco) { const t = box.querySelector('h3'); if (t) { t.tabIndex = -1; t.focus(); } }
    };
    const cerrar = () => {
      box.hidden = true; lock.hidden = false; ss.set(''); llave = '';
      ['admCode', 'rfAdm'].forEach(id => { const x = document.getElementById(id); if (x) x.value = ''; });
      inp.focus();
    };
    a.querySelector('#devOpen').onclick = () => {
      const need = (window.TB_CONFIG || {}).adminCode || '';
      const bien = window.TB_ADMIN ? TB_ADMIN.ok(inp.value) : (!need || inp.value === need);
      if (!bien) { msg.textContent = 'Código incorrecto.'; inp.focus(); inp.select(); return; }
      abrir(true, window.TB_ADMIN ? TB_ADMIN.llave(inp.value) : '1');
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); a.querySelector('#devOpen').click(); } });
    a.querySelector('#devClose').onclick = cerrar;
    /* Obtener API: la clave va CIFRADA con el código de administrador (js/seguridad.js) */
    const clave = () => (window.TB_ADMIN ? TB_ADMIN.apiKey(llave) : '');
    const out = a.querySelector('#devApiOut'), kIn = a.querySelector('#devApiKey'), kMsg = a.querySelector('#devApiMsg'), ver = a.querySelector('#devApiVer');
    ver.onclick = () => {
      const abierto = !out.hidden; out.hidden = abierto; ver.setAttribute('aria-expanded', String(!abierto));
      ver.textContent = abierto ? 'Obtener API' : 'Ocultar API'; kMsg.textContent = '';
      kIn.value = abierto ? '' : clave(); if (!abierto) { kIn.focus(); kIn.select(); if (!kIn.value) kMsg.textContent = 'Vuelve a bloquear y escribe el código de administrador para ver la clave.'; }
    };
    a.querySelector('#devApiCopy').onclick = async () => {
      try { await navigator.clipboard.writeText(kIn.value); kMsg.textContent = 'Clave copiada.'; }
      catch (e) { kIn.focus(); kIn.select(); kMsg.textContent = 'Selecciónala y cópiala con Ctrl+C.'; }
    };
    a.querySelector('#devApiUsar').onclick = () => {
      const k = document.getElementById('rfKey'), g = document.getElementById('rfSave');
      if (!k || !g) { kMsg.textContent = 'La sección «Vuelos reales» no está en esta versión.'; return; }
      k.value = kIn.value; g.click(); kMsg.textContent = 'Clave guardada en este navegador. Ya puedes buscar vuelos reales.';
    };
    const cerrar0 = cerrar;
    a.querySelector('#devClose').onclick = () => { out.hidden = true; kIn.value = ''; ver.textContent = 'Obtener API'; ver.setAttribute('aria-expanded', 'false'); cerrar0(); };
    const g0 = ss.get(); if (g0 && g0 !== '1') abrir(false, g0);   /* «1» era el formato antiguo: ya no desbloquea */
  }
  /* vuelosreales.js crea «Vuelos reales» al cargar: se monta después, en el mismo evento */
  document.addEventListener('DOMContentLoaded', () => setTimeout(montar, 0));
})();
