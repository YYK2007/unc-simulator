// Both floors use the same local metre grid. +z points towards the Pit entrance.
// Positions are reconstructed from photos, not measured tenant boundaries.
import {rise,stair,navigation} from './indoor.mjs';
export {rise,stair};
export const bottom=[
  ['chicken','Chick-fil-A',-7.6,-10,0,'chicken chick fil a chickfila chifila chifilaa cfa waffle fries',['Chicken sandwich','Spicy chicken sandwich','Nuggets','Waffle fries']],
  ['bandidos',"Bandido’s",-3,-10,0,'bandidos burrito taco nachos',['Smothered burrito','Tacos','Nachos']],
  ['lafarm','La Farm Bakery',1.6,-10,0,'lafarm coffee bakery bread',['Grilled cheese','Croissant','Coffee']],
  ['scoop','The Scoop',6.2,-10,0,'ice cream dessert',['Waffle cone','Ice cream cup']],
  ['med','Mediterranean Deli',-11.6,7.8,1,'med deli hummus falafel',['Pita sandwich','Sampler plate']],
  ['zayka','Zayka Indian Grill',-11.6,3.2,1,'indian curry tikka',['Chicken tikka masala','Channa masala']],
  ['bento','Bento Sushi',-11.6,-1.4,1,'sushi ramen donburi',['Sushi roll','Ramen','Donburi']],
  ['alpaca','Alpaca Peruvian Chicken',-11.6,-6,1,'chicken peruvian',['Quarter chicken','Veggie plate']],
].map(([id,name,x,z,turn,alias,menu])=>({id,name,x,z,yaw:turn*Math.PI/2,alias,menu,floor:0}));

export const top=[
  ['pizza','Pizza',-1,4.6,1,['Pepperoni','Three cheese','Garden veggie']],
  ['bakery','Specialty Bakery',-1,.8,1,['Chocolate chip cookie','Brownie','Bagel']],
  ['kitchen','The Kitchen Table',-1,-3,1,['Roast chicken','Mac & cheese','Green beans']],
  ['grill','The Grill',-6.8,-3,-1,['Burger','Twister fries']],
  ['bowls','Burritos & Bowls',-6.8,.8,-1,['Burrito','Rice bowl','Poke bowl']],
  ['greens','Salad & Soup',-6.8,4.6,-1,['Salad','Stew','Tomato soup']],
  ['waffle','Waffle Bar',-7.6,-12,0,['Waffle','French toast']],
  ['pasta','Pasta Bar',-3,-12,0,['Pasta','Tortellini']],
  ['plant','Plant Forward',1.6,-12,0,['Veggie plate','Veggie wrap']],
].map(([id,name,x,z,turn,menu])=>({id,name,x,z,yaw:turn*Math.PI/2,menu,floor:1}));

