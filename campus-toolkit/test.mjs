import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {directory,dist} from './src/places.js';
import {Grid,toPts,closest} from './src/geom.js';
import * as chase from './src/chase.mjs';
import * as union from './src/union.mjs';
import {createMatch,tick} from './src/match.mjs';
import {entry,foyer,rise,stair,move,height,clear,approach,pickup,pathTo,stations,extras,bottom,
  checkout,seats,plusSwipe} from './src/lenoir.mjs';
const data=JSON.parse(readFileSync(new URL('data/unc.json',import.meta.url)));
let loops=0;
for(const {p} of data.paths)if(p[0]===p.at(-2)&&p[1]===p.at(-1)){
  assert.ok(p.length>=8,'A loop collapsed to a single point at '+p.slice(0,2).join(','));
  loops++;
}
assert.ok(loops>=53);
const records=data.buildings.map(b=>{
  const rings=b.rings.map(toPts),r=rings[0],xs=r.map(p=>p[0]),zs=r.map(p=>p[1]);
  return {...b,rings,box:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]};
});
const grid=new Grid();
for(const b of records)grid.add(b,...b.box);
const {places,free,nearest}=directory(data,{records,grid});
const close=[];
for(const p of places){
  assert(free(p.x,p.z),p.name);
  let min=Infinity;
  for(const b of grid.at(p.x,p.z))for(const r of b.rings)for(let i=0;i<r.length;i++)
    min=Math.min(min,closest(p.x,p.z,...r[i],...r[(i+1)%r.length])[2]);
  if(min<2.25)close.push(p.name);
}
console.log(places.length,'destinations,',close.length,'within 1.5m of walls',close.slice(0,18));
assert.deepEqual(close,[]);
const lenoir=places.find(p=>p.name==='Lenoir Hall');
const foodCourt=places.filter(p=>p.bolo);
const mainstreet=foodCourt.find(p=>p.bolo==='lobby');
assert(dist(mainstreet,lenoir)>80);
for(const [x,z,p] of [[-588.6,849.55,lenoir],[-559.8,910.65,mainstreet],[-550.5,901.45,mainstreet]]){
  assert.equal(nearest({x,z}).p,p);
}
assert.equal(bottom.length,8);
for(const s of [...bottom,...extras.filter(c=>!c.floor)]){
  const destination=foodCourt.find(p=>p.bolo===s.id);
  assert.equal(destination?.name,s.name);
  assert.equal(dist(destination,mainstreet),0);
}
assert(foodCourt.find(p=>p.bolo==='chicken').search.includes('chifilaa'));
const chicken=bottom.find(s=>s.id==='chicken');
assert(!plusSwipe(chicken,'Waffle fries'));
assert(!plusSwipe(chicken,'Nuggets'));
assert(plusSwipe(chicken,'Nuggets',true));
for(const row of seats){
  assert.equal(new Set(row.map(s=>[s.x,s.z].join())).size,4);
  for(const s of row)assert.equal(s.z-.66*s.facing,row[0].z-.66);
}
const stops=[foyer,...entry,...seats.flatMap(row=>row.slice(0,2).map(s=>s.aisle)),...[...stations,...extras].map(pickup),approach(checkout,1.63)];
// Aisles where it was possible to walk in but the guided walk couldn't get out.
const starts=stops.concat([[-15.437,-8.559,0],[-15.417,15.417,0],[-8.995,-7.805,0],
  [10.97,6.478,1],[7.883,6.64,1],[5.695,-5.071,1]].map(([x,z,floor])=>({x,z,floor})));
