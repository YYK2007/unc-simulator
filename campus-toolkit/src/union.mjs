import {navigation} from './indoor.mjs';
// A compressed two-floor version of the Carolina Union. South Road is +z.
export const entry=[
  {floor:0,x:-3.8,z:14.55,yaw:.705,pitch:.014},
  {floor:1,x:-14.31,z:.34,yaw:-.736,pitch:.104},
];
export const exits=[
  {x:-3.8,z:15.28,yaw:0,floor:0,half:1.35},
  {x:-15.3,z:.34,yaw:-Math.PI/2,floor:1,half:1.35}
];
export const returns=[
  {x:-.68,z:15.09,yaw:Math.PI,floor:0},
  {x:-15.12,z:3.55,yaw:Math.PI/2,floor:1}
];
export const levelName=['Dining Lounge & Underground','West Lounge & Gallery'];
export const counters=[
  {id:'bojangles',name:'Bojangles',x:-12.6,z:4.6,yaw:Math.PI/2,floor:0,
    menu:['Cajun filet biscuit','Chicken Supremes','Seasoned fries','Bo-Berry biscuit','Iced tea']},
  {id:'draft',name:'First Draft Deli',x:-8.2,z:-11.4,yaw:0,floor:1,
    menu:['The Headliner','The Editorial','The Independent','Bagel','Coffee']},
];
export const stops=[
  {id:'welcome',name:'Welcome Desk',floor:1,x:11.8,z:-1.5,yaw:-Math.PI/2},
  {id:'gallery',name:'Union Art Gallery',floor:1,x:6.8,z:-14.12,yaw:0},
  {id:'underground',name:'The Underground',floor:0,x:-4.2,z:-9.6,yaw:0},
];
export const walls=[[],[]],tables=[[],[]];
function obstacle(f,x,z,w,d){
  walls[f].push([x-w/2-.24,z-d/2-.24,x+w/2+.24,z+d/2+.24]);
}
function table(f,x,z){
  tables[f].push({x,z,count:1,width:1.33,round:false});
  obstacle(f,x,z,1.33,1.68);
}
for(const f of [0,1]){
  for(let i=0;i<5;i++){
    table(f,9.13,11.6-i*2.89);
    table(f,13.5,13.67-i*2.79);
  }
  for(let i=0;i<3;i++)table(f,-6.91+i*3.12,10.57);
}
for(const [x,z] of [[-4.41,1.41],[-1.09,1.41],[-4.41,5.63],[-1.09,5.63]])table(0,x,z);
for(const [x,z] of [[-6.5,-3.15],[-3.25,-3.15],[.21,-3.15],[-7.8,6.2],[-4.3,6.2]])table(1,x,z);
obstacle(0,-.68,15.33,1.56,.75);
obstacle(1,-15.35,3.55,.75,1.56);
obstacle(0,-14.2,4.6,3.2,10.9);
obstacle(0,-4.2,-12,4.95,4.8);
obstacle(0,-10.83,-8.37,3.01,1.76);
obstacle(0,2.16,-8.3,2.8,1.64);
obstacle(0,11.38,-12.47,6.55,1.46);
obstacle(1,-8.2,-12.9,12.32,3.02);
obstacle(1,13.8,-1.5,4.35,4.84);
export const sofas=[[-12,4.28,1],[-12,8.77,-1],[-12,-3.33,-1],[-12,-7.16,1],[6.38,-7.08,-1]];
for(const [x,z] of sofas)obstacle(1,x,z,3.15,1.12);
for(const floor of [0,1]){
  for(const x of [-1.18,6.92])obstacle(floor,x,-6.13,.51,.51);
  for(const z of [2.94,10.14])obstacle(floor,15.25,z,.67,.67);
}
export const queues=[
  [[-11.67,2.56],[-10.96,2.74],[-10.25,2.38],[-9.55,2.81],[-8.87,2.64],[-11.21,7.86],[-10.38,7.58]],
  [[-11.91,-10.21],[-11.58,-9.43],[-10.64,-9.28],[-10.36,-8.55],[-4.71,-10.43],[-4.55,-9.59]],
].map((line,f)=>line.map(([x,z])=>{
  obstacle(f,x,z,.34,.3);
  return {x,z,yaw:Math.atan2(counters[f].x-x,counters[f].z-z)};
}));
export const seats=tables.map(([table],floor)=>[0,1,2,3].map(i=>{
  const facing=i%2?-1:1,yaw=i%2?Math.PI:0,z=table.z+.66*facing;
  return {x:table.x+(i<2?-.33:.33),z,yaw,floor,facing,aisle:{x:table.x-1.23,z,yaw,floor,pitch:-.28}};
}));

export const {height,move,clear,pathTo,inSteps}=navigation(walls);
