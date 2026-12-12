/* ============================================================
   CORE.JS — Shell compartido (versión mínima)
   Contiene solo lo que el shell (drawer + header + bottom nav)
   necesita para funcionar: catálogo de unidades/módulos para
   pintar el drawer, y el storage de tema (dark/light).

   Import en el HTML: <script src="core.js"></script>
   ============================================================ */

/* ── CATÁLOGO GLOBAL ─────────────────────────────────────────
   22/10/2026: el catálogo (unidades, módulos, marca, textos del menú) vive
   en data/data-catalogo.js (AZ_CATALOGO), una entrada por dirección. Acá
   solo se elige la dirección activa y se exponen AZ_UNITS y AZ_MODULES
   como siempre, así ninguna página cambia.
   Respaldo: si una página vieja (guardada sin conexión) no cargó el
   catálogo, se lee acá mismo de forma síncrona (lo sirve el service worker). */
if (typeof AZ_CATALOGO === "undefined") {
  try {
    const x = new XMLHttpRequest();
    x.open("GET", "data/data-catalogo.js", false); x.send(null);
    if (x.status === 200 || x.status === 0) (0, eval)(x.responseText);
  } catch (e) {}
}
/* Dirección activa. Abecé está bloqueada (abierta: false) hasta que esté
   terminada: hasta entonces solo se ve en modo prueba, que se prende en
   Ajustes («Abecé en construcción») y solo vale para admin y revisor
   (az_direccion = "abece", az_prueba = "si" y az_cuenta_rol, que guarda
   js/cuenta.js y no viaja a la nube). 22/10/2026. */
/* 27/10/2026 (Manu): la dirección es parte de la CUENTA. Se elige al habilitar el mail
   (Ajustes → Accesos) y js/cuenta.js la guarda al entrar en az_cuenta_dir (no viaja a la
   nube: sale de la cuenta). Orden: ?dir= en la dirección (solo admin y revisor) → el modo
   prueba de Ajustes (admin y revisor: az_prueba = "si" con az_direccion) → la de la cuenta →
   az_direccion (teléfonos sin cuentas) → azbuka. Una dirección bloqueada solo la ven admin y revisor. */
function azDireccion() {
  const cat = typeof AZ_CATALOGO !== "undefined" ? AZ_CATALOGO : null;
  if (!cat) return { id: "azbuka", marca: {}, unidades: [], modulos: [], textos: {} };
  let id = "azbuka", privilegiado = false;
  try {
    const rol = localStorage.getItem("az_cuenta_rol") || "";
    privilegiado = rol === "admin" || rol === "revisor";
    const cuenta = localStorage.getItem("az_cuenta_dir") || "";
    id = cuenta || JSON.parse(localStorage.getItem("az_direccion") || '"azbuka"');
    if (privilegiado && JSON.parse(localStorage.getItem("az_prueba") || '""') === "si") id = JSON.parse(localStorage.getItem("az_direccion") || '"azbuka"');
    /* ?dir=abece en la dirección (links del cuaderno, 27/10/2026): abre esa página en esa dirección
       a admin y revisor, sin cambiar el ajuste del teléfono */
    const dirUrl = new URLSearchParams(location.search).get("dir");
    if (dirUrl && cat[dirUrl] && privilegiado) id = dirUrl;
  } catch (e) {}
  const d = cat[id];
  if (!d || !(d.abierta || privilegiado)) return cat.azbuka;
  /* Mientras se construye, lo que la dirección todavía no tiene se toma de azbuka
     (unidades, módulos, índice), así ninguna página queda sin menú. */
  const base = cat.azbuka;
  return Object.assign({}, d, {
    unidades: d.unidades && d.unidades.length ? d.unidades : base.unidades,
    modulos: d.modulos && d.modulos.length ? d.modulos : base.modulos,
    indice: d.indice || base.indice,
  });
}
const AZ_DIRECCION = azDireccion();
/* Un texto del shell en el idioma de la dirección; si falta, el de azbuka. */
function azTexto(k) {
  const t = AZ_DIRECCION.textos || {}, base = (typeof AZ_CATALOGO !== "undefined" && AZ_CATALOGO.azbuka.textos) || {};
  return t[k] != null ? t[k] : base[k] != null ? base[k] : k;
}
const AZ_UNITS = AZ_DIRECCION.unidades || [];
const AZ_MODULES = AZ_DIRECCION.modulos || [];

/* Nombre e ícono de la app instalada según la dirección (27/10/2026, Manu): el manifiesto
   (Android), el ícono y el título que usa el iPhone al «Agregar a inicio». Sale de
   AZ_CATALOGO[dir].instalar; las páginas traen los de Azbuka y acá se cambian si hace
   falta. js/cuenta.js lo usa también en la pantalla de entrada, cuando está en ruso. */
function azMarcaInstalacion(dir) {
  try {
    const cat = typeof AZ_CATALOGO !== "undefined" ? AZ_CATALOGO : {};
    const ins = (cat[dir] && cat[dir].instalar) || (cat.azbuka && cat.azbuka.instalar);
    if (!ins) return;
    const poner = (sel, attr, v) => { const el = document.querySelector(sel); if (el && v && el.getAttribute(attr) !== v) el.setAttribute(attr, v); };
    poner('link[rel="manifest"]', "href", ins.manifest);
    poner('link[rel="apple-touch-icon"]', "href", ins.icono);
    poner('link[rel="icon"]', "href", ins.favicon);
    poner('meta[name="apple-mobile-web-app-title"]', "content", ins.nombre);
  } catch (e) {}
}
azMarcaInstalacion(AZ_DIRECCION.id);

/* Colores de los íconos, en el orden del arcoíris (01/10/2026): Azbuka
   rojo, Diccionario naranja, Alfabeto amarillo, Diálogos verde, Verbos
   celeste, Casos azul, Cuaderno violeta. Sobre el amarillo, el texto va
   oscuro. Todas las páginas los toman de acá con azModuloColor.
   20/10/2026 (Manu): con Lecturas, el arcoíris se corre para que el rosa quede al
   final. Orden y colores: Azbuka rojo · Diccionario naranja · Alfabeto amarillo ·
   Diálogos lima · Lecturas verde · Masha celeste (21/10/2026) ·
   Verbos azul · Casos violeta · Cuaderno rosa. Sobre el amarillo y el lima, el texto va oscuro. */
const AZ_ICON_COLORS = { red: "#B5605C", orange: "#C48254", yellow: "#C9B369", lime: "#9BAA5C", green: "#5C9B78", cyan: "#5FA3B8", blue: "#5D7DA6", purple: "#8871A8", pink: "#B0688E" };
function azModuloColor(m) {
  const k = m && m.icon;
  return { bg: AZ_ICON_COLORS[k] || "#C9A84C", fg: k === "yellow" || k === "lime" ? "#1A1812" : "#fff" };
}

/* ── LÉXICO ──────────────────────────────────────────────────
   Base real: data-lexicon.js expone LEXICON_COMER — un ARRAY de
   ~4.931 palabras (Comer 5000 + FreeDict), no un objeto LEXICON
   como en el repo viejo. Cada entrada:
     { id: "CMR-00003", ru, posNormalized, translit, ipa,
       senses: [{ es, definitionEs, source }, ...],
       gender?, introducedIn: [], appearsIn: [], ... }
   La traducción NO es un campo plano "es" — vive adentro de
   senses[], porque una palabra puede tener más de un sentido.
   Ya trae lexComerById(id) / lexComerByRu(ru); acá solo se agrega
   la búsqueda por substring en ru Y en los es de cada sense.
   Segundo parámetro opcional "pos": filtra por posNormalized
   ("verbo", "sustantivo"…) ANTES de cortar a 40 resultados — así un
   módulo busca solo en su categoría: azSearchLexicon(q, "verbo").
   También acepta una lista: azSearchLexicon(q, ["sustantivo", "adjetivo"])
   (Casos busca en todas las categorías que se declinan).
   La búsqueda trata е y ё como iguales. Cada resultado trae "acento"
   (la palabra con su marca de acento) para mostrarla en pantalla.

     <script src="data-lexicon.js"></script>
     <script src="core.js"></script>

   No hace falta ningún otro data-*.js — Azbuka_v3 ya no reparte
   el vocabulario por módulo, todo vive acá. Para encontrar formas
   declinadas o conjugadas (тебе́, говорю́) se usan además
   data-casos.js y data-verbos.js, que se cargan solos si la página
   no los tiene (ver «FORMAS DECLINADAS Y CONJUGADAS» más abajo). */
/* е y ё cuentan como la misma letra al buscar: así «еще» encuentra
   «ещё». También ignora la marca de acento si alguien la pega. */
function azNormRu(s) {
  return (s || "").replace(/ё/g, "е").replace(/Ё/g, "Е").replace(/\u0301/g, "");
}
/* 26/10/2026: traducción para las unidades. En el léxico, la palabra neutra va
   primero y las regionales quedan como sinónimo con su marca de zona
   («chaqueta, campera (Río de la Plata)»). En las unidades (burbuja, vocabulario,
   tarjetas, corrector) se muestran sin esas regionales; la ficha y el
   Diccionario siguen mostrando todo. Si no queda nada, devuelve el original. */
