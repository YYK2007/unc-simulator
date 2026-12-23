// Section layout, references and limits of the reconstruction in research/Cemetery.md.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Grid, closest, inside, rng, toPts } from '../geom.js';
import { paint, solidMaterial } from '../look.js';
import { edge } from '../sitework.js';

const stone='#958674', iron='#373738', timber='#70513b', copper='#47756b';
const shelter=[-205.4,864.5], circle=[-20.9,789];
const memorial=[[2.1,832.55],[8.3,831.74],[11.2,830.69],[13.3,829.36],[16.65,825.13]];
const outline=data=>toPts(data.areas.find(a=>a.name==='Old Chapel Hill Cemetery').rings[0]);

// Include the width of each walk and larger surveyed aprons at the entrances.
function circulation(data) {
  const grid=new Grid(12);
  function line(p,r) {
    for(let i=2;i<p.length;i+=2) {
      const x=p[i-2],z=p[i-1],u=p[i],v=p[i+1],pad=r+2;
      const a=Math.min(x,u)-pad,b=Math.min(z,v)-pad,c=Math.max(x,u)+pad,d=Math.max(z,v)+pad;
      if(c>=-300&&a<=45&&b<=915&&d>=766)grid.add({x,z,u,v,r},a,b,c,d);
    }
  }
  for(const p of data.paths)line(p.p,p.w/2);
  const paved=[];
  for(const a of data.areas)if(a.k==='slab'||a.k==='walk')for(const ring of a.rings) {
    if(!ring.some((x,i)=>i%2===0&&x>=-300&&x<=45&&ring[i+1]>=766&&ring[i+1]<=915))continue;
    line([...ring,ring[0],ring[1]],0);
    paved.push([toPts(ring)]);
  }
  return (x,z,pad)=>grid.at(x,z).some(s=>closest(x,z,s.x,s.z,s.u,s.v)[2]<(s.r+pad)**2)
    ||paved.some(r=>inside(r,x,z));
}

// Use the identical cuts in the masonry and the player's collision lines.
function masonry(data,blocked) {
  const ring=outline(data),walls=[];
  // South Road's sidewalk crosses the mapped southern edge near Section III.
  ring[1][1]-=3.6;
  function run(a,b) {
    const {length,at}=edge(a,b), n=Math.ceil(length/.4);
    let start;
    for(let j=0;j<=n;j++) {
      const p=at(j/n);
      if(blocked(...p,.79)||j===n) {
        if(start&&Math.hypot(start[0]-p[0],start[1]-p[1])>1)walls.push([...start,...p]);
        start=null;
      } else start??=p;
    }
  }
  ring.forEach((p,i)=>run(p,ring[(i+1)%ring.length]));
  // Surviving interior wall beside the drive between B and I, cut at the shed.
  run([-218.8,784],[-217,831.7]);
  run([-216.8,839.8],[-214.8,894.8]);
  return walls;
}

const ringAngle=t=>.64+t*(2*Math.PI-1.08);
function ringPoint(t) {
  const a=ringAngle(t);
  return [circle[0]+3.46*Math.sin(a),circle[1]+3.46*Math.cos(a)];
}

export function cemeteryBarriers(data) {
  const walls=masonry(data,circulation(data));
  for(let j=0;j<22;j++)walls.push([...ringPoint(j/22),...ringPoint((j+1)/22)]);
  for(let j=1;j<memorial.length;j++)walls.push([...memorial[j-1],...memorial[j]]);
  return walls;
}

