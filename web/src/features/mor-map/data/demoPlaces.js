// Referencias ficticias del wireframe 02A; no son ubicaciones verificadas.
export const demoPlaces = [
  { id: 'encuentro', name: 'Punto de encuentro', category: 'Punto seguro', icon: 'shield', x: 17, y: 17 },
  { id: 'parque', name: 'Parque Jipiro', category: 'Área verde', icon: 'trees', x: 45, y: 36 },
  { id: 'negocio', name: 'Negocio del barrio', category: 'Comercio local', icon: 'store', x: 80, y: 18 },
  { id: 'cultura', name: 'Recorrido cultural', category: 'Sitio turístico', icon: 'camera', x: 57, y: 70 },
  { id: 'municipio', name: 'Atención municipal', category: 'Municipio', icon: 'landmark', x: 22, y: 80 },
  { id: 'infocentro', name: 'Infocentro comunitario', category: 'Servicios digitales', icon: 'wifi', x: 82, y: 53 },
];

function normalize(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function searchPlaces(query, places = demoPlaces) {
  const term = normalize(query);
  return places.filter((place) =>
    normalize(`${place.name} ${place.category}`).includes(term)
  );
}