const AZ_RX_ZONA = /\((?:Río de la Plata|América|Sudamérica|Argentina|Buenos Aires|España)\)/;
function azEsNeutro(es) {
  const txt = es || "";
  if (!AZ_RX_ZONA.test(txt)) return txt;
  const grupos = txt.split(/\s*;\s*/).map(g => g.split(/\s*,\s*/).filter(x => !AZ_RX_ZONA.test(x)).join(", ")).filter(Boolean);
  return grupos.length ? grupos.join("; ") : txt;
}
function azSearchLexicon(query, pos) {
  if (AZ_DIRECCION.id === "abece") return azBuscarEs(query, pos);   /* Abecé: léxico español (27/10/2026) */
  if (typeof LEXICON_COMER === "undefined") return [];
  const q = azNormRu((query || "").trim().toLowerCase());
  if (!q) return [];
  const posOk = Array.isArray(pos) ? (p => pos.includes(p)) : (p => !pos || p === pos);
  const base = LEXICON_COMER
    .filter(e =>
      posOk(e.posNormalized) && (
        azNormRu(e.ru.toLowerCase()).includes(q) ||
        (e.senses || []).some(s => s.es.toLowerCase().includes(q))
      )
    )
    .slice(0, 40)
    .map(e => ({
      id: e.id,
      ru: e.ru,
      acento: e.acento || e.ru,
      es: (e.senses || []).map(s => s.es).join(" · "),
      pos: e.posNormalized,
      gender: e.gender || null,
      href: "ficha.html?id=" + e.id
    }));
  /* Formas declinadas y conjugadas (тебе́ → ты, говорю́ → говори́ть).
     Van primero porque son coincidencia exacta. Se saltean las
     palabras que ya aparecen por su forma de diccionario. */
  const ya = new Set(base.map(r => r.id));
  const formas = azBuscarForma(q)
    .filter(f => !ya.has(f.id) && posOk(f.lex.posNormalized))
    .map(f => ({
      id: f.id,
      ru: f.lex.ru,
      acento: f.forma,
      es: f.etiquetas.join(" / ") + " de " + (f.lex.acento || f.lex.ru) + " · " + (f.lex.senses || []).map(s => s.es).join(" · "),
      pos: f.lex.posNormalized,
      gender: f.lex.gender || null,
      forma: f.forma,
      etiquetas: f.etiquetas,
      href: f.modulo + "?id=" + f.id + "&f=" + encodeURIComponent(f.forma)
    }));
  return formas.concat(base);
}

/* ── LÉXICO DE ESPAÑOL (Abecé, 27/10/2026) ─────────────────────
   data/data-lexicon-es.js expone LEXICON_ES (una entrada por palabra:
   es, acento, translit en cirílico, ipa, senses[{ ru, definitionRu }],
   gender, femenino…; ficha en claude/LEXICO_ABECE_FUENTES.md),
   LEXICON_ES_TEMAS y lexEsById(id).
   · azEscribirLexico(): el Diccionario (ficha.html) carga con esto el
     léxico de la dirección activa (AZ_DIRECCION.lexico), en lugar de un
     <script> fijo: así Abecé no baja los 8 MB del léxico ruso.
   · azBuscarEs(q, pos?): el buscador de Abecé. Busca en español (sin
     importar las tildes; la ñ cuenta como letra propia), en la forma
     femenina (hija → hijo) y en las traducciones rusas (е = ё). Primero
     la palabra exacta, después las que empiezan así, después el resto;
     dentro de cada grupo, por frecuencia. Devuelve lo mismo que
     azSearchLexicon (ru = la palabra que se muestra, es = la traducción).
     Si la página no tiene el léxico, lo pide (azCargarLexEs) y avisa con
     el evento "az-formas", como las formas declinadas.
   · Formas verbales (27/10/2026): azBuscarEs también encuentra formas
     conjugadas (hablé → hablar, me levanto → levantarse, levántate →
     levantarse), con vesBuscarForma de js/verbos-es.js. Si la página no
     tiene data/data-verbos-es.js y js/verbos-es.js, azCargarVerbosEs los
     pide la primera vez que se busca y avisa con "az-formas". Si se
     escribe con tilde, la tilde cuenta (hablé ≠ hable). La palabra exacta
     del léxico va primero; después, las formas; después, el resto.
   · Formas de las palabras (27/10/2026): azBuscarEs encuentra plurales,
     femeninos y formas de adjetivos, determinantes y artículos (libros →
     libro, buenas → bueno, buen → bueno, los → el) con formasEsIndice de
     data/data-formas-es.js. Si la página no lo tiene, azCargarFormasEs lo
     pide y avisa con "az-formas". Van después de las formas verbales.
   · azHablarEs(texto, region?, quien?): la voz del español. Desde el 03/11/2026, los
     audios de Abece_voces (ver «VOCES GENERADAS DE ABECÉ»); si un texto no tiene audio,
     la voz es-ES del teléfono. region ya no cambia la voz (03/11/2026). */
