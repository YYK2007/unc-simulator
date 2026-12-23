import {navigation} from './indoor.mjs';
// Single-level Chase game layout. Positions are inferred, menus are samples.
import {counters as dining} from './lenoir.mjs';

export const levelName=['Chase Dining Hall'];
export const entry=[{x:.4,z:13.4,floor:0,yaw:-.08,pitch:-.015}];
export const exits=[
  {x:0,z:15.28,yaw:0,floor:0,half:1.96,gate:'plaza',name:'Rams Head Plaza'},
  {x:11.74,z:15.28,yaw:0,floor:0,half:.94,gate:'bridge',name:'Morrison bridge',
    entry:{x:11.74,z:14.03,floor:0,yaw:.07,pitch:-.03}},
  {x:-15.28,z:10.65,yaw:-Math.PI/2,floor:0,half:.94,gate:'drive',name:'Lower drive',
    entry:{x:-14.04,z:10.65,floor:0,yaw:-1.17,pitch:-.04}}
];
export const returns=[{x:2.43,z:15.09,yaw:Math.PI,floor:0}];
export const tables=[[]],walls=[[]];
function obstacle(x,z,w,d){
  walls[0].push([x-w/2-.24,z-d/2-.24,x+w/2+.24,z+d/2+.24]);
}
export const counters=[
  ['grill',-10.5,-11.1,0,'The Griddle'],
  ['kitchen',-6.3,-11.1,0],['pizza',-2.1,-11.1,0],
  ['pasta',2.1,-11.1,0,'Pasta'],['plant',6.3,-11.1,0,'Vegan Plant Forward'],
  ['waffle',10.5,-11.1,0],
  ['grab',-12.6,-5.1,1,'Deli'],['drinks',-12.6,-.9,1],
  ['scoop',-12.6,3.3,1,'Ice Cream'],
  ['greens',-3.9,-1.55,0,'Salad & Soups'],['fruit',.3,-1.55,0],
  ['bakery',4.5,-1.55,0,'Bakery'],
].map(([id,x,z,turn,name])=>{
  const original=dining.find(item=>item.id===id);
  return {id,x,z,yaw:turn*Math.PI/2,floor:0,name:name||original.name,menu:original.menu};
});
obstacle(-1.62,11.79,.63,.88);
obstacle(2.43,15.33,1.56,.75);
obstacle(0,-12.75,25.2,3.3);
obstacle(-14.2,-.9,3.2,12.6);
obstacle(.3,-3.03,12.6,2.96);
for(const z of [-1.8,7])obstacle(7.67,z,.19,5.9);
function table(x,z,count=1,round=false){
  const width=count*1.33;
  tables[0].push({x,z,count,width,round});
  obstacle(x,z,width,1.68);
}
for(let i=0;i<8;i++){
  const z=12.1-i*2.53;
  table(9.79,z);table(14.3,z);
}
for(let i=0;i<4;i++)table(-10,6.19+2.35*i,3);
for(let i=0;i<3;i++){
  table(-4.51,6.2+i*3.22,1,true);
  table(4.39,6.21+i*3.22,1,true);
}
const t=tables[0][0];
export const seats=[[0,1,2,3].map(i=>{
  const facing=i%2?-1:1,z=t.z+facing*.66,yaw=i%2?Math.PI:0;
  return {floor:0,x:t.x+(i<2?-.33:.33),z,facing,yaw,
    aisle:{x:t.x-1.23,z,floor:0,yaw,pitch:-.28}};
})];
export const queues=[[
  [-11.86,-10.03],[-11.75,-9.1],[-7.61,-10.13],[-3.52,-10.1],[-3.62,-9.24],[-3.54,-8.43],
  [3.54,-10.08],[7.81,-10.05],[11.9,-10.17],[-11.65,-6.33],[-11.71,-2.24],
  [-11.68,4.53],[-5.29,-.6],[1.67,-.53],[5.82,-.51],[5.93,.39],
].map(([x,z])=>{
  const distance=s=>Math.hypot(x-s.x,z-s.z);
  const next=counters.reduce((a,b)=>distance(a)<distance(b)?a:b);
  obstacle(x,z,.34,.3);
  return {x,z,yaw:Math.atan2(next.x-x,next.z-z)};
})];

export const {height,move,clear,pathTo,inSteps}=navigation(walls);
