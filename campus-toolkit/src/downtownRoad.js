// The Franklin axis, crossings and side streets come from OSM. Road widths
// are approximations for play based on the state orthoimage and lane tags.
// u runs east from the Franklin / Columbia crossing. +v is the campus side.
import { frame } from './sitework.js';
export const yaw=Math.atan2(.428,.904);
export const franklin=frame(-1197.6,592,yaw);
const P=franklin.world;
// Projection of the 13 marked road crossings and the signal at node 1651564220.
export const crossings=[-834.2,-749.87,-736.89,-555.89,-377.04,-361.24,-241.22,-224.36,-127.64,-12.72,13.78,130.25,272.13,297.7];
const junctions=[[-848,-836],[-747.4,-739.6],[-374.6,-366.3],[-239.4,-228.6],[-9,9],[285.4,295.6]];
const sidewalks=junctions.map(([,a],i)=>[a,junctions[i+1]?.[0]??317]);
// Intersections of the mapped side streets with each sidewalk, 13 m off
// Franklin's centerline. The third value widens the two full-size streets.
const driveways=[[-824.6,1],[-792.9,1],[-710.8,-1],[-678.3,1],[-647.4,1,7],[-623.5,1],[-602.8,1],
  [-562.4,1],[-530.6,1],[-476.1,1,7],[-438.3,-1],[-420.2,1],[-402.1,1],[-353.8,1],[-339.4,-1],[-332.2,1],
  [-140.5,-1],[-116,-1],[-113.9,1],[-77,1],[-76.4,-1],[-51.3,-1],[123.9,1],[227,1]];
const inDrive=(u,s,pad)=>driveways.some(([x,side,w=4.5])=>side===s&&Math.abs(x-u)<w/2+pad);
// Keep the original mapped trunks in the curb strip. Reserve a clear path
// along the shops and leave the same openings as the walkable sidewalk.
export function downtownTrees(trees){
  const row=[];
  for(let i=0;i<trees.length;i+=2){
    const x=trees[i],z=trees[i+1],[u,v]=franklin.local(x,z);
    if(u< -835||u>313||Math.abs(v)<9.25||Math.abs(v)>11.2)continue;
    if(inDrive(u,Math.sign(v),.85)||crossings.some(a=>Math.abs(u-a)<2.45))continue;
    if(junctions.some(([a,b])=>u>a-1&&u<b+1&&(a<280||v<0)))continue;
    row.push([x,z,0,.63+.1*Math.sin(u)]);
  }
  return row;
}

const parked=[];
for(const [sign,first,last] of [[-1,26,116],[-1,145,182],[-1,194,257],[1,52,101],[1,163,219],
  [1,-212,-165],[-1,-106,-54],[-1,-819,-758],[1,-826,-755],[-1,-731,-576],[1,-724,-659],
  [-1,-549,-386],[1,-538,-457],[1,-353,-269],[-1,-281,-251]]){
  for(let u=first;u<last;u+=6.35){
    if([4,10,17,28,31,42].includes(Math.round((u+183)/6.35)))continue;
    if(inDrive(u,sign,3.6)||crossings.some(x=>Math.abs(x-u)<5))continue;
    if(u<-240&&Math.cos(u*34)>.35)continue;
    const v=sign*(u>0?7.39:5.24);
    const [x,z]=P(u,v);
    parked.push({x,z,yaw:yaw-sign*Math.PI/2,u,v});
  }
}
export const streetParking=parked;