function azEscribirLexico() {
  document.write('<script src="' + (AZ_DIRECCION.lexico || "data/data-lexicon.js") + '"><\/script>');
}
function azNormEs(s) {
  return String(s || "").toLowerCase().replace(/ñ/g, "\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "ñ");
}
let AZ_LEXES_CARGANDO = false;
function azCargarLexEs() {
  if (typeof LEXICON_ES !== "undefined" || AZ_LEXES_CARGANDO) return;
  AZ_LEXES_CARGANDO = true;
  const sc = document.createElement("script");
  sc.src = "data/data-lexicon-es.js";
  sc.onload = () => { try { window.dispatchEvent(new Event("az-formas")); } catch (e) {} };
  sc.onerror = () => { AZ_LEXES_CARGANDO = false; };
  document.head.appendChild(sc);
}
/* ── Léxico de la dirección para el buscador del menú (24/11/2026) ──
   Algunas páginas no lo traen (Cuaderno, Ajustes) y el inicio lo pide después
   de dibujarse. azLexicoListo() dice si ya está; azPedirLexico(cb) lo pide (o
   espera al <script> que ya lo está bajando) y llama a cb cuando llega. */
function azLexicoListo() {
  return AZ_DIRECCION.id === "abece" ? typeof LEXICON_ES !== "undefined" : typeof LEXICON_COMER !== "undefined";
}
function azPedirLexico(cb) {
  if (azLexicoListo()) { cb && cb(); return; }
  const src = AZ_DIRECCION.lexico || "data/data-lexicon.js";
  let sc = [].slice.call(document.scripts).find(x => (x.getAttribute("src") || "").split("?")[0] === src);
  if (!sc) {
    if (AZ_DIRECCION.id === "abece") AZ_LEXES_CARGANDO = true;
    sc = document.createElement("script");
    sc.src = src;
    sc.onerror = () => { if (AZ_DIRECCION.id === "abece") AZ_LEXES_CARGANDO = false; };
    document.head.appendChild(sc);
  }
  sc.addEventListener("load", () => { try { window.dispatchEvent(new Event("az-formas")); } catch (e) {} if (cb) cb(); });
}
function azBuscarEs(query, pos) {
  if (typeof LEXICON_ES === "undefined") { azCargarLexEs(); return []; }
  const raw = (query || "").trim();
  if (!raw) return [];
  const qe = azNormEs(raw), qr = azNormRu(raw.toLowerCase()), qn = qe.replace(/ñ/g, "n");
  const posOk = Array.isArray(pos) ? (p => pos.includes(p)) : (p => !pos || p === pos);
  const inicio = new RegExp("(^|[^a-zа-яё0-9])" + qr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const hall = [], frasesHall = [];
  LEXICON_ES.forEach(e => {
    if (!posOk(e.posNormalized)) return;
    const w = azNormEs(e.es), fe = e.femenino && e.femenino.es ? azNormEs(e.femenino.es) : "";
    const wn = w.replace(/ñ/g, "n"), fn = fe.replace(/ñ/g, "n");   /* quien escribe «nino» también encuentra «niño» */
    let r = -1, fem = false;
    if (w === qe) r = 0; else if (fe && fe === qe) { r = 0; fem = true; }
    else if (wn === qn) r = 0.5; else if (fe && fn === qn) { r = 0.5; fem = true; }
    else if (wn.startsWith(qn)) r = 1; else if (fe && fn.startsWith(qn)) { r = 1; fem = true; }
    else {
      const tr = azNormRu((e.senses || []).map(x => x.ru).join(" · ").toLowerCase());
      const tf = fe ? azNormRu((e.femenino.ru || "").toLowerCase()) : "";
      if (inicio.test(tr)) r = 2; else if (tf && inicio.test(tf)) { r = 2; fem = true; }
      else if (wn.includes(qn)) r = 3; else if (tr.includes(qr)) r = 4; else if (tf && tf.includes(qr)) { r = 4; fem = true; }
    }
    if (r >= 0) hall.push({ e, r, fem });
    /* Frases de la palabra (20/11/2026): «por suerte» → la ficha de suerte con la frase resaltada */
    (e.frases || []).forEach(f => {
      const fn = azNormEs(f.es).replace(/ñ/g, "n");
      let rf = -1;
      if (fn === qn) rf = 0; else if (qn.length >= 3 && fn.startsWith(qn)) rf = 1;
      else if (qn.length >= 3 && fn.includes(qn) && / /.test(qn)) rf = 3;
      else if (qr.length >= 3 && inicio.test(azNormRu((f.ru || "").toLowerCase()))) rf = 2;
      if (rf >= 0) frasesHall.push({ e, f, r: rf });
    });
  });
  hall.sort((a, b) => a.r - b.r);
  frasesHall.sort((a, b) => a.r - b.r);
  const frasesRes = frasesHall.slice(0, 10).map(({ e, f, r }) => ({ id: e.id, ru: f.es, acento: f.es, forma: f.es,
    es: f.ru + " · фраза: " + e.es, pos: e.posNormalized, gender: null, exacta: r === 0,
    href: "ficha.html?id=" + e.id + "&fr=" + encodeURIComponent(f.es) }));
  const palabras = hall.slice(0, 40).map(({ e, fem, r }) => {
    const tr = (e.senses || []).map(x => x.ru).join(" · ");
    const pal = fem ? e.femenino.es : e.es;
    return { id: e.id, ru: pal, acento: pal, es: fem ? e.femenino.ru + " · ж. р. от " + e.es : tr,
      pos: e.posNormalized, gender: e.gender || null, href: "ficha.html?id=" + e.id, exacta: r === 0 };
  });
  /* Formas verbales (hablé → hablar): después de la palabra exacta, antes del resto */
  let formas = [];
  if (posOk("verbo")) {
    if (typeof vesBuscarForma === "function" && typeof VERBOS_ES !== "undefined") {
      formas = vesBuscarForma(raw).map(f => ({ id: f.id, ru: f.forma, acento: f.forma, forma: f.forma,
        es: VERBOS_ES[f.id].es + " · " + f.etiquetas.join(" / "), pos: "verbo", gender: null,
        href: "verbos.html?id=" + f.id + "&f=" + encodeURIComponent(f.forma) }));
    } else azCargarVerbosEs();
  }
  /* Formas de las palabras (libros → libro, buenas → bueno, los → el): data-formas-es.js */
  let formasPal = [];
  if (typeof formasEsIndice === "function") {
    const hits = azFormasEsHits(raw);
    const vistos = {};
    hits.forEach(x => {
      const e = LEXICON_ES.find(y => y.id === x.id);
      if (!e || !posOk(e.posNormalized) || azNormEs(e.es) === qe || vistos[x.id]) return;
      vistos[x.id] = 1;
      const f = x.f || raw.toLowerCase();
      formasPal.push({ id: e.id, ru: f, acento: f, forma: f,
        es: e.es + " · " + (AZ_FES_K[x.k] || ""), pos: e.posNormalized, gender: null, href: "ficha.html?id=" + e.id });
    });
  } else if (pos !== "verbo") azCargarFormasEs();
  const exactas = palabras.filter(p => p.exacta);
  return frasesRes.filter(p => p.exacta).concat(exactas, formas, formasPal, frasesRes.filter(p => !p.exacta && p.ru.length), palabras.filter(p => !p.exacta)).slice(0, 40);
}
let AZ_FES_NORM = null;
/* Una forma escrita → [{ id, k }] de data-formas-es.js. Con tilde, la tilde
   cuenta (él ≠ el); si no aparece así, se busca sin tildes. [] si no está cargado. */
function azFormasEsHits(q) {
  if (typeof formasEsIndice !== "function") return [];
  const idx = formasEsIndice(), raw = String(q || "").trim().toLowerCase();
  if (!raw) return [];
  if (idx[raw]) return idx[raw];
  if (!AZ_FES_NORM) { AZ_FES_NORM = {}; Object.keys(idx).forEach(k => { const n = azNormEs(k); AZ_FES_NORM[n] = (AZ_FES_NORM[n] || []).concat(idx[k]); }); }
  return AZ_FES_NORM[azNormEs(raw)] || [];
}
const AZ_FES_K = { sg: "ед. ч.", pl: "мн. ч.", m: "м. р.", f: "ж. р.", mpl: "мн. ч.", fpl: "ж. р. мн. ч.", apoc: "перед сущ.", var: "мн. ч. (норма RAE)", n: "средний род" };
let AZ_FORMASES_CARGANDO = false;
function azCargarFormasEs() {
  if (typeof FORMAS_ES !== "undefined" || AZ_FORMASES_CARGANDO) return;
  AZ_FORMASES_CARGANDO = true;
  const sc = document.createElement("script");
  sc.src = "data/data-formas-es.js";
  sc.onload = () => { try { window.dispatchEvent(new Event("az-formas")); } catch (e) {} };
  sc.onerror = () => { AZ_FORMASES_CARGANDO = false; };
  document.head.appendChild(sc);
}
let AZ_VERBES_CARGANDO = false;
function azCargarVerbosEs() {
  if (AZ_VERBES_CARGANDO) return;
  const faltan = [];
  if (typeof VERBOS_ES === "undefined") faltan.push("data/data-verbos-es.js");
  if (typeof vesBuscarForma !== "function") faltan.push("js/verbos-es.js");
  if (!faltan.length) return;
  AZ_VERBES_CARGANDO = true;
  let pendientes = faltan.length;
  faltan.forEach(src => {
    const sc = document.createElement("script");
    sc.src = src;
    sc.onload = sc.onerror = () => { if (--pendientes === 0) { AZ_VERBES_CARGANDO = false; try { window.dispatchEvent(new Event("az-formas")); } catch (e) {} } };
    document.head.appendChild(sc);
  });
}
/* En Abecé, el léxico español se pide en segundo plano al terminar de cargar
   la página, para que el buscador del menú lo tenga listo. */
if (AZ_DIRECCION.id === "abece" && typeof window !== "undefined") {
  window.addEventListener("load", () => setTimeout(azCargarLexEs, 800));
}
const AZ_VOZ_ES_F = /monica|mónica|paulina|marisol|elvira|female|mujer/i;
/* region (27/10/2026, Alfabeto · variedades): "es-MX", "es-AR"… usa la voz de ese
   país si el teléfono la tiene; si no, la de España. Devuelve true si la encontró.
   quien (28/10/2026, unidades de Abecé): el personaje que habla (clave de
   DLG_PERSONAJES_ES) o "m" / "f": una voz de hombre o de mujer, si el teléfono tiene las dos. */
function azVozEs(region, quien) {
  const s = window.speechSynthesis;
  const vs = s.getVoices().filter(v => /^es/i.test(v.lang));
  const reg = region ? new RegExp(region.replace("-", "[-_]"), "i") : null;
  const vr = reg ? vs.find(v => reg.test(v.lang)) : null;
  const pj = quien && typeof DLG_PERSONAJES_ES !== "undefined" ? DLG_PERSONAJES_ES[quien] : null;
  const gen = pj ? pj.genero : quien;
  const esp = vs.filter(v => /es[-_]ES/i.test(v.lang));
  const hombre = gen === "m" ? esp.find(v => !AZ_VOZ_ES_F.test(v.name)) : null;
  return { vr, v: vr || hombre || esp.find(v => AZ_VOZ_ES_F.test(v.name)) || esp[0] || vs[0] };
}
/* Voces generadas de Abecé (03/11/2026): azHablarEs y azHablarSecuenciaEs tocan el audio de
   Abece_voces si existe (azVozDecirEs, más abajo, junto a las voces de Azbuka) y si no, la voz
   es-ES del teléfono, como antes. region (variedades del Alfabeto) ya no cambia la voz (Manu,
   03/11/2026: la voz de narración para todo, también en los regionalismos); se acepta y se ignora. */
function azHablarEs(texto, region, quien) {
  try {
    if (!texto) return false;
    const turno = ++azVozTurno;
    azVozParar();
    if ("speechSynthesis" in window) { window.speechSynthesis.cancel(); window.speechSynthesis.resume(); }
    azVozDecirEs(turno, texto, quien);
    return false;
  } catch (e) { return false; }
}
/* Varias líneas seguidas en español (28/10/2026, diálogos de Abecé): items [{ texto, genero }],
   genero = clave del personaje o "m" / "f". Igual que azHablarSecuencia: cada una empieza
   cuando termina la anterior, y ■ (azCallar) o un audio nuevo cortan la secuencia. */
function azHablarSecuenciaEs(items, alEmpezarLinea, alTerminar) {
  try {
    const turno = ++azVozTurno;
    azVozParar();
    if ("speechSynthesis" in window) { window.speechSynthesis.cancel(); window.speechSynthesis.resume(); }
    let i = 0;
    const siguiente = () => {
      if (turno !== azVozTurno) return;
      if (i >= items.length) { if (alTerminar) alTerminar(); return; }
      const k = i++;
      azVozDecirEs(turno, items[k].texto, items[k].genero, items[k].rate,
        () => { if (alEmpezarLinea) alEmpezarLinea(k); },
        () => setTimeout(siguiente, 250));
    };
    setTimeout(siguiente, 60);
  } catch (e) {}
}

/* ── FORMAS DECLINADAS Y CONJUGADAS ──────────────────────────
   El buscador también encuentra formas: тебе́ (de ты), кни́ги
   (de кни́га), говорю́ (de говори́ть). No hay ningún archivo índice:
   el índice se arma en el momento leyendo data-casos.js (CASOS) y
   data-verbos.js (VERBOS), que siguen siendo la única fuente. Así,
   al agregar una palabra nueva a esos archivos, el buscador la
   encuentra sola.
   Si la página no cargó esos archivos, azBuscarForma los carga la
   primera vez que alguien busca algo y avisa con el evento
   "az-formas" para que la página vuelva a mostrar los resultados.
   Cada resultado de forma lleva al módulo (casos.html o verbos.html)
   con ?id=…&f=forma, y la ficha resalta esa forma en la tabla. */
const AZ_CASOS_ETIQ = ["nominativo", "genitivo", "dativo", "acusativo", "instrumental", "preposicional"];
const AZ_GEN_ETIQ = { m: "masculino", f: "femenino", n: "neutro", pl: "plural" };
const AZ_PERS_ETIQ = ["я", "ты", "он/она", "мы", "вы", "они"];
let AZ_FORMAS = null, AZ_FORMAS_SRC = "", AZ_FORMAS_CARGANDO = false;

function azFormaClave(s) {
  return azNormRu((s || "").toLowerCase()).trim();
}

/* Todas las formas de una palabra con su descripción: [[forma, etiqueta], …] */
function azFormasDe(id) {
  const out = [];
  const add = (f, et) => { if (Array.isArray(f)) { if (f[0]) out.push([f[0], et + " (inanimado)"]); if (f[1]) out.push([f[1], et + " (animado)"]); } else if (f) out.push([f, et]); };
  const d = typeof CASOS !== "undefined" ? CASOS[id] : null;
  if (d) {
    const fila = (row, suf) => (row || []).forEach((f, i) => add(f, AZ_CASOS_ETIQ[i] + suf));
    if (d.tipo === "sustantivo") { fila(d.sg, d.pl ? " singular" : ""); fila(d.pl, d.sg ? " plural" : ""); }
    if (d.tipo === "adjetivo") ["m", "f", "n", "pl"].forEach(g => fila(d[g], " " + AZ_GEN_ETIQ[g]));
    if (d.tipo === "personal" || d.tipo === "serie") fila(d.formas, "");
    if (d.n) (d.n || []).forEach((f, i) => add(f, AZ_CASOS_ETIQ[i] + " tras preposición"));
    if (d.alt) Object.keys(d.alt).forEach(k => add(d.alt[k], "instrumental"));
    if (d.altN) Object.keys(d.altN).forEach(k => add(d.altN[k], "instrumental tras preposición"));
    if (d.corta) ["m", "f", "n", "pl"].forEach(g => add(d.corta[g], "forma corta " + AZ_GEN_ETIQ[g]));
    if (d.comp) out.push([d.comp, "comparativo"]);
    if (d.loc2) out.push([d.loc2, "locativo"], [d.loc2.split(" ").pop(), "locativo"]);
    if (d.partitivo) out.push([d.partitivo, "partitivo"]);
    if (d.conteo) out.push([d.conteo, "forma de conteo (con 2, 3 y 4)"]);
  }
  const v = typeof VERBOS !== "undefined" ? VERBOS[id] : null;
  if (v) {
    (v.presente || []).forEach((f, i) => add(f, "presente (" + AZ_PERS_ETIQ[i] + ")"));
    (v.futuro || []).forEach((f, i) => add(f, "futuro (" + AZ_PERS_ETIQ[i] + ")"));
    if (v.pasado) ["m", "f", "n", "pl"].forEach(g => add(v.pasado[g], "pasado " + AZ_GEN_ETIQ[g]));
    if (v.imperativo) { add(v.imperativo.ty, "imperativo (ты)"); add(v.imperativo.vy, "imperativo (вы)"); }
  }
  return out;
}

function azIndiceFormas() {
  const src = (typeof CASOS !== "undefined" ? "c" : "") + (typeof VERBOS !== "undefined" ? "v" : "");
  if (AZ_FORMAS && AZ_FORMAS_SRC === src) return AZ_FORMAS;
  const idx = new Map();
  const ids = [].concat(typeof CASOS !== "undefined" ? Object.keys(CASOS) : [], typeof VERBOS !== "undefined" ? Object.keys(VERBOS) : []);
  ids.forEach(id => azFormasDe(id).forEach(([f, et]) => {
    const k = azFormaClave(f);
    if (!idx.has(k)) idx.set(k, []);
    idx.get(k).push([id, f, et]);
  }));
  idx.claves = [...idx.keys()].sort();   /* ordenadas: para buscar por el principio */
  AZ_FORMAS = idx; AZ_FORMAS_SRC = src;
  return idx;
}

/* Carga data-casos.js y data-verbos.js si la página no los tiene. */
function azCargarFormas() {
  if (AZ_FORMAS_CARGANDO) return;
  const faltan = [];
  if (typeof CASOS === "undefined") faltan.push("data/data-casos.js");
  if (typeof VERBOS === "undefined") faltan.push("data/data-verbos.js");
  if (!faltan.length) return;
  AZ_FORMAS_CARGANDO = true;
  let pendientes = faltan.length;
  faltan.forEach(src => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = s.onerror = () => {
      if (--pendientes === 0) { AZ_FORMAS_CARGANDO = false; window.dispatchEvent(new Event("az-formas")); }
    };
    document.head.appendChild(s);
  });
}

/* Busca formas que coincidan con lo escrito o que empiecen así
   (sin importar acento ni е/ё): «скаж» ya encuentra скажу́, скажет…
   Primero van las coincidencias exactas; después, las que empiezan
   igual. De cada palabra se muestra la forma más corta que coincide.
   Devuelve [{ id, lex, forma, etiquetas: [...], modulo, exacta }] */
function azBuscarForma(q) {
  const k = azFormaClave(q);
  if (!k || typeof lexComerById !== "function") return [];
  azCargarFormas();
  const idx = azIndiceFormas();
  const claves = idx.claves || [];
  /* primera clave >= k (búsqueda binaria) y de ahí en adelante mientras empiecen con k */
  let lo = 0, hi = claves.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (claves[m] < k) lo = m + 1; else hi = m; }
  const porId = new Map();
  for (let i = lo; i < claves.length && claves[i].startsWith(k); i++) {
    const clave = claves[i], exacta = clave === k;
    idx.get(clave).forEach(([id, f, et]) => {
      const r = porId.get(id);
      /* se queda con la exacta o, si no hay, con la forma más corta */
      if (!r || (exacta && !r.exacta) || (!r.exacta && !exacta && clave.length < r.largo)) {
        porId.set(id, { id, forma: f, etiquetas: [et], exacta, largo: clave.length });
      } else if (r.forma === f && r.etiquetas.indexOf(et) < 0) {
        r.etiquetas.push(et);
      }
    });
    if (porId.size > 60) break;
  }
  return [...porId.values()]
    .sort((a, b) => (b.exacta - a.exacta) || (a.largo - b.largo))
    .slice(0, 20)
    .map(r => {
      r.lex = lexComerById(r.id);
      r.modulo = typeof CASOS !== "undefined" && CASOS[r.id] ? "casos.html" : "verbos.html";
      return r;
    }).filter(r => r.lex);
}

