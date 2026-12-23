// Granville's separate dining plan. Four serving lines, two islands and
// a deli. The marketplace layout is a game interpretation, see research/Agora.md.
import {navigation} from './indoor.mjs';
import {counters as dining} from './lenoir.mjs';

export const levelName=['The Agora · Granville'];
export const entry=[{x:0,z:14.03,floor:0,yaw:0,pitch:-.04}];
export const exits=[{x:0,z:15.28,yaw:0,floor:0,half:1.29}];
export const returns=[{x:-3.15,z:15.09,yaw:Math.PI,floor:0}];
export const counters=[
  ['pizza','Fireside',-8.1,-10.75,0],['bowls','Cocina',-2.7,-10.75,0],
  ['kitchen','Kitchen',2.7,-10.75,0],['plant','Fusion',8.1,-10.75,0],
  ['grab','Metro Deli',-12.69,-4.7,1],['greens','Salad bar',-4.57,.31,0],
  ['bakery','Encore',4.57,.31,0],['drinks','Drinks',12.69,-4.7,-1],
].map(([id,name,x,z,r])=>({
  id,name,x,z,yaw:r*Math.PI/2,floor:0,menu:dining.find(s=>s.id===id).menu
}));
export const columns=[[-10.57,2.94],[10.57,2.94],[-3.64,4.25],[3.64,4.25]];
export const tables=[[]],seats=[[]];
const walls=[[]];
function block(x,z,w,d){
  walls[0].push([x-w/2-.24,z-d/2-.24,x+w/2+.24,z+d/2+.24]);
}
block(0,-12.57,21.61,3.64);
block(-1.51,11.79,.62,.88);
block(-3.15,15.33,1.56,.75);
for(const s of [-1,1]){
  block(s*14.34,-4.7,3.3,4.75);
  block(s*4.57,-.69,5,2);
}
for(const [x,z] of columns)block(x,z,.79,.79);
for(const s of [-1,1]){
  for(const x of [4.81,9.46,13.66])for(const z of [6.52,9.98,13.31]){
    const count=x===9.46?2:1,width=count*1.33;
    tables[0].push({x:s*x,z,count,width,round:x===4.81});
    block(s*x,z,width,1.68);
  }
}
const t=tables[0][0];
for(const a of [-1,1])for(const b of [-1,1])seats[0].push({floor:0,x:t.x+.4*a,z:t.z+.618*b});
export const queues=[[]];
for(const [i,p] of counters.entries()){
  const dx=Math.cos(p.yaw),dz=-Math.sin(p.yaw);
  for(let j=0;j<(i===1||i===6?2:1);j++){
    const x=p.x+1.45*dx-(j+.91)*dz,z=p.z+1.45*dz+(j+.91)*dx;
    queues[0].push({x,z,yaw:p.yaw+Math.PI+.29});
    block(x,z,.34,.3);
  }
}
export const {height,move,clear,pathTo,inSteps}=navigation(walls);

