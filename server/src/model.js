const randomUUID = () => globalThis.crypto.randomUUID();
export const MAX = 100_000_000;
export const fresh = () => ({goals:[], emergency:0, withdrawals:[], entries:[], points:0, version:0});
const fail = (message) => {throw new Error(message)};
const text = (value, max=80) => {
  if(typeof value !== 'string' || !value.trim() || value.trim().length > max) fail('Enter valid text.');
  return value.trim();
};
export const amount = value => {
  if(!Number.isSafeInteger(value) || value < 1 || value > MAX) fail('Invalid amount.');
  return value;
};
export function applyAction(current, action, now = new Date(), id = randomUUID) {
  const state = structuredClone(current);
  const data = action ?? {};
  const date = now.toISOString();
  const month = date.slice(0,7);
  const log = (kind, amt, label) => state.entries.unshift({id:id(),kind,amount:amt,label,date});
  const addPoints = () => {state.points += 10;};
  if(data.type === 'createGoal') {
    if(state.goals.length >= 30) fail('Goal limit reached.');
    state.goals.push({id:id(),name:text(data.name),target:amount(data.target),saved:0,redeemed:false});
  } else if(data.type === 'depositGoal') {
    const g=state.goals.find(x=>x.id===data.id);
    if(!g || g.redeemed || g.saved===g.target) fail('Goal unavailable.');
    const a=amount(data.amount);
    if(g.saved+a>g.target) fail('Amount exceeds remaining goal.');
    g.saved+=a; addPoints(); log('goal deposit',a,g.name);
  } else if(data.type === 'redeemGoal') {
    const g=state.goals.find(x=>x.id===data.id);
    if(!g || g.redeemed || g.saved!==g.target) fail('Goal must be completed first.');
    g.redeemed=true; log('goal completed',g.saved,g.name);
  } else if(data.type === 'depositEmergency') {
    const a=amount(data.amount);
    if(state.emergency+a>MAX) fail('Wallet limit reached.');
    state.emergency+=a; addPoints(); log('emergency deposit',a,'Emergency fund');
  } else if(data.type === 'withdrawEmergency') {
    const a=amount(data.amount);
    if(a>state.emergency) fail('Insufficient emergency balance.');
    const reason=text(data.reason,200);
    if(state.withdrawals.filter(x=>x.month===month).length>=2) fail('Monthly tracking limit reached; you can still access your real money outside this app.');
    state.emergency-=a;
    state.withdrawals=state.withdrawals.filter(x=>x.month===month);
    state.withdrawals.push({month,reason,amount:a,date});
    log('emergency withdrawal',a,'Emergency fund');
  } else fail('Unknown action.');
  state.entries=state.entries.slice(0,200);
  state.version++;
  return state;
}
export function badge(points) {
  return points>=500?'Money Master':points>=200?'Fin Master':points>=100?'Hustler':'Saver';
}