/* ── STORAGE ─────────────────────────────────────────────────
   localStorage estándar (NO window.storage — eso es exclusivo
   del preview de artifacts de Claude.ai y no existe en un
   navegador real corriendo el sitio ya publicado). */
async function azGet(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
async function azSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

/* ── LETRAS EN NEGRITA (25/09/2026) ──────────────────────────
   En los textos explicativos, cuando se nombra una letra (latina o
   cirílica) va en negrita, así no se confunde con una palabra de una
   letra. azFmt(texto) devuelve lo que se pasa a React:
     · **x** en el texto → <b>x</b> (letras latinas, grupos como «сч»
       o terminaciones como «-ть»);
     · además, toda letra cirílica suelta (Б, я, «в-») va en negrita
       sola, sin marcarla, salvo que esté dentro de una frase rusa
       (al lado de otra palabra rusa: «я из…», «а у тебя́»).
   Usar solo en texto explicativo en español, nunca en texto ruso
   (frases, diálogos), donde и, в, я son palabras.
   En Abecé (28/10/2026) el texto explicativo ES ruso y las letras que se
   nombran son latinas: ahí solo vale **x**; и, в, с, к quedan como palabras
   («r и rr», «z и c»). */
function azFmt(texto) {
  if (texto == null) return texto;
  const h = window.React && React.createElement;
  /* {я}: palabra rusa de una letra que NO va en negrita (02/10/2026): я, и, в, с, у… cuando son palabras */
  const partes = String(texto).split(/(\*\*[^*]+\*\*|\{[А-Яа-яЁё\u0301]{1,3}\})/g);
  const out = [];
  /* ¿La letra suelta está dentro de una frase rusa? (al lado de una palabra
     rusa de 2 letras o más: «я из…», «а у тебя́») → es una palabra, no una letra */
  const W = /[А-Яа-яЁё\u0301]/;
  const vecina = (t, i, paso) => {
    let j = i;
    for (let vuelta = 0; vuelta < 4; vuelta++) {
      while (j >= 0 && j < t.length && /[\s,.;:!?«»"()—–…]/.test(t[j])) j += paso;
      let n = 0;
      while (j >= 0 && j < t.length && (W.test(t[j]) || t[j] === "-")) { if (W.test(t[j]) && t[j] !== "\u0301") n++; j += paso; }
      if (n >= 2) return true;      /* palabra rusa al lado: es una frase */
      if (n === 0) return false;    /* al lado no hay nada ruso */
      /* n === 1: otra letra o palabra de una letra; seguir mirando */
    }
    return false;
  };
  partes.forEach((p, i) => {
    if (!p) return;
    if (/^\*\*[^*]+\*\*$/.test(p)) { const x = p.slice(2, -2).replace(/\{([А-Яа-яЁё\u0301]{1,3})\}/g, "$1"); out.push(h ? h("b", { key: "b" + i }, x) : x); return; }
    if (/^\{[А-Яа-яЁё\u0301]{1,3}\}$/.test(p)) { out.push(p.slice(1, -1)); return; }
    if (AZ_DIRECCION.id === "abece") { out.push(p); return; }
    const rx = /(?<![A-Za-zА-Яа-яЁё\u0301])[А-Яа-яЁё]\u0301?(?![A-Za-zА-Яа-яЁё\u0301])/g;
    let ult = 0, m;
    while ((m = rx.exec(p))) {
      const ini = m.index, fin = m.index + m[0].length;
      if (vecina(p, ini - 1, -1) || vecina(p, fin, 1)) continue;
      if (ini > ult) out.push(p.slice(ult, ini));
      out.push(h ? h("b", { key: "c" + i + "-" + ini }, m[0]) : m[0]);
      ult = fin;
    }
    if (ult < p.length) out.push(p.slice(ult));
  });
  return out;
}
/* El mismo texto sin las marcas (para búsquedas o atributos) */
function azSinMarcas(texto) { return String(texto == null ? "" : texto).replace(/\*\*/g, ""); }

/* Respuestas en los dos géneros (13/10/2026): devuelve la lista de respuestas esperadas más su versión
   en el otro género, en las frases con я o ты (был ↔ была́, встал ↔ вста́ла, просну́лся ↔ просну́лась, рад ↔ ра́да),
   con las formas de Verbos. La usa la práctica (azEsperadasGenero, unidad.js) en toda respuesta escrita que no fija el género. */
function azAmbosGeneros(lista) {
  lista = [].concat(lista || []);
  if (typeof VERBOS === "undefined") return lista;
  const clave = w => String(w).replace(/\u0301/g, "").toLowerCase().replace(/ё/g, "е");
  if (!azAmbosGeneros.mapa) {
    const m = {};
    const par = (a, b) => { if (!m[clave(a)]) m[clave(a)] = b; if (!m[clave(b)]) m[clave(b)] = a; };
    Object.keys(VERBOS).forEach(id => { const p = VERBOS[id].pasado; if (p && p.m && p.f) par(p.m, p.f); });
    [["рад", "ра́да"], ["согла́сен", "согла́сна"], ["за́нят", "занята́"], ["до́лжен", "должна́"], ["гото́в", "гото́ва"], ["уве́рен", "уве́рена"]].forEach(([a, b]) => par(a, b));
    azAmbosGeneros.mapa = m;
  }
  const M = azAmbosGeneros.mapa, out = lista.slice();
  lista.forEach(fr => {
    if (!/(^|[^А-Яа-яЁё])([Яя]|[Тт]ы)([^А-Яа-яЁё\u0301]|$)/.test(String(fr))) return;   /* solo frases con я o ты */
    const f = String(fr).replace(/[А-Яа-яЁё\u0301]+/g, w => { const r = M[clave(w)]; if (!r) return w; return w.charAt(0) !== w.charAt(0).toLowerCase() ? r.charAt(0).toUpperCase() + r.slice(1) : r; });
    if (f !== fr && out.indexOf(f) < 0) out.push(f);
  });
  return out;
}

/* ── VOZ (compartida por toda la app, 26/09/2026) ─────────────
   ru-RU a 0,85, sin la marca de acento (algunas voces la leen mal).
   genero ("m" / "f"): si el teléfono le deja a la web una voz rusa de
   hombre y otra de mujer, cada personaje usa la suya; además se cambia
   siempre el tono, porque el iPhone solo expone la voz predeterminada
   de cada idioma (con voz propia, 0,9 / 1,05; sin voz de hombre, desde el
   14/10/2026: hombre 0,5 y más lento, mujer 1,35 o 1,05 y un poco más rápida).
     azHablarRu(texto, genero?)
     azHablarSecuencia([{ texto, genero, rate? }], alEmpezarLinea?, alTerminar?)
       rate (06/10/2026, U13): velocidad de esa línea (0,7 lento … 0,95); por defecto 0,85.
     azCallar() */
const AZ_VOZ_F = /milena|katya|katerina|anna|irina|alena|elena|tatyana|female|женск/i;
const AZ_VOZ_M = /yuri|maxim|pavel|dmitr|male|мужск/i;
try { if ("speechSynthesis" in window) { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices(); } } catch (e) {}
function azVozPara(genero) {
  try {
    const ru = window.speechSynthesis.getVoices().filter(v => /^ru/i.test(v.lang));
    if (genero === "f") return ru.find(v => AZ_VOZ_F.test(v.name)) || null;
    if (genero === "m") return ru.find(v => AZ_VOZ_M.test(v.name) && !AZ_VOZ_F.test(v.name)) || null;
  } catch (e) {}
  return null;
}
function azFraseVoz(texto, genero, rate) {
  const u = new SpeechSynthesisUtterance(String(texto).replace(/\u0301/g, ""));
  u.lang = "ru-RU"; u.rate = rate || 0.85;
  const v = azVozPara(genero);
  if (v) { u.voice = v; u.lang = v.lang; }
  /* 14/10/2026 (prueba de Manu: en el iPhone las dos voces no se distinguían):
     sin voz propia de hombre, además del tono más marcado cambia la velocidad,
     que el iPhone respeta siempre (hombre más lento, mujer un poco más rápida). */
  const propia = v && (genero !== "m" || AZ_VOZ_M.test(v.name));
  if (genero === "m") { u.pitch = propia ? 0.9 : 0.5; if (!propia) u.rate = u.rate * 0.88; }
  else if (genero === "f") { u.pitch = propia ? 1.05 : 1.35; if (!azVozPara("m")) u.rate = Math.min(1, u.rate * 1.06); }
  return u;
}
/* ── VOCES GENERADAS (Silero, 15/10/2026) ──────────────────────
   Los textos rusos tienen un audio hecho de antemano (Silero v5_5_ru, licencia
   CC BY-NC 4.0: uso no comercial) en el repo aparte Azbuka_voces, publicado en
   la misma dirección: …/Azbuka_voces/v1/<voz>/<clave>.<ext>.
   · v1/indice.json dice qué audios existen ({ v, ext, voces: { baya: "clave clave …" } }).
     Si un texto no tiene audio (o no hay índice), suena la voz del teléfono, como antes.
   · La clave es azVozClave(texto): el texto sin llaves { }, con espacios normales,
     pasado por cyrb53. La usa igual herramientas/voces/inventario.js: no cambiarla
     sin regenerar todo.
   · Quién habla: el segundo argumento de azHablarRu / el «genero» de cada línea de
     azHablarSecuencia puede ser la clave de un personaje (masha, olga…), "m" / "f"
     (alguien sin voz propia) o nada (la narración de las unidades).
     AZ_VOCES_PERSONAJE lo traduce a una voz de Silero; inventario.js lee esta misma tabla.
   · Cada audio se baja la primera vez y queda en la caché «az-voces» (sin conexión).
     Al abrir una página, cuando ya cargó todo, se bajan en segundo plano los audios de
     esa página (v1/paginas/<página>.json), de a uno y con prioridad baja; se corta al salir.
   Decidido por Manu (15/10/2026): narración baya, Masha baya, Olga xenia, Lucas eugene,
   Dima aidar; formato AAC 48 kbps. Los personajes secundarios: mujeres kseniya, hombres aidar. */
const AZ_VOCES_PERSONAJE = { "narra": "baya", "masha": "baya", "olga": "xenia", "lucas": "eugene", "dima": "aidar", "f": "kseniya", "m": "aidar" };
const AZ_VOCES_BASE = (() => { try { return new URL("../Azbuka_voces/v1/", location.href).href; } catch (e) { return "../Azbuka_voces/v1/"; } })();
const AZ_VOCES_CACHE = "az-voces";
function azVozTexto(t) { return String(t == null ? "" : t).replace(/[{}]/g, "").normalize("NFC").replace(/\s+/g, " ").trim(); }
function azVozClave(t) {
  const s = azVozTexto(t);
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const ch = s.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
/* quien → { voz (Silero), genero (para la voz del teléfono) } */
function azVozDe(quien) {
  const pj = (typeof DLG_PERSONAJES !== "undefined" && quien && DLG_PERSONAJES[quien]) || null;
  const genero = quien === "m" || quien === "f" ? quien : (pj ? pj.genero : undefined);
  const voz = AZ_VOCES_PERSONAJE[quien || "narra"] || (genero ? AZ_VOCES_PERSONAJE[genero] : AZ_VOCES_PERSONAJE.narra);
  return { voz, genero };
}
/* El índice de un repo de voces: { ext, voces: { voz: Set de claves } }, o null.
   03/11/2026: cada dirección baja solo el suyo (Azbuka_voces o Abece_voces). */
async function azVocesCargarIndice(base) {
  try {
    const url = base + "indice.json";
    let r = null;
    try { r = await fetch(url, { cache: "no-cache" }); if (r && r.ok && typeof caches !== "undefined") { const c = await caches.open(AZ_VOCES_CACHE); c.put(url, r.clone()); } } catch (e) { r = null; }
    if ((!r || !r.ok) && typeof caches !== "undefined") { const c = await caches.open(AZ_VOCES_CACHE); r = await c.match(url); }
    if (!r || !r.ok) return null;
    const d = await r.json(), voces = {};
    Object.keys(d.voces || {}).forEach(v => { voces[v] = new Set(String(d.voces[v]).split(" ").filter(Boolean)); });
    return { ext: d.ext || ".m4a", voces };
  } catch (e) { return null; }
}
const AZ_VOCES_ES_ACTIVA = typeof AZ_DIRECCION !== "undefined" && AZ_DIRECCION.id === "abece";
let azVocesIndice = null;            /* Azbuka: { ext, voces: { baya: Set } } cuando cargó */
const azVocesListo = AZ_VOCES_ES_ACTIVA ? Promise.resolve(null) : azVocesCargarIndice(AZ_VOCES_BASE).then(i => (azVocesIndice = i));

/* ── VOCES GENERADAS DE ABECÉ (03/11/2026) ─────────────────────
   Los textos en español tienen su audio en el repo aparte Abece_voces, publicado en
   …/Abece_voces/v1/<voz>/<clave>.m4a, con el mismo formato que Azbuka (AAC 48 kbps,
   mono, 24 kHz) y el mismo índice (v1/indice.json, v1/paginas/<página>.json).
   · Clave: azVozClave(azVozTextoEs(texto)): el texto sin llaves { } ni marcas ** de negrita.
     herramientas/voces/inventario-es.js usa estas mismas funciones y esta tabla.
   · Elenco (Manu, 03/11/2026, tras la prueba de palabras: Piper pronunciaba mal las palabras
     sueltas —ñ, g, j—, Silero bien): la narración (palabras, frases, ejercicios, Diccionario,
     Verbos, Gramática, Alfabeto) con Silero v3_es es_2; Javier con Silero es_1; los hombres
     secundarios con es_0 (Pablo con es_2). Silero no tiene voces de mujer: Ana (Piper sharvard 1,
     más aguda), Lucía (sharvard 1, más grave) y las mujeres secundarias (sharvard 1) siguen con
     Piper, y solo dicen sus líneas de diálogo. La clave de cada voz es la carpeta de sus audios.
     Un personaje nuevo sin entrada propia toma la voz de su género. */
const AZ_VOCES_ES_PERSONAJE = { "narra": "es2", "javier": "es1", "recepcion": "es0", "pablo": "es2", "m": "es0",
  "ana": "ana", "lucia": "lucia", "marta": "mujer", "f": "mujer",
  "casero": "es0", "funcionaria": "mujer" };   /* 13/11/2026, U11: personajes nuevos con las voces de siempre */
const AZ_VOCES_ES_BASE = (() => { try { return new URL("../Abece_voces/v1/", location.href).href; } catch (e) { return "../Abece_voces/v1/"; } })();
function azVozTextoEs(t) { return azVozTexto(String(t == null ? "" : t).replace(/\*\*/g, "")); }
function azVozDeEs(quien) {
  const pj = (typeof DLG_PERSONAJES_ES !== "undefined" && quien && DLG_PERSONAJES_ES[quien]) || null;
  const genero = quien === "m" || quien === "f" ? quien : (pj ? pj.genero : undefined);
  const voz = AZ_VOCES_ES_PERSONAJE[quien || "narra"] || (genero ? AZ_VOCES_ES_PERSONAJE[genero] : AZ_VOCES_ES_PERSONAJE.narra);
  return { voz, genero };
}
let azVocesIndiceEs = null;
const azVocesListoEs = AZ_VOCES_ES_ACTIVA ? azVocesCargarIndice(AZ_VOCES_ES_BASE).then(i => (azVocesIndiceEs = i)) : Promise.resolve(null);
function azVozUrlEs(texto, quien) {
  if (!azVocesIndiceEs) return null;
  const { voz } = azVozDeEs(quien), k = azVozClave(azVozTextoEs(texto)), s = azVocesIndiceEs.voces[voz];
  return s && s.has(k) ? AZ_VOCES_ES_BASE + voz + "/" + k + azVocesIndiceEs.ext : null;
}
/* Como azVozDecir, en español: el audio de Abece_voces o, si falta, la voz es-ES del teléfono
   (la velocidad «normal» del teléfono en español es 0,9). */
function azVozDecirEs(turno, texto, quien, rate, alEmpezar, alTerminar) {
  const telefono = () => {
    if (turno !== azVozTurno) return;
    try {
      if (!("speechSynthesis" in window)) { if (alTerminar) alTerminar(); return; }
      const u = new SpeechSynthesisUtterance(String(texto));
      u.lang = "es-ES"; u.rate = rate || 0.9;
      const { v } = azVozEs(null, quien);
      if (v) { u.voice = v; u.lang = v.lang; }
      u.onstart = () => { if (alEmpezar) alEmpezar(); };
      u.onend = () => { if (alTerminar) alTerminar(); };
      u.onerror = () => { if (alTerminar) alTerminar(); };
      window.azVozFrase = u;
      window.speechSynthesis.speak(u);
    } catch (e) { if (alTerminar) alTerminar(); }
  };
  const url = azVozUrlEs(texto, quien);
  if (!url || !azVozAudio) { telefono(); return; }
  azVozBlob(url).then(src => {
    if (turno !== azVozTurno) return;
    const a = azVozAudio;
    a.onended = () => { if (turno === azVozTurno && alTerminar) alTerminar(); };
    a.onerror = null;
    a.src = src;
    a.playbackRate = Math.max(0.5, Math.min(1.5, (rate || 0.9) / 0.9));
    a.preservesPitch = true; a.webkitPreservesPitch = true;
    const p = a.play();
    if (alEmpezar) alEmpezar();
    if (p) p.catch(() => telefono());
  }).catch(() => telefono());
}
/* URL del audio de este texto con esta voz, o null si no hay */
function azVozUrl(texto, quien) {
  if (!azVocesIndice) return null;
  const { voz } = azVozDe(quien), k = azVozClave(texto), s = azVocesIndice.voces[voz];
  return s && s.has(k) ? AZ_VOCES_BASE + voz + "/" + k + azVocesIndice.ext : null;
}
/* El audio: de la caché si ya se bajó; si no, de la red (y queda guardado). Devuelve un blob: URL. */
const azVozBlobs = new Map();
function azVozBlob(url) {
  if (azVozBlobs.has(url)) return azVozBlobs.get(url);
  const p = (async () => {
    let r = null, c = null;
    try { if (typeof caches !== "undefined") { c = await caches.open(AZ_VOCES_CACHE); r = await c.match(url); } } catch (e) {}
    if (!r) { r = await fetch(url); if (!r.ok) throw new Error("audio " + r.status); if (c) { try { await c.put(url, r.clone()); } catch (e) {} } }
    return URL.createObjectURL(await r.blob());
  })();
  p.catch(() => azVozBlobs.delete(url));
  azVozBlobs.set(url, p);
  if (azVozBlobs.size > 80) { const k0 = azVozBlobs.keys().next().value; const v0 = azVozBlobs.get(k0); azVozBlobs.delete(k0); v0.then(u => URL.revokeObjectURL(u)).catch(() => {}); }
  return p;
}
/* Un solo reproductor para toda la página. El iPhone solo deja sonar audio que empezó con un toque:
   el primer toque en la página lo «despierta» con un silencio, y después ya suena siempre. */
const azVozAudio = typeof Audio !== "undefined" ? new Audio() : null;
if (azVozAudio) {
  azVozAudio.preload = "auto";
  const despertar = () => {
    document.removeEventListener("touchend", despertar, true); document.removeEventListener("click", despertar, true);
    if (azVozAudio.src) return;
    try { azVozAudio.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA="; const p = azVozAudio.play(); if (p) p.catch(() => {}); } catch (e) {}
  };
  document.addEventListener("touchend", despertar, true); document.addEventListener("click", despertar, true);
}
/* Toca un texto: el audio generado si hay; si no (o si falla), la voz del teléfono.
   alEmpezar / alTerminar opcionales. Devuelve nada; respeta el turno (■ u otro audio lo cortan). */
function azVozDecir(turno, texto, quien, rate, alEmpezar, alTerminar) {
  const { genero } = azVozDe(quien);
  const telefono = () => {
    if (turno !== azVozTurno) return;
    try {
      if (!("speechSynthesis" in window)) { if (alTerminar) alTerminar(); return; }
      const u = azFraseVoz(texto, genero, rate);
      u.onstart = () => { if (alEmpezar) alEmpezar(); };
      u.onend = () => { if (alTerminar) alTerminar(); };
      u.onerror = () => { if (alTerminar) alTerminar(); };
      window.azVozFrase = u;   /* 20/10/2026: que no se pierda antes de terminar (Safari) */
      window.speechSynthesis.speak(u);
    } catch (e) { if (alTerminar) alTerminar(); }
  };
  const url = azVozUrl(texto, quien);
  if (!url || !azVozAudio) { telefono(); return; }
  azVozBlob(url).then(src => {
    if (turno !== azVozTurno) return;
    const a = azVozAudio;
    a.onended = () => { if (turno === azVozTurno && alTerminar) alTerminar(); };
    a.onerror = null;
    a.src = src;
    /* velocidad: la voz del teléfono va a 0,85 como «normal»; el audio generado, a 1 */
    a.playbackRate = Math.max(0.5, Math.min(1.5, (rate || 0.85) / 0.85));
    a.preservesPitch = true; a.webkitPreservesPitch = true;
    const p = a.play();
    if (alEmpezar) alEmpezar();
    if (p) p.catch(() => telefono());
  }).catch(() => telefono());
}
function azVozParar() { try { if (azVozAudio) { azVozAudio.onended = null; azVozAudio.pause(); } } catch (e) {} }

/* azVozTurno (03/10/2026): cada audio nuevo o cada ■ cambia el turno; una
   secuencia que quedó de un turno anterior ya no sigue con la línea siguiente. */
let azVozTurno = 0;
function azHablarRu(texto, genero) {
  try {
    if (!texto) return;
    const turno = ++azVozTurno;
    azVozParar();
    if ("speechSynthesis" in window) { window.speechSynthesis.cancel(); window.speechSynthesis.resume(); }
    azVozDecir(turno, texto, genero);
  } catch (e) {}
}
function azHablarSecuencia(items, alEmpezarLinea, alTerminar) {
  /* Encadenadas: cada línea empieza cuando termina la anterior. En iPhone,
     encolar varias de golpe hace que solo suene la primera. */
  try {
    const turno = ++azVozTurno;
    azVozParar();
    if ("speechSynthesis" in window) { window.speechSynthesis.cancel(); window.speechSynthesis.resume(); }
    let i = 0;
    const siguiente = () => {
      if (turno !== azVozTurno) return;        /* se tocó ■ u otro audio: no seguir */
      if (i >= items.length) { if (alTerminar) alTerminar(); return; }
      const k = i++;
      azVozDecir(turno, items[k].texto, items[k].genero, items[k].rate,
        () => { if (alEmpezarLinea) alEmpezarLinea(k); },
        () => setTimeout(siguiente, 250));
    };
    setTimeout(siguiente, 60);
  } catch (e) {}
}
/* ■ Detener (03/10/2026): corta la secuencia (turno nuevo) y, como el iPhone a
   veces no corta con cancel() solo, primero pausa; después deja la voz lista. */
function azCallar() {
  azVozTurno++;
  azVozParar();
  try {
    const s = window.speechSynthesis;
    s.pause(); s.cancel();
    setTimeout(() => { try { s.cancel(); s.resume(); } catch (e) {} }, 60);
  } catch (e) {}
}
/* azVozQuiero(texto, quien?) (17/10/2026): «esto está en pantalla, puede que suene». Lo usan las tablas
   de Casos y Verbos y la ficha del Diccionario: sus audios se bajan en segundo plano, de a uno, un
   momento después de que se dibujó la pantalla (así no compiten con la carga). */
const azVozCola = [], azVozEnCola = new Set();
let azVozColaReloj = null, azVozColaCorriendo = false;
function azVozQuiero(texto, quien) {
  try {
    if (!texto || typeof caches === "undefined") return;
    const k = (quien || "") + "|" + texto;
    if (azVozEnCola.has(k)) return;
    azVozEnCola.add(k); azVozCola.push([texto, quien]);
    clearTimeout(azVozColaReloj);
    azVozColaReloj = setTimeout(azVozColaSeguir, 1500);
  } catch (e) {}
}
async function azVozColaSeguir() {
  if (azVozColaCorriendo) return;
  azVozColaCorriendo = true;
  try {
    if (navigator.connection && navigator.connection.saveData) return;
    await azVocesListo;
    const c = await caches.open(AZ_VOCES_CACHE);
    while (azVozCola.length) {
      const [texto, quien] = azVozCola.shift();
      const url = azVozUrl(texto, quien);
      if (!url || await c.match(url)) continue;
      try { const x = await fetch(url, { priority: "low" }); if (x.ok) await c.put(url, x); } catch (e) { break; }
    }
  } catch (e) {} finally { azVozColaCorriendo = false; }
}

/* Segundo plano: cuando la página terminó de cargar, se bajan sus audios (de a uno). */
(function azVocesSegundoPlano() {
  if (typeof window === "undefined" || typeof caches === "undefined") return;
  let corte = false;
  window.addEventListener("pagehide", () => { corte = true; });
  const empezar = async () => {
    try {
      if (navigator.connection && navigator.connection.saveData) return;
      /* 03/11/2026: en Abecé, los audios de su repo (Abece_voces) */
      const base = AZ_VOCES_ES_ACTIVA ? AZ_VOCES_ES_BASE : AZ_VOCES_BASE;
      const ind = await (AZ_VOCES_ES_ACTIVA ? azVocesListoEs : azVocesListo); if (!ind || corte) return;
      const pag = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
      const r = await fetch(base + "paginas/" + pag + ".json").catch(() => null);
      if (!r || !r.ok) return;
      const lista = await r.json();
      const c = await caches.open(AZ_VOCES_CACHE);
      for (const vk of lista) {
        if (corte) return;
        const url = base + vk + ind.ext;
        if (await c.match(url)) continue;
        try { const x = await fetch(url, { priority: "low" }); if (x.ok) await c.put(url, x); } catch (e) { return; }
      }
    } catch (e) {}
  };
  const luego = () => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(empezar, { timeout: 4000 }) : empezar()), 3000);
  if (document.readyState === "complete") luego(); else window.addEventListener("load", luego);
})();

/* ── CUADERNO (26/09/2026) ────────────────────────────────────
   Notas personales, guardadas en az_cuaderno:
     { v: 1, secciones: [{ id, titulo, fija?, notas: [
         { id, texto, fuente: { titulo, href } | null, creada, editada } ] }] }
   La sección "bandeja" («Sin ordenar») siempre existe y no se borra:
   ahí cae todo lo que se manda desde otras pantallas.
     azCuadernoLeer() → el cuaderno (lo crea si no existe)
     azCuadernoGuardar(cuaderno)
     azCuadernoAgregar(texto, fuente?) → agrega una nota a «Sin ordenar» */
function azCuadernoNuevo() {
  return { v: 1, secciones: [{ id: "bandeja", titulo: "Sin ordenar", fija: true, notas: [] }] };
}
async function azCuadernoLeer() {
  const c = await azGet("az_cuaderno", null);
  if (!c || !Array.isArray(c.secciones)) return azCuadernoNuevo();
  if (!c.secciones.some(s => s.id === "bandeja")) c.secciones.unshift({ id: "bandeja", titulo: "Sin ordenar", fija: true, notas: [] });
  return c;
}
async function azCuadernoGuardar(c) {
  await azSet("az_cuaderno", c);
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
}
function azId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
async function azCuadernoAgregar(texto, fuente) {
  const c = await azCuadernoLeer();
  const hoy = new Date().toISOString();
  c.secciones.find(s => s.id === "bandeja").notas.unshift({ id: azId(), texto: String(texto || "").trim(), fuente: fuente || null, creada: hoy, editada: hoy });
  await azCuadernoGuardar(c);
  return c;
}

/* ── DÓNDE QUEDASTE (26/09/2026) ──────────────────────────────
   Cada unidad guarda el último módulo abierto en az_ultimo, y el
   inicio lo muestra en la tarjeta «Seguir estudiando».
     { unidad, n, total, titulo, href, fecha } */
/* En Abecé, az_ultimo_es (28/10/2026): cada curso recuerda su propia unidad */
const AZ_ULTIMO_K = AZ_DIRECCION.id === "abece" ? "az_ultimo_es" : "az_ultimo";
async function azGuardarUltimo(u) { await azSet(AZ_ULTIMO_K, Object.assign({ fecha: new Date().toISOString() }, u)); }
async function azLeerUltimo() { return await azGet(AZ_ULTIMO_K, null); }

/* ── COPIA DE SEGURIDAD DE TODO (26/09/2026) ──────────────────
   Un solo archivo con todo lo que la app guarda en el teléfono
   (todas las claves az_…): progreso de unidades, letras y palabras,
   ejercicios hechos, cuaderno, dónde quedaste y preferencias.
     azCopiaDatos() → { app: "azbuka", tipo: "copia", v: 1, fecha, datos: { clave: valor } }
     azRestaurarDatos(copia) → reemplaza todo lo guardado por la copia.
       También acepta las copias viejas del cuaderno solo ({ secciones }).
   AzCopiaSeguridad({ c }) → los dos botones, listos para cualquier página. */
function azCopiaDatos() {
  const datos = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.indexOf("az_") === 0 && k.indexOf("az_cuenta_") !== 0) datos[k] = localStorage.getItem(k);   /* az_cuenta_…: de la cuenta, no viaja */
  }
  return { app: "azbuka", tipo: "copia", v: 1, fecha: new Date().toISOString(), datos };
}
function azRestaurarDatos(copia) {
  if (copia && Array.isArray(copia.secciones)) { localStorage.setItem("az_cuaderno", JSON.stringify(copia)); return "cuaderno"; }
  if (!copia || copia.app !== "azbuka" || !copia.datos) throw new Error("formato");
  const viejas = [];
  const deCuenta = k => k.indexOf("az_cuenta_") === 0;   /* la sincronización de la cuenta (cuenta.js) se conserva */
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf("az_") === 0 && !deCuenta(k)) viejas.push(k); }
  viejas.forEach(k => localStorage.removeItem(k));
  Object.keys(copia.datos).forEach(k => { if (k.indexOf("az_") === 0 && !deCuenta(k)) localStorage.setItem(k, copia.datos[k]); });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  return "todo";
}
/* Devuelve true si la copia salió (compartida o descargada) y false si
   se canceló. Si salió, anota en az_copia la fecha y la firma del
   progreso (02/10/2026), para el recordatorio de copia (avisos.js). */
