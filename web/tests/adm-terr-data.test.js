import assert from 'node:assert/strict';
import test from 'node:test';
import { filterPoints, publicPoints, validatePoint } from '../src/features/adm-terr/data/mockPublicPoints.js';
import { families, familyDetail, filterFamilies, maskNationalId, summarizeFamilies, validateFamily, validateResident } from '../src/features/adm-terr/data/mockFamilies.js';
import { capacityInfo, sectors, summarizeSectors, validateCapacity } from '../src/features/adm-terr/data/mockSectors.js';
import { catalogItems, validateCatalogItem } from '../src/features/adm-terr/data/mockCatalogs.js';

test('puntos: filtra por texto sin tildes, tipos, verificación y estado', () => {
  assert.equal(filterPoints(publicPoints).length, publicPoints.length);
  assert.ok(filterPoints(publicPoints, { query: 'panaderia' }).every((p) => p.name.includes('Panadería')));
  assert.ok(filterPoints(publicPoints, { tipos: ['negocio', 'infocentro'] }).every((p) => ['negocio', 'infocentro'].includes(p.type)));
  assert.ok(filterPoints(publicPoints, { verificacion: 'por_validar' }).every((p) => p.verification === 'por_validar'));
  assert.ok(filterPoints(publicPoints, { estado: 'inactivo' }).every((p) => !p.active));
  assert.equal(filterPoints(publicPoints, { query: 'no existe' }).length, 0);
});

test('puntos: validación devuelve errores por campo', () => {
  assert.deepEqual(validatePoint({ name: 'Parque', type: 'area_verde', reference: '' }), {});
  const errors = validatePoint({ name: ' ', type: 'otra', reference: 'x'.repeat(201) });
  assert.ok(errors.name && errors.type && errors.reference);
  assert.ok(validatePoint({ name: 'ab', type: 'negocio' }).name.includes('3'));
});

test('cédula: solo se muestran los últimos 4 dígitos y nunca la completa', () => {
  assert.equal(maskNationalId('1100000001'), '••••••0001');
  assert.equal(maskNationalId('12'), null);
  assert.equal(maskNationalId(null), null);
  const everything = JSON.stringify([families, familyDetail]);
  assert.ok(!/\b\d{10}\b/.test(everything.replaceAll('0990000001', '')), 'no debe haber cédulas completas en los datos');
});

test('familias: resumen y filtros', () => {
  const summary = summarizeFamilies(families);
  assert.equal(summary.families, families.length);
  assert.equal(summary.verified + summary.pending, families.length);
  assert.ok(filterFamilies(families, { status: 'observado' }).every((f) => f.status === 'observado'));
  assert.ok(filterFamilies(families, { query: 'MANZANA 2' }).every((f) => f.block === 'Manzana 2'));
});

test('familias: validación de registro e integrantes', () => {
  assert.ok(validateFamily({ familyName: '', block: '', members: [] }).members);
  const errors = validateFamily({ familyName: 'Ejemplo', block: 'Manzana 1', members: [{ name: '', relationship: '', ageGroup: '' }] });
  assert.ok(errors['members.0.name'] && errors['members.0.relationship'] && errors['members.0.ageGroup']);
  assert.deepEqual(validateFamily({ familyName: 'Ejemplo', block: 'Manzana 1', members: [{ name: 'A', relationship: 'titular', ageGroup: 'adulto' }] }), {});
  assert.ok(validateResident({ name: 'A', relationship: 'hijo', ageGroup: 'menor', phone: '12' }).phone);
  assert.deepEqual(validateResident({ name: 'A', relationship: 'hijo', ageGroup: 'menor', phone: '' }), {});
});

test('capacidad: niveles y texto', () => {
  assert.equal(capacityInfo(72, 100).percent, 72);
  assert.equal(capacityInfo(72, 100).level, 'normal');
  assert.equal(capacityInfo(90, 100).level, 'atencion');
  assert.equal(capacityInfo(100, 100).level, 'lleno');
  assert.equal(capacityInfo(93, 90).level, 'excedido');
  assert.equal(capacityInfo(72, 100).text, '72 de 100 familias · 72 %');
  assert.equal(capacityInfo(0, 0).percent, 0);
});

test('capacidad: validación y advertencia al bajar de la ocupación', () => {
  assert.equal(validateCapacity('', 10).ok, false);
  assert.equal(validateCapacity('2.5', 10).ok, false);
  assert.equal(validateCapacity('0', 10).ok, false);
  assert.equal(validateCapacity('1001', 10).ok, false);
  assert.equal(validateCapacity('50', 10).warning, null);
  assert.ok(validateCapacity('5', 10).warning.includes('10 familias'));
  const total = summarizeSectors(sectors);
  assert.equal(total.sectors, sectors.length);
  assert.ok(total.full >= 1);
});

test('catálogos: nombre obligatorio, único y con límite', () => {
  const names = catalogItems.categorias.map((item) => item.name);
  assert.ok(validateCatalogItem({ name: '' }).name);
  assert.ok(validateCatalogItem({ name: 'seguridad' }, names).name.includes('Ya existe'));
  assert.deepEqual(validateCatalogItem({ name: 'Nueva', description: 'ok' }, names), {});
  assert.ok(validateCatalogItem({ name: 'x'.repeat(51) }).name);
});
