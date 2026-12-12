/* ============================================================
   SW.JS — Service worker de Azbuka (blindaje, 02/10/2026)
   ------------------------------------------------------------
   Hace que la app funcione sin internet, que abra al instante y que
   las actualizaciones lleguen solas.

   · Al instalarse, guarda en el teléfono los archivos de la app
     (AZ_PRECACHE) que todavía no tiene. Los que ya tiene no se vuelven
     a bajar enteros: se revisan con el barrido de abajo. Si alguno
     falla, sigue con el resto.
   · «PRIMERO LA COPIA» (12/12/2026): todo archivo guardado se sirve AL
     INSTANTE desde el teléfono, sin esperar a internet. Antes, las
     páginas y js/ esperaban a la red hasta 1,5 s por tanda (la página,
     después sus scripts): la app tardaba unos 6 s en abrir en el
     iPhone. Ahora la app abre en lo que tarda el teléfono en leerla.
   · Actualización en segundo plano: después de servir un archivo, se le
     pregunta al servidor si cambió (pedido condicional: si no cambió,
     responde «304» y no se baja nada). Si cambió, se guarda el nuevo.
   · Barrido: si aparece un archivo cambiado (Manu subió algo), se revisan
     todos los archivos guardados de la misma manera, así la próxima
     página que se abra ya está toda en la versión nueva (nunca una
     página nueva con un js/ viejo). También se barre una vez cuando se
     instala una versión nueva de este archivo.
   · Recarga sola: si lo que cambió es la página que se está abriendo o
     uno de sus scripts, y se detecta en los primeros AZ_VENTANA ms, la
     página se recarga una vez (aviso «az-recargar» a core.js) y se ve ya
     la versión nueva. Los archivos pesados (AZ_PESADOS) no recargan:
     su versión nueva se ve la próxima vez. Así, al subir archivos a
     GitHub, los alumnos los reciben solos: no hay que cambiar ningún
     número de versión (AZ_CACHE se deja igual).
   · Las páginas con parámetros (ficha.html?id=…) se guardan una sola
     vez, sin el parámetro. Sin copia y sin internet, se abre el inicio.

   · Las voces generadas (…/Azbuka_voces/, 15/10/2026, y …/Abece_voces/, 03/11/2026) no pasan por acá:
     core.js las baja y las guarda en la caché «az-voces», que no se borra al
     cambiar AZ_CACHE.

   Carpetas (desde el 02/10/2026): las páginas en la raíz, el código
   compartido en js/, los datos en data/ y fuentes, íconos y librerías
   en assets/.

   AL AGREGAR UN ARCHIVO A LA APP (una unidad nueva, un data-…js):
   sumarlo a AZ_PRECACHE con su carpeta. Si no está, igual se guarda la primera vez
   que el alumno lo abre con internet.
   ============================================================ */