async function azGuardarCopia() {
  const nombre = "azbuka-copia-" + new Date().toISOString().slice(0, 10) + ".json";
  const blob = new Blob([JSON.stringify(azCopiaDatos())], { type: "application/json" });
  let ok = false;
  try {
    const file = new File([blob], nombre, { type: "application/json" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "Copia de Azbuka" }); ok = true; }
  } catch (e) { if (e && e.name === "AbortError") return false; }
  if (!ok) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
  }
  await azSet("az_copia", { fecha: new Date().toISOString(), firma: azFirmaProgreso() });
  return true;
}

/* Firma del progreso (02/10/2026): cambia solo si cambió lo que vale la
   pena guardar (ejercicios, letras y palabras, unidades, favoritos y
   cuaderno), no por abrir un módulo. */
function azFirmaProgreso() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem("az_progress") || "{}") || {}; } catch (e) {}
  const s = JSON.stringify([p.items || {}, p.ejercicios || {}, p.units || {}, p.favorites || []]) + (localStorage.getItem("az_cuaderno") || "");
  let x = 5381;
  for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0;
  return (x >>> 0).toString(36) + "-" + s.length;
}
function AzCopiaSeguridad({ c }) {
  const h = React.createElement;
  const ref = htmPreact.useRef(null);
  const restaurar = e => {
    const f = e.target.files && e.target.files[0]; e.target.value = "";
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      let copia;
      try { copia = JSON.parse(r.result); } catch (err) { alert(azTexto("copiaNoEs")); return; }
      const esVieja = copia && Array.isArray(copia.secciones);
      if (!esVieja && (!copia || copia.app !== "azbuka")) { alert(azTexto("copiaNoEs")); return; }
      const cuando = copia.fecha ? azTexto("copiaDel") + new Date(copia.fecha).toLocaleDateString(azTexto("fecha")) : "";
      const msg = esVieja
        ? azTexto("copiaSoloCuaderno")
        : azTexto("copiaConfirmar").replace("{cuando}", cuando);
      if (!confirm(msg)) return;
      try { azRestaurarDatos(copia); location.reload(); } catch (err) { alert(azTexto("copiaFallo")); }
    };
    r.readAsText(f);
  };
  const btn = { flex: "1 1 auto", whiteSpace: "nowrap", padding: "11px 14px", borderRadius: 10, border: `1px solid ${c.border}`, background: c.bg3, color: c.text, fontSize: "var(--az-fs-chico)", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" };
  return h("div", null,
    h("div", { style: { fontSize: "var(--az-fs-chico)", color: c.textMuted, lineHeight: 1.6 } },
      azTexto("copiaIntro")),
    h("div", { style: { display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 } },
      h("button", { style: btn, onClick: azGuardarCopia }, azTexto("copiaGuardar")),
      h("button", { style: btn, onClick: () => ref.current && ref.current.click() }, azTexto("copiaRestaurar"))),
    h("input", { ref, type: "file", accept: "application/json,.json", style: { display: "none" }, onChange: restaurar }));
}

