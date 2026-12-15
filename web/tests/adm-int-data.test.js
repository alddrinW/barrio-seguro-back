import assert from 'node:assert/strict';
import test from 'node:test';
import { links, neighborhoods, requestableNeighborhoods, splitLinks, validateLinkRequest, validateRejection } from '../src/features/adm-int/data/mockNeighborhoods.js';
import { ALERT_TEMPLATES, conversations, filterConversations, messagesByConversation, validateBroadcast, validateMessage } from '../src/features/adm-int/data/mockMessages.js';
import { chartSummary, totals, trendText } from '../src/features/adm-int/data/mockInterStats.js';

test('vínculos: separa activos, pendientes y finalizados', () => {
  const { active, pending, closed } = splitLinks(links);
  assert.equal(active.length + pending.length + closed.length, links.length);
  assert.ok(active.every((l) => l.status === 'activo'));
  assert.ok(pending.every((l) => l.status.startsWith('solicitud_')));
});

test('vínculos: solo se puede solicitar a barrios sin vínculo ni solicitud abierta', () => {
  const options = requestableNeighborhoods(neighborhoods, links);
  const taken = links.filter((l) => l.status !== 'finalizado').map((l) => l.neighborhoodId);
  assert.ok(options.every((n) => !taken.includes(n.id)));
  assert.ok(options.some((n) => n.id === 'nb-05'), 'un vínculo finalizado permite solicitar de nuevo');
});

test('vínculos: validaciones', () => {
  assert.ok(validateLinkRequest({ neighborhoodId: '' }).neighborhoodId);
  assert.ok(validateLinkRequest({ neighborhoodId: 'nb-06', message: 'x'.repeat(301) }).message);
  assert.deepEqual(validateLinkRequest({ neighborhoodId: 'nb-06', message: 'Hola' }), {});
  assert.ok(validateRejection({ reason: 'no' }).reason);
  assert.deepEqual(validateRejection({ reason: 'No compartimos zona límite' }), {});
});

test('mensajes: validación, búsqueda y texto plano', () => {
  assert.equal(validateMessage('   ').ok, false);
  assert.equal(validateMessage('x'.repeat(501)).ok, false);
  assert.deepEqual(validateMessage('  hola '), { ok: true, text: 'hola' });
  assert.equal(filterConversations(conversations, 'rosal').length, 1);
  assert.equal(filterConversations(conversations, '').length, conversations.length);
  const all = Object.values(messagesByConversation).flat();
  assert.ok(all.every((m) => !/[<>]/.test(m.text)), 'los mensajes de ejemplo son texto sin HTML');
  assert.ok(all.every((m) => !('read' in m) && !('delivered' in m)), 'sin indicadores de leído/entregado');
  assert.ok(conversations.filter((c) => c.readOnly).every((c) => c.readOnlyReason));
});

test('alerta compartida: validación', () => {
  assert.ok(validateBroadcast({}).neighborhoodIds);
  assert.ok(validateBroadcast({ neighborhoodIds: ['nb-01'] }).alert);
  assert.deepEqual(validateBroadcast({ neighborhoodIds: ['nb-01'], alert: ALERT_TEMPLATES[0].value }), {});
});

test('estadísticas: totales, tendencia y resumen', () => {
  assert.equal(totals([1, 2, 3]), 6);
  assert.equal(trendText([4, 6]), 'Subió 50 % frente al mes anterior');
  assert.equal(trendText([6, 3]), 'Bajó 50 % frente al mes anterior');
  assert.equal(trendText([5, 5]), 'Sin cambios frente al mes anterior');
  assert.equal(trendText([0, 3], 'alertas'), 'Este mes: 3 alertas (el mes anterior no hubo)');
  assert.equal(trendText([1]), 'Sin datos para comparar');
  assert.ok(chartSummary(['Ene', 'Feb'], [3, 9], 'Alertas').includes('Feb con 9'));
});
