export function inboxEvents(messages,account,since){
  if(!account || !Number.isFinite(since)) throw new Error('Account and activation time required');
  const rows=new Map();
  for(const m of messages){
    const timestamp=Date.parse(m?.created_time);
    if(!Number.isFinite(timestamp)||timestamp<since||timestamp>Date.now()+300000)continue;
    if(!m.id||!m.from?.id||m.from.id===account||m.to?.data?.length!==1||m.to.data[0]?.id!==account)continue;
    if(typeof m.message!=='string'||!m.message.trim())continue;
    rows.set(m.id,{sender:{id:m.from.id},recipient:{id:account},timestamp,message:{mid:m.id,text:m.message}});
  }
  return [...rows.values()].sort((a,b)=>a.timestamp-b.timestamp);
}
