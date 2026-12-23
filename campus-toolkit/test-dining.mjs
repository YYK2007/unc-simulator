// Run with Node 22.15+ or 24+ from the toolkit. Exercise the same furniture
// placement, collision controller and plates used by the WebGL scenes.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import * as main from './src/lenoir.mjs';
import * as agora from './src/agora.mjs';
import * as chase from './src/chase.mjs';
import * as union from './src/union.mjs';
import {chairNearby,seatApproaches,doorwayAt} from './src/indoor.mjs';
import {menus,extraCourse} from './src/menu.mjs';
import {directory} from './src/places.js';
import data from './data/unc.json' with {type:'json'};

registerHooks({resolve(spec,context,next){
  const file={'three':'three.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'}[spec];
  return file?{url:new URL('./lib/'+file,import.meta.url).href,shortCircuit:true}:next(spec,context);
}});
const {Scene,Box3}=await import('three');
const {buildBuildings}=await import('./src/buildings.js');
const {seating}=await import('./src/landmarks/lenoirSeating.js');
const {restaurant}=await import('./src/landmarks/dining.js');
const {makeMeal}=await import('./src/landmarks/lenoirFood.js');
const {lunchRoutes}=await import('./src/landmarks/lunch.js');
const {cobbPlan}=await import('./src/landmarks/kitchen.js');
globalThis.localStorage={getItem:()=>null};
const ink={};
for(const name of 'fillRect fillText strokeRect arc fill save restore translate scale beginPath lineTo stroke setTransform moveTo closePath rotate ellipse quadraticCurveTo roundRect'.split(' '))ink[name]=()=>{};
ink.createLinearGradient=ink.createRadialGradient=()=>({addColorStop(){}});
globalThis.document={createElement:()=>({getContext:()=>ink})};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
let count=0;
function walk(layout,from,to){
  assert(layout.clear(to.floor,to.x,to.z),JSON.stringify(to));
  const p={...from},route=layout.pathTo(from,to);
  assert.equal(route.at(-1),to);
  for(const q of route){
    const n=Math.max(1,Math.ceil(dist(p,q)/.035));
    for(let i=n;i>0;i--){
      const y=layout.height(p.x,p.z,p.floor);
      layout.move(p,(q.x-p.x)/i,(q.z-p.z)/i);
      assert(Math.abs(y-layout.height(p.x,p.z,p.floor))<.03);
    }
    assert(dist(p,q)<.037&&p.floor===q.floor,JSON.stringify({from,to,p,q}));
  }
  count++;
}
function checks(layout,chairs,entries){
  const {counters,exits,returns}=layout;
  for(const entry of entries){
    const f=entry.floor;
    const drop=main.approach(returns[f],layout.chairs?.94:1.21);
    walk(layout,entry,drop);walk(layout,drop,exits[f]||exits[0]);
    for(const c of counters.filter(c=>c.floor===f)){
      const at=layout.chairs?main.approach(c,1.48):main.pickup(c);
      walk(layout,entry,at);
      if(layout===main&&!f)walk(layout,at,main.approach(main.checkout,1.63));
    }
    for(const door of exits)if(door!==exits[f])walk(layout,entry,door);
    let accessible=0;
    const seats=chairs.filter(s=>s.floor===f);
    for(const seat of seats){
      const near=seatApproaches(seat)
        .map(([x,z])=>({x:seat.x+x,z:seat.z+z,yaw:seat.yaw,floor:f}))
        .find(p=>layout.clear(f,p.x,p.z)&&chairNearby(p,[seat])&&layout.pathTo(entry,p).at(-1)===p);
      if(!near)continue;
      assert(!chairNearby(near,[seat],[{...seat,seated:true}]));
      assert.equal(chairNearby(near,[seat],[{...seat,floor:1-f,seated:true}]),seat);
      walk(layout,entry,near);walk(layout,near,drop);
      accessible++;
    }
    assert(layout.takeout?accessible===0:accessible>=6,layout.levelName[f]);
    if(layout.chairs)assert.equal(accessible,seats.length,layout.levelName[f]);
    if(!layout.chairs)console.log(layout.levelName[f],accessible,'approachable chairs tested');
  }
}
for(const layout of [main,chase,union,agora]){
  const chairs=[];
  for(let f=0;f<layout.entry.length;f++){
    seating(new Scene(),f,true,chairs,{...layout,bottom:layout.bottom||[],palette:layout===chase?'chase':layout===union?'union':null});
    assert.equal(chairs.filter(s=>s.floor===f&&s.slot).length,4);
  }
  checks(layout,chairs,layout===main?[main.foyer,main.exits[1]]:layout.entry);
  for(const door of layout.exits){
    const dx=Math.sin(door.yaw),dz=Math.cos(door.yaw);
    assert.equal(doorwayAt(layout.exits,door,dx,dz),door);
    assert.equal(doorwayAt(layout.exits,door,-dx,-dz),undefined);
    if(!door.entry)continue;
    assert(layout.clear(door.floor,door.entry.x,door.entry.z));
    for(const exit of layout.exits)walk(layout,door.entry,exit);
    for(const c of layout.counters)walk(layout,door.entry,main.pickup(c));
  }
}
const meals=new Set();
function meal(name,id,extras={}){
  const tag=[name,id,extras.side?.dish,extras.beverage].join('/');
  if(meals.has(tag))return;
  const plate=makeMeal(name,id,false,undefined,extras);
  assert.equal(plate.pieces.length,3+(extras.side?3:0)+(extras.beverage?1:0));
  const box=new Box3().setFromObject(plate.group);
  assert(box.min.x>-.36&&box.max.x<.36&&box.max.y<.37&&box.min.z>-.25,tag);
  plate.group.traverse(m=>{
    if(m.geometry)for(const a of Object.values(m.geometry.attributes))assert(a.array.every(Number.isFinite),tag);
  });
  meals.add(tag);
}
for(const layout of [main,chase,union,agora]){
  for(const s of layout.counters)for(const name of s.menu){
    meal(name,s.id);
    if((layout===main&&s.floor||layout===chase||layout===agora)&&!['drinks','scoop'].includes(s.id))
      meal(name,s.id,{side:{id:'greens',dish:'Salad'},beverage:'Water'});
  }
}
let diners=0;
for(const [hall,layout] of Object.entries({lenoir:main,agora,chase,union})){
  for(const {points,floor} of lunchRoutes(hall,layout)){
    diners++;
    assert(points.some(p=>p.carry&&p.at!==p.q),hall+' missing food pickup');
    assert.equal(points[0].at,points.at(-1).q,hall+' incomplete route');
    for(const {at,q} of points){
      assert.equal(q.floor,floor);
      for(let i=0;i<=100;i++){
        const x=at.x+(q.x-at.x)*i/100,z=at.z+(q.z-at.z)*i/100;
        assert(layout.clear(floor,x,z),hall+' diner crossing obstacle at '+[x,z]);
      }
    }
  }
}
console.log(diners,'NPC dining routes clear');
const cobb=cobbPlan();
checks(cobb,cobb.chairs,cobb.entry);
for(const c of cobb.counters)if(c.id!=='host')meal(c.name,c.id);
const buildings=buildBuildings(data,()=>0,new Set(data.buildings.map(b=>b.id)));
const shops=directory(data,buildings).places.filter(p=>p.type==='food'&&!p.hall);
assert.deepEqual([...menus.keys()].sort(),shops.map(p=>p.name).sort());
assert.equal(new Set([...menus.values()].map(m=>m[2])).size,shops.length);
let seats=0;
for(const p of shops){
  const scene=new Scene();
  const layout=restaurant(scene,p,{width:1080,height:624});
  scene.traverse(obj=>{
    if(!obj.isMesh)return;
    assert(obj.geometry.attributes.position.array.every(Number.isFinite),p.name);
    assert([obj.position.x,obj.position.y,obj.position.z,obj.rotation.y].every(Number.isFinite),p.name);
  });
  seats+=layout.chairs.length;
  for(const s of layout.counters){
    meal(s.name,s.id);
    const extra=kind=>layout.counters.filter(q=>extraCourse(s.name,q.name)===kind);
    for(const side of [null,...extra('side')])for(const drink of [null,...extra('beverage')]){
      meal(s.name,s.id,{side:side&&{dish:side.name,id:side.id},beverage:drink?.name});
    }
    if(layout.annex){
      const start=main.approach(s,1.48);
      walk(layout,start,layout.annex);walk(layout,layout.annex,layout.exits[0]);
    }
  }
  checks(layout,layout.chairs,layout.entry);
  if(layout.stair){
    const landing={floor:1,x:layout.stair.mid,z:.88};
    for(const c of layout.counters)walk(layout,main.approach(c,1.48),landing);
    checks(layout,layout.chairs,[landing]);
  }
}
console.log(shops.length,'restaurants,',seats,'shop seats,',meals.size,'servings and combinations,',count,'walking routes passed.');
