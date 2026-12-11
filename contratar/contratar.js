/* DNSalud · Formulario de contratación.
   La validación de aquí es solo para ayudar al usuario: el servidor vuelve a validar todo
   con reglas iguales o más estrictas y es quien fija el precio. */
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = u => { u = String(u || '').trim(); if (/^https?:\/\/[^\s"'<>]+$/i.test(u)) return u; if (/^[a-z0-9._\/-]+$/i.test(u) && !u.includes('..')) return u; return ''; };

// ---- Marca (config.js) ----
const B = Object.assign({name:'Netymedia', web:'https://www.netymedia.com', email:'', logo:'', legalUrl:'', privacyUrl:''}, window.DNSALUD_BRAND || {});
B.web = safeUrl(B.web) || '#'; B.logo = safeUrl(B.logo); B.legalUrl = safeUrl(B.legalUrl); B.privacyUrl = safeUrl(B.privacyUrl);
for (const a of document.querySelectorAll('[data-brand-link]')) a.href = B.web;
for (const e of document.querySelectorAll('[data-brand-name]')) e.textContent = B.name;
const L = $('byLogo');
if (B.logo) { const im = new Image(); im.src = (/^(https?:)?\//.test(B.logo) ? '' : '../') + B.logo; im.alt = B.name; L.appendChild(im); }
else { const s = document.createElement('span'); s.className = 'wm'; s.textContent = B.name.toLowerCase(); L.appendChild(s); }
const lx = [B.legalUrl && ['Aviso legal', B.legalUrl], B.privacyUrl && ['Política de privacidad', B.privacyUrl]].filter(Boolean);
for (const e of document.querySelectorAll('.legal-ext')) e.innerHTML = lx.map(([t, u]) => ` · <a href="${esc(u)}" rel="noopener">${t} de ${esc(B.name)}</a>`).join('');

// ---- Utilidades de validación (las mismas reglas que el servidor) ----
function normDomain(v) {
  v = String(v || '').trim().toLowerCase();
  if (!v) return '';
  if (v.includes('@')) v = v.split('@').pop();
  v = v.replace(/^[a-z]+:\/\//, '').split(/[\/?#:]/)[0].replace(/\.$/, '');
  try { v = new URL('http://' + v).hostname; } catch (e) { return ''; }
  if (v.startsWith('www.') && v.split('.').length > 2) v = v.slice(4);
  if (v.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/.test(v)) return '';
  return v;
}
const LET = 'TRWAGMYFPDXBNJZSQVHLCKE';
function nifPersona(n) {
  let m;
  if ((m = n.match(/^(\d{8})([A-Z])$/))) return LET[+m[1] % 23] === m[2];
  if ((m = n.match(/^([XYZ])(\d{7})([A-Z])$/))) return LET[+(('XYZ'.indexOf(m[1])) + m[2]) % 23] === m[3];
  if ((m = n.match(/^[KLM](\d{7})([A-Z])$/))) return LET[+m[1] % 23] === m[2];
  return false;
}
function nifEntidad(n) {
  const m = n.match(/^([ABCDEFGHJNPQRSUVW])(\d{7})([0-9A-J])$/); if (!m) return false;
  let s = 0;
  for (let i = 0; i < 7; i++) { let x = +m[2][i]; if (i % 2 === 0) { x *= 2; x = Math.floor(x / 10) + x % 10; } s += x; }
  const c = (10 - s % 10) % 10, l = 'JABCDEFGHI'[c];
  if ('PQRSNW'.includes(m[1])) return m[3] === l;
  if ('ABEH'.includes(m[1])) return m[3] === String(c);
  return m[3] === String(c) || m[3] === l;
}
const RE_NOMBRE = /^[\p{L}\p{M}\p{N} .,'’&()\-\/ºª·+]+$/u;

// ---- Estado inicial ----
let params; try { params = new URLSearchParams(location.search); } catch (e) { params = new URLSearchParams(); }
const d0 = normDomain(params.get('d'));
if (d0) $('dominio').value = d0;
if (params.get('cancelado') === '1') $('bCancel').classList.remove('hidden');

const euros = n => n.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' €';
let activo = false;
fetch('../api/oferta.php', {headers: {Accept: 'application/json'}, credentials: 'same-origin'})
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(o => {
    const p = Number(o.precio);
    if (Number.isFinite(p) && p > 0) {
      $('precio').textContent = p.toLocaleString('es-ES') + ' €';
      $('total').textContent = euros(p);
      const nota = o.iva_incluido ? `IVA incluido · pago único` : `+ IVA (${Number(o.iva)} %) · pago único`;
      $('precioNota').textContent = nota; $('totalNota').textContent = o.iva_incluido ? 'IVA incluido' : `+ IVA (${Number(o.iva)} %)`;
      $('pagar').textContent = 'Pagar ' + (o.iva_incluido ? euros(p) : euros(p * (1 + Number(o.iva) / 100))) + ' con tarjeta';
    }
    activo = o.activo === true;
    if (!activo) { $('bOff').classList.remove('hidden'); $('pagar').disabled = true; }
  })
  .catch(() => { $('bOff').classList.remove('hidden'); $('pagar').disabled = true; });

// ---- Campos dependientes ----
const toggle = (sel, val, wrap) => { const f = () => $(wrap).classList.toggle('hidden', $(sel).value !== val); $(sel).addEventListener('change', f); f(); };
toggle('dns_proveedor', 'otro', 'wDnsOtro');
toggle('correo_proveedor', 'otro', 'wCorreoOtro');
function tipoCambio() {
  const t = (document.querySelector('input[name=tipo]:checked') || {}).value;
  $('lNombre').textContent = t === 'empresa' ? 'Razón social' : t ? 'Nombre y apellidos' : 'Razón social o nombre y apellidos';
  $('lNif').textContent = t === 'empresa' ? 'NIF de la empresa' : t ? 'DNI o NIE' : 'NIF';
  contactoCambio();
}
function contactoCambio() {
  const igual = $('contacto_igual').checked;
  const t = (document.querySelector('input[name=tipo]:checked') || {}).value;
  $('wCEmail').classList.toggle('hidden', igual); $('wCTel').classList.toggle('hidden', igual);
  $('wCNombre').classList.toggle('hidden', igual && t !== 'empresa');
}
for (const r of document.querySelectorAll('input[name=tipo]')) r.addEventListener('change', tipoCambio);
$('contacto_igual').addEventListener('change', contactoCambio);
tipoCambio();

// ---- Errores ----
function limpiar() {
  for (const e of document.querySelectorAll('.err')) e.textContent = '';
  for (const e of document.querySelectorAll('.invalid')) e.classList.remove('invalid');
}
function marcar(campo, msg) {
  const e = document.querySelector(`.err[data-for="${CSS.escape(campo)}"]`);
  if (e) { e.textContent = msg; const f = e.closest('.field'); if (f) f.classList.add('invalid'); }
  else $('errGeneral').textContent = msg;
}

function recoger() {
  const v = id => $(id).value;
  const radio = n => (document.querySelector(`input[name=${n}]:checked`) || {}).value || '';
  return {
    dominio: normDomain(v('dominio')) || v('dominio'),
    tipo: radio('tipo'), nombre: v('nombre'), nif: v('nif').toUpperCase().replace(/[\s.\-\/]/g, ''),
    direccion: v('direccion'), cp: v('cp').replace(/\s/g, ''), poblacion: v('poblacion'), provincia: v('provincia'),
    email: v('email').trim(), telefono: v('telefono'),
    contacto_igual: $('contacto_igual').checked, contacto_nombre: v('contacto_nombre'),
    contacto_email: v('contacto_email').trim(), contacto_telefono: v('contacto_telefono'),
    dns_proveedor: v('dns_proveedor'), dns_otro: v('dns_otro'),
    correo_proveedor: v('correo_proveedor'), correo_otro: v('correo_otro'),
    envia_correo: radio('envia_correo'),
    servicios: [...document.querySelectorAll('input[name=servicios]:checked')].map(x => x.value),
    servicios_otros: v('servicios_otros'), selectores: v('selectores'), comentarios: v('comentarios'),
    acepto_condiciones: $('acepto_condiciones').checked, acepto_ejecucion: $('acepto_ejecucion').checked,
    acepto_factura_electronica: $('acepto_factura_electronica').checked, acepto_comerciales: $('acepto_comerciales').checked,
    web: v('web')
  };
}

function validar(x) {
  const e = {};
  if (!normDomain(x.dominio)) e.dominio = 'Escribe un dominio válido, por ejemplo tuempresa.es.';
  if (!x.dns_proveedor) e.dns_proveedor = 'Indica dónde gestionas el DNS (o «No lo sé»).';
  if (x.dns_proveedor === 'otro' && x.dns_otro.trim().length < 2) e.dns_otro = 'Escribe el nombre del proveedor.';
  if (!x.correo_proveedor) e.correo_proveedor = 'Indica tu proveedor de correo (o «No lo sé»).';
  if (x.correo_proveedor === 'otro' && x.correo_otro.trim().length < 2) e.correo_otro = 'Escribe el nombre del proveedor de correo.';
  if (!x.envia_correo) e.envia_correo = 'Indica si el dominio envía correo.';
  if (!x.tipo) e.tipo = 'Elige el tipo de cliente.';
  if (x.nombre.trim().length < 2 || !RE_NOMBRE.test(x.nombre.trim())) e.nombre = 'Escribe el nombre o la razón social.';
  if (x.tipo && !(x.tipo === 'empresa' ? nifEntidad(x.nif) : nifPersona(x.nif))) e.nif = x.tipo === 'empresa' ? 'El NIF de la empresa no es válido. Revisa letras y números.' : 'El DNI/NIE no es válido. Revisa la letra.';
  if (x.direccion.trim().length < 5) e.direccion = 'Escribe la dirección completa.';
  if (!/^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(x.cp)) e.cp = 'Código postal español no válido.';
  else if (['35', '38', '51', '52'].includes(x.cp.slice(0, 2))) e.cp = 'Por ahora solo podemos facturar este servicio en la península y Baleares. Escríbenos y lo vemos.';
  if (x.poblacion.trim().length < 2) e.poblacion = 'Escribe la población.';
  if (x.provincia.trim().length < 2) e.provincia = 'Escribe la provincia.';
  if (!/^[^\s@<>"',;]{1,64}@[^\s@<>"',;]+\.[a-z]{2,}$/i.test(x.email)) e.email = 'Correo electrónico no válido.';
  if (!/^\+?[0-9 ]{9,20}$/.test(x.telefono.trim())) e.telefono = 'Teléfono no válido (solo números, puede empezar por +).';
  const necesitaNombreContacto = !x.contacto_igual || x.tipo === 'empresa';
  if (necesitaNombreContacto && x.contacto_nombre.trim().length < 2) e.contacto_nombre = 'Escribe el nombre de la persona de contacto.';
  if (!x.contacto_igual && !/^[^\s@<>"',;]{1,64}@[^\s@<>"',;]+\.[a-z]{2,}$/i.test(x.contacto_email)) e.contacto_email = 'Correo de contacto no válido.';
  if (!x.acepto_condiciones) e.acepto_condiciones = 'Debes aceptar las condiciones y la política de privacidad.';
  if (!x.acepto_ejecucion) e.acepto_ejecucion = 'Necesitamos tu consentimiento para generar el informe inmediatamente.';
  if (!x.acepto_factura_electronica) e.acepto_factura_electronica = 'Necesitamos tu conformidad para enviarte la factura por correo electrónico.';
  return e;
}

let enviando = false;
$('f').addEventListener('submit', async ev => {
  ev.preventDefault();
  if (enviando || !activo) return;
  limpiar();
  const x = recoger();
  const errs = validar(x);
  if (Object.keys(errs).length) {
    for (const [k, m] of Object.entries(errs)) marcar(k, m);
    const primero = document.querySelector('.invalid input, .invalid select, .invalid textarea, .err:not(:empty)');
    if (primero) primero.scrollIntoView({block: 'center', behavior: 'smooth'});
    return;
  }
  enviando = true; $('pagar').disabled = true; const txt = $('pagar').textContent; $('pagar').textContent = 'Preparando el pago…';
  try {
    const r = await fetch('../api/checkout.php', {method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'}, credentials: 'same-origin', body: JSON.stringify(x)});
    let j = {}; try { j = await r.json(); } catch (e) {}
    if (r.ok && typeof j.url === 'string' && /^https:\/\/checkout\.stripe\.com\//.test(j.url)) { location.assign(j.url); return; }
    if (j.campos && typeof j.campos === 'object') for (const [k, m] of Object.entries(j.campos)) marcar(String(k), String(m));
    $('errGeneral').textContent = typeof j.error === 'string' ? j.error : 'No se ha podido iniciar el pago. Inténtalo de nuevo en unos minutos.';
  } catch (e) {
    $('errGeneral').textContent = 'No hay conexión. Revisa tu red e inténtalo de nuevo.';
  }
  enviando = false; $('pagar').disabled = false; $('pagar').textContent = txt;
});
}
