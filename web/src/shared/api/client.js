// No contiene endpoints, credenciales ni una estrategia de autenticación inventada.
export class ApiError extends Error {
  constructor(status) { super(`Error de API (${status})`); this.name = 'ApiError'; this.status = status; }
}
export function createApiClient({ baseUrl = '', fetchImpl = globalThis.fetch } = {}) {
  return async function request(path, { body, headers, ...options } = {}) {
    if (!baseUrl) throw new Error('Configura VITE_API_BASE_URL según el contrato del backend.');
    if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//') || path.includes('\\')) throw new Error('Usa una ruta de API relativa que comience con /');
    const base = new URL(baseUrl, globalThis.location?.origin);
    if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash) throw new Error('URL de API inválida.');
    const target = new URL(base.href.replace(/\/$/, '') + path);
    const prefix = base.pathname.replace(/\/$/, '');
    if (target.origin !== base.origin || (prefix && !target.pathname.startsWith(prefix + '/'))) throw new Error('Ruta fuera de la API.');
    const requestHeaders = new Headers(headers);
    const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
    if (body !== undefined && !isForm && !requestHeaders.has('Content-Type')) requestHeaders.set('Content-Type', 'application/json');
    requestHeaders.set('Accept', 'application/json');
    const response = await fetchImpl(target, { ...options, headers: requestHeaders, body: body === undefined || isForm ? body : JSON.stringify(body) });
    if (!response.ok) throw new ApiError(response.status);
    if (response.status === 204) return null;
    const text = await response.text();
    return text ? (response.headers.get('content-type')?.includes('json') ? JSON.parse(text) : text) : null;
  };
}
export const api = createApiClient({ baseUrl: import.meta.env?.VITE_API_BASE_URL });
