import assert from 'node:assert/strict';
import {channels,origin,via} from './src/channels.js';
const lead={src:'form',to:'a@gmail.com',got:[]};
assert.equal(origin(lead),'form');
assert.deepEqual(channels(lead),['form']);
lead.got.push({from:'test@Gmail.com'});
assert.deepEqual(channels(lead),['form','gmail','email']);
assert.equal(via(lead,{from:'m@gmail.com.example'}),'email');
for(const src of ['facebook','instagram']){
 const conversation={src,got:[{from:src+':123'}],sent:[{ok:true,to:src+':123'}]};
 assert.deepEqual(channels(conversation),[src]);
}
console.log('PASS channel filters and Gmail attribution');
