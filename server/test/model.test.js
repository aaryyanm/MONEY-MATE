import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh,applyAction,badge} from '../src/model.js';
const now=new Date('2026-12-28T12:00:00Z');
const act=(s,a)=>applyAction(s,a,now,()=> 'fixed-id');
test('goal accepts exact deposits and rejects excess or premature completion',()=>{
 let s=act(fresh(),{type:'createGoal',name:'Camera',target:10000});
 assert.throws(()=>act(s,{type:'redeemGoal',id:'fixed-id'}));
 assert.throws(()=>act(s,{type:'depositGoal',id:'fixed-id',amount:10001}));
 s=act(s,{type:'depositGoal',id:'fixed-id',amount:10000});
 assert.equal(s.points,10);
 s=act(s,{type:'redeemGoal',id:'fixed-id'});
 assert.equal(s.goals[0].redeemed,true);
});
test('emergency withdrawals require reasons and enforce monthly tracker limit',()=>{
 let s=act(fresh(),{type:'depositEmergency',amount:10000});
 assert.throws(()=>act(s,{type:'withdrawEmergency',amount:100,reason:''}));
 assert.throws(()=>act(s,{type:'withdrawEmergency',amount:11000,reason:'Travel'}));
 for(let i=0;i<2;i++)s=act(s,{type:'withdrawEmergency',amount:100,reason:'Travel'});
 assert.throws(()=>act(s,{type:'withdrawEmergency',amount:100,reason:'Travel'}));
 s=applyAction(s,{type:'withdrawEmergency',amount:100,reason:'Travel'},new Date('2027-01-01T12:00:00Z'));
 assert.equal(s.emergency,9700);
});
test('invalid amounts and actions do not mutate state',()=>{
 const s=fresh();
 for(const amount of [-1,0,1.5,NaN,Infinity,100000001])assert.throws(()=>act(s,{type:'depositEmergency',amount}));
 assert.throws(()=>act(s,{type:'unknown'}));
 assert.deepEqual(s,fresh());
});
test('badges map points to ranks',()=>{assert.equal(badge(0),'Saver');assert.equal(badge(100),'Hustler');assert.equal(badge(500),'Money Master')});
