/* DNSalud · Configuración PÚBLICA de marca (la ve cualquier visitante: no pongas aquí contraseñas ni claves).
   Las claves de Stripe y del correo van en privado/config.php, fuera de la carpeta pública. */
window.DNSALUD_BRAND = {
  name:  'Netymedia',
  web:   'https://www.netymedia.com',
  email: 'compras@netymedia.com',   // correo de contacto que se muestra al público
  phone: '',                        // p. ej. '976 000 000' (vacío = no se muestra)
  city:  'Zaragoza',
  logo:  '',                        // logo en blanco junto a index.html, p. ej. 'logo-netymedia-blanco.svg' (vacío = texto)
  legalUrl:   '',                   // enlace al aviso legal de tu empresa (LSSI), p. ej. 'https://www.netymedia.com/aviso-legal'
  privacyUrl: '',                   // enlace a tu política de privacidad
  // Identificación del vendedor para las condiciones de contratación (deben coincidir con privado/config.php)
  razonSocial: 'Netymedia S.L.',
  nif:         '',                  // OBLIGATORIO antes de publicar
  domicilio:   '',                  // OBLIGATORIO antes de publicar
  registro:    ''                   // datos de inscripción en el Registro Mercantil, p. ej. 'Registro Mercantil de Zaragoza, tomo…, folio…, hoja…'
};
