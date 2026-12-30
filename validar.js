// Validación de entradas (la base de datos repite las mismas reglas: esta solo ayuda al usuario).
(function (root) {
  const TIPOS = ['kit_reposteria', 'menu_especial', 'domicilio', 'otro'];
  const limpiar = s => String(s ?? '').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim();
  function validar(d, hoy) {
    const v = {
      nombre: limpiar(d.nombre),
      telefono: limpiar(d.telefono).replace(/[\s()-]/g, '').replace(/^\+?52(?=\d{10}$)/, ''),
      tipo: d.tipo, fecha: limpiar(d.fecha), mensaje: limpiar(d.mensaje)
    };
    const max = new Date(Date.parse(hoy) + 90 * 864e5).toISOString().slice(0, 10);
    const e = [];
    if (v.nombre.length < 2 || v.nombre.length > 60) e.push('Escribe tu nombre (2 a 60 letras).');
    if (!/^\d{10}$/.test(v.telefono)) e.push('El teléfono debe tener 10 dígitos.');
    if (!TIPOS.includes(v.tipo)) e.push('Elige una opción válida.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.fecha) || v.fecha < hoy || v.fecha > max) e.push('Elige una fecha entre hoy y 90 días.');
    if (v.mensaje.length < 5 || v.mensaje.length > 500) e.push('Cuéntanos los detalles (5 a 500 caracteres).');
    return { datos: v, errores: e };
  }
  if (typeof module !== 'undefined') module.exports = { validar }; else root.validar = validar;
})(this);
