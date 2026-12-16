
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  RESIDENT_PREVIEW_BASE,
  residentSections,
  getResidentPath,
} from '../src/app/navigation/residentNavigation.js';

import {
  ADMIN_PREVIEW_BASE,
  adminRoles,
  adminSections,
  getAdminPath,
} from '../src/app/navigation/adminNavigation.js';

// 1. Secciones del morador

test('morador: contiene las nueve secciones previstas', () => {
  const expectedSections = [
    'inicio',
    'mapa',
    'avisos',
    'eventos',
    'comunidad',
    'cuidado',
    'contactos',
    'alertas',
    'perfil',
  ];

  assert.deepEqual(
    Object.keys(residentSections).sort(),
    expectedSections.sort()
  );

  for (const section of Object.values(residentSections)) {
    assert.ok(section.title);
    assert.ok(section.module);
    assert.ok(section.code);
  }
});

// 2. Rutas del morador

test('morador: genera correctamente sus rutas', () => {
  assert.equal(
    RESIDENT_PREVIEW_BASE,
    '/dev/preview/resident'
  );

  for (const section of Object.keys(residentSections)) {
    assert.equal(
      getResidentPath(section),
      `/dev/preview/resident/${section}`
    );
  }

  assert.equal(residentSections.inicio.module, 'mor-map');
  assert.equal(residentSections.inicio.code, '01');

  assert.equal(residentSections.avisos.module, 'mor-rep');
  assert.equal(residentSections.avisos.code, '14');

  assert.equal(residentSections.perfil.module, 'acc');
  assert.equal(residentSections.perfil.code, '12');
});

// 3. Roles administrativos

test('administracion: contiene los cuatro roles previstos', () => {
  const expectedRoles = [
    'directiva',
    'presidencia',
    'superadmin',
    'autoridad',
  ];

  assert.deepEqual(
    Object.keys(adminRoles).sort(),
    expectedRoles.sort()
  );

  assert.deepEqual(
    Object.keys(adminSections).sort(),
    expectedRoles.sort()
  );

  for (const role of expectedRoles) {
    assert.ok(adminSections[role].resumen);
    assert.ok(adminSections[role].alertas);
    assert.ok(adminSections[role].perfil);
  }
});

// 4. Rutas administrativas

test('administracion: genera rutas por rol y seccion', () => {
  assert.equal(
    ADMIN_PREVIEW_BASE,
    '/dev/preview/admin'
  );

  for (const role of Object.keys(adminRoles)) {
    assert.equal(
      getAdminPath(role),
      `/dev/preview/admin/${role}/resumen`
    );

    for (const section of Object.keys(adminSections[role])) {
      assert.equal(
        getAdminPath(role, section),
        `/dev/preview/admin/${role}/${section}`
      );
    }
  }
});

// 5. Referencias de los paneles

test('administracion: cada rol tiene su panel correspondiente', () => {
  assert.equal(
    adminSections.directiva.resumen.module,
    'adm-seg'
  );

  assert.equal(
    adminSections.presidencia.resumen.code,
    '01'
  );

  assert.equal(
    adminSections.superadmin.resumen.module,
    'adm-dat'
  );

  assert.equal(
    adminSections.superadmin.resumen.code,
    '23'
  );

  assert.equal(
    adminSections.autoridad.resumen.module,
    'adm-dat'
  );

  assert.equal(
    adminSections.autoridad.resumen.code,
    '24'
  );
});

// 6. Diferenciacion visual de roles

test('administracion: diferencia las secciones segun el rol', () => {
  assert.ok(adminSections.presidencia.interbarrial);
  assert.ok(adminSections.presidencia.sanciones);
  assert.ok(adminSections.presidencia.reglas);

  assert.ok(adminSections.superadmin.usuarios);
  assert.ok(adminSections.superadmin.roles);
  assert.ok(adminSections.superadmin.catalogos);

  assert.ok(adminSections.autoridad.expedientes);
  assert.ok(adminSections.autoridad.inspecciones);

  assert.equal(
    Object.hasOwn(adminSections.directiva, 'interbarrial'),
    false
  );

  assert.equal(
    Object.hasOwn(adminSections.autoridad, 'usuarios'),
    false
  );

  assert.equal(
    Object.hasOwn(adminSections.superadmin, 'interbarrial'),
    false
  );
});