const AZ_CACHE = "azbuka-v6";   /* 12/12/2026: ya no hace falta cambiarlo para forzar una actualización */
const AZ_VENTANA = 8000;        /* recarga sola solo si el cambio se detecta en los primeros 8 s de la página */
const AZ_BARRIDO_CADA = 10 * 60 * 1000;
/* Pesados: su versión nueva no recarga la página (se ve la próxima vez que se abre) */
const AZ_PESADOS = /\/(assets\/|data\/data-(lexicon|lexicon-es|casos|verbos|verbos-es|formas-es|masha|lucia)\.js$)/;
const AZ_PRECACHE = [
  "./", "ajustes.html", "alfabeto.html", "azbuka-1.html", "azbuka-2.html", "azbuka-3.html", "azbuka-4.html", "azbuka-5.html", "azbuka-6.html", "azbuka-7.html", "azbuka-8.html", "azbuka-9.html", "azbuka-10.html", "azbuka-11.html", "azbuka-12.html", "azbuka-13.html", "azbuka-14.html",
  "azbuka-index-1.html", "casos.html", "cuaderno.html", "dialogos.html", "ficha.html",
  "index.html",
  "lecturas.html", "data/data-lecturas.js", "masha.html", "data/data-masha.js", "lucia.html", "js/charla.js", "js/charla-es.js",
  "repaso.html", "verbos.html", "gramatica.html", "abece-1.html", "abece-2.html", "abece-3.html", "abece-4.html", "abece-5.html", "abece-6.html", "abece-7.html", "abece-8.html", "abece-9.html", "abece-10.html", "abece-11.html", "abece-12.html", "abece-13.html", "abece-14.html",
  /* Abecé, abierta el 04/11/2026: sus datos y su código también se guardan al instalar */
  "data/data-lexicon-es.js", "data/data-formas-es.js", "data/data-verbos-es.js", "data/data-alfabeto-es.js", "data/data-dialogos-es.js", "data/data-lecturas-es.js", "data/data-lucia.js", "data/data-cultura-es.js", "data/data-gramatica-es.js",
  "data/data-unidad-es-1.js", "data/data-unidad-es-2.js", "data/data-unidad-es-3.js", "data/data-unidad-es-4.js", "data/data-unidad-es-5.js", "data/data-unidad-es-6.js", "data/data-unidad-es-7.js", "data/data-unidad-es-8.js", "data/data-unidad-es-9.js", "data/data-unidad-es-10.js", "data/data-unidad-es-11.js", "data/data-unidad-es-12.js", "data/data-unidad-es-13.js", "data/data-unidad-es-14.js", "js/corrector-es.js", "js/tilde-es.js", "js/verbos-es.js", "manifest.webmanifest", "manifest-abece.webmanifest", "js/avisos.js", "js/hoy.js", "js/burbuja.js",
  "js/core.js", "js/corrector.js", "js/cuenta.js", "js/mano.js", "js/progress.js", "js/shell.js",
  "js/unidad-ui.js", "js/unidad.js", "data/data-alphabet.js", "data/data-casos.js", "data/data-catalogo.js",
  "data/data-cultura.js", "data/data-dialogos.js", "data/data-frases.js", "data/data-gramatica.js",
  "data/data-lexicon.js", "data/data-mapa.js", "data/data-unidad-1.js", "data/data-unidad-2.js",
  "data/data-unidad-3.js", "data/data-unidad-4.js", "data/data-unidad-5.js", "data/data-unidad-6.js", "data/data-unidad-7.js", "data/data-unidad-8.js", "data/data-unidad-9.js", "data/data-unidad-10.js", "data/data-unidad-11.js", "data/data-unidad-12.js", "data/data-unidad-13.js", "data/data-unidad-14.js", "data/data-verbos.js", "assets/apple-touch-icon.png", "assets/core.css",
  "assets/fflate.min.js", "assets/icon-192.png", "assets/icon-512.png",
  "assets/icon-maskable-512.png", "assets/apple-touch-icon-abece.png", "assets/icon-abece-192.png", "assets/icon-abece-512.png", "assets/icon-abece-maskable-512.png", "assets/jspdf.umd.min.js", "assets/azbuka-script.woff2",
  "assets/noto-sans-azbuka.woff2", "assets/azbuka-simbolos.woff2", "assets/noto-sans-pdf-400.ttf", "assets/noto-sans-pdf-700.ttf",
  "assets/preact.js", "assets/supabase.js"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(AZ_CACHE).then(cache =>
    Promise.allSettled(AZ_PRECACHE.map(async u => {
      const req = new Request(u, { cache: "no-cache" });
      if (await cache.match(azClave(req))) return;   /* ya está: lo revisa el barrido */
      return cache.add(req);
    }))
  ).then(() => self.skipWaiting()));
});

