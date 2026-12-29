/* The dashboard's side of the API (backend/) and the addresses of the two servers. */
const clean = u => u.replace(/\/$/, '');
export const API = clean(import.meta.env.VITE_API_URL || 'http://localhost:4000'), SITE = clean(import.meta.env.VITE_SITE_URL || 'http://localhost:3000'), SITE_ORIGIN = new URL(SITE).origin;

/** A picture of the site by file name, and a replaced one by its path: uploads live on the API, everything else on the website. */
export const pic = file => `${SITE}/img/${file}`, asset = path => (path.startsWith('/uploads/') ? API : SITE) + path;

const KEY = 'bc-token';
let signedOut = () => { };
export const token = { get: () => localStorage.getItem(KEY), set: t => t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY) };
/** Called when the API no longer accepts the token. */
export const onSignedOut = fn => { signedOut = fn };

export async function api(method, path, body) {
  const t = token.get(), form = body instanceof FormData;
  const r = await fetch(API + '/api' + path, { method, headers: { ...(t ? { authorization: 'Bearer ' + t } : {}), ...(body !== undefined && !form ? { 'content-type': 'application/json' } : {}) }, body: form ? body : body === undefined ? undefined : JSON.stringify(body) });
  const data = r.headers.get('content-type')?.includes('json') ? await r.json() : null;
  if (r.ok) return data;
  if (r.status === 401 && !['/auth/login', '/auth/password'].includes(path) && t === token.get()) { token.set(null); signedOut() }
  throw Object.assign(new Error([].concat(data?.message || 'HTTP ' + r.status).join('، ')), { status: r.status, why: data?.why });
}
export const upload = async blob => { const f = new FormData(); f.append('file', blob, 'picture.webp'); return (await api('POST', '/uploads', f)).url };

/* what the dashboard keeps, by name */
export const state = () => api('GET', '/state'), inbox = () => api('GET', '/inbox'), version = id => api('GET', '/versions/' + id), stats = days => api('GET', '/stats?days=' + days);
export const saveDraft = data => api('PUT', '/draft', { data }), publish = (data, n, what) => api('POST', '/publish', { data, n, what }), saveConf = ({ tpl, noSample }) => api('PUT', '/conf', { ...(tpl && { tpl }), ...(noSample && { noSample: true }) });
export const saveLead = ({ id, sample, sent, got, metaReply, ...m }) => api('PUT', '/leads/' + id, m), dropLead = id => api('DELETE', '/leads/' + id), sendReply = (id, key, text, channel) => api('POST', `/leads/${id}/reply` + (channel ? "?channel="+encodeURIComponent(channel) : ""), { key, text }), seen = (id, ids) => api('PUT', `/leads/${id}/seen`, { ids });
export const saveReview = ({ id, name, role, work, text, src, url, at }) => api('PUT', '/reviews/' + id, { name, role, work, text, src, url, at }), reviewState = (id, st) => api('PUT', `/reviews/${id}/state`, { st }), dropReview = id => api('DELETE', '/reviews/' + id);
export const addMiss = q => api('POST', '/misses', { q }), dropMiss = q => api('DELETE', '/misses', { q });
export const login = async (email, password) => token.set((await api('POST', '/auth/login', { email, password })).token), me = () => api('GET', '/auth/me'), password = (current, next) => api('PUT', '/auth/password', { current, next });
