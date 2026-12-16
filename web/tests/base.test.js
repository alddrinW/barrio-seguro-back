import test from 'node:test';
import assert from 'node:assert/strict';
import { modules } from '../src/app/catalog.js';
import { createApiClient, ApiError } from '../src/shared/api/client.js';
test('inventario de 12 módulos y 88 referencias únicas', () => {
  assert.equal(modules.length, 12);
  assert.equal(modules.flatMap(m => m.views).length, 88);
  for (const m of modules) assert.equal(new Set(m.views.map(v => v.id)).size, m.views.length);
});
test('API sin configurar falla antes de enviar peticiones', async () => {
  await assert.rejects(createApiClient()('/test'), /Configura/);
});
test('API JSON y URL base', async () => {
  const request = createApiClient({ baseUrl: 'https://example.invalid/api', fetchImpl: async (url, opts) => {
    assert.equal(url.href, 'https://example.invalid/api/test');
    assert.equal(opts.body, '{"a":1}');
    return new Response('{"ok":true}', { headers: { 'content-type': 'application/json' } });
  }});
  assert.deepEqual(await request('/test', {method:'POST',body:{a:1}}), {ok:true});
});
test('API rechaza rutas externas y errores HTTP', async () => {
  const request = createApiClient({baseUrl:'https://example.invalid/api',fetchImpl:async()=>new Response('',{status:403})});
  await assert.rejects(request('//other.invalid'), /relativa/);
  await assert.rejects(request('/../test'), /fuera/);
  await assert.rejects(request('/test'), ApiError);
});
