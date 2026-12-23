import { frame } from '../sitework.js';

// Raised pedestrian level and the classroom entrance below it. See Sciences.md.
export const genomeFrame=frame(-767.2,1213.35,.0465),plazaY=11.08;
const P=genomeFrame.world,Y=plazaY,lower=7.78,brick='#924937',stone='#c7c1b3';
export const plazaTrees=[[-20,15],[-11,16],[-7.8,24],[-16.7,27],[-24,22],[-21.8,32],[-9.7,33]].map(([u,v],i)=>[...P(u,v),0,.73+i%3*.09]);
export const groundRooms=[[-34,-29,-9,-5],[5,-33,28,-3],[4,9,32.8,34.2]];

export function genomePlaza({beam,post,surface,rail,barrier,land}){
  // The east walk runs UNDER the covered route across the plaza.
  const slab=(x,z,u,v,y,h=y)=>{
    const a=P((x+u)/2,z),b=P((x+u)/2,v),w=u-x;
    surface(a,b,w,y,h,{bridge:true,concrete:false});
    beam(a,b,y-.15,h-.15,w,.28,stone);
  };
  slab(-.38,-39.58,30.6,41,Y);
  slab(30.6,-40.89,36.4,-2,land(...P(33.7,-40.89))+.03,Y);
  slab(30.6,-2,36.4,41,Y);
  const north=land(...P(33.7,-40.89));
  rail(P(36.28,-40.87),P(36.28,-2),north,Y,true);
  rail(P(36.28,-2),P(36.28,41),Y,Y,true);
  rail(P(30.61,-39.6),P(30.61,-3.2),Y,Y,true);
  for(const [z,v] of [[-39.6,-2],[9,41]]){
    const a=P(36.15,z),b=P(36.15,v),s=z<0?north-.22:Y-.22;
    beam(a,b,s-2.4,Y-2.62,.45,4.8,brick);
    barrier(a,b,s-4.8,Y-4.8,4.7,.45);
  }
  for(const v of [-39.54,40.93]){
    beam(P(0,v),P(30.59,v),Y-2.35,Y-2.35,.4,4.28,brick);
    rail(P(.04,v),P(30.59,v),Y,Y,true);
  }
  rail(P(30.57,40.93),P(36.3,40.93),Y,Y,true);
  surface(P(41,3.71),P(38.32,3.71),7.43,land(...P(41,3.71)),lower,{n:4,concrete:true});
  surface(P(38.32,3.71),P(34.4,3.71),7.43,lower,lower,{concrete:true});
  beam(P(34.41,-2),P(34.41,9),lower-1.26,lower-1.26,.38,8.4,brick);
  barrier(P(34.83,-2),P(34.83,9),lower-.5,lower-.5,3.54,.22);
  for(const s of [-1,1]){
    const v=3.71+3.63*s;
    rail(P(41,v),P(38.32,v),land(...P(41,v)),lower);
    beam(P(36.38,v),P(37.64,v),lower-1.08,lower-1.08,2.12,2.11,brick);
  }
  // Recessed lecture hall stair. Keep the opening in terrain.js aligned.
  const v=9.65;
  surface(P(-4.64,v),P(-6.04,v),5.2,lower,lower,{cut:true,concrete:true});
  surface(P(-6.04,v),P(-13.05,v),5.2,lower,Y,{cut:true,n:20,concrete:true});
  for(const s of [-1,1]){
    const a=P(-13.05,v+2.6*s),b=P(-4.64,v+2.6*s);
    beam(a,b,Y-2.18,Y-2.18,.21,4.5,brick);
    rail(a,b,Y,Y,true);
    rail(P(-6.04,v+2.31*s),P(-13.05,v+2.31*s),lower,Y);
  }
  const a=P(-4.64,v-2.6),b=P(-4.64,v+2.6);
  beam(a,b,Y-1.98,Y-1.98,.28,4.08,brick);
  rail(a,b,Y,Y,true);
  barrier(a,b,lower-.35,lower-.35,4.6,.21);
  for(const [x,z,u,v] of groundRooms){
    for(const [a,b] of [[P(x,z),P(u,z)],[P(x,v),P(u,v)],[P(x,z),P(x,v)],[P(u,z),P(u,v)]]){
      barrier(a,b,Y-1.54,Y-1.54,6,.21);
    }
  }
  for(const [x,z] of [[-36,-4],[-22,-4],[-6,-4],[1.7,-31],[1.7,-17],[1.7,-3],[1.7,8.5],[1.7,21.5],[1.7,36.7],[17.8,36.7],[33.8,36.7],[30,7.9],[30,-4]]){
    const p=P(x,z);
    post(p,Y-.36,4.64,.9,stone);barrier(p,p,Y-.16,Y-.16,5,.9);
  }
  for(const [x,z] of plazaTrees){
    const a=[x,z],g=land(x,z);
    beam([x-1,z],[x+1,z],g-.047,g-.047,2,.16,'#49372e');
    barrier(a,a,g,g,3,.31);
  }
}
