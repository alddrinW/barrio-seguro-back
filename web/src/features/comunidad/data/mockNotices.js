// Datos ficticios de anuncios del barrio. Las fechas son de demostración.

export const mockNotices = [
  {
    id: 'asamblea-general',
    title: 'Asamblea general',
    text: 'Reunión en la casa comunal el sábado 5 de diciembre a las 17:00. Revisaremos las prioridades del barrio.',
    date: '4 dic',
    author: 'Directiva de Jipiro',
    expires: '5 dic',
    featured: true,
  },
  {
    id: 'limpieza-parque',
    title: 'Jornada de limpieza del parque',
    text: 'Domingo 13 de diciembre a las 09:00, entrada del Parque Jipiro. Trae guantes y agua.',
    date: '3 dic',
    author: 'Comité de ambiente',
    expires: '13 dic',
    featured: false,
  },
  {
    id: 'horario-atencion',
    title: 'Nuevo horario de atención vecinal',
    text: 'Martes y jueves, de 17:00 a 19:00, en la casa comunal.',
    date: '2 dic',
    author: 'Directiva de Jipiro',
    expires: null,
    featured: false,
  },
  {
    id: 'punto-reciclaje',
    title: 'Punto de reciclaje en la casa comunal',
    text: 'Deja papel, cartón y botellas plásticas limpias en el punto de la entrada.',
    date: '1 dic',
    author: 'Comité de ambiente',
    expires: null,
    featured: false,
  },
];

export function getNoticeMeta(notice) {
  const base = `${notice.date} · ${notice.author}`;
  return notice.expires ? { base, expires: `Vence ${notice.expires}` } : { base, expires: null };
}