/* ── GUARDAR EN EL CUADERNO DESDE CUALQUIER PANTALLA (26/09/2026) ──
   azGuardarEnCuaderno(texto, fuente?) agrega una nota a «Sin ordenar»
   y avisa con el cartel «Guardado en el cuaderno» (lo muestra el shell).
   Sin fuente, usa la pantalla actual: window.azFuenteActual() si la
   página la define (las unidades dicen en qué módulo estás), o el título. */
function azFuentePagina() {
  let titulo = "";
  try { if (typeof window.azFuenteActual === "function") titulo = window.azFuenteActual(); } catch (e) {}
  if (!titulo) titulo = document.title.replace(/^(Азбука|Abecé)\s*[—-]\s*/, "");
  let href = (location.pathname.split("/").pop() || "index.html") + location.search;
  /* En Abecé el link lleva ?dir=abece: así, desde el PDF del cuaderno, abre la pantalla en Abecé (27/10/2026) */
  if (AZ_DIRECCION.id !== "azbuka" && !/[?&]dir=/.test(href)) href += (href.indexOf("?") >= 0 ? "&" : "?") + "dir=" + AZ_DIRECCION.id;
  return { titulo, href };
}
/* azTocarYa(fn) (27/10/2026): props para un botón que aparece con una selección de texto
   («＋ Guardar en el cuaderno», «📖 Mostrar entrada»). En el iPhone, con texto seleccionado,
   el primer toque solo cierra la selección y el botón no se enteraba: hacía falta tocar dos
   veces. Con esto actúa al empezar el toque (touchstart, que además evita el click doble) y
   con el ratón sigue funcionando el click. */
