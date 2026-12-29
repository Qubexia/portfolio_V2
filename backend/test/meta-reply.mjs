import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {target,sendMeta}=require('../dist/meta-reply.js');
const {digest}=require('../dist/social.js');
process.env.META_PAGE_ID='123';process.env.META_IG_ID='456';
for(const src of ['facebook','instagram']){
 const account=src==='facebook'?'123':'456',to=src+':789';
 const make=kind=>'soc_'+digest(src,account,'789',kind,'inbox').slice(0,40);
 const m={id:make('message'),src,to,got:[{from:to,id:'evt_example',at:new Date()}]};
 const dest=target(m);
 assert.ok(dest);
 assert.equal(target({...m,id:make('comment')}),null);
 assert.equal(target({...m,to:src+':555'}),null);
 let calls=0;
 global.fetch=async(url,o)=>{
  calls++;assert.equal(url,'https://graph.facebook.com/v27.0/'+account+'/messages');
  assert.deepEqual(JSON.parse(o.body).recipient,{id:'789'});
  return {ok:true,json:async()=>({message_id:'test'})};
 };
 await sendMeta(src,dest,'mock','fixture');
 await assert.rejects(sendMeta(src,{...dest,until:1},'mock','fixture'),/window/);
 assert.equal(calls,1);
}
console.log('PASS mocked delivery, recipient binding, comment rejection and time limit');