let azBarrerAlEmpezar = false;
self.addEventListener("activate", e => {
  azBarrerAlEmpezar = true;
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.indexOf("azbuka-") === 0 && k !== AZ_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function azClave(req) {
  const u = new URL(req.url);
  u.search = ""; u.hash = "";
  return u.href;
}

function azIguales(a, b) {
  if (a.byteLength !== b.byteLength) return false;
  const x = new Uint8Array(a), y = new Uint8Array(b);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
}

/* Pregunta al servidor si el archivo cambió; si cambió, guarda el nuevo y devuelve true */
async function azActualizar(cache, clave, vieja) {
  const h = {};
  const et = vieja && vieja.headers.get("ETag"), lm = vieja && vieja.headers.get("Last-Modified");
  if (et) h["If-None-Match"] = et;
  if (lm) h["If-Modified-Since"] = lm;
  let r;
  try { r = await fetch(clave, { cache: "no-store", headers: h }); } catch (err) { return false; }   /* sin red */
  if (!r || r.status === 304 || !r.ok || r.type !== "basic") return false;
  if (vieja) {
    try {
      const [a, b] = await Promise.all([r.clone().arrayBuffer(), vieja.clone().arrayBuffer()]);
      if (azIguales(a, b)) { await cache.put(clave, r); return false; }   /* mismo contenido: solo se renueva la fecha */
    } catch (err) {}
  }
  await cache.put(clave, r);
  return true;
}

/* Barrido: revisa todos los archivos guardados (de a 3 a la vez, para dejar lugar a lo que pida la página) */
let azUltimoBarrido = 0;
async function azBarrer() {
  if (Date.now() - azUltimoBarrido < AZ_BARRIDO_CADA) return;
  azUltimoBarrido = Date.now();
  /* Primero terminan las revisiones de la página que se está abriendo (el navegador usa pocas
     conexiones a la vez: si el barrido las ocupa, la recarga sola llega tarde) */
  for (let t = 0; t < 50 && [...azAbiertas.values()].some(p => p.faltan > 0); t++) await new Promise(r => setTimeout(r, 200));
  const cache = await caches.open(AZ_CACHE);
  const claves = (await cache.keys()).map(r => r.url);
  let i = 0;
  const obrero = async () => {
    while (i < claves.length) {
      const clave = claves[i++];
      const vieja = await cache.match(clave);
      await azActualizar(cache, clave, vieja);
    }
  };
  await Promise.all([obrero(), obrero(), obrero()]);
}

/* Recarga sola: por página abierta, cuántas revisiones faltan y si alguna encontró un cambio */
const azAbiertas = new Map();     /* id de la página → { desde, faltan, cambio, hecho } */
const azRecargadas = new Map();   /* dirección → hora de la última recarga (evita repetir) */
function azEmpezar(id) {
  let p = azAbiertas.get(id);
  /* Si el navegador no avisó la apertura (sin resultingClientId), cuenta desde el primer pedido de la página */
  if (!p) { p = { desde: Date.now(), faltan: 0, cambio: false, hecho: false }; azAbiertas.set(id, p); }
  p.faltan++;
}
async function azTerminar(id, cambio) {
  const p = azAbiertas.get(id);
  if (!p) return;
  p.faltan--;
  if (cambio && Date.now() - p.desde < AZ_VENTANA) p.cambio = true;
  if (p.faltan > 0 || !p.cambio || p.hecho) return;
  p.hecho = true;
  const c = await self.clients.get(id);
  if (!c) return;
  const dir = azClave(c);
  if (Date.now() - (azRecargadas.get(dir) || 0) < 60000) return;
  azRecargadas.set(dir, Date.now());
  c.postMessage("az-recargar");
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* Las voces generadas (repos Azbuka_voces y, desde el 03/11/2026, Abece_voces) las guarda core.js
     en su propia caché, «az-voces» (15/10/2026) */
  if (url.pathname.indexOf("/Azbuka_voces/") >= 0 || url.pathname.indexOf("/Abece_voces/") >= 0) return;
  const navega = req.mode === "navigate";
  const id = navega ? e.resultingClientId : e.clientId;
  if (navega && id) azAbiertas.set(id, { desde: Date.now(), faltan: 0, cambio: false, hecho: false });
  e.respondWith((async () => {
    const cache = await caches.open(AZ_CACHE);
    const clave = azClave(req);
    const guardada = await cache.match(clave);
    if (guardada) {                      /* al instante; lo nuevo, en segundo plano */
      const cuenta = id && !AZ_PESADOS.test(url.pathname);
      if (cuenta) azEmpezar(id);
      e.waitUntil((async () => {
        let cambio = false;
        try { cambio = await azActualizar(cache, clave, guardada); } catch (err) {}
        if (cuenta) await azTerminar(id, cambio);
        if (cambio || azBarrerAlEmpezar) { azBarrerAlEmpezar = false; await azBarrer(); }
      })());
      return guardada;
    }
    try {
      const r = await fetch(req);
      if (r && r.ok && r.type === "basic") e.waitUntil(cache.put(clave, r.clone()));
      return r;
    } catch (err) {
      if (navega) { const ini = await cache.match(azClave(new Request("index.html"))); if (ini) return ini; }
      throw err;
    }
  })());
});