function azTocarYa(fn) {
  let hecho = 0;
  const una = e => { const t = Date.now(); if (t - hecho < 700) return; hecho = t; fn(e); };
  return {
    onTouchStart: e => { try { e.preventDefault(); } catch (x) {} una(e); },
    onMouseDown: e => e.preventDefault(),
    onClick: una
  };
}
async function azGuardarEnCuaderno(texto, fuente) {
  const t = String(texto || "").trim();
  if (!t) return;
  await azCuadernoAgregar(t, fuente || azFuentePagina());
  window.dispatchEvent(new CustomEvent("az-cuaderno-guardado"));
}

/* ── BLINDAJE (02/10/2026) ───────────────────────────────────
   1. Service worker (sw.js): la app funciona sin internet y los datos
      se bajan una sola vez. Se registra desde todas las páginas.
   2. Transliteración (Ajustes): az_translit = "auto" | "si" | "no" (sin valor = "auto",
      19/10/2026: se muestra en las Unidades 1 a 3 y se oculta desde la 4; en los módulos
      de apoyo, según la unidad en la que está el alumno, az_ultimo). Cuando no se ve,
      <html> lleva la clase az-sin-tl y core.css oculta todo lo que
      tiene la clase az-tl. Una página que siempre la muestra declara
      <html data-tl="siempre"> (Unidad 1 y Alfabeto: ahí la
      pronunciación es lo que se aprende). Los interruptores propios
      (Transliteración en los diálogos) arrancan apagados con "no". */
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
  /* 12/12/2026: sw.js avisa «az-recargar» cuando la página que se acaba de abrir tiene una versión
     nueva (Manu subió archivos): se recarga una vez y se ve la nueva. */
  navigator.serviceWorker.addEventListener("message", e => {
    if (e.data === "az-recargar" && !window.azRecargando) { window.azRecargando = true; location.reload(); }
  });
}
const AZ_TRANSLIT_HASTA = 3;   /* modo automático: visible hasta la Unidad 3 (19/10/2026) */
function azTranslitModo() {
  try { const v = JSON.parse(localStorage.getItem("az_translit") || '"auto"'); return v === "si" || v === "no" ? v : "auto"; } catch (e) { return "auto"; }
}
function azTranslitVisible() {
  if (document.documentElement.getAttribute("data-tl") === "siempre") return true;
  const modo = azTranslitModo();
  if (modo !== "auto") return modo === "si";
  /* Abecé (27/10/2026): mientras no tenga unidades, el «dónde estás» de Azbuka no cuenta: se ve */
  if (AZ_DIRECCION.id !== "azbuka" && !((typeof AZ_CATALOGO !== "undefined" && AZ_CATALOGO[AZ_DIRECCION.id].unidades) || []).length) return true;
  /* La unidad de la página (azbuka-N o, en Abecé, abece-N; 04/11/2026) o, si no, la última abierta de esa dirección */
  const ab = AZ_DIRECCION.id === "abece";
  const pag = (ab ? /abece-(\d+)\.html/ : /azbuka-(\d+)\.html/).exec(location.pathname);
  let n = pag ? Number(pag[1]) : null;
  if (n == null) { try { const u = JSON.parse(localStorage.getItem(ab ? "az_ultimo_es" : "az_ultimo") || "null"); n = u && u.unidad ? u.unidad : null; } catch (e) {} }
  return n == null || n <= AZ_TRANSLIT_HASTA;
}
function azAplicarTranslit() {
  document.documentElement.classList.toggle("az-sin-tl", !azTranslitVisible());
}
azAplicarTranslit();
/* ── TAMAÑO DE LETRA (06/11/2026): Ajustes → «Tamaño de letra». Multiplica
   toda la escala tipográfica de core.css (--az-escala). Clave az_letra. ── */