function markers(data,blocked,walls,put,land) {
  const r=rng(1798),area=[outline(data)],trunks=new Grid(6);
  for(const [items,stride] of [[data.trees,2],[data.crowns,3]])
    for(let i=0;i<items.length;i+=stride) {
      const x=items[i],z=items[i+1];
      if(x>-300&&x<0&&z>766&&z<916)trunks.add([x,z],x-2,z-2,x+2,z+2);
    }
  const granite=['#aaa397','#beb8ac','#9c9991','#cdc6b7','#bcb6a7','#dcd9ca'];
  // Symbolic groupings only. In the east, align the rows to the diagonal drives.
  for(let j=0;j<72;j++)for(let k=0;k<38;k++) {
    let x=-289+j*3.87,z=779+k*3.46;
    if(x>-94)x+=(z-827)*.234;
    const west=x< -215,old=x< -131,scatter=old?1.4:.38;
    x+=scatter*(r()-.5); z+=scatter*(r()-.5);
    if(r()>(west?.20:old?.34:.51)||!inside(area,x,z)||blocked(x,z,1.42))continue;
    if(walls.some(w=>closest(x,z,...w)[2]<2.56)||trunks.at(x,z).some(([a,b])=>(x-a)**2+(z-b)**2<2.25))continue;
    if(Math.hypot(x-shelter[0],z-shelter[1])<6||Math.hypot(x+223.6,z-836.5)<5)continue;
    if(x> -210&&x< -198&&z>844&&z<858)continue;
    const y=land(x,z),yaw=(old?.02:Math.PI/2)+(x>-94?.225:0)+scatter*(r()-.5)*.28;
    const color=granite[Math.floor(r()*granite.length)], w=.39+.43*r(), t=r();
    if(t<(old?.17:.48)) {
      put(x,y-.04,z,w,.28,.46,color,yaw);
    } else if(west&&t<.73) {
      put(x,y+.09,z,.28+.18*r(),.41+.19*r(),.26,stone,yaw,.18*r()-.09);
    } else if(old&&t>.938) {
      put(x,y+.08,z,.85,.38,.85,color,yaw);
      put(x,y+.39,z,.62,.26,.62,color,yaw);
      put(x,y+1.15,z,.33,1.36,.33,color,yaw,0,.52);
    } else {
      const h=.42+r()*(old?.92:.43);
      if(t>.68)put(x,y+.041,z,w+.18,.32,.44,color,yaw);
      put(x,y+h/2-.05,z,w,h+.16,.22,color,yaw);
      if(old&&t>.72) {
        put(x,y+h+.085,z,w,.115,.218,color,yaw,0,.76);
        put(x,y+h+.175,z,w*.76,.074,.216,color,yaw,0,.44);
      }
    }
  }
}

function gazebo(put,land) {
  const [x,z]=shelter,y=land(x,z);
  const pale='#b19068', trim='#4b392c';
  // Cross-gabled, with open sides, fan braces and a low plinth.
  put(x,y-.09,z,4.68,.46,4.68,'#ab9f8e');
  for(const a of [-1,1])for(const b of [-1,1])
    put(x+2.08*a,y+1.32,z+2.08*b,.18,2.89,.18,timber);
  for(let i=0;i<4;i++) {
    const yaw=i*Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw);
    function part(u,v,t,w,h,d,color,roll=0) {
      put(x+c*u+s*t,y+v,z-s*u+c*t,w,h,d,color,yaw,roll);
    }
    part(0,2.66,2.15,4.66,.24,.2,trim);
    for(const side of [-1,1]) {
      part(1.61*side,1.04,2.11,1.21,.101,.14,pale);
      part(1.61*side,.33,2.11,1.21,.104,.12,timber);
      for(let j=0;j<6;j++)part(side*(1.04+j*.18),.69,2.11,.07,.72,.07,timber);
      part(side*1.85,2.26,2.1,.88,.13,.14,timber,-side*.81);
      part(side*.72,3.18,2.38,1.92,.125,.165,trim,-side*.62);
      for(const a of [.28,.71,1.1]) {
        const v=1.32/(1+.71*Math.tan(a)),u=v*Math.tan(a);
        part(side*u/2,2.67+v/2,2.34,.073,Math.hypot(u,v),.088,timber,-side*a);
      }
    }
    part(0,3.34,2.36,.105,1.31,.116,timber);
  }
  // Unequal eaves keep the two perpendicular ridges from sharing faces.
  for(const a of [0,Math.PI/2])for(const s of [-1,1]) {
    const dx=s*1.29;
    put(x+Math.cos(a)*dx,y+3.31+.012*a,z-Math.sin(a)*dx,3.18,.14,5.24,copper,a,-s*.62);
  }
  // Ironwork alongside the second drive. Thin pickets between wider posts.
  for(const side of [-1,1])for(const end of [false,true]) {
    const X=end?x:x+3.25*side,Z=end?851+5*side:851,n=end?22:34;
    const rise=end?0:Math.atan2(land(X,Z+5)-land(X,Z-5),10);
    for(const offset of [.19,.87])put(X,land(X,Z)+offset,Z,end?6.49:10,.061,.075,iron,end?0:-Math.PI/2,rise);
    for(let j=end?1:0;j<=(end?n-1:n);j++) {
      const u=X+(end?6.5*(j/n-.5):0),v=Z+(end?0:10*(j/n-.5)),post=j%(n/2)===0;
      put(u,land(u,v)+.45,v,post?.102:.031,post?1.18:.98,post?.102:.031,iron);
    }
  }
}

