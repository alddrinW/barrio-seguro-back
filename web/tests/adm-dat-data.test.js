import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCsvPreview, caseCounts, cases, categoryBreakdown, escapeCsvCell, filterCases, getSummary, globalTotals,
  respondToCase, sectorOverview, validateExport, validateResponse, hotspots, chartSummary, validateDateRange,
} from '../src/features/adm-dat/data/mockAnalytics.js';

test('resumen: crece con el periodo y es coherente', () => {
  const week = getSummary({ period: '7d' });
  const quarter = getSummary({ period: '90d' });
  assert.ok(quarter.total > week.total);
  assert.equal(week.resolved + week.pending, week.total);
  assert.ok(week.resolutionRate >= 0 && week.resolutionRate <= 100);
  const sum = categoryBreakdown('30d').reduce((total, item) => total + item.value, 0);
  assert.ok(Math.abs(sum - getSummary({ period: '30d' }).total) <= 4, 'las categorías suman casi el total (redondeo)');
});

test('CSV: bloquea inyección de fórmulas y escapa comillas y comas', () => {
  assert.equal(escapeCsvCell('=SUMA(A1)'), "'=SUMA(A1)");
  assert.equal(escapeCsvCell('+1'), "'+1");
  assert.equal(escapeCsvCell('-2'), "'-2");
  assert.equal(escapeCsvCell('@cmd'), "'@cmd");
  assert.equal(escapeCsvCell('a,b'), '"a,b"');
  assert.equal(escapeCsvCell('dijo "hola"'), '"dijo ""hola"""');
  assert.equal(escapeCsvCell(null), '');
  assert.equal(escapeCsvCell(12), '12');
});

test('CSV: la vista previa respeta las columnas elegidas y solo trae agregados', () => {
  const preview = buildCsvPreview({ period: '30d', columns: ['categoria', 'total'] });
  const lines = preview.split('\n');
  assert.equal(lines[0], 'Categoría,Total de reportes');
  assert.ok(lines.length > 1);
  assert.ok(lines.every((line) => line.split(',').length === 2));
  assert.ok(!/EXP-\d/.test(preview), 'sin expedientes ni datos de casos');
});

test('exportación: valida periodo, columnas y formato disponible', () => {
  assert.deepEqual(validateExport({ period: '30d', columns: ['total'], format: 'csv' }), {});
  assert.ok(validateExport({ period: 'x', columns: [], format: 'csv' }).columns);
  assert.ok(validateExport({ period: '30d', columns: ['total'], format: 'pdf' }).format.includes('CSV'));
  assert.ok(validateExport({ period: '30d', columns: ['total'], format: '' }).format);
});

test('superadmin: totales globales', () => {
  const totals = globalTotals(sectorOverview);
  assert.equal(totals.sectors, sectorOverview.length);
  assert.ok(totals.active <= totals.sectors);
  assert.equal(totals.families, sectorOverview.reduce((s, x) => s + x.families, 0));
});

test('casos policiales: filtros, conteos y 409 al responder dos veces', () => {
  assert.ok(filterCases(cases, { urgencies: ['critica', 'alta'] }).every((c) => ['critica', 'alta'].includes(c.urgency)));
  assert.ok(filterCases(cases, { status: 'abierto' }).every((c) => c.status === 'abierto'));
  assert.equal(caseCounts(cases).total, cases.length);
  const open = cases.find((c) => c.status === 'abierto' && !c.responded);
  const first = respondToCase(open);
  assert.equal(first.ok, true);
  assert.equal(first.case.responded, true);
  const second = respondToCase(first.case);
  assert.deepEqual([second.ok, second.conflict], [false, true]);
  assert.equal(respondToCase({ ...open, responded: false, status: 'cerrado' }).conflict, false);
  assert.ok(validateResponse({ note: 'ok' }).note);
  assert.deepEqual(validateResponse({ note: 'Patrulla en camino' }), {});
});

test('privacidad: casos y zonas no traen personas ni direcciones exactas', () => {
  const text = JSON.stringify([cases, hotspots]).toLowerCase();
  assert.ok(!text.includes('denunciante'));
  assert.ok(cases.every((c) => c.zone.includes('aprox')));
  assert.ok(hotspots.every((h) => h.zone.includes('aprox')));
});

test('resumen de gráfico en texto', () => {
  assert.ok(chartSummary(['Ene', 'Feb'], [3, 9], 'Reportes').includes('Feb (9)'));
});

test('rango de fechas: la final no puede ser anterior', () => {
  assert.deepEqual(validateDateRange({}), {});
  assert.deepEqual(validateDateRange({ from: '2026-12-01', to: '2026-12-15' }), {});
  assert.ok(validateDateRange({ from: '2026-12-15', to: '2026-12-01' }).to);
});
