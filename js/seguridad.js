/* TravelBuddy · capa «seguridad» (seguridad.js), se carga justo después de config.js.
   - El código de administrador YA NO está escrito en la web: solo su huella (SHA-256 repetido 20 000 veces
     con sal). Al escribir el código, la app calcula la huella y la compara. La huella no permite sacar el código.
   - La clave de la API va CIFRADA con el código de administrador (otra sal distinta): sin el código,
     en el código fuente solo hay texto cifrado que no sirve para nada.
   - Para cambiar el código o la clave hay que volver a generar estos valores (ver README / LEEME).
   Límite honesto: es una web estática. Lo que el navegador usa para buscar vuelos (la clave ya descifrada,
   o la compartida «para todos» en Firebase) sí se puede ver en ese navegador con F12. */
(function () {
  'use strict';
  const SAL_V = 'ce55fbe6c8d3181d64d5e1ce9d22e355', SAL_K = '1e8b349cb9546e3a4fc9ab68b6318cf4', N = 20000;
  const HUELLA = '67e5d306e3fca76409ae60f9e26864b3cc8f37644f508ce091d773071fe3cb7e';
  const API_CIFRADA = 'j5sXwpDArAAZ7levanRmX688U7mydGp+9AshwefDVMo=';

  /* SHA-256 síncrono (sin librerías, funciona también abriendo el archivo con doble clic) */
  const K = new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
  const W = new Uint32Array(64);
  function sha256(bytes) {
    const l = bytes.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n);
    m.set(bytes); m[l] = 0x80; const bits = l * 8;
    m[n - 4] = bits >>> 24; m[n - 3] = bits >>> 16; m[n - 2] = bits >>> 8; m[n - 1] = bits; m[n - 5] = Math.floor(bits / 4294967296);
    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a, h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    for (let o = 0; o < n; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = (m[o + 4 * i] << 24) | (m[o + 4 * i + 1] << 16) | (m[o + 4 * i + 2] << 8) | m[o + 4 * i + 3];
      for (let i = 16; i < 64; i++) {
        const a = W[i - 15], b = W[i - 2];
        const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
        const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const t1 = (h + S1 + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
    }
    const out = new Uint8Array(32), hs = [h0, h1, h2, h3, h4, h5, h6, h7];
    hs.forEach((v, i) => { out[4 * i] = v >>> 24; out[4 * i + 1] = v >>> 16; out[4 * i + 2] = v >>> 8; out[4 * i + 3] = v; });
    return out;
  }
  const utf8 = s => new TextEncoder().encode(s);
  const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  const deHex = s => new Uint8Array((s.match(/../g) || []).map(x => parseInt(x, 16)));
  function derivar(sal, code) { let h = sha256(utf8(sal + code)); for (let i = 1; i < N; i++) h = sha256(h); return h; }

  let ultimo = null;                                     /* para no repetir el cálculo con el mismo texto */
  const TB_ADMIN = {
    /* ¿Es el código de administrador? */
    ok(code) {
      code = String(code || ''); if (!code) return false;
      if (ultimo && ultimo[0] === code) return ultimo[1];
      const r = hex(derivar(SAL_V, code)) === HUELLA; ultimo = [code, r]; return r;
    },
    /* Llave para descifrar (en hex). Solo si el código es correcto. */
    llave(code) { return TB_ADMIN.ok(code) ? hex(derivar(SAL_K, code)) : ''; },
    /* Clave de Aviationstack descifrada con la llave */
    apiKey(llaveHex) {
      try {
        if (!llaveHex) return '';
        const k = deHex(llaveHex), ct = Uint8Array.from(atob(API_CIFRADA), c => c.charCodeAt(0));
        let ks = new Uint8Array(0), i = 0;
        while (ks.length < ct.length) { const kb = new Uint8Array(k.length + 1); kb.set(k); kb[k.length] = i++; const t = sha256(kb); const n = new Uint8Array(ks.length + 32); n.set(ks); n.set(t, ks.length); ks = n; }
        const r = String.fromCharCode(...ct.map((b, j) => b ^ ks[j]));
        return /^[0-9a-f]{32}$/i.test(r) ? r : '';
      } catch (e) { return ''; }
    }
  };
  window.TB_ADMIN = TB_ADMIN;
})();
