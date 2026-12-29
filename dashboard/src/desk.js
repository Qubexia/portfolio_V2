import bank from './replies.json';

export const campaigns = ['من نحن', 'من أعمالنا', 'ابدأ مشروعك', 'German Cranes', 'Kantic', 'أداء الموقع', 'VisionWay', 'Gate • الاستلام', 'آخر قطعة', 'Gate • الخلاطة', 'Heat'];
const routes = ['بداية','مشروع','عرض','كشف','بوابة','الموبايل','الرحلات','الاستلام','المخزون','عِدّة','مقهى'];
export const normalize = s => String(s || '').trim().toLowerCase().replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه');
export const campaign = m => campaigns.find(c => m.notes?.some(n => n.t === 'المحتوى • ' + c)) || '';
const rules = [
  [/لا تراسل|متبعت|توقف عن|unsubscribe|stop contacting/, 'تأجيل'],
  [/عطل|متوقف|مش شغال|outage/, 'دعم'],
  [/كشف|ايجار|rental/, 'كشف'], [/بوابه|تذكره|ticket/, 'بوابة'],
  [/شنيور|استلم|استلام|receipt/, 'الاستلام'], [/خلاطه|معدات|عده(?:$| )|equipment/, 'عِدّة'],
  [/كافيه|مقهي|قهوه|coffee|cafe/, 'مقهى'], [/مخزون|قطعه|مقاس|stock/, 'المخزون'],
  [/بطي|بيهنج|slow/, 'الموبايل'], [/رحله|رحلات|مقعد|ride/, 'الرحلات'],
  [/عرض|quote|proposal/, 'عرض'], [/بكام|تكلف|سعر|مده|cost|price/, 'التكلفة والمدة'],
  [/بدايه/, 'بداية'], [/اعمال|نماذج|portfolio/, 'أعمالنا'], [/مشروع/, 'مشروع']
];
export function recommend(m) {
  const s = normalize(m.got?.at(-1)?.t || m.note);
  return rules.find(([re]) => re.test(s))?.[1] || routes[campaigns.indexOf(campaign(m))] || (m.src === 'form' ? 'طلب الموقع' : 'ترحيب');
}
export function exportContacts(data, sources, states) {
  const rows = [['الاسم','التواصل','المصدر','المحتوى','الحالة','المسؤول','المتابعة','المهمة التالية','تاريخ الطلب']];
  for (const m of data.filter(x => !x.sample)) rows.push([m.name,m.to,sources[m.src],campaign(m),states[m.st],m.who,m.due,m.notes?.find(n=>n.t.startsWith('التالي • '))?.t,new Date(m.at).toISOString()]);
  const cell = v => '"' + (/^\s*[=+@-]/.test(v) ? "'" : '') + String(v??'').replaceAll('"','""') + '"';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download='BLACKCODE-contacts.csv'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
export function deskActions({$, dlg, esc, get, draft, toast, update, all, sources, states}) {
  return {
    contactsCsv(){ exportContacts(all(),sources,states) },
    replyDesk() {
      const m = get(); if(!m) return;
      const k = recommend(m);
      dlg('مكتب العملاء', `<p class="lead">اقتراح حسب الرسالة • ${esc(k)}. راجع النص قبل استخدامه. لو العميل طلب التوقف، اقفل المتابعة دون رد.</p>
        <div class="row2"><label class="lab">الرد<select id="deskKey">${bank.map(([n],i)=>`<option value="${i}" ${k===n?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
        <label class="lab">اللغة<select id="deskLang"><option value="1">العربية</option><option value="2" ${m.lang==='en'?'selected':''}>English</option></select></label></div>
        <label class="lab">المسودة • تغيير الاختيار يستبدل النص<textarea rows="6" id="deskCopy" dir="auto"></textarea></label>`,
        '<button class="b dark" id="deskUse">ضع في خانة الرد فقط</button>');
      const load = () => { $('#deskCopy').value = bank[$('#deskKey').value][$('#deskLang').value] };
      $('#deskLang').onchange = $('#deskKey').onchange = load; load();
      $('#deskUse').onclick = () => {
        const text=$('#deskCopy').value.trim();
        if(!text || /\[[^\]]+\]/.test(text)){toast('أكمل تفاصيل الرد أولًا');return}
        if(get()?.id!==m.id) return;
        if($('#rt').value.trim() && !confirm('استبدال النص الموجود في خانة الرد؟'))return;
        draft(m.id,text);
      };
    },
    followDesk(){
      const m=get(); if(!m)return;
      const old = m.notes?.find(n=>n.t.startsWith('التالي • '))?.t.slice(9) || '';
      dlg('تنظيم المتابعة',`<label class="lab">المحتوى<select id="campaign"><option value="">غير محدد</option>${campaigns.map(n=>`<option ${campaign(m)===n?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
      <label class="lab">المسؤول<input maxlength="200" id="assigned" value="${esc(m.who)}"></label>
      <label class="lab">موعد المتابعة<input type="date" id="followDate" value="${esc(m.due)}"></label>
      <label class="lab">الخطوة التالية<input maxlength="500" id="followTask" value="${esc(old)}"></label>`, '<button class="b dark" id="deskSave">حفظ المتابعة</button>');
      $('#deskSave').onclick=()=>{
        const current=get(); if(current?.id!==m.id)return;
        const notes=(current.notes||[]).filter(n=>!n.t.startsWith('التالي • ')&&!campaigns.some(c=>n.t==='المحتوى • '+c));
        for(const [key,id] of [['المحتوى','#campaign'],['التالي','#followTask']])if($(id).value.trim())notes.unshift({t:key+' • '+$(id).value.trim(),at:Date.now()});
        if(notes.length>500){toast('بلغت الحد الأقصى للملاحظات');return}
        update(m.id,{notes,due:$('#followDate').value,who:$('#assigned').value.trim()});
      };
    }
  }
}