export function paintDowntown(c,mask){
  c.save();c.translate(-1197.6,592);c.rotate(-yaw);
  function rect(x,z,w,d,color){c.fillStyle=mask?'#fff':color;c.fillRect(x,z,w,d)}
  const clay='#bd8267',road='#808182',white='#ece8d9';
  for(const [a,b] of sidewalks){
    rect(a,-15.55,b-a,32.65,clay);
    if(a>0)for(const s of [-1,1]){
      // The concrete shopfront strip meets a darker row of bricks at the curb.
      rect(a+4,s<0?-15.47:10.94,b-a-8,4.54,'#b6afa3');
    }
  }
  rect(-845,-8.37,845,16.74,road);rect(0,-8.61,317,17.22,road);
  for(const [a,b] of junctions)rect(a,-17,b-a,b>280?25.61:34,road);
  // Henderson ends on the shop side. Restore the south sidewalk opposite it.
  rect(285.4,8.61,10.2,8.49,clay);
  for(const [u,side,w=4.5] of driveways)rect(u-w/2,side*8.36,w,side*9.06,road);
  rect(192.14,-45.84,4.1,30.42,clay);
  rect(192.14,-19.2,4.1,3.76,'#aca89d');
  rect(192.14,-45.84,4.1,3.84,'#aca89d');
  rect(194.19,-22.2,2,6.8,'#8c847a');
  if(!mask){
    rect(194.04,-41.98,.086,17.66,white);
    for(const [a,b] of sidewalks){
      for(const sign of [-1,1]){
        rect(a,sign*.16-.066,b-a,.132,'#eabe56');
        if(a>0){
          for(let u=a+1;u<b-2;u+=6.62)rect(u,sign*3.155-.06,2.48,.12,white);
          rect(a,sign*6.18-.05,b-a,.105,white);
        }else{
          for(const v of [3.53,6.46,8.15])rect(a,sign*v-.055,b-a,.11,white);
          for(let u=a+7;u<b-4;u+=6.35)rect(u,sign*5.07-1.38,.079,2.76,white);
        }
      }
    }
    function across(a,b,side){
      const n=Math.round((b-a)/1.02),step=(b-a)/n;
      for(let i=0;i<n;i++)rect(a+(i+.24)*step,side*13-1.61,.52*step,3.22,white);
    }
    for(const [u,side,w=4.5] of driveways){
      if(u<0){
        rect(u-w/2-1,side*7.36-.69,w+2,1.38,'#5d9e8a');
        for(let x=u-w/2-1.6;x<u+w/2+1.6;x+=1.44)rect(x,side*6.53-.05,.67,.1,white);
      }
      across(u-w/2,u+w/2,side);
    }
    for(const [a,b] of junctions.slice(0,4))for(const s of [-1,1]){
      rect(a-7,s*7.36-.7,b-a+14,1.4,'#579b81');
      across(a,b,s);
      rect(a-6.14,.32,.33,3.2,white);
      rect(b+5.81,-3.52,.33,3.2,white);
    }
    across(285.4,295.6,-1);
    for(const u of crossings){
      rect(u-2.1,-8.34,4.2,16.68,road);
      if(u<-15)for(const s of [-1,1])rect(u-2.1,s*7.36-.7,4.2,1.4,'#579b81');
      for(let i=-7;i<=7;i++)rect(u-1.77,i*1.06-.29,3.54,.575,white);
    }
    for(const k of [-1,1]){
      across(-9,9,k);
      rect(k<0?-5.62:-.21,k*15.55-.163,5.83,.326,white);
    }
    rect(16.56,-6.18,.31,6.17,white);rect(-16.22,.04,.31,3.49,white);
    for(const {u,v} of parked)rect(u-2.22,v-1.04,4.48,2.08,'#363939');
  }
  c.restore();
}

