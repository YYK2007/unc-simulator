// Local axes follow the Franklin Street lot. Keep both pedestrian diagonals
// through the parked rows open all the way to the surrounding brick walks.
import {frame,edge} from './sitework.js';

export const dial=frame(-762.9,446.9,.442);
const P=dial.world,angle=.442;
// OSM lift gates, projected onto the parking axes.
export const readers=[[-35.53,-25.6],[-29.56,-27.89],[36.55,-33.98]];
export const westPortico=frame(-758.024,524.236,-1.131796);
export const eastWing=frame(-680.105,488.135,2.009796);

export function moreheadBays(){
  const bays=[];
  function row(u,v,du,dv,n,yaw){
    for(let i=0;i<n;i++){
      const [x,z]=P(u+i*du,v+i*dv);
      bays.push({x,z,yaw:angle+yaw,occupied:(bays.length*17+i*2)%23<16});
    }
  }
  row(-23.2,-33.95,2.76,0,20,0);
  row(-42.1,-15.3,0,2.74,14,-Math.PI/2);
  row(-29.73,-12,0,2.74,11,Math.PI/2);
  row(29.73,-18.85,0,2.74,15,-Math.PI/2);
  row(42.4,-27.6,0,2.74,20,Math.PI/2);
  row(-29,35.1,2.74,0,9,Math.PI);
  row(-1.25,35.7,2.74,0,12,Math.PI);
  row(-14.5,25.66,6.9,0,5,Math.PI/2);
  return bays;
}

const diagonals=[[-24.2,20.4,-42.8,31.6],[24.2,20.4,34.4,37.9]];
export function paintMorehead(ctx,mask){
  ctx.save();ctx.translate(-762.9,446.9);ctx.rotate(-angle);
  const asphalt=mask?'white':'#757879',brick=mask?'white':'#be8068';
  ctx.fillStyle=asphalt;
  ctx.fillRect(-44.6,-36.63,89.6,63.2);
  ctx.beginPath();ctx.roundRect(-44.6,-11,89.6,49.5,12);ctx.fill();
  for(const [u,w] of [[-36,7.6],[36.6,6.7]])ctx.fillRect(u-w/2,-46.6,w,24);
  ctx.fillStyle=brick;
  ctx.beginPath();ctx.roundRect(-26.85,-23.9,53.7,47.8,8.6);ctx.fill();
  if(!mask){
    ctx.fillStyle='#89a94f';ctx.beginPath();ctx.roundRect(-24.72,-21.84,49.44,43.68,6.5);ctx.fill();
    ctx.fillStyle='#6e513b';
    for(const s of [-1,1])for(const t of [-1,1]){
      ctx.beginPath();ctx.ellipse(20.86*s,17.9*t,4.48,4.28,0,0,2*Math.PI);ctx.fill();
    }
  }
  ctx.fillStyle=ctx.strokeStyle=brick;ctx.lineWidth=2.35;
  for(const s of [-1,1]){
    ctx.beginPath();ctx.moveTo(-24,-20.42*s);ctx.lineTo(24,20.42*s);ctx.stroke();
  }
  ctx.beginPath();ctx.arc(0,0,8.36,0,Math.PI*2);ctx.fill();
  ctx.fillRect(-31.8,-42.3,65,4.8);
  ctx.fillRect(-50.1,39.3,87.5,4.9);
  ctx.fillRect(-48.7,29.8,3.1,49.6);
  ctx.fillRect(-50.8,64,12.7,15.96);
  ctx.fillRect(-69.9,62,30.6,4.34);
  ctx.fillRect(-18,39,51,6.3);
  ctx.fillRect(27.8,41.9,21.9,2.6);
  ctx.fillRect(45.8,15.9,3.1,27.5);
  ctx.fillRect(57.06,69.6,7.3,6.6);
  ctx.fillRect(61.77,60.4,2.9,20.5);
  ctx.fillRect(20.1,-46.32,7.4,5.5);
  if(!mask){
    ctx.strokeStyle='#e9e6d9';ctx.lineWidth=.47;ctx.lineCap='butt';
    ctx.setLineDash([.43,.42]);
    for(const [x,z,u,v] of diagonals){
      const h=Math.hypot(u-x,v-z);
      ctx.save();ctx.translate(x,z);ctx.rotate(Math.atan2(v-z,u-x));
      ctx.lineWidth=2.03;ctx.beginPath();ctx.moveTo(1,0);ctx.lineTo(h,0);ctx.stroke();
      ctx.restore();
    }
    ctx.setLineDash([]);
    ctx.fillStyle='#ebe8da';
    for(const [u,v,yaw] of [[-36,-6,Math.PI],[-17,-27,Math.PI/2],[36,0,0],[26,-27,Math.PI/2],[-12,29.9,-Math.PI/2],[15,29.9,Math.PI/2]]){
      ctx.save();ctx.translate(u,v);ctx.rotate(yaw);
      ctx.fillRect(-.108,-.46,.216,1.56);ctx.beginPath();
      ctx.moveTo(0,-1.24);ctx.lineTo(-.54,-.39);ctx.lineTo(.54,-.39);ctx.fill();
      ctx.restore();
    }
    for(const [u,w] of [[-36,7.6],[36.6,6.7]]){
      for(const z of [-41.75,-38.98])ctx.fillRect(u-w/2,z,w,.18);
      ctx.fillRect(u-.02,-38.2,.16,7.02);
      ctx.fillRect(u,-38.2,3.1,.31);
    }
  }
  ctx.restore();
}

