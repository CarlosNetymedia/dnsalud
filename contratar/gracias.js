/* DNSalud · Página posterior al pago: consulta el estado del pedido y ofrece la descarga. */
{
const $ = id => document.getElementById(id);
const safeUrl = u => { u = String(u || '').trim(); if (/^https?:\/\/[^\s"'<>]+$/i.test(u)) return u; if (/^[a-z0-9._\/-]+$/i.test(u) && !u.includes('..')) return u; return ''; };
const B = Object.assign({name:'Netymedia', web:'https://www.netymedia.com', email:'', logo:''}, window.DNSALUD_BRAND || {});
B.web = safeUrl(B.web) || '#'; B.logo = safeUrl(B.logo);
B.email = /^[^\s@<>"']{1,64}@[a-z0-9.-]{1,190}$/i.test(B.email || '') ? B.email : '';
for (const a of document.querySelectorAll('[data-brand-link]')) a.href = B.web;
for (const e of document.querySelectorAll('[data-brand-name]')) e.textContent = B.name;
const L = $('byLogo');
if (B.logo) { const im = new Image(); im.src = (/^(https?:)?\//.test(B.logo) ? '' : '../') + B.logo; im.alt = B.name; L.appendChild(im); }
else { const s = document.createElement('span'); s.className = 'wm'; s.textContent = B.name.toLowerCase(); L.appendChild(s); }
if (B.email) $('contacto').textContent = ' a ' + B.email;

let sid = ''; try { sid = new URLSearchParams(location.search).get('session_id') || ''; } catch (e) {}
try { if (sid) sessionStorage.setItem('dnsalud_sid', sid); else sid = sessionStorage.getItem('dnsalud_sid') || ''; } catch (e) {}
// Quita el identificador de la barra de direcciones para que no quede en el historial ni se comparta por error
try { history.replaceState(null, '', location.pathname); } catch (e) {}

function icono(tipo) { const i = $('icono'); i.textContent = ''; const s = document.createElement('span'); s.className = tipo; if (tipo === 'ko') s.textContent = '!'; i.appendChild(s); }
function pinta(k, t, x) { $('kicker').textContent = k; $('titulo').textContent = t; $('texto').textContent = x; }

if (!/^cs_(test|live)_[A-Za-z0-9]{10,250}$/.test(sid)) {
  icono('ko'); pinta('Enlace no válido', 'No encontramos tu pedido.', 'Si acabas de pagar, revisa tu correo: te hemos enviado el informe. Si no lo encuentras, escríbenos.');
} else {
  let intentos = 0;
  const consultar = async () => {
    intentos++;
    try {
      const r = await fetch('../api/pedido.php?session_id=' + encodeURIComponent(sid), {headers: {Accept: 'application/json'}, credentials: 'same-origin', cache: 'no-store'});
      const j = await r.json().catch(() => ({}));
      if (r.status === 404) { icono('ko'); pinta('Pedido no encontrado', 'No encontramos tu pedido.', 'Si acabas de pagar, revisa tu correo o escríbenos.'); return; }
      if (r.ok) {
        if (typeof j.dominio === 'string') { $('dDom').textContent = j.dominio; $('comprobar').href = '../?d=' + encodeURIComponent(j.dominio); }
        if (typeof j.ref === 'string') $('dRef').textContent = j.ref;
        if (typeof j.email === 'string') $('dMail').textContent = j.email;
        $('datos').classList.remove('hidden');
        if (j.estado === 'completado' && typeof j.descarga === 'string' && /^https?:\/\/[^\s"'<>]+\/api\/informe\.php\?p=[A-Z0-9-]+&t=[a-f0-9]{64}$/.test(j.descarga)) {
          icono('ok'); pinta('Informe listo', 'Tu informe está listo.', 'Descárgalo ahora. También te lo hemos enviado por correo junto con la confirmación de tu pedido. La factura te llegará al correo de facturación.');
          $('descargar').href = j.descarga; $('acciones').classList.remove('hidden');
          return;
        }
        if (j.estado === 'error') { icono('ko'); pinta('Ha habido un problema', 'No hemos podido generar tu informe automáticamente.', 'Tu pago está registrado y ya nos ha llegado un aviso. Te enviaremos el informe por correo en cuanto lo revisemos.'); return; }
        if (j.estado === 'fallido') { icono('ko'); pinta('Pago no completado', 'El pago no se ha completado.', 'Tu banco ha rechazado el pago o no se ha confirmado. No se ha realizado ningún cargo. Puedes intentarlo de nuevo.'); return; }
        if (j.estado === 'pendiente') pinta('Confirmando el pago', 'Estamos esperando la confirmación del pago…', 'Algunos métodos de pago tardan unos segundos en confirmarse. No cierres esta página.');
        else pinta('Pago recibido', 'Estamos preparando tu informe…', 'Analizamos ahora mismo el DNS de tu dominio. Suele tardar menos de un minuto; no cierres esta página.');
      }
    } catch (e) {}
    if (intentos < 60) setTimeout(consultar, intentos < 10 ? 2500 : 5000);
    else { icono('ko'); pinta('Seguimos trabajando', 'Está tardando más de lo normal.', 'No te preocupes: en cuanto esté listo te enviaremos el informe por correo. Si en una hora no lo tienes, escríbenos con tu referencia.'); }
  };
  consultar();
}
}