export function downtownWalks(site,trees){
  const {sidewalk,land,beam,barrier}=site;
  for(const [a,b] of sidewalks){
    const n=Math.ceil((b-a)/1.52),inner=a>0?8.61:8.37;
    for(const sign of [-1,1]){
      const outer=sign<0?15.46:16.22,w=outer-inner;
      const cuts=driveways.filter(([x,side])=>side===sign&&x>a&&x<b);
      const rise=u=>.019+.126*Math.max(0,Math.min(1,Math.min(...crossings.map(x=>Math.abs(u-x)))-1.72,
        ...cuts.map(([x,,w=4.5])=>Math.abs(u-x)-w/2-.25),u-a,b-u));
      for(let i=0;i<n;i++){
        const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;
        const l=P(u,sign*inner),r=P(v,sign*inner),h0=rise(u),h1=rise(v);
        sidewalk(P(u,sign*(inner+w/2)),P(v,sign*(inner+w/2)),w,h0,h1);
        beam(l,r,land(...l)+h0-.127,land(...r)+h1-.127,.207,.296,'#c6bdab');
        if(i%2===0)beam(P(u,sign*inner-.098),P(u,sign*inner+.098),land(...l)+h0+.022,land(...l)+h0+.022,.037,.012,'#6b6560');
      }
    }
  }
  for(const {x,z,yaw} of parked){
    const s=1.38*Math.sin(yaw),c=1.38*Math.cos(yaw),y=land(x,z);
    barrier([x-s,z-c],[x+s,z+c],y,y,1.32,1.88);
  }
  for(const [x,z] of downtownTrees(trees)){
    const q=[x,z],y=land(x,z),[u,v]=franklin.local(x,z);
    const a=P(u-.55,v),b=P(u+.55,v);
    beam(a,b,land(...a)+.15,land(...b)+.15,1.1,.038,'#615549');
    barrier(q,q,y,y,4,.37);
  }
  // Two staircases share the narrow entrance by Sutton's. The west flight
  // runs below street level. A separate east stair climbs to an upper door.
  const {surface,rail}=site,front=land(...P(193.18,-15.44))+.145,back=land(...P(194.2,-45.81))+.02;
  const low=front-1.95,far=back-1.05;
  surface(P(193.15,-19.2),P(193.15,-15.43),2.02,low,front,{n:13,cut:true});
  surface(P(193.15,-24.33),P(193.15,-19.2),2.02,low,low,{cut:true});
  surface(P(194.2,-42),P(194.2,-24.32),4.12,far,low,{cut:true});
  surface(P(194.2,-42),P(194.2,-45.83),4.12,far,back,{n:7,cut:true});
  for(const u of [192.43,194.11])rail(P(u,-19.2),P(u,-15.43),low,front);
  for(const u of [192.43,195.96])rail(P(u,-42),P(u,-45.83),far,back);
  surface(P(195.18,-15.43),P(195.18,-22.25),2.08,front,front+3.92,{n:23,cut:true});
  surface(P(195.18,-22.25),P(195.18,-24.33),2.08,front+3.92,front+3.92,{cut:true});
  for(const u of [194.21,195.94])rail(P(u,-15.43),P(u,-22.25),front,front+3.92);
  const left=P(194.16,-15.43),end=P(194.16,-24.32);
  beam(left,end,front-3.15,front+.77,.151,6.14,'#c3ab81');
  barrier(left,end,low,low,6.6,.15);
  beam(P(195.18,-15.43),P(195.18,-22.25),front-2.17,front+1.75,1.95,4.3,'#9c8b78');
  beam(end,P(196.13,-24.32),front+1.2,front+1.2,.21,6.42,'#9e744c');
  barrier(end,P(196.13,-24.32),low,low,7.6,.21);
  // Low black rail along the Varsity sidewalk and the outdoor dining areas.
  for(const [u,v,d] of [[66,81,-9.11],[98,106,-9.09],[115,123,-9.11],[134,146,9.28],[178,188,-9.02],[204,209,-9.06]]){
    const a=P(u,d),b=P(v,d),y0=land(...a)+.15,y1=land(...b)+.15;
    for(let i=u;i<=v;i+=1.65){
      const p=P(i,d);site.post(p,land(...p)+.08,1.08,.045,'#38363a');
    }
    for(const h of [.28,.95])beam(a,b,y0+h,y1+h,.043,.057,'#343538');
    barrier(a,b,y0,y1,.96,.04);
  }
}

