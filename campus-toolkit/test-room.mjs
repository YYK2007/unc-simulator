// Start node server.mjs separately. The final test waits one real hunt interval.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
const room=randomBytes(5).toString('hex').slice(0,5).toUpperCase();
const ids=Array.from({length:5},()=>randomBytes(16).toString('hex'));
const endpoint=new URL('/uncsimulator/room',process.argv[2]||'http://127.0.0.1:5390');
endpoint.protocol=endpoint.protocol==='https:'?'wss:':'ws:';
const sockets=[];
async function send(i,options){
  let s=sockets[i],opening;
  if(!s){
    s=sockets[i]=new WebSocket(endpoint);
    await new Promise((resolve,reject)=>{
      s.onopen=resolve;s.onerror=e=>reject(new Error(e.message||'Failed to open '+endpoint));
    });
    opening={room,id:ids[i],open:i?'join':'create'};
  }
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error('No reply for player '+(i+1)+' on '+endpoint)),8000);
    s.onmessage=e=>{clearTimeout(timer);resolve(JSON.parse(e.data))};
    s.send(JSON.stringify({...opening,x:-554,z:921,outfit:[i,i,0,1,i],...options}));
  });
}
const diner=i=>({hall:'lenoir',x:9,z:i%2?-.5:.8,floor:0,yaw:0,counter:i,dish:0,combo:i===0,seated:true,bites:i});
for(let i=0;i<4;i++)assert.equal((await send(i,{lenoir:diner(i)})).number,i+1);
assert.match((await send(4)).error,/full/i);
const look=[0,5,0,0,6,2,6,3,2],pin={x:-616,z:820};
await send(0,{outfit:look,pin});
const nearby=await send(1,{lenoir:diner(1)});
assert.equal(nearby.pin.x,pin.x);
assert.equal(nearby.pin.by,1);
assert.deepEqual(nearby.others.find(p=>p.number===1).outfit,look);
assert.equal(nearby.count,4);
assert(!JSON.stringify(nearby).includes(ids[0]));
console.log('Room capacity, shared pin and all nine outfit choices passed.');
for(let i=0;i<4;i++){
 const {others}=await send(i,{lenoir:diner(i)});
 assert.equal(others.length,3);
 for(const player of others){assert.deepEqual(player.lenoir,diner(player.number-1));assert.equal(player.outfit[4],player.number-1)}
}
await send(0,{lenoir:{x:18,z:-21,floor:1,yaw:1,counter:436,dish:1}});
const view=await send(1,{lenoir:diner(1)});
assert.deepEqual(view.others.find(x=>x.number===1).lenoir,{hall:'lenoir',x:16,z:-16,floor:1,yaw:1});
for(const hall of ['chase','agora','union','shop:Cat Tales Cat Cafe','shop:Cobb Residence Hall']){
 const d={hall,x:2,z:2,floor:0,yaw:1,counter:0,dish:hall.startsWith('shop:')?0:1,combo:false,bites:2,seated:true};
 await send(2,{lenoir:d});
 assert.deepEqual((await send(0)).others.find(x=>x.number===3).lenoir,d);
}
const lounge={hall:'union',x:3,z:3,floor:1,yaw:1,seated:true};
const order={hall:'shop:Al’s Burger Shack',x:3,z:3,floor:0,yaw:1,counter:0,dish:0,combo:false,seated:true,side:[1,0],beverage:[2,0],bites:6};
await send(1,{lenoir:order});
assert.deepEqual((await send(0)).others.find(x=>x.number===2).lenoir,order);
const upstairs={...order,hall:'shop:Raising Cane’s',floor:1,bites:5};
delete upstairs.beverage;
await send(1,{lenoir:{...upstairs,beverage:[2,0]}});
assert.deepEqual((await send(0)).others.find(x=>x.number===2).lenoir,upstairs);
await send(1,{lenoir:lounge});
assert.deepEqual((await send(0)).others.find(x=>x.number===2).lenoir,lounge);
const plate={hall:'chase',x:-3,z:-2,floor:0,yaw:.5,counter:2,dish:0,combo:false,seated:false,side:[9,1],beverage:[7,0],bites:4};
await send(2,{lenoir:plate});
assert.deepEqual((await send(0)).others.find(x=>x.number===3).lenoir,plate);
await send(2,{lenoir:{...plate,side:[3,25],beverage:[4,1]}});
const checked=(await send(0)).others.find(x=>x.number===3).lenoir;
assert(!checked.side&&!checked.beverage&&checked.bites===3);
for(const [bites,reaction,shown] of [[7,'complain','complain'],[7,'like','like'],[7,'unlisted',undefined],[6,'like',undefined]]){
 await send(1,{lenoir:{...order,bites,reaction}});
 assert.equal((await send(0)).others.find(x=>x.number===2).lenoir.reaction,shown);
}
const hunter=await send(0,{hunt:'start'});
assert(hunter.hunt);
assert(hunter.others.every(x=>!x.lenoir));
const runner=await send(1,{lenoir:diner(1)});
assert(runner.others.every(x=>!x.lenoir));
await send(0,{hunt:'end'});
console.log('4 players, Lenoir, Chase, Agora, Union, restaurants, sitting without a plate, individual plates and outfits, floor change, invalid order handling, privacy during hunts passed.');
for(const sport of ['hoops','football']){
  const venue='w123';
  for(let i=0;i<4;i++){
    const g=await send(i,{sport,venue,team:i<2?0:1});
    assert.equal(g.slot,i);
  }
  const cheering=await send(3,{sport,venue,cheer:true});
  assert.equal(cheering.slot,undefined);
  assert.equal((await send(2,{sport,venue,team:1})).match.cheers,1);
  assert.equal((await send(3,{sport,venue:'w456',team:0})).slot,0);
}
console.log('Teammates, opponents, cheering and separate venues passed.');
const high={x:-1038.27,z:1579.36,y:28.1};
const below={...high,y:21.5},far={...below,x:below.x+48};
await send(0,high);await send(1,below);await send(2,far);
const h=(await send(0,{...high,hunt:"start"})).hunt;
assert(h&&h.runner===1);
let initial,published;
for(let i=0;i<33;i++){
 await new Promise(r=>setTimeout(r,1000));
 const onDeck=i>3?{...high,x:high.x+.12}:high;
 await send(0,onDeck);
 const a=await send(1,{...below,hunt:'tag'});
 const b=await send(2,far);
 // Every player must send updates through the full 30-second hunt interval.
 const fourth=await send(3,{...far,x:far.x+20});
 assert.equal(fourth.count,4);
 assert(!fourth.others.some(u=>u.number===1));
 assert.equal(a.others.find(r=>r.number===1).y,high.y);
 assert(!b.others.some(u=>u.number===1));
 assert(!a.hunt.result,'Tag through deck');
 if(!initial){initial=b.hunt.pin;assert.equal(initial.x,high.x)}
 if(b.hunt.pin.at===initial.at){assert.equal(b.hunt.pin.x,initial.x);continue}
 published=b.hunt.pin;
 assert.equal(published.x,onDeck.x);assert(published.at-initial.at>29500 && published.at-initial.at<30500);
 console.log('Snapshot interval',published.at-initial.at,'ms');
 const caught=await send(1,{...onDeck,hunt:'tag'});assert(caught.hunt.result.includes('caught'));break
}
assert(published);
console.log("Lower level could not tag the runner on the bridge. Same-level catch passed. No live position beyond encounter radius.");

for(const socket of sockets)socket.close(1000);
