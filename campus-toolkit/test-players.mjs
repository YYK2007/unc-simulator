import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {choices,looks,outfit} from './src/outfit.mjs';
import {majors} from './src/studyGroup.js';
import {roadEdges} from './src/roadEdges.js';
import data from './data/unc.json' with {type:'json'};

registerHooks({resolve(spec,context,next){
  const file={'three':'three.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'}[spec];
  return file?{url:new URL('./lib/'+file,import.meta.url).href,shortCircuit:true}:next(spec,context);
}});
const {character,pose,disposeAvatar}=await import('./src/style.js');
const {Box3}=await import('three');
assert.deepEqual(outfit([4,3,4,2,7]).slice(0,5),[4,3,4,2,7]);
assert.deepEqual(outfit([99,-1,{},null,20]),outfit([]));
for(const [name,styles] of Object.entries(looks)){
  const [a,b,c,d,e,f,g]=styles;
  const look=[a,b,c,d,7,e,f,g,2];
  assert.deepEqual(outfit(look),look,name);
}
for(const [i,[label,options]] of choices.entries()){
  const bounds=[];
  for(let j=0;j<options.length;j++){
    const values=outfit([]);values[i]=j;
    const rig=character(values);
    assert.equal(rig.children.length,5);
    for(const stride of [-1,0,1]){
      pose(rig,stride,false,.25);
      const b=new Box3().setFromObject(rig,true);
      assert(b.min.y>-.09&&b.max.y>1.72&&b.max.y<1.9,label+' '+j);
      assert(b.max.x<.42&&b.min.x>-.42);
    }
    pose(rig,0,false);
    bounds.push(rig.children[1].geometry.attributes.position.count);
    disposeAvatar(rig);
  }
  if(label==='Bottoms')assert(bounds[2]!==bounds[0]);
}
for(const card of Object.values(majors)){
  assert.equal(card.length,2);
  for(const [prompt,...options] of card){
    assert(prompt.length>12);assert.equal(options.length,2);
    const [a,b]=options;
    assert(a[0]!==b[0]&&a[1]!==b[1]&&a[1].length>8&&b[1].length>8);
  }
}
console.log('Wardrobe presets, saved outfits, walking poses and',Object.keys(majors).length,'majors passed.');

const road={k:'road',p:[-40,0,40,0],w:8,name:'Test road'};
const walk={k:'path',p:[0,-15,0,15],w:2.6,walk:true};
const crossing=roadEdges([road,walk]);
assert.deepEqual(crossing.crossings[0].p,[0,-4,0,4]);
assert.equal(crossing.sidewalk([0,-1],[0,1],2),undefined);
assert.equal(crossing.sidewalk([0,-6],[0,-4.2],2).end<.2,true);
const strip=crossing.sidewalk([0,4.9],[1,4.9],2.6);
assert(4.9+strip.left>4.05&&strip.right===1.3);
const stripes=crossing.markings(road);
assert(stripes.length===2&&stripes[0].at(-2)<-1.3&&stripes[1][0]>1.3);
for(const alternative of [{...walk,id:1},{...walk,cross:'zebra'},{...walk,cross:'none'},{...walk,p:[-5,4,5,4]}]){
  assert.equal(roadEdges([road,alternative]).crossings.length,0);
}
assert.equal(roadEdges([road,walk,{...walk}]).crossings.length,1);
const {crossings}=roadEdges(data.paths);
const marked=data.paths.filter(p=>p.cross&&p.cross!=='none');
for(const p of marked){
  assert(p.marks.length>0);
  for(const [x,z,u,v] of p.marks)assert(Math.hypot(x-u,z-v)>1.3);
}
const corner=marked.find(p=>p.p[0]===-1231.2&&p.p[2]===-1237.5);
assert.equal(corner.marks.length,2,'The turn at Rosemary needs two separate crossing legs');
const curved=marked.find(p=>p.p[0]===44.9&&p.p[2]===46.4);
assert(curved.marks[0][1]>837.6,'South Road stripes reach the actual path');
const {franklin,streetParking,downtownTrees,crossings:downtown}=await import('./src/downtownRoad.js');
const trees=downtownTrees(data.trees);
assert(trees.length>65);
assert.deepEqual(downtownTrees([]),[]);
for(const [x,z] of trees){
  const [u,v]=franklin.local(x,z);
  assert(Math.abs(v)>9&&Math.abs(v)<11.3);
  assert(downtown.every(mark=>Math.abs(u-mark)>2.4),'Tree blocking a Franklin crossing');
}
for(const car of streetParking){
  const [u]=franklin.local(car.x,car.z);
  assert(downtown.every(x=>Math.abs(u-x)>4.9),'Car parked on Franklin crossing');
}
for(const [name,x,z,count] of [
  ['Stone Center',-665.18,1084.53,1],['Cobb',-183.3,762.8,1],
  ['Manning footbridge',-684.92,1715.2,0],['Kenan Drive',-142.2,1950.6,1],['Parking aisle',-516.1,1467.4,1]
]){
  const matches=crossings.filter(({p})=>Math.hypot((p[0]+p[2])/2-x,(p[1]+p[3])/2-z)<3.5);
  assert.equal(matches.length,count,name);
}
console.log(marked.length,'mapped and',crossings.length,'inferred crossings. Curb cuts, parking, paint limits and bridge separation passed.');
