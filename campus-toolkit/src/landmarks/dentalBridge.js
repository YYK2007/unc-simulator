// The dental porch and the landscaped east edge of Thurston-Bowles meet
// above Manning Drive. Geometry and references in research/Health.md.
import {edge,frame} from '../sitework.js';

export const dental=frame(-1026.6,1550.4,-.374),terrace=frame(-1050.4,1622,-.396);
export const rosenau=frame(-1030.1,1359.7,-.365);
const concrete='#d0c7b8',brick='#a15241';
const K=dental.world,T=terrace.world,Y=26.68,S=27.42;
export const terraceTrees=[4.6,10.6,16.6,22.6,28.6,34.6,40.6,46.6].map((v,i)=>[...T(2.11,v),0,.43+i%3*.037]);
export function medicalPorch(id,x,z){
  if(id==='r19003078'){
    const [u,v]=dental.local(x,z);
    return u<2.09&&v> -49.84&&v<1.6;
  }
  if(id==='w526344951'){
    const [u,v]=terrace.local(x,z);
    return u>(v<2.47?-7.07:-3.13)&&v<50.92&&v> -25.4;
  }
  if(id==='r324642'){
    const [u,v]=rosenau.local(x,z);
    return u<.21&&u> -18.41&&Math.abs(v)<1.94;
  }
  return false;
}

export function dentalWalk({land,surface,barrier,rail,beam,post}){
  // The covered walk is on a masonry terrace, parallel to a lower path.
  function platform(a,b,w,lo,hi,depth,stone=false){
    surface(a,b,w,lo,hi,{concrete:stone});
    beam(a,b,lo-depth/2-.012,hi-depth/2-.012,w,depth,brick);
  }
  platform(K(-.29,-49.21),K(-.29,4.71),5.66,26.53,Y,5.94);
  for(let i=0;i<=7;i++){
    const a=K(-3.35,-1.86-i*6.479);
    barrier(a,a,21,21,11,1.28);
  }
  // The separate walk down the bank leads to the street-level crossing.
  const west=K(-5.5,2.1),north=K(-4.8,-54);
  const {at:W}=edge(west,north);
  const low=land(...west)+.058,high=land(...north)+.022;
  const side=(i,d=0)=>W(i/12,d),grade=p=>land(...p)+.04;
  for(let i=0;i<12;i++){
    const a=side(i),b=side(i+1);
    surface(a,b,2.37,i?grade(a):low,i===11?high:grade(b),{concrete:true});
    if(i<3)rail(side(i,-1.09),side(i+1,-1.09),grade(a),grade(b));
  }
  const {at}=edge(K(0,4.66),T(-5.1,-24.24));
  const y=t=>Y+(S-Y)*t+1.26*Math.sin(t*Math.PI);
  for(let i=0;i<16;i++){
    const a=i/16,b=(i+1)/16;
    const p=at(a),q=at(b),lo=y(a),hi=y(b);
    surface(p,q,3.54,lo,hi,{bridge:true,concrete:false});
    beam(p,q,lo-.25,hi-.25,3.59,.48,concrete);
    for(const s of [-1,1]){
      const v=at(a,s*1.73),w=at(b,s*1.73);
      beam(v,w,lo+.23,hi+.23,.33,1.49,concrete);
      beam(v,w,lo+1.03,hi+1.03,.38,.13,'#e3dbc8');
      barrier(v,w,lo,hi,1.09,.33);
    }
  }
  for(const t of [.21,.837]){
    const p=at(t);
    post(p,land(...p)-.44,y(t)-land(...p),1.43,concrete);
    barrier(p,p,land(...p)-.53,land(...p)-.53,y(t)-land(...p),1.43);
  }
  // The outdoor terrace was included in the one-storey building footprint.
  platform(T(-2.68,-24.52),T(-2.68,2.46),9.39,S,S,6.31);
  platform(T(.03,2.45),T(.03,49.9),7.11,S,S,6.31);
  platform(T(-1.3,49.89),T(-1.3,56.21),3.36,S,land(...T(-1.3,56.21))+.04,1.18);
  for(const [x,a,b] of [[-7.27,-24.31,2.2],[-3.37,2.2,47.04],[1.93,-24.29,2.3],[3.48,2.3,48.9]]){
    const p=T(x,a),q=T(x,b);
    if(x>0){
      beam(p,q,S+.29,S+.29,.42,.63,brick);
      beam(p,q,S+.64,S+.64,.49,.081,concrete);
      rail(p,q,S+.13,S+.13,true);
    }
    barrier(p,q,S-.3,S-.3,x>0?1.53:4.21,.31);
  }
  rail(T(-7.21,-24.36),T(-6.94,-24.36),S,S,true);
  rail(T(-3.29,-24.36),T(1.93,-24.36),S,S,true);
  for(const [x,z] of terraceTrees){
    const p=[x,z];
    post(p,S-.04,.39,1.78,brick);
    post(p,S+.34,.08,1.85,concrete);
    post(p,S+.419,.014,1.58,'#5c432e');
    barrier(p,p,S,S,2,1.78);
  }
  // East–west lower passage between the two Rosenau wings.
  const R=rosenau.world;
  for(const s of [-1,1]){
    const a=R(-17,2.15*s),b=R(-3,2.15*s);
    barrier(a,b,30,30,5,.27);
    beam(a,b,32.37,32.37,.23,5.41,brick);
  }
}
