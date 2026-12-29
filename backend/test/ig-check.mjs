import assert from 'node:assert/strict';
import { inboxEvents } from '../ig-reconcile.mjs';
const m={id:'mid1',from:{id:'client'},to:{data:[{id:'business'}]},created_time:'2026-12-29T11:13:00+0000',message:'test'};
const events=inboxEvents([m,m,{...m,id:'old',created_time:'2026-12-28T11:00:00Z'},{...m,id:'reply',from:{id:'business'}},{...m,id:'wrong',to:{data:[{id:'other'}]}},{...m,id:'bad',created_time:''}], 'business',Date.parse('2026-12-29T11:12:00Z'));
assert.equal(events.length,1);
assert.equal(events[0].message.mid,'mid1');
assert.equal(events[0].timestamp,Date.parse(m.created_time));
console.log('PASS duplicate, age, echo, recipient, timestamp filters');

