import assert from 'node:assert/strict';
import test from 'node:test';
import { nextSort, pageWindow, paginate, sortRows, visibleRange } from '../src/shared/lib/table.js';
import { resolveDuration, toastReducer, MAX_TOASTS } from '../src/shared/lib/toastQueue.js';
import { activeChips, countActiveFilters, emptyFilters, matchesQuery, removeFilterValue, toggleValue } from '../src/shared/lib/filters.js';
import { addDays, addMonths, buildMonthGrid, isWithin } from '../src/shared/lib/calendar.js';
import { linearScale, niceMax, ticks } from '../src/shared/lib/chartScale.js';

const rows = Array.from({ length: 25 }, (_, index) => ({ id: index + 1, name: `Fila ${25 - index}` }));

test('paginate devuelve la forma meta del backend y limita la página', () => {
  const result = paginate(rows, 3, 10);
  assert.deepEqual(result.meta, { total: 25, page: 3, limit: 10, totalPages: 3 });
  assert.equal(result.items.length, 5);
  assert.equal(paginate(rows, 99, 10).meta.page, 3);
  assert.equal(paginate(rows, -4, 10).meta.page, 1);
  assert.deepEqual(paginate([], 1, 10).meta, { total: 0, page: 1, limit: 10, totalPages: 1 });
});

test('sortRows no muta, es estable y ordena números y texto con tildes', () => {
  const input = [{ n: 'Ángel' }, { n: 'Beatriz' }, { n: 'Álvaro' }];
  const snapshot = [...input];
  assert.deepEqual(sortRows(input, 'n').map((r) => r.n), ['Álvaro', 'Ángel', 'Beatriz']);
  assert.deepEqual(input, snapshot);
  assert.deepEqual(sortRows([{ v: 10 }, { v: 2 }], 'v').map((r) => r.v), [2, 10]);
  assert.deepEqual(sortRows([{ v: null }, { v: 1 }], 'v', 'desc').map((r) => r.v), [1, null]);
});

test('nextSort alterna asc → desc → sin orden', () => {
  const first = nextSort(null, 'a');
  assert.deepEqual(first, { key: 'a', direction: 'asc' });
  assert.deepEqual(nextSort(first, 'a'), { key: 'a', direction: 'desc' });
  assert.equal(nextSort({ key: 'a', direction: 'desc' }, 'a'), null);
  assert.deepEqual(nextSort(first, 'b'), { key: 'b', direction: 'asc' });
});

test('pageWindow y visibleRange', () => {
  assert.deepEqual(pageWindow(1, 10), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageWindow(10, 10), [6, 7, 8, 9, 10]);
  assert.deepEqual(pageWindow(1, 2), [1, 2]);
  assert.deepEqual(visibleRange({ total: 25, page: 3, limit: 10 }), { from: 21, to: 25 });
  assert.deepEqual(visibleRange({ total: 0, page: 1, limit: 10 }), { from: 0, to: 0 });
});

test('toastReducer limita la cola y los errores no se cierran solos', () => {
  let state = [];
  for (let id = 1; id <= MAX_TOASTS + 2; id += 1) state = toastReducer(state, { type: 'add', toast: { id } });
  assert.equal(state.length, MAX_TOASTS);
  assert.equal(state[0].id, 3);
  assert.equal(toastReducer(state, { type: 'dismiss', id: 3 }).length, MAX_TOASTS - 1);
  assert.deepEqual(toastReducer(state, { type: 'clear' }), []);
  assert.equal(resolveDuration('danger'), 0);
  assert.equal(resolveDuration('success'), 7000);
  assert.equal(resolveDuration('success', 1000), 1000);
});

const fields = [
  { key: 'estado', label: 'Estado', type: 'select', options: [{ value: 'a', label: 'Activo' }] },
  { key: 'tipos', label: 'Tipo', type: 'checkboxes', options: [{ value: 'p', label: 'Parque' }, { value: 'c', label: 'Cancha' }] },
];

test('filtros: chips, quitar valor y contar', () => {
  const base = emptyFilters(fields);
  assert.deepEqual(base, { estado: '', tipos: [] });
  const filters = { estado: 'a', tipos: ['p', 'c'] };
  assert.equal(countActiveFilters(filters, fields), 3);
  assert.equal(activeChips(filters, fields)[0].label, 'Estado: Activo');
  assert.deepEqual(removeFilterValue(filters, 'tipos', 'p').tipos, ['c']);
  assert.equal(removeFilterValue(filters, 'estado', 'a').estado, '');
  assert.deepEqual(toggleValue(['x'], 'y'), ['x', 'y']);
  assert.deepEqual(toggleValue(['x', 'y'], 'y'), ['x']);
});

test('matchesQuery ignora tildes y mayúsculas', () => {
  assert.equal(matchesQuery('canción', 'Plaza de la Cancion'), true);
  assert.equal(matchesQuery('', 'cualquiera'), true);
  assert.equal(matchesQuery('zzz', 'abc'), false);
});

test('buildMonthGrid empieza en lunes y cubre el mes', () => {
  const grid = buildMonthGrid(2026, 11); // diciembre 2026 (1 = martes)
  assert.equal(grid[0][0].iso, '2026-11-30');
  assert.equal(grid[0][1].iso, '2026-12-01');
  assert.ok(grid.every((week) => week.length === 7));
  assert.equal(grid.flat().filter((d) => d.inMonth).length, 31);
});

test('calendario: sumar días y meses, y rango permitido', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.deepEqual(addMonths(2026, 11, 1), { year: 2027, monthIndex: 0 });
  assert.equal(isWithin('2026-12-15', '2026-12-01', '2026-12-31'), true);
  assert.equal(isWithin('2027-01-01', null, '2026-12-31'), false);
});

test('chartScale: máximo redondo, escala y marcas', () => {
  assert.equal(niceMax(0), 1);
  assert.equal(niceMax(73), 100);
  assert.equal(niceMax(41), 50);
  assert.equal(niceMax(1.2), 2);
  assert.equal(linearScale(0, 100, 0, 200)(50), 100);
  assert.deepEqual(ticks(100, 4), [0, 25, 50, 75, 100]);
});
