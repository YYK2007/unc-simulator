// Parking alongside Hooker Fields. The lower west walk crosses beneath the
// upper sidewalk and ends beside the ramp. See research/Decks.md.
import {frame} from '../sitework.js';

const deck=frame(-15,941,.2365),P=deck.world;
const y=12.56,stone='#c7c3b9',brick='#955540';

export const governmentBays=[];
for(const [x,sign,start,end] of [[-8.71,1,-43,45],[1.8,1,-38,40],[7.39,-1,-44,41]]){
  for(let v=start;v<end;v+=3.15){
    const [X,Z]=P(x,v);
    governmentBays.push({x:X,z:Z,yaw:.2365+sign*Math.PI/3});
  }
}

export function governmentDeck({surface,rampPanel,barrier,beam,rail,land}){
  function slab(a,b,w,h=y){
    surface(a,b,w,y,h,{bridge:true});
    beam(a,b,y-.16,h-.16,w,.302,stone);
  }
  slab(P(.88,-53.8),P(.88,52.09),30.06);
  slab(P(-12.7,-53.8),P(-12.7,-58),2.9,land(...P(-12.7,-58))+.024);
  slab(P(-11.63,52.08),P(-11.63,55.8),3.22);
  slab(P(-11.63,55.8),P(-11.63,59.8),3.22,land(...P(-11.63,59.8))+.02);
  surface(P(15.89,39.68),P(19.67,39.68),2.77,y,land(...P(19.67,39.68))+.02,{concrete:true});
  // The upper parking rows are angled. Keep the walk on the west side clear.
  for(const {x,z,yaw} of governmentBays){
    const at=frame(x,z,yaw).world;
    beam(at(1.37,-2.38),at(1.37,2.38),y+.013,y+.013,.087,.017,'#fffbee');
  }
  for(const [x,v,u,t] of [[-14,-53,-14,51.8],[15.72,-17.8,15.72,37.91],[15.72,41.35,15.72,51.92],
      [-13.24,51.95,-14,51.95],[-11.04,-53.6,-5.14,-53.6],[3.36,-53.6,15.83,-53.6]]){
    const a=P(x,v),b=P(u,t);
    beam(a,b,y+.29,y+.29,.35,.58,stone);
    rail(a,b,y,y);
  }
  // Sloped vehicle return connecting the two levels.
  const curve=[[-6.4,49],[-6.2,52.4],[-5.9,55.6],[-4.3,58.6],[-1,60.9],[2.4,61.43],
    [5.8,60.6],[8.7,58.8],[11,55.9],[12.3,52.08]];
  const sides=curve.map(([u,v],i)=>{
    const [a,b]=curve[Math.max(0,i-1)],[c,d]=curve[Math.min(curve.length-1,i+1)];
    const angle=i===curve.length-1?Math.PI:Math.atan2(c-a,d-b);
    return [-1,1].map(s=>P(u+2.61*s*Math.cos(angle),v-2.61*s*Math.sin(angle)));
  });
  const h=t=>9.3+(y-9.3)*t/(curve.length-1);
  for(let i=1;i<curve.length;i++){
    const [a,b]=sides[i-1],[c,d]=sides[i];
    rampPanel(a,b,d,c,h(i-1),h(i));
    for(const [p,q] of [[a,c],[b,d]]){
      if(i===1)continue; // opening from the lower court
      beam(p,q,h(i-1)-1.23,h(i)-1.23,.27,3.61,stone);
      beam(p,q,h(i-1)+.58,h(i)+.58,.34,.09,'#edeade');
      barrier(p,q,h(i-1)-1.13,h(i)-1.13,1.76,.29);
    }
  }
  beam(P(-10.3,52),P(9.69,52),y+.39,y+.39,.29,.82,stone);
  barrier(P(-10.3,52),P(9.69,52),y,y,.82,.29);
  // Western retaining edge and lower covered court.
  for(let v=-51.8;v<47;v+=6.25){
    const a=P(-13.86,v),b=P(-13.86,v+5.58);
    beam(a,b,9.15,9.15,.31,1.12,brick);
    beam(a,b,11.88,11.88,.38,1.29,stone);
    if(v<18)beam(a,b,10.46,10.46,.21,1.65,'#333139');
    beam(a,P(-13.86,v-.67),10.26,10.26,.56,4.33,stone);
  }
  const wall=(x,z,u,v)=>{
    const a=P(x,z),b=P(u,v);
    beam(a,b,10.74,10.74,.43,3.15,brick);
    barrier(a,b,9.1,9.1,3,.43);
  };
  wall(-14,22,12,22);
  wall(12,22,12,51.85);
  wall(-3.76,51.9,12,51.9);
  wall(-10.3,51.89,-8.86,51.89);
  surface(P(-.93,21.89),P(-.93,52),26.14,9.29,9.29,{concrete:true});
  for(let z=23;z<51;z+=6.24){
    beam(P(-14,z),P(12,z),11.99,11.99,.54,.46,stone);
    for(const x of [-8.8,1,10.5]){
      const a=P(x,z);
      beam(a,P(x,z+.61),10.65,10.65,.5,3.05,stone);
      barrier(a,P(x,z+.61),9.17,9.17,3,.52);
      beam(P(x+1.97,z),P(x+3.35,z),11.68,11.68,.31,.13,'#fff7d5');
    }
  }
  barrier(P(-13.86,-53),P(-13.86,47.87),8.59,8.59,3.53,.42);
  beam(P(-14.05,47.65),P(-5,47.65),10.16,10.16,.48,4.21,brick);
  barrier(P(-14.05,47.65),P(-5,47.65),8.5,8.5,3.6,.48);
  surface(P(-18.89,49.5),P(-6.4,49.5),2.62,9.26,9.3,{concrete:true});
  // A common landing reached from below, from the south, or from the roof.
  const mid=10.74;
  function flight(a,b,lo,hi,n,w=1.54){
    surface(a,b,w,lo,hi,{n,concrete:true});
    beam(a,b,lo-.41,hi-.41,w,.79,stone);
  }
  surface(P(-13.12,50.7),P(-13.12,52.09),1.88,9.27,9.27,{concrete:true});
  flight(P(-13.36,51.28),P(-16.53,51.28),9.27,mid,8);
  surface(P(-17.25,50.49),P(-17.25,53.95),1.55,mid,mid,{concrete:true});
  beam(P(-17.25,50.49),P(-17.25,53.95),mid-.81,mid-.81,1.55,1.61,stone);
  flight(P(-17.92,57.71),P(-17.25,53.94),9.58,mid,7);
  flight(P(-16.51,53.32),P(-13.21,53.39),mid,y,11);
  for(const v of [52.39,54.17])rail(P(-16.48,v),P(-13.29,v),mid,y);
}
