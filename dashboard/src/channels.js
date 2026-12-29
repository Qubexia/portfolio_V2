export const names = {facebook:'فيسبوك',instagram:'إنستجرام',gmail:'Gmail',email:'البريد الإلكتروني',whatsapp:'واتساب',form:'نموذج الموقع',chat:'المساعد الذكي',linkedin:'لينكدإن',tiktok:'تيك توك',phone:'مكالمة',other:'أخرى'};
const emailKey = address => /@(gmail|googlemail)\.com$/i.test(String(address||'').trim()) ? 'gmail' : 'email';
export function origin(m) {
  if(m.src==='email') return emailKey(m.to);
  return Object.hasOwn(names,m.src) ? m.src : 'other';
}
export function via(m,x) {
  if(!x) return origin(m);
  if(x.me) return /^(facebook|instagram):/.test(x.to||'') ? origin(m) : 'email';
  if(/^[^@\s]+@[^@\s]+$/.test(String(x.from||'').trim())) return emailKey(x.from);
  return origin(m);
}
export function channels(m) {
  const keys = new Set([origin(m)]);
  for(const x of m.got||[]) keys.add(via(m,x));
  if(m.sent?.some(x=>x.ok && via(m,{...x,me:true})==='email')) keys.add('email');
  if(keys.has('gmail')) keys.add('email');
  return [...keys];
}
export function caption(m) {
  const match=m.id?.startsWith('soc_') && /^(رسالة|تعليق) (facebook|instagram|linkedin|tiktok) · ([a-f0-9]{7})$/.exec(m.name);
  return match ? (match[1]==='رسالة'?'محادثة':'تعليق')+' · '+match[3] : m.name || m.to || 'بلا اسم';
}
const art={
 facebook:'<path fill="currentColor" stroke="none" d="M14 22v-9h3l.5-3.6H14V7c0-1 .4-1.8 1.9-1.8H18V2.2C17.3 2.1 16.1 2 15 2c-3 0-5 1.8-5 5v2.4H7V13h3v9z"/>',
 instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r=".6"/>',
 gmail:'<path d="M3 19V5l9 7 9-7v14" stroke-width="3.5"/>',
 email:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
 form:'<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 7h8M8 12h8M8 17h4"/>',
 chat:'<rect x="3" y="7" width="18" height="13" rx="4"/><path d="M12 7V3M9 12v2m6-2v2"/>',
 whatsapp:'<path d="M3 21l1.4-4.6A9 9 0 1 1 8 20z"/><path d="M8 8q1 6 8 8M8 8l2 2m6 6-2-2"/>',
 phone:'<path d="M6 3h3l2 5-3 2q2 4 6 6l2-3 5 2v3q0 4-5 3A19 19 0 0 1 3 8q-1-5 3-5z"/>',
 linkedin:'<path d="M5 10v10m5 0V10m0 5c0-6 9-7 9 0v5M5 5v.3" stroke-width="3.4"/>',
 tiktok:'<path d="M14 3v13a4.5 4.5 0 1 1-4.5-4.5M14 3q1 5 6 6" stroke-width="3.4"/>',
 other:'<path d="M3 5h18v12H9l-6 4z"/>'
};
export const icon=k=>`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${art[k]}</svg>`;
export const tag=k=>`<span class="source" data-source="${k}">${icon(k)}${names[k]}</span>`;
