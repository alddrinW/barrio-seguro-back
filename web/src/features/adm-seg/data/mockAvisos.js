export const avisos = [
  { id: 'AV-208', title: 'Corte de agua programado', sector: 'Todos los sectores', status: 'Publicado', priority: 'Alta', date: 'Hoy, 08:30', author: 'Ana Torres' },
  { id: 'AV-207', title: 'Reunión extraordinaria de directiva', sector: 'Sector 3', status: 'Pendiente', priority: 'Media', date: 'Hoy, 07:15', author: 'Carlos Ruiz' },
  { id: 'AV-206', title: 'Taller de seguridad vecinal', sector: 'Sector 1 y 2', status: 'Publicado', priority: 'Normal', date: 'Ayer, 16:40', author: 'María Paredes' },
  { id: 'AV-205', title: 'Suspensión temporal de vigilancia', sector: 'Sector 5', status: 'Finalizado', priority: 'Alta', date: '14 dic. 2026', author: 'Ana Torres' },
];

export const reportesPorValidar = [
  { id: 'RP-091', title: 'Basura acumulada en la esquina', reporter: 'Morador verificado', sector: 'Sector 2', date: 'Hoy, 10:12', status: 'Por validar' },
  { id: 'RP-090', title: 'Vehículo abandonado', reporter: 'Morador verificado', sector: 'Sector 4', date: 'Hoy, 09:35', status: 'En revisión' },
  { id: 'RP-089', title: 'Robo de cables de alumbrado', reporter: 'Autoridad vecinal', sector: 'Sector 1', date: 'Ayer, 21:08', status: 'Por validar' },
];

export const reglasValidacion = [
  { id: 'RV-01', title: 'Comprobante de domicilio', description: 'Exigir documento emitido dentro de los últimos 3 meses.', required: true },
  { id: 'RV-02', title: 'Verificación por referencia vecinal', description: 'Solicitar la confirmación de un morador validado.', required: true },
  { id: 'RV-03', title: 'Coincidencia de sector', description: 'Validar que la dirección pertenezca al sector declarado.', required: true },
  { id: 'RV-04', title: 'Aprobación de directiva', description: 'Requerir revisión manual antes de activar la cuenta.', required: false },
];
