// Run from the toolkit with Node 22.15+ or 24+. Use the game controller,
// collision surfaces and doors without requiring a WebGL context.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import data from './data/unc.json' with {type:'json'};
import {toPts,inside} from './src/geom.js';
import {directory} from './src/places.js';

registerHooks({resolve(spec,context,next){
  const local={'three':'three.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'}[spec];
  return local?{url:new URL('./lib/'+local,import.meta.url).href,shortCircuit:true}:next(spec,context);
}});
const {PerspectiveCamera}=await import('three');
const {walkways,porch}=await import('./src/walkways.js');
const {frame}=await import('./src/sitework.js');
const {makeHeightField}=await import('./src/terrain.js');
const {buildBuildings}=await import('./src/buildings.js');
const {createPlayer}=await import('./src/player.js');
const {entrances}=await import('./src/entrances.js');
const {franklin,crossings}=await import('./src/downtownRoad.js');
const {rams}=await import('./src/ramsHead.js');
const {dial,westPortico,eastWing}=await import('./src/moreheadGrounds.js');

const field=makeHeightField(data.terrain),walks=walkways(data,field),Y=field.heightAt;
const buildings=buildBuildings(data,Y,new Set(data.buildings.map(b=>b.id)));
const {places,free}=directory(data,buildings);
const {parking}=await import('./src/parking.js');
const {Scene}=await import('three');
const lot=new Scene();
parking(data,lot,walks,false);
const parked=lot.children.reduce((n,b)=>n+b.count,0);
assert(parked>100);
console.log(parked,'parked vehicles included in collision tests');
// Check centerlines independently from the arrival pins. Mapped paths
// under open arcades are allowed, crossing solid walls is not.
let sampleCount=0;
for(const path of data.paths)if(path.k==='path'){
  const points=toPts(path.p);
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],steps=Math.ceil(Math.hypot(u-x,v-z)*1.75);
    for(let j=1;j<steps;j++){
      const a=x+(u-x)*j/steps,b=z+(v-z)*j/steps;
      if(a< -1870||a>830||b< -120||b>2660)continue;
      for(const building of buildings.grid.at(a,b)){
        if(!inside(building.rings,a,b)||Y(a,b)+1.8<building.soffit)continue;
        assert(porch(building.id,a,b),building.id+' blocks a path at '+a+', '+b);
      }
      sampleCount++;
    }
  }
}
assert(sampleCount>50000);
console.log(sampleCount,'campus footpath samples clear of building walls');
const doorAt=entrances(places,null,field,()=>false);
for(const [hall,floor,x,z] of [['lenoir',1,-587.6,851.6],['lenoir',0,-560.8,908.6],['union',0,-482.19,956.86],['union',1,-498.57,925.84]]){
  const p=places.find(p=>p.hall===hall);
  const out=doorAt.outside(p,floor,p);
  assert(Math.abs(Math.hypot(out.x-x,out.z-z)-2.27)<.01&&free(out.x,out.z),JSON.stringify(out));
}
for(const p of places.filter(p=>p.door&&p.type==='food')){
  const out=doorAt.outside(p,0,p);
  assert(free(out.x,out.z),p.name+' exit is inside a wall');
}
const keys={};
globalThis.addEventListener=(k,fn)=>keys[k]=fn;
globalThis.localStorage={getItem:()=>null};
globalThis.document={querySelector:()=>({})};
const player=createPlayer({camera:new PerspectiveCamera(),dom:{},heightAt:Y,buildings,walks,street:{}});
// Build the real meshes so the test includes the landings and doors they add.
// The CPU test doesn't draw the lettering on the sign textures.
const {LANDMARKS}=await import('./src/landmarks/index.js');
const THREE=await import('three'),{paint,palette}=await import('./src/look.js');
const {mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js');
const ink={};
for(const name of 'arc beginPath closePath fill fillRect fillText lineTo moveTo quadraticCurveTo setTransform'.split(' '))ink[name]=()=>{};
globalThis.document.createElement=()=>({getContext:()=>ink});
const flights=[],material=new THREE.MeshBasicMaterial();
for(const building of buildings.records){
  const build=LANDMARKS[building.id];
  if(!build)continue;
  const flight=(...a)=>flights.push([building.id,...a]);
  const model=build({THREE,building,heightAt:Y,material,paint,palette,mergeGeometries,flight});
  if(building.id==='w44342554'){
    const ridge=new THREE.Box3().setFromObject(model,true).max.y-model.position.y;
    assert(ridge>16&&ridge<17,'Alumni Center roof is '+ridge+' m above the entrance');
  }
  model.traverse(part=>{
    const points=part.geometry?.attributes.position;
    if(points)assert(points.array.every(Number.isFinite),building.id+' invalid mesh coordinates');
  });
}
for(const args of flights)field.addFlight(...args);
assert.ok(flights.length>=160);
for(const [id,lip,yaw,width,y,n,rise,run,landing=0,rails=[]] of flights){
  assert.ok([y,yaw,width,n,rise,run,landing,...lip,...rails].every(Number.isFinite),id);
  assert.ok(n>0&&rise>0&&rise<.23&&width>0&&run>0,id);
  const P=frame(...lip,yaw).world;
  const x=rails.some(r=>Math.abs(r)<.5)?.83:0;
  let h=Y(...P(x,n*run+.53));
  for(let v=n*run+.52;v> -landing+.09;v-=.04){
    const next=Y(...P(x,v),h);
    assert.ok(Math.abs(next-h)<.25,`Unexpected rise at ${id} from ${h} to ${next}`);
    h=next;
  }
}
// An arrival must remain where it was placed after movement constraints
// and site furniture apply, including the cropped edges of the world.
for(const p of places){
  player.go(p.x,p.z);
  player.update(.05);
  assert(Math.hypot(player.pos.x-p.x,player.pos.z-p.z)<.01,p.name+' moved on arrival');
}
console.log(places.length,'stable destinations with collision enabled');
keys.keydown({code:'KeyW'});
function walk(name,points,shop){
  const p=player.pos;
  player.go(...points[0]);
  for(const [x,z] of points.slice(1)){
    const distance=Math.hypot(p.x-x,p.z-z);
    for(let i=0;i<distance/.1325+6;i++){
      if(Math.hypot(p.x-x,p.z-z)<.092)break;
      player.look(Math.atan2(p.x-x,p.z-z));
      const y=p.y;
      player.update(.05);
      if(name==='Manning Drive')assert(p.y<23.8,'Snapped to the bridge above the road');
      assert.ok(Math.abs(y-p.y)<=.28,`${name} steps from ${y} to ${p.y}`);
      const gate=doorAt(p);
      if(gate&&shop){assert.equal(gate.name,name);return}
    }
    assert.ok(Math.hypot(p.x-x,p.z-z)<.12,`${name} blocked at ${p.x}, ${p.z}`);
  }
  assert.ok(!shop,`Missed walk-in door at ${name}`);
}

// Follow the player controller, including collision, on every modeled flight.
// Pushing into a recessed door must never eject the player to the sidewalk.
for(const [id,lip,yaw,width,y,n,rise,run,landing=0,rails=[]] of flights){
  const {world:P,local:L}=frame(...lip,yaw);
  const x=rails.some(r=>Math.abs(r)<.5)?.83:0;
  const path=[P(x,n*run+.47),P(x,-landing+.56)];
  walk(id,path);
  const p=player.pos;
  player.look(yaw);
  for(let i=0;i<9;i++){
    const {x,z}=p;
    player.update(.05);
    assert.ok(Math.hypot(p.x-x,p.z-z)<.18,id+' door moved player');
    assert.ok(L(p.x,p.z)[1]+landing>=.31,id+' walked through door');
  }
  walk(id,path.toReversed());
}
for(const [name,x,z,a,side,turns] of [
  ['Carolina',-670.05,804.75,.439737,-1,[[13,6],[13,4.12],[5.4,4.12],[5.4,2.51],[13,2.51],[13,.9],[.9,.9]]],
  ['Murphey',-651,845.3,-2.703487,1,[[5.4,5.33],[5.4,2.51],[20.6,2.51],[20.6,.9],[.9,.9]]]
]){
  const P=frame(x,z,a).world;
  const path=turns.map(([u,v])=>P(side*u,v));
  walk(name+' ramp',path);
  assert(Math.abs(player.pos.y-Y(...P(.84,1)))<.06);
  walk(name+' ramp descent',path.toReversed());
}
for(const [name,path] of [
 ['Wilson Hall',[[-854.2,1155],[-853.1,1190.9],[-852.9,1196.6],[-852,1220.3]]],
 ['Outdoor Education Center',[[381,1267.46],[380.3,1269.5],[375.4,1283.5],[374.7,1285.4]]],
 ['McColl connector',[[-301.6,2092.4],[-299.7,2094.1],[-294,2124.1],[-292.8,2128.4]]],
 ['Kenan Center',[[-242.2,2034.8],[-252.1,2035],[-264.38,2037.83],[-277.1,2043.4]]],
 ['Taylor Hall',[[-96.5,1845.5],[-92.54,1861.15],[-37.4,1876.74],[-35.23,1877.5],[-32,1879.7],[-17.2,1881]]],
 ['ACC',[[-1268,1983.9],[-1263.9,2003.6],[-1256.4,2014.1]]],
 ['Bell Hall',[[-369.28,1974.5],[-370.14,1975.98],[-363.26,1987.03],[-360.16,1994.01],[-361.88,1997.75],[-366,2002.8]]]
]){
  walk(name,path);
  walk(name,path.toReversed());
}
const B=frame(-677.45,1284.6,2.7706348).world;
const bellRoute=[[40.03,-25.6],[40.03,-36.8],[31.64,-36.81],[31.64,-33.91],[42.35,-33.91],[42.37,-89.58],[62.6,-89.6],[64.7,-89.62]].map(p=>B(...p));
walk('Bell Tower Level 4',bellRoute);
walk('Bell Tower down',bellRoute.toReversed());
const plaza=frame(-1024.9,439.55,.431060874).world;
for(const side of [1,-1]){
  const a=-22.4+side*3.82,b=-22.4+side*16.55;
  const path=[[-2.8,1.78],[-2.7,-4.8],[-9.7,-11.3],[-10.5,-17],[-19.3,-20.3],
    [a,-23],[a,-37.22],[b,-37.22],[b,-42.97]].map(p=>plaza(...p));
  walk('Wallace to Rosemary',path);
  walk('Wallace to Franklin',path.toReversed());
}
const courtWalk=[[-1827.3,903.9],[-1818.1,924.8],[-1816.3,935.8],[-1812.8,944.7],[-1828.1,951.1],[-1831.2,944.2],[-1835.2,941.7],[-1837.7,940.6],[-1844.1,943.7],[-1847,945.1]];
walk('Courtyard to Roberson',courtWalk);
walk('Courtyard to Franklin',courtWalk.toReversed());
// The map has one straight line to Dey, but the actual approach turns
// from either side. Follow both landings and the lower courtyard doors.
const dey=frame(-721.95,947.1,2.02386232).world;
for(const side of [-1,1]){
  const p=[dey(side*5.85,5.6),dey(side*5.85,1.3),dey(0,1.3)];
  walk('Dey front',p);
  assert(Y(...p[2])-Y(...p[0])>1.45);
  walk('Dey return',p.toReversed());
}
for(const [name,points] of [
  ['Dey west',[[-776.7,972.89],[-768.2,968.18]]],
  ['Dey south',[[-749.57,990.75],[-751.93,986.09]]],
  ['Dey north',[[-772.91,941.52],[-770.94,945.65]]],
  ['Dey court',[[-753.15,932.53],[-748.05,942.76],[-744.34,941.03]]],
  ['Dey to Wilson',[[-728.62,979.93],[-733.83,968.79],[-731.99,967.82]]],
  ['Dey crosswalk',[[-740,986.2],[-763.1,997.14]]],
  ['Carroll addition',[[-849.08,948.16],[-851.31,943.3]]],
  ['Carroll court',[[-821.31,935.32],[-828.42,922.25]]],
  ['Carroll to Chapman',[[-823.61,936.1],[-869.9,958.01]]]
]){
  walk(name,points);
  walk(name+' return',points.toReversed());
}
// Cross a building without retracing the approach. At the lower drive
// the nearest opening from the bank of three goes to the same vestibule.
for(const [name,doors] of [
  ['Chase Dining Hall',[
    ['plaza',-296.2,1365.6,-1.9934],['bridge',-294.38,1421.44,-1.9934],
    ['drive',-250.54,1368.5,1.1482],['drive',-264.65,1399.9,1.1482],['drive',-278.64,1431,1.1482]
  ]],
  ['Bottom of Lenoir',[['pit',-560.8,908.6,.442],['side',-551.5,899.4,.442]]]
]){
  const p=places.find(p=>p.name===name);
  for(const [gate,x,z,yaw] of doors){
    const check=entrances(places,null,field,()=>false);
    const pos={x:x+Math.sin(yaw),z:z+Math.cos(yaw),y:Y(x,z)};
    assert.equal(check(pos,true),p);
    assert.equal(check.start(p),gate);
    for(const dest of new Set(doors.map(d=>d[0]))){
      const out=check.outside(p,0,pos,dest);
      assert(doors.some(([id,a,b])=>id===dest&&Math.abs(Math.hypot(a-out.x,b-out.z)-2.27)<.01));
      assert(free(out.x,out.z),name+' exit blocked on '+dest);
    }
  }
}
const chap=frame(-942.9,931.1,.443).world;
const kenanWalk=frame(-791,1068.25,.435682).world;
for(const side of [-1.21,0,1.21]){
  const path=Array.from({length:12},(_,i)=>{
    const t=i+1,p=kenanWalk((t<=4?1.14:1.14-3.2*(t-4)/8)+side,t);
    assert(Math.abs(Y(...p)-(10.1-t/48))<.045,'Kenan ramp buried by the hill');
    assert.equal(field.grassHeight(...p),null,'Grass on the concrete ramp');
    return p;
  });
  path.push(kenanWalk(-2.08+side,13.7));
  walk('Kenan to South Road',path);
  walk('Kenan from South Road',path.toReversed());
}
walk('Chapman ascent',[chap(0,19),chap(0,-4)]);
walk('Chapman descent',[chap(0,-4),chap(0,19)]);
const through=[[-735.1,1055.61],[-736.9,1051.9],[-743.3,1038.5],[-746.4,1031.9],[-749.6,1030.9],[-751.2,1028.3],[-755.16,1019.3],[-761.4,1005]];
walk('Caudill ascent',through);
walk('Caudill descent',through.toReversed());
const shops=places.filter(p=>p.door&&(p.type==='food'||p.b&&p.type==='party'));
assert.equal(shops.length,50);
assert.deepEqual(places.filter(p=>p.type==='food'&&!p.hall&&!p.door).map(p=>p.name),[]);
assert.equal(places.find(p=>p.b?.id==='w1189743047').type,'parking');
for(const p of shops){
  if(p.b){
    walk(p.name,[[p.x,p.z],[p.door.x,p.door.z]],true);
    continue;
  }
  const [u,v]=franklin.local(p.door.x,p.door.z),side=Math.sign(v);
  const at=crossings.reduce((a,b)=>Math.abs(a-u)<Math.abs(b-u)?a:b);
  const F=franklin.world;
  const lane=side*(p.name==='Lantern'?13:11.85);
  walk(p.name,[F(at,-lane),F(at,lane),F(u,lane),[p.door.x,p.door.z]],true);
}
const D=dial.world,W=westPortico.world,E=eastWing.world;
const F=franklin.world;
walk('Amber Alley',[F(193.15,-12),F(193.15,-24.5),F(194.18,-41.98),F(194.18,-49)]);
walk('Amber upper',[F(195.13,-12),F(195.13,-23.33),F(195.13,-12)]);
walk('Sundial',[D(33.8,-42),D(33.8,-28.1),D(24,-20.42),D(6,-5.12)]);
walk('Portico',[W(0,22),W(0,.96)]);
walk('East wing',[E(0,18),E(0,.88)]);
const R=rams.world;
walk('Chase pavilion',[R(26.2,-4.2),R(32.2,20.1),R(32.2,16.86),R(51.77,16.86)]);
walk('Chase Dining Hall',[R(32.2,20.1),R(34.85,16.84),R(54.08,16.84)],true);
const lobbyExit=doorAt.outside(places.find(p=>p.hall==='chase'),0,player.pos);
assert(free(lobbyExit.x,lobbyExit.z)&&Math.hypot(lobbyExit.x+296.45,lobbyExit.z-1420.51)<.06);
walk('Plaza to the bridge',[R(29,-9),R(29,12.4),R(31.8,19.7),R(31.75,31.2)]);
// The glass addition and its tables project beyond the mapped outline.
for(const [z,limit] of [[2.25,34],[6.16,32.6]]){
  player.go(...R(30,z));
  player.look(-.4226-Math.PI/2);
  for(let j=0;j<42;j++)player.update(.05);
  const [x]=rams.local(player.pos.x,player.pos.z);
  assert(x<=limit&&x>limit-1,'walked into Chase at '+[x,z]);
}
walk('Morrison bridge',[R(32.2,20),R(30.7,96.2)]);
walk('Stadium bridge',[R(-34.7,-83.4),R(-22.8,-65.45),R(0,-33.3)]);
walk('East bridge',[R(46.6,-97.7),R(46.2,-65.55),R(27.75,-65.55)]);
walk('Rams stairs',[R(65.6,-65.6),R(46.2,-65.6),R(27.75,-65.55)]);
walk('Rams descent',[R(27.75,-65.55),R(46.2,-65.6),R(65.6,-65.6)]);
const wilson=frame(-669.7,966,Math.atan2(8,17.8)).world;
walk('Wilson Library',[wilson(0,-11),wilson(0,4.88)],true);
walk('Cobb Residence Hall',[[-218.76,714.05],[-208.65,695.65]],true);
const davie=frame(-624.7,644.45,.448391323).world;
walk('Davie',[davie(7,4.1),davie(7,-1)]);
const davis=frame(-485.55,833.65,.442).world;
const arcade=[davis(-62,34.8),[-519.2,888.2],[-422.9,842.8],davis(60,35)];
walk('Davis eastbound',arcade);
walk('Davis westbound',arcade.toReversed());
walk('Davis Library',[[-547,868],davis(-44.38,3.6)],true);
const lab=frame(-767.2,1213.35,.0465).world;
const upperWalk=[lab(-30,2.8),[-770,1216.4],[-733,1214.9],[-733.9,1205.3],[-735.4,1171],[-733.2,1170.6]];
walk('Genome covered walk',upperWalk);
walk('Genome covered return',upperWalk.toReversed());
walk('Genome lecture stairs',[lab(-16,9.65),lab(-5.25,9.65),lab(-16,9.65)]);
walk('Genome lower doors',[lab(44,3.8),lab(35.41,3.8),lab(44,3.8)]);
assert.ok(Y(...lab(35.4,3.8))-Y(...lab(35.4,3.8),7.7)>3.2);
for(const [name,path] of [
  ['Carroll crossing',[[-883.7,905.8],[-866,897.1],[-865.5,893.9]]],
  ['Hospital link',[[-846.3,1708],[-843.8,1700.6]]],
  ['Medical link',[[-663.5,1400.3],[-658.1,1402],[-648.5,1402.8]]],
  ['Murphey east',[[-630.6,874.6],[-632.3,870.9],[-633.2,870.3],[-638.9,872.8],[-639.39,871.62]]],
  ['Joyner link',[[-355.1,780.8],[-356.5,781.5],[-358.1,782.4],[-360.1,783.0],[-367.9,785.5]]],
  ['Alexander door',[[-355.1,780.8],[-356.5,781.5],[-358.1,782.4],[-356.92,785.4]]],
  ['Winston link',[[-323.2,891.5],[-312.0,889.0],[-307.7,888.0],[-298.9,886.1]]],
]){
  walk(name,path);
  walk(name,path.toReversed());
}
const K=frame(-483.45,1276.8,-.435).world;
const westRoute=[K(-106.8,48.3),[-599.5,1267.5],[-598,1263.1],[-564.6,1193],K(-107.6,-54.2)];
walk('West concourse',westRoute);
walk('West concourse',westRoute.toReversed());
walk('Kenan Stadium',[K(-109.5,2.96),K(-104.55,2.96)],true);
const lawEntry=frame(47.4,1055.9,2.19).world;
const lawPaths=[
  ['East arcade',[[53.5,1153],[52.8,1150],[52.6,1149.2],[51.6,1145],[47.4,1127.2],[39.7,1094.8],[38.5,1089.4],[37.5,1085.4]]],
  ['Law south turn',[[61.2,1124.2],[50.2,1126.6],[47.4,1127.2],[46.1,1121.7]]],
  ['Law north turn',[[42.8,1094.8],[39.7,1094.8],[38.5,1089.4]]],
  ['Rotunda',[[18.6,1092.6],[21.6,1091.6],[26.5,1088.9],[30.5,1086.6]]],
  ['Law School',[lawEntry(0,9.3),lawEntry(0,-6.17)]],
];
for(const [name,path] of lawPaths){walk(name,path);walk(name,path.toReversed())}
const deckPaths=[
 ['West sidewalk',[[-43.2,876.1],[-40,891.3],[-15.7,992],[-14.9,995.7],[-14.9,995.9],[-14.3,998.2]]],
 ['East entrance',[[6.3,976.7],[10.6,975.7],[12.9,975.5],[14.3,975.8],[15.4,976.6]]],
 ['South crossing',[[-21.8,993.9],[-17.2,992.5],[-16.3,992.2],[-15.7,992],[-9.8,990.1],[-17.2,992.5],[-21.8,993.9]]],
 ['Steps',[[-21.8,993.9],[-16.3,992.2],[-15.7,993.9],[-19.7,994.9],[-19.3,996.8],[-14.9,995.9]]],
 ['South stairs',[[-18.9,1001.3],[-18.8,999.4],[-19.3,996.8],[-14.9,995.9]]],
];
for(const [label,pts] of deckPaths){walk(label,pts);walk(label,pts.toReversed())}
assert.ok(Y(-15.7,992)-Y(-15.7,992,9.25)>3);
const southWalk=[[-14.3,998.2],[-5,1006],[-5.7,1029.1]];
for(let i=0;i<=100;i++){
  const ground=Y(-14.3+.093*i,998.2+.078*i);
  assert(ground>11.97&&ground<12.6,'South sidewalk dropped to '+ground);
}
walk('South sidewalk',southWalk);
walk('South sidewalk return',southWalk.toReversed());
const garage=frame(-15,941,.2365).world;
const returnRamp=[[-20,49.66],[-6.4,49],[-6.2,52.4],[-5.9,55.6],[-4.3,58.6],[-1,60.9],[2.4,61.43],[5.8,60.6],[8.7,58.8],[11,55.9],[12.3,52.08],[12.3,42]].map(q=>garage(...q));
walk("Deck return ramp",returnRamp);walk("Deck descent",returnRamp.toReversed());
const dentalRoutes=[
  ['Dental arcade to Thurston',[[-1011.4,1498.4],[-1008.6,1504.6],[-1026.6,1550.4],[-1028.3,1554.8],[-1045.7,1597.6],[-1047.7,1603.5],[-1047.2,1606.3],[-1052.5,1618.9],[-1050.4,1622],[-1066.4,1660.4],[-1068.8,1662.2],[-1070.9,1667.3],[-1075.7,1679.7]]],
  ['Rosenau',[[-1009.1,1367.7],[-1030.1,1359.7],[-1048.4,1352.7]]],
  ['Koury west walk',[[-1011.4,1498.4],[-1032.5,1550.3],[-1033.4,1552.3],[-1035.3,1557.6],[-1035.8,1558.8]]],
  ['Manning Drive',[[-1046.51,1575.49],[-1033.4,1586.91],[-1023.24,1589.33]]]
];
for(const [label,points] of dentalRoutes){
  walk(label,points);
  walk(label,points.toReversed());
}
const manning=[-1038.27,1579.36];
assert.ok(Y(...manning)-Y(...manning,21)>5);
const dogwood=frame(-681.6,1693.3,-.10).world;
const switchback=[[5,3.76],[-2.55,3.76],[-2.55,-3.42],[-8.35,-3.42],[-8.35,3.9],[-5.8,3.9],[-5.8,0],[0,0],[.12,-6]].map(q=>dogwood(...q));
walk('Dogwood ascent',switchback);
walk('Dogwood descent',switchback.toReversed());
for(const id of [106487036,106487035,106486985]){
  const [[x,z],[u,v]]=toPts(data.details.lines.find(l=>l.id===id).p);
  const len=Math.hypot(x-u,z-v),dx=.83*(v-z)/len,dz=.83*(x-u)/len;
  const side=[[x+dx,z+dz],[u+dx,v+dz]];
  walk('Smith ascent '+id,side);
  walk('Smith descent '+id,side.toReversed());
}

// Sample each mapped flight on the line in both directions, independently of
// the controller tests above. No isolated jumps at a join or a small step.
const stairs=data.details.lines.filter(l=>l.k==='steps');
assert.equal(stairs.length,323);
assert.equal(stairs.filter(l=>l.n).length,216);
assert.equal(stairs.filter(l=>l.rail).length,179);
for(const line of stairs){
  if(line.id===45343837)continue; // Both actual turns at Dey are walked above.
  const pts=toPts(line.p);
  // Turn around at the landing just reached, including under a higher deck.
  // This stair begins underneath the parking deck.
  let y=Y(...pts[0],line.id===640654068?9.27:undefined);
  for(const path of [pts,pts.toReversed()]){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(x-u,z-v)/.08);
      for(let j=1;j<=n;j++){
        const h=Y(x+(u-x)*j/n,z+(v-z)*j/n,y);
        assert.ok(Math.abs(y-h)<.23,`Unexpected rise at steps ${line.id} from ${y} to ${h}`);
        y=h;
      }
    }
  }
}
const upper=Y(...chap(0,4)),lower=Y(...chap(0,12.4));
assert.ok(upper-lower>2&&upper-lower<2.65);
assert.ok(Math.abs(Y(...chap(0,7.34))-Y(...chap(0,8.74)))<.01);
const rail=frame(-942.9,931.1,.443);
const [x,z]=chap(1.1,6);
const hit={x,z,y:Y(x,z)};
walks.collide(hit,.35,...chap(.7,6));
assert.ok(rail.local(hit.x,hit.z)[0]<.8);
const bridge=R(31.5,53);
assert.equal(field.grassHeight(...R(-8.4,-14.6)),4.25,'Grass missing above the garage');
assert.equal(field.grassHeight(...bridge),null,'Grass on Morrison bridge');
assert.ok(Y(...bridge)>4.25&&Y(...bridge,-8)<-1);
const curb=(u,v)=>Y(...F(u,v))-field.baseHeight(...F(u,v));
assert.ok(curb(13.8,8.72)<.065&&curb(24,8.72)>.105);
const pit=frame(-548.4,929.8,.4398).world;
assert.ok(Math.abs(Y(...pit(0,11))-Y(...pit(0,0))-.79)<.03);
const theatre=frame(-217.3,553.2,.2054).world;
walk('Forest Theatre aisle',[theatre(0,37),theatre(0,0)]);
walk('Forest Theatre climb',[theatre(0,0),theatre(0,37)]);
// At a distance the terrain switches to a coarse mesh. It must still
// include the same edge vertices as a detailed neighboring block.
const {buildTerrain}=await import('./src/terrain.js');
const ground=buildTerrain(field,null);
ground.update({x:1e5,z:1e5},true);
let edges=0;
for(const tile of ground.children.slice(1)){
  if(tile.material.defines.PIT)continue;
  const g=tile.geometry,points=g.attributes.position,used=new Set(g.index.array);
  g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),z=points.getZ(i);
    if(x!==min.x&&z!==min.z&&x!==max.x&&z!==max.z)continue;
    assert(used.has(i),'Terrain seam at '+x+', '+z);
    edges++;
  }
}
assert(edges>30000);
console.log(edges,'terrain edge vertices preserved in the far view');
console.log(`${stairs.length} outdoor stair profiles, ${flights.length} modeled flights, ${shops.length} storefronts, covered walks, decks, curbs and rails passed.`);