for(const a of starts)for(const b of stops){
  assert(clear(a.floor,a.x,a.z));
  const route=pathTo(a,b);
  assert.equal(route.at(-1),b);
  let p=a,crossings=0;
  for(const q of route){
    if(p.floor===q.floor){
      const n=Math.ceil(dist(p,q)*25);
      for(let j=1;j<=n;j++){
        const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n;
        assert(clear(p.floor,x,z),'Blocked Lenoir route at '+[x,z]);
      }
    }else{
      crossings++;
      assert.equal(p.x,stair.mid);assert.equal(q.x,stair.mid);
      assert(Math.min(p.z,q.z)<stair.top&&Math.max(p.z,q.z)>stair.bottom);
    }
    p=q;
  }
  assert.equal(crossings,Math.abs(a.floor-b.floor));
}
for(const floor of [0,1]){
  const p={x:stair.mid,z:floor?1:11,floor},step=floor?.1:-.1;
  for(let j=0;j<100;j++){
    const before=height(p.x,p.z,p.floor);
    move(p,0,step);
    assert(Math.abs(height(p.x,p.z,p.floor)-before)<.06);
  }
  assert.equal(p.floor,1-floor);
  assert.equal(height(p.x,p.z,p.floor),(1-floor)*rise);
}
console.log(starts.length*stops.length,'Lenoir routes, stairs and BOLO checkout passed.');
for(const layout of [chase,union]){
  const goals=[...layout.entry,...layout.seats.flat().map(s=>s.aisle),...[...layout.counters,...(layout.stops||[])].map(pickup)];
  for(const a of goals)for(const b of goals){
    assert(layout.clear(a.floor,a.x,a.z),'Blocked destination '+JSON.stringify(a));
    const route=layout.pathTo(a,b);
    assert.equal(route.at(-1),b);
    let p=a;
    for(const q of route){
      if(p.floor===q.floor){
        const n=Math.ceil(dist(p,q)*10);
        for(let i=1;i<=n;i++)assert(layout.clear(p.floor,p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n));
      }else{
        assert.equal(layout,union);
        assert.equal(p.x,stair.mid);assert.equal(q.x,stair.mid);
      }
      p=q;
    }
  }
  console.log(goals.length**2,layout===chase?'Chase':'Union','routes passed.');
}
assert.equal(places.find(p=>p.name==='Bojangles').level,0);
assert.equal(places.find(p=>p.name==='First Draft Deli').level,1);
assert.equal(places.filter(p=>p.b&&p.hall==='union').length,2);
const lot=data.areas.find(a=>a.id==='r297458');
assert(lot.k==='parking'&&lot.rings.length===2);
assert(data.areas.some(a=>a.name==='The Pit'&&a.surface==='brick'));
assert(dist(places.find(p=>p.name==='Franklin Street & Columbia Street'),{x:-1197.6,z:592})<1);
for(const place of ['Dean Dome','Kenan Stadium','Woollen Gymnasium',"Ram's Head Recreation Center"]){
  const p=places.find(p=>p.name===place);
  assert(p.b&&['hoops','football'].includes(p.type));
}
const hoops=createMatch('hoops',0);
hoops.practice=true;hoops.players[0].x=436;
tick(hoops,{0:{x:0,y:0,act:'shoot'}},1000,.03);
assert(hoops.flight.hit);tick(hoops,{},1600,.03);assert.equal(hoops.score[0],2);
const ball=createMatch('football',0);
ball.players[0].x=544;
tick(ball,{0:{x:1,y:0,act:'shoot'}},1100,.03);
assert.equal(ball.score[0],6);assert.equal(ball.owner,2);
const both=createMatch('football',0);
tick(both,{0:{x:0,y:0,act:'pass'}},1500,.03);assert.equal(both.owner,1);
for(const sport of ['football','hoops']){
  const m=createMatch(sport,0);
  for(let now=0;now<90000;now+=33)tick(m,{},now,.033);
  assert(m.score[0]>0&&m.score[1]>0);
}
console.log('Map, scoring, passing and NPC matches passed.');
function shoot(x,aim,release,block=false){
  const m=createMatch('hoops',0);
  Object.assign(m.players[0],{x,y:150});
  Object.assign(m.players[2],{x:block?x+28:70,y:150});
  tick(m,{0:{x:0,y:0,act:'shoot',aim,release},2:{x:0,y:0,act:block?'block':null}},1100,.03);
  return m.flight;
}
assert.equal(shoot(350,0,.56).points,3);
assert(shoot(350,0,.56).hit);
assert.equal(shoot(350,0,.01).miss,'Too far');
assert.equal(shoot(460,Math.PI,.5).miss,'Off target');
assert.equal(shoot(460,0,.86).miss,'Late release');
assert.equal(shoot(460,0,.25).miss,'Early release');
assert.equal(shoot(478,0,.5,true).miss,'Blocked');
console.log('Aiming, shot timing, three-point range and blocking passed.');
const loose=createMatch('hoops',0);
loose.players[0].x=400;
tick(loose,{0:{x:0,y:0,aim:Math.PI,act:'shoot'}},1200,.03);
tick(loose,{},1800,.03);
assert(loose.rebound);
Object.assign(loose.players[3],{x:loose.rebound.x,y:loose.rebound.y});
tick(loose,{3:{x:0,y:0}},2400,.03);
assert.equal(loose.owner,3);assert(!loose.rebound);assert.deepEqual(loose.score,[0,0]);
console.log('Loose ball and defensive rebound passed.');
