import test from 'node:test';
import assert from 'node:assert/strict';

import {
  filterGroups,
  getGroupById,
  memberLabel,
  mockGroups,
  normalizeText,
} from '../src/features/comunidad/data/mockGroups.js';
import { getNoticeMeta, mockNotices } from '../src/features/comunidad/data/mockNotices.js';
import {
  canVote,
  getPollById,
  getPollResults,
  markVoted,
  mockPolls,
} from '../src/features/comunidad/data/mockPolls.js';

test('grupos: hay seis con identificadores únicos', () => {
  assert.equal(mockGroups.length, 6);
  assert.equal(new Set(mockGroups.map((group) => group.id)).size, 6);
});

test('grupos: buscar ignora tildes y mayúsculas, y la categoría filtra', () => {
  assert.equal(normalizeText('Música'), 'musica');
  assert.deepEqual(filterGroups(mockGroups, { query: 'MUSICA' }).map((group) => group.id), ['cultura']);
  assert.equal(filterGroups(mockGroups, { category: 'Seguridad' }).length, 2);
  assert.equal(filterGroups(mockGroups, { query: 'zzz' }).length, 0);
  assert.equal(filterGroups(mockGroups).length, 6);
});

test('grupos: el número de integrantes de un grupo reservado nunca se muestra', () => {
  assert.equal(memberLabel(getGroupById('apoyo')), 'Información reservada');
  assert.equal(memberLabel(getGroupById('seguridad')), '24 integrantes');
  assert.equal(getGroupById('apoyo').members, null);
  assert.equal(getGroupById('no-existe'), null);
});

test('anuncios: el destacado va primero y la fecha de vencimiento es opcional', () => {
  assert.equal(mockNotices.length, 4);
  assert.equal(mockNotices[0].featured, true);
  assert.equal(getNoticeMeta(mockNotices[0]).expires, 'Vence 5 dic');
  assert.equal(getNoticeMeta(mockNotices[2]).expires, null);
});

test('votaciones: solo se puede votar en consultas abiertas y una vez', () => {
  assert.equal(canVote(getPollById('poll-4')), true);
  assert.equal(canVote(getPollById('poll-2')), false);
  assert.equal(canVote(getPollById('poll-3')), false);
});

test('votaciones: markVoted devuelve una lista nueva y no modifica la original', () => {
  const updated = markVoted(mockPolls, 'poll-4');
  assert.equal(getPollById('poll-4', updated).voted, true);
  assert.equal(getPollById('poll-4', updated).note, 'Ya votaste');
  assert.equal(canVote(getPollById('poll-4', updated)), false);
  assert.equal(getPollById('poll-4').voted, false);
});

test('resultados: 120 votos, 65 % y 35 %, y la opción más votada', () => {
  const results = getPollResults(getPollById('poll-5'));
  assert.equal(results.total, 120);
  assert.deepEqual(results.rows.map((row) => row.percent), [65, 35]);
  assert.deepEqual(results.rows.map((row) => row.top), [true, false]);
});

test('resultados: una consulta abierta o anulada no tiene resultados', () => {
  assert.equal(getPollResults(getPollById('poll-4')), null);
  assert.equal(getPollResults(getPollById('poll-3')), null);
  assert.equal(getPollById('poll-9'), null);
});