export const stations=[...bottom,...top];
export const levelName=['Bottom of Lenoir','Top of Lenoir'];
export const extras=[
  {id:'grab',name:'Grab & Go',floor:0,x:-3.9,z:-.96,yaw:0,menu:['Fruit cup','Sandwich','Salad']},
  {id:'soda',name:'Bakery & Fountain Drinks',floor:0,x:11.7,z:-12.4,yaw:0,menu:['Fountain drink','Cookie']},
  {id:'fruit',name:'Fresh fruit',floor:1,x:-4.06,z:7.54,yaw:0,menu:['Apple','Orange','Banana']},
  {id:'drinks',name:'Beverages',floor:1,x:9.4,z:-12.4,yaw:0,menu:['Fountain drink','Iced tea','Water']},
];
export const counters=[...stations,...extras];
// Based on the 2026–27 CDS PLUS Swipes sheet. Flex is always an in-game choice.
export function plusSwipe(s,dish,combo=false){
  if(s.id==='chicken')return combo&&dish!=='Waffle fries';
  return bottom.includes(s)&&!['Sushi roll','Nachos','Croissant','Coffee'].includes(dish);
}
export const checkout={x:-4.3,z:6.8,floor:0,yaw:Math.PI,id:'checkout',name:'Self-checkout'};
export const foyer={x:stair.mid,z:14.49,floor:0,yaw:0,pitch:.046};
export const entry=[
  {x:-6.89,z:-3.64,floor:0,yaw:-.395,pitch:-.039},
  {x:9.74,z:3.41,floor:1,yaw:.144,pitch:-.043}
];
export const exits=[
  {x:3.42,z:15.28,yaw:0,floor:0,half:2.08,gate:'pit',name:'The Pit'},
  {x:-10.16,z:15.28,yaw:0,floor:1,half:1.09},
  {x:12.99,z:15.28,yaw:0,floor:0,half:1.04,gate:'side',name:'Side doors',
    entry:{x:12.99,z:14.06,floor:0,yaw:1.17,pitch:-.04}}
];
export const returns=[
  {x:-9.2,z:10.42,yaw:0,floor:0,bins:true},
  {x:-14.93,z:11.79,yaw:Math.PI/2,floor:1}
];
export const tables=[[],[]],walls=[[],[]];
function obstacle(f,x,z,w,d){
  // Includes 24 cm clearance for the camera.
  walls[f].push([x-w/2-.24,z-d/2-.24,x+w/2+.24,z+d/2+.24]);
}
function table(f,x,z,count,round=false){
  const width=count*1.33;
  tables[f].push({x,z,count,width,round});
  obstacle(f,x,z,width,1.68);
}
for(let i=0;i<6;i++)table(1,9.29,.22-i*2.05,5);
for(let i=0;i<4;i++)table(1,10.42,5.38+i*2.42,4,i>1);
for(let i=0;i<5;i++)table(1,-6.36+i*2.93,13.18,1,true);
for(let i=0;i<4;i++)table(1,-13.44,-7.88+i*4.9,1,true);
for(let i=0;i<7;i++)table(0,11.54,-8.1+i*3.38,3,i%2===1);
for(let i=0;i<2;i++)table(0,8.02,6+i*4,1);
for(let i=0;i<3;i++)table(0,-10.45+i*3.72,13.25,2);
for(const f of [0,1]){
  obstacle(f,11.1,-13.45,9.5,2.1); // fountains
  obstacle(f,-.4,13.2,.45,.45);
  obstacle(f,5.19,-5.1,.48,.48);
}
obstacle(1,-3.9,.8,5.8,12);
obstacle(1,-4.06,7.17,2.98,.74);
obstacle(1,-3,-13.2,13.8,2.4);
obstacle(1,5.66,6.1,.92,7.92); // rail seating
obstacle(1,-10.7,9.44,2.4,2.2);
obstacle(1,-15.22,11.79,.78,1.56);
obstacle(0,-13.7,.9,4.2,18.4);
obstacle(0,-.7,-12.2,18.4,4.4);
obstacle(0,-3.9,-2.1,4,2.31); // grab and go
obstacle(0,-4.3,7.18,4.5,.78);
obstacle(0,-9.2,10.03,2.8,.7);
obstacle(0,-1.6,10.6,.48,.48);

// Keep a four-person table open on each floor, even at the lunch rush.
export const seats=[tables[0][2],tables[1][0]].map((t,floor)=>{
  const end=t.x-t.width/2;
  return [0,1,2,3].map(i=>{
    const facing=i%2?-1:1,z=t.z+facing*.66,yaw=i%2?Math.PI:0;
    return {floor,x:end+(i<2?.33:1),z,facing,yaw,aisle:{x:end-.54,z,floor,yaw,pitch:-.28}};
  });
});
export const queues=[
  [[-8.93,-9.12],[-8.85,-8.32],[-8.56,-7.42],[-8.98,-6.61],[-8.69,-5.73],
    [-4.15,-9.1],[-4.31,-8.32],[3.06,-8.94],[3.16,-8.12],[7.64,-8.94],
    [-10.66,-2.82],[-9.69,-2.91],[-10.53,4.44],[-9.69,4.57],[-8.82,4.14],
    [-10.33,6.44],[-9.36,6.38],[-5.83,5.98],[-2.77,5.64],[10.34,-11.62]],
  [[.05,-4.25],[.06,-.42],[-.07,5.94],[-7.84,3.34],[-8.66,3.51],[-7.76,-.65],
    [-7.73,-4.34],[-6.33,-11.16],[-6.17,-10.24],[-4.13,-10.94],[.32,-11.05],
    [7.39,-11.42],[13.53,-11.49],[-9.21,9.84],[-11.49,11.17],[.56,12.08]]
].map((row,floor)=>row.map(([x,z])=>{
  const nearby=[...stations,...extras,checkout].filter(s=>s.floor===floor);
  nearby.sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z));
  const {x:u,z:v}=nearby[0];
  obstacle(floor,x,z,.34,.3);
  return {x,z,yaw:Math.atan2(u-x,v-z)};
}));

export function approach(s,gap=1.28){
  return {x:s.x+Math.sin(s.yaw)*gap,z:s.z+Math.cos(s.yaw)*gap,floor:s.floor,yaw:s.yaw,pitch:-.16};
}
export function pickup(s){
  const main=bottom.includes(s);
  const gap=s.id==='bojangles'||s.id==='draft'?3.3:s.id==='drinks'?1.24:s.id==='alpaca'?2.31:main?2.49:s.id==='grab'?1.59:2.05;
  return {...approach(s,gap),pitch:main?.118:s.id==='grab'?-.18:s.id==='drinks'?-.035:.013};
}
export const {height,move,clear,pathTo,inSteps}=navigation(walls);