const AZ_LETRA = { normal: 1, grande: 1.12, muy: 1.2 };
function azLetraModo() {
  try { const v = JSON.parse(localStorage.getItem("az_letra") || '"normal"'); return AZ_LETRA[v] ? v : "normal"; } catch (e) { return "normal"; }
}
function azAplicarLetra() { document.documentElement.style.setProperty("--az-escala", String(AZ_LETRA[azLetraModo()])); }
azAplicarLetra();
window.AZ_LETRA = AZ_LETRA;
window.azLetraModo = azLetraModo;
window.azAplicarLetra = azAplicarLetra;
window.azTranslitVisible = azTranslitVisible;
window.azTranslitModo = azTranslitModo;
window.azAplicarTranslit = azAplicarTranslit;
window.azFirmaProgreso = azFirmaProgreso;

/* ── CAPA FIJA (05/10/2026) ───────────────────────────────────
   Para todo lo que se abre encima de la página (avisos, desafío del
   día, prácticas): bloquea el scroll del fondo (en iPhone hace falta
   fijar el body, no alcanza con overflow:hidden) y ajusta la capa al
   área que de verdad se ve (visualViewport), así cuando se abre el
   teclado la capa queda entre el teclado y el borde de arriba, sin
   recortarse. Devuelve la función para soltarla.
   Uso con un ref de callback:
     const capa = useRef(null);
     ref: el => { if (el) { if (!capa.current) capa.current = azCapaFija(el); } else if (capa.current) { capa.current(); capa.current = null; } } */
let AZ_CAPAS = 0, AZ_CAPAS_Y = 0;
function azCapaFija(el) {
  const html = document.documentElement, body = document.body;
  if (AZ_CAPAS++ === 0) {
    AZ_CAPAS_Y = window.scrollY || 0;
    Object.assign(body.style, { position: "fixed", top: -AZ_CAPAS_Y + "px", left: "0", right: "0", width: "100%" });
    html.style.overflow = "hidden";
  }
  const vv = window.visualViewport;
  const ajustar = () => { if (!el || !vv) return; el.style.top = vv.offsetTop + "px"; el.style.height = vv.height + "px"; el.style.bottom = "auto"; };
  ajustar();
  if (vv) { vv.addEventListener("resize", ajustar); vv.addEventListener("scroll", ajustar); }
  return () => {
    if (vv) { vv.removeEventListener("resize", ajustar); vv.removeEventListener("scroll", ajustar); }
    if (--AZ_CAPAS === 0) {
      Object.assign(body.style, { position: "", top: "", left: "", right: "", width: "" });
      html.style.overflow = "";
      window.scrollTo(0, AZ_CAPAS_Y);
    }
  };
}
/* El ref de callback, ya armado: h("div", { ref: azRefCapa(capa) }) con capa = useRef(null) */
function azRefCapa(capa) {
  return el => { if (el) { if (!capa.current) capa.current = azCapaFija(el); } else if (capa.current) { capa.current(); capa.current = null; } };
}
window.azCapaFija = azCapaFija;
window.azRefCapa = azRefCapa;

/* ── ATRÁS CIERRA LA HOJA (manual §7, 09/11/2026) ───────────────
   Con una hoja abierta (lo que tapa la página entera: .sheet, .pr, o un
   role="dialog" fijo a pantalla completa), el gesto o el botón «atrás»
   del teléfono cierra la hoja y deja al alumno donde estaba, en vez de
   sacarlo de la página. Funciona para todas las hojas sin tocarlas:
   - al abrirse una hoja se agrega una entrada al historial;
   - «atrás» toca su ✕ (o su botón de cerrar) y se come ese popstate,
     para que la página (las unidades usan ?m=…) no navegue;
   - si la hoja se cierra con su ✕, se saca la entrada (history.back())
     y también se come ese popstate. */
(function azAtrasCierraHojas() {
  if (typeof MutationObserver === "undefined") return;
  const esHoja = el => el.nodeType === 1 && (el.matches(".sheet, .pr, [role=dialog]")) && getComputedStyle(el).position === "fixed" && el.getBoundingClientRect().height > window.innerHeight * 0.6;
  const abiertas = [];          // hojas con su entrada en el historial
  let comer = 0;                // popstates propios que la página no tiene que ver
  const cerrarBoton = h => h.querySelector(".sheet-x, .pr-x, [data-cerrar]") || [...h.querySelectorAll("button")].find(b => b.textContent.trim() === "✕");
  function revisar() {
    if (window.azRecargando) return;   /* js/cuenta.js está recargando la página (cambio de dirección) */
    const nuevas = [...document.querySelectorAll(".sheet, .pr, [role=dialog]")].filter(h => !abiertas.includes(h) && esHoja(h));
    let cerradas = 0;
    for (let i = abiertas.length - 1; i >= 0; i--) if (!abiertas[i].isConnected) { abiertas.splice(i, 1); cerradas++; }
    // una hoja que se redibuja (sale una y entra otra en el mismo momento) no toca el historial
    const cambio = Math.min(cerradas, nuevas.length);
    nuevas.forEach((h, i) => {
      abiertas.push(h);
      if (i >= cambio) history.pushState(Object.assign({}, history.state, { azHoja: abiertas.length }), "");
    });
    for (let i = cambio; i < cerradas; i++) { comer++; history.back(); }   // se cerró con su ✕: se saca su entrada
  }
  window.addEventListener("popstate", e => {
    if (comer > 0) { comer--; e.stopImmediatePropagation(); return; }
    const h = abiertas[abiertas.length - 1];
    if (!h) return;
    e.stopImmediatePropagation();
    abiertas.pop();
    const b = h.isConnected && cerrarBoton(h);
    if (b) b.click();
  }, true);
  const iniciar = () => new MutationObserver(() => requestAnimationFrame(revisar)).observe(document.body, { childList: true, subtree: true });
  if (document.body) iniciar(); else document.addEventListener("DOMContentLoaded", iniciar);
})();