export function moreheadWalks(site){
  const {surface,beam,post,land,barrier,rail}=site;
  const yellow='#d9a632',ink='#2f3738';
  // A low curb follows the rounded lawn, easing down at the four paths.
  for(const s of [-1,1])for(const t of [-1,1]){
    let prev=P(18.25*s,23.88*t);
    for(let i=1;i<=8;i++){
      const a=i*Math.PI/16,p=P((18.25+8.6*Math.sin(a))*s,(15.28+8.6*Math.cos(a))*t);
      if(i!==4&&i!==5)beam(prev,p,land(...prev),land(...p),.204,.27,'#d3c5a4');
      prev=p;
    }
    for(const [u,v] of [[20.63,19.84],[23.1,16.29]]){
      const p=P(u*s,v*t);
      barrier(p,p,land(...p),land(...p),.57,1.65);
    }
  }
  function strip(u,v,x,z,width,height,col){
    const a=P(u,v),b=P(x,z),p=edge(a,b),n=Math.ceil(p.length/2.25);
    for(let i=0;i<n;i++){
      const l=p.at(i/n),r=p.at((i+1)/n),y=land(...l),h=land(...r);
      beam(l,r,y+height*.46,h+height*.46,width,height*1.12,col);
    }
  }
  for(const s of [-1,1]){
    strip(-18.25,23.88*s,18.25,23.88*s,.2,.132,'#d3c5a4');
    strip(26.85*s,-15.28,26.85*s,15.28,.21,.14,'#d3c5a4');
  }
  // Outer ring w42839432. Leave both drive openings clear.
  for(const [l,r] of [[-43.79,-39.9],[-30.06,31.66],[42.02,45.44]])
    strip(l,-36.08,r,-36.08,.22,.14,'#cfbfac');
  // Gate islands, ticket readers and painted guard posts at the drives.
  for(const [u,v] of readers){
    strip(u,v-3,u,v+2,.62,.15,'#dad2b2');
    for(const d of [-2.5,1.65]){
      const p=P(u,v+d),y=land(...p);
      post(p,y,1,.159,yellow);post(p,y+.811,.084,.166,'#fbf5d5');
      barrier(p,p,y,y,1,.155);
    }
    const p=P(u,v-.84),y=land(...p);
    post(p,y,1.33,.354,'#454b50','square');post(p,y+1,.251,.369,yellow,'square');
    barrier(p,p,y,y,1.35,.38);
  }
  const center=P(0,0),plinth=land(...center);
  barrier(center,center,plinth-.23,plinth-.23,.52,12.38);
  // Eastbound stop 3257, OSM node 672577736. The mapped pole is placed by
  // walkways.js. Seat and bin sit behind it, clear of the through sidewalk.
  const left=P(22,-44),right=P(24.5,-44),seat=land(...P(23.25,-44));
  for(const u of [22.32,24.18]){
    post(P(u,-44),seat-.13,.58,.1,ink);
    post(P(u,-43.75),seat-.13,1.09,.065,ink);
  }
  for(let i=0;i<5;i++){
    const z=-44.24+i*.111;
    beam(P(22,z),P(24.5,z),seat+.45,seat+.45,.096,.065,'#915e41');
  }
  for(const h of [.61,.76,.91])beam(P(22,-43.8),P(24.5,-43.8),seat+h,seat+h,.07,.126,'#915e41');
  barrier(left,right,seat,seat,.98,.56);
  const bin=P(25.72,-44),base=land(...bin);
  post(bin,base,.87,.57,ink);post(bin,base+.87,.11,.63,'#54605b');
  barrier(bin,bin,base,base,1,.57);
  // The west steps climb *toward* the portico. Bare-earth elevations smooth
  // away this threshold and would reverse the flight on their own.
  for(const [f,run,depth,width,n,rise,rails] of [[westPortico,12.73,7.5,15,12,1.8,[2.8,3.32]],[eastWing,5.82,.43,4.5,14,2.1,[2.06]]]){
    const Q=f.world,a=Q(0,run),b=Q(0,depth),y=land(...a)+.02;
    surface(a,b,width,y,y+rise,{n,draw:false});
    surface(b,Q(0,0),width,y+rise,y+rise,{draw:false});
    for(const i of rails)for(const s of [-1,1])rail(Q(i*s,run),Q(i*s,depth),y+.08,y+rise+.08);
    if(f===westPortico){
      barrier(Q(-7.5,.34),Q(7.5,.34),y,y,6,.06);
      for(let i=0;i<6;i++){
        const p=Q((i-2.5)*2.72,6.53);barrier(p,p,y+rise,y+rise,9,1.09);
      }
    }
  }
}
