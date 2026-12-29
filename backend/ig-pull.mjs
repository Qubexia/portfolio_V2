import {createRequire} from 'node:module';
import {inboxEvents} from './ig-reconcile.mjs';
const require=createRequire(import.meta.url);
const account=process.env.META_IG_ID, token=process.env.IG_INBOX_TOKEN;
const since=Date.parse('2026-12-29T11:12:00Z');
async function graph(path,params){
 const url=new URL('https://graph.facebook.com/v27.0/'+encodeURIComponent(account)+'/'+path);
 url.search=new URLSearchParams(params);
 const response=await fetch(url,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(15000),redirect:'error'});
 const data=await response.json();
 if(!response.ok||!Array.isArray(data.data)){
  console.error('Meta denied query',response.status,Number(data.error?.code),Number(data.error?.error_subcode));throw Error('Meta');
 }
 return data;
}
async function run(){
 if(!token||account!=='17841441192897837')throw Error('Missing configuration');
 const messages=[];
 let after;
 for(let i=0;i<5;i++){
  const page=await graph('conversations',{platform:'instagram',fields:'messages.limit(20){id,from,to,message,created_time}',limit:25,...(after?{after}:{})});
  for(const thread of page.data)messages.push(...(thread.messages?.data||[]));
  after=page.paging?.cursors?.after;
  if(!page.paging?.next||!after)break;
 }
 const filtered=inboxEvents(messages,account,since);
 console.log('received',messages.length,'eligible',filtered.length);
 if(!filtered.length||process.argv[2]!=='--sync')return;
 const {PrismaService}=require('./dist/prisma.service.js');
 const {SocialController}=require('./dist/social.controller.js');
 const {metaEvents,digest}=require('./dist/social.js');
 const db=new PrismaService();
 try {
  const events=metaEvents({object:'instagram',entry:[{id:account,messaging:filtered}]},process.env.META_PAGE_ID,account);
  const key=e=>'evt_'+digest(e.channel,e.account,e.kind,e.event);
  const known=new Set((await db.answer.findMany({where:{id:{in:events.map(key)}},select:{id:true}})).map(a=>a.id));
  const fresh=events.filter(e=>!known.has(key(e)));
  await new SocialController(db).accept(fresh);
  console.log('new events',fresh.length);
  console.log('processed',events.length);
 }finally{await db.$disconnect()}
}
run().catch(()=>{console.error('Instagram inbox check failed');process.exitCode=1});

