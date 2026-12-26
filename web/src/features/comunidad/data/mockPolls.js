// Datos ficticios de votaciones. Los resultados son agregados; nunca hay votos individuales.

export const POLL_STATUSES = {
  abierta: { label: 'Abierta', tone: 'success' },
  cerrada: { label: 'Cerrada', tone: 'neutral' },
  anulada: { label: 'Anulada', tone: 'warning' },
};

// Comprobante de ejemplo del paso 44B.
export const RECEIPT_CODE = 'VOT-018';

export const mockPolls = [
  {
    id: 'poll-1',
    title: '¿En qué parque realizamos la próxima minga?',
    description: 'Elige el parque para la próxima jornada de limpieza.',
    status: 'abierta',
    closes: '12 dic · 18:00',
    closesLong: '12 dic. 2026 · 18:00',
    note: 'Aún no votaste',
    voted: false,
    options: [
      { id: 'parque-jipiro', label: 'Parque Jipiro', description: 'Entrada principal del parque.' },
      { id: 'parque-norte', label: 'Parque del sector Norte', description: 'Cancha y zona de descanso.' },
      { id: 'plaza-central', label: 'Plaza central', description: 'Alrededores de la casa comunal.' },
    ],
  },
  {
    id: 'poll-2',
    title: '¿Qué horario prefieres para los talleres?',
    description: 'Comparte tu disponibilidad para los próximos talleres.',
    status: 'cerrada',
    closes: '3 dic · 20:00',
    closesLong: '3 dic. 2026 · 20:00',
    note: 'Ya votaste',
    voted: true,
    resultLabel: 'Resultado final · 3 dic. 2026 · 20:00',
    options: [
      { id: 'tarde-semana', label: 'Entre semana por la tarde', description: '' },
      { id: 'sabado-manana', label: 'Sábado por la mañana', description: '' },
    ],
    results: { 'tarde-semana': 54, 'sabado-manana': 36 },
  },
  {
    id: 'poll-3',
    title: '¿Qué actividad hacemos en el encuentro vecinal?',
    description: 'Se anuló por la reprogramación del encuentro.',
    status: 'anulada',
    closes: '2 dic · 19:00',
    closesLong: '2 dic. 2026 · 19:00',
    note: 'No votaste',
    voted: false,
    options: [],
  },
  {
    id: 'poll-4',
    title: 'Prioridad de mejoras para el parque Jipiro',
    description: 'Elige una mejora para el parque.',
    status: 'abierta',
    closes: '8 dic · 18:00',
    closesLong: '8 dic. 2026 · 18:00',
    note: 'Pendiente',
    voted: false,
    options: [
      { id: 'iluminacion', label: 'Mejorar la iluminación', description: 'Más luminarias en caminos y zonas de descanso.' },
      { id: 'juegos', label: 'Reparar los juegos infantiles', description: 'Mantenimiento de columpios y resbaladeras.' },
      { id: 'reciclaje', label: 'Instalar puntos de reciclaje', description: 'Contenedores diferenciados en las entradas.' },
    ],
  },
  {
    id: 'poll-5',
    title: '¿Dónde realizamos la Novena navideña?',
    description: 'Consulta finalizada.',
    status: 'cerrada',
    closes: '2 dic · 18:00',
    closesLong: '2 dic. 2026 · 18:00',
    note: 'Resultado final',
    voted: false,
    resultLabel: 'Resultado final · 2 dic. 2026 · 18:00',
    options: [
      { id: 'parque-jipiro', label: 'Parque Jipiro', description: '' },
      { id: 'casa-comunal', label: 'Casa comunal', description: '' },
    ],
    results: { 'parque-jipiro': 78, 'casa-comunal': 42 },
  },
];

export function getPollById(id, polls = mockPolls) {
  return polls.find((poll) => poll.id === id) ?? null;
}

// Solo se vota en consultas abiertas y una sola vez.
export function canVote(poll) {
  return poll.status === 'abierta' && !poll.voted;
}

// Devuelve una lista nueva con la votación marcada como votada (no modifica la original).
export function markVoted(polls, pollId) {
  return polls.map((poll) => (poll.id === pollId ? { ...poll, voted: true, note: 'Ya votaste' } : poll));
}

// Resultados agregados con porcentaje y opción más votada; null si la consulta no tiene resultados.
export function getPollResults(poll) {
  if (!poll.results) return null;

  const total = Object.values(poll.results).reduce((sum, votes) => sum + votes, 0);
  const top = Math.max(...Object.values(poll.results));

  const rows = poll.options.map((option) => {
    const votes = poll.results[option.id] ?? 0;
    return {
      id: option.id,
      label: option.label,
      votes,
      percent: total ? Math.round((votes * 100) / total) : 0,
      top: votes === top,
    };
  });

  return { total, rows };
}