function grove(put,land) {
  // The northern circular feature is open toward its connecting gravel path.
  for(let j=0;j<22;j++) {
    const t=(j+.5)/22,a=ringAngle(t),[u,v]=ringPoint(t);
    put(u,land(u,v)+.19,v,.86,.65,.48,stone,a);
  }
  // Short curved memorial wall on the island between the two southern walks.
  // Use unlettered panels. The existing street layer supplies the outer walls.
  for(let i=1;i<memorial.length;i++) {
    const a=memorial[i-1],b=memorial[i];
    const {length,at}=edge(a,b),yaw=Math.atan2(a[1]-b[1],b[0]-a[0]),n=Math.ceil(length/1.49);
    for(let j=0;j<n;j++) {
      const [u,v]=at((j+.5)/n),y=land(u,v);
      put(u,y+.52,v,length/n,1.34,.4,stone,yaw);
      put(u,y+1.23,v,length/n,.118,.49,'#bfb39e',yaw);
      put(u,y+.68,v,length/n-.12,.74,.433,'#56504b',yaw);
    }
  }
}

export function cemetery(data,field) {
  const group=new T.Group(),parts=[],land=field.heightAt,r=rng(1835);
  const cube=new T.BoxGeometry().toNonIndexed().deleteAttribute('uv');
  function put(x,y,z,w,h,d,color,yaw=0,roll=0,taper=1) {
    const g=cube.clone(),p=g.attributes.position;
    if(taper!==1)for(let i=0;i<p.count;i++)if(p.getY(i)>0)
      p.setXYZ(i,p.getX(i)*taper,p.getY(i),p.getZ(i)*taper);
    g.scale(w,h,d).rotateZ(roll).rotateY(yaw).translate(x,y,z);
    if(taper!==1)g.computeVertexNormals();
    parts.push(paint(g,color));
  }
  const blocked=circulation(data),walls=masonry(data,blocked);
  for(const [x,z,u,v] of walls) {
    const {length,at}=edge([x,z],[u,v]),yaw=Math.atan2(z-v,u-x);
    const n=Math.ceil(length/2.44);
    for(let j=0;j<n;j++) {
      const [a,b]=at((j+.5)/n),y=land(a,b);
      put(a,y+.16+r()*.073,b,length/n+.013,.79,.49+r()*.072,stone,yaw);
    }
  }
  markers(data,blocked,walls,put,land);
  gazebo(put,land);
  grove(put,land);
  const shed=land(-223.6,836.5);
  put(-223.6,shed+1.27,836.5,4,3.09,4.8,'#954f3e');
  put(-223.6,shed+3.22,836.5,4.54,1.15,5.27,'#5f6566',0,0,.06);
  put(-221.57,shed+1.07,836.5,.1,2.28,1.38,'#564e44');
  group.name='Old Chapel Hill Cemetery and Memorial Grove';
  group.add(new T.Mesh(mergeGeometries(parts),solidMaterial()));
  return group;
}
