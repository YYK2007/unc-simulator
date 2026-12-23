// Ridge Road, the Stone Center and the business school. Each frame faces out
// through a doorway. Source photos and the approach coordinates are in research.
import * as T from 'three';
import {site, stone, iron, white, glass, silver} from './athleticsKit.js';
import {frame} from '../sitework.js';

const clay='#ad6046', walnut='#884330', cream='#ebdfc7', slate='#525f6b', half=Math.PI/2;

function prism(f,points,z,depth,color) {
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  f.add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),0,0,z,color);
}

function gable(f,x,y,z,w,h,depth,color=clay,trim=cream){
  const r=w/2;
  prism(f,[[x-r,y],[x+r,y],[x,y+h]],z-depth,depth,color);
  f.box(x,y,z,w+.42,.28,.58,trim);
  for(const s of [-1,1]){
    const strip=new T.BoxGeometry(Math.hypot(r,h)+.42,.26,.48).rotateZ(-s*Math.atan2(h,r));
    f.add(strip,x+s*r/2,y+h/2,z,trim);
  }
}

function roof(f,x,y,z,w,d,h,color=slate){
  for(const s of [-1,1])f.box(x,y+h/2,z+s*d/4,w,.22,Math.hypot(d/2,h),color,s*Math.atan2(h,d/2));
}

function column(f,x,y,z,h,r){
  f.add(new T.CylinderGeometry(r*.84,r,h,12),x,y+h/2,z,cream);
  for(const v of [y,y+h]){
    f.box(x,v,z,2.62*r,.32,2.62*r,stone);
    f.add(new T.CylinderGeometry(r*1.17,r*1.17,.17,12),x,v+(v===y?.22:-.22),z,cream);
  }
}

function sash(f,x,y,z=0,w=1.34,h=2.16){
  f.windows(x,y,z,w,h,2,cream);
  f.box(x,y+.18,z+.21,w,.08,.08,cream);
  f.box(x,y-h/2,z+.12,w+.28,.15,.42,stone);
}

function courses(f,x,z,w,y,n){
  for(let i=0;i<n;i++)f.box(x,y+i*3.86,z,w,.53,.34,cream);
}

// SASB's two gable ends face Manning Drive. The north hall bends round
// the pedestrian court and has two different colonnades on that side.
function sasb(ctx,north){
  const a=north?-.598:3.053;
  const m=north?site(ctx,-218.1,1551.4,a):site(ctx,-210.6,1583.5,a);
  const {box,face,finish}=m;
  function wing(f,start,end,d,door,back,v=0){
    const w=end-start,x=(start+end)/2,bays=Math.round(w/3.65);
    f.box(x,4,-d/2,w,17,d,clay);
    f.box(x,12.5,-d/2,w+.47,.4,d+.62,cream);
    roof(f,x,12.76,-d/2,w+1.3,d+1.6,3.55,'#77838c');
    for(const X of [x-w*.24,x+w*.24]){
      f.box(X,14,-d/2,1.3,5,1.68,walnut);
      f.box(X,16.5,-d/2,1.5,.21,1.83,stone);
    }
    for(let i=0;i<bays;i++){
      const u=start+(i+.5)*w/bays;
      for(let j=-1;j<3;j++){
        const y=2.18+3.93*j;
        if(j>=0&&(Math.abs(u-door)>4.79||j===2))sash(f,u,y);
        if(j>=0||north)sash(back,-u,y);
      }
    }
    f.windows(door,v+4,0,7.75,7.64,8,cream);
    f.box(door,v+4.06,.22,7.9,.22,.14,cream);
    f.doors(door,v,.18,2,cream);
    for(const s of [-1,1]){
      f.box(door+4.1*s,v+3.94,.87,.78,8.12,1.91,walnut);
      column(f,door+2.15*s,v,1.35,7.8,.39);
    }
    f.box(door,v+8,1,9.24,.6,2.34,cream);
    f.box(door,v+8.34,1,9.51,.18,2.55,stone);
    f.sign(north?'SASB NORTH':'SASB SOUTH',door,v+8,2.19,7.91,.53,iron);
    f.box(door,v-.78,.92,9,1.64,2.1,stone);
  }
  function end(u,v,a,d,stair){
    const f=face(u,v,a);
    gable(f,0,12.76,.12,d+.55,3.46,.55,'#674337');
    for(let i=-6;i<=6;i++){
      const span=(1-Math.abs(i)/7)*3.13;
      for(const s of [-1,1])f.add(new T.BoxGeometry(.09,span*1.08,.1).rotateZ(s*.41),
        d*i/14,12.9+span/2,.3,cream);
    }
    if(stair){
      f.windows(0,6,.02,4.01,11.84,5,cream);
      for(const y of [.99,4.13,8.07,10.77])f.box(0,y,.2,4.21,.22,.19,cream);
    }else for(const x of [-3.7,0,3.7])for(let i=0;i<3;i++)sash(f,x,2.19+i*3.93);
    for(const s of [-1,1])f.box(s*6,4,.1,1.28,17,.57,clay);
  }
  if(north){
    wing(m,-24.31,20.9,18.76,0,face(0,-18.76,Math.PI));
    const side=face(30.13,9.47,-.672);
    wing(side,-16.2,16.93,20.34,0,face(42.79,-6.45,Math.PI-.672),.65);
    const endX=30.13+16.93*Math.cos(.672)+10.17*Math.sin(.672);
    const endZ=9.47+16.93*Math.sin(.672)-10.17*Math.cos(.672);
    end(endX,endZ,half-.672,20.34,true);
    end(-24.31,-9.38,-half,18.76,false);
    box(22.4,3.97,-8.48,5.7,16.88,17.1,clay);
  }else{
    wing(m,-3.21,31.47,18.82,1.32,face(0,-18.82,Math.PI));
    end(-3.21,-9.41,-half,18.82,false);
    end(31.47,-9.41,half,18.82,false);
  }
  return finish();
}

// The masonry spandrels are cut away beneath each arch. This leaves a real
// shadowed loggia between the piers and the glass doors behind them.
function arcade(f,center,z,n,step,main=false){
  for(let i=0;i<n;i++){
    const x=center+(i-(n-1)/2)*step,r=main&&!i?1.98:1.09;
    const y=main&&!i?6.05:4.57,t=step/2;
    const p=[[x-t,8.32],[x-t,y],[x-r,y]];
    for(let j=1;j<=10;j++)p.push([x-r*Math.cos(j*Math.PI/10),y+r*Math.sin(j*Math.PI/10)]);
    prism(f,[...p,[x+t,y],[x+t,8.32]],z-.98,1,clay);
    for(const s of [-1,1]){
      const u=x+s*(t+r)/2;
      f.box(u,y/2-.48,z-.48,t-r,y+.96,1,clay);
      f.box(u,4.3,z-.48,t-r+.07,.25,1.13,stone);
    }
    prism(f,[[x-.16,y+r],[x+.16,y+r],[x+.29,y+r+.49],[x-.29,y+r+.49]],z+.026,.09,cream);
  }
}

function mccoll(ctx){
  const f=site(ctx,-305.75,2060.55,1.796),{box,face,windows,doors,sign,finish}=f;
  box(-4.3,1.26,-18.48,103,21.83,20.56,clay);
  box(-4.3,12.21,-17.34,103.64,.36,23.65,stone);
  roof(f,-4.3,12.4,-17.34,104,24,4.23);
  // The service side drops a full two floors below the courtyard.
  const rear=face(-9.58,-41.02,Math.PI+.222);
  rear.box(0,.26,-8.34,91.7,20.1,17.27,walnut);
  rear.box(0,10.39,-8.34,92,.4,17.7,silver);
  for(let i=-9;i<=9;i++)for(let j=0;j<4;j++)sash(rear,i*4.58,-4+j*3.81,.42,2.18,2);
  for(const s of [-1,1]){
    const side=face(27.4*s,-5.83);
    arcade(side,0,0,10,4.02);
    side.box(0,10.18,-1.5,40.2,3.79,3.13,clay);
    side.box(0,12.06,-1.5,40.33,.25,3.47,cream);
    for(let i=0;i<10;i++){
      const x=(i-4.5)*4.02;
      side.windows(x,7.1,.04,1.12,1.27,1,cream);
      side.windows(x,10.09,.13,2.19,1.92,2,cream);
      side.windows(x,3.08,-2.38,2.73,5.51,3,iron);
    }
    const wing=face(s*47.25,-17.43,s*half);
    gable(wing,0,12.4,0,23.8,4.21,.33);
    for(let i=-2;i<=2;i++)for(let j=-1;j<3;j++)sash(wing,i*4.08,2.2+j*3.82,.03,2);
  }
  box(0,-.8,-4.13,14.71,1.72,8.47,stone);
  windows(0,4.07,-8.16,8.37,7.85,6,iron);
  doors(0,.09,-7.97,4);
  arcade(f,0,0,1,5.43,true);
  for(const s of [-1,1]){
    arcade(f,s*5,0,1,4.57);
    box(s*7,4.42,-3.08,.69,9.27,5.93,clay);
    windows(s*4.97,7.06,.05,1.43,1.43,1,cream);
  }
  box(0,8.45,-3.04,14.7,.34,6.3,stone);
  box(0,12.36,-3.19,14.82,.41,6.64,stone);
  for(let i=-2;i<=2;i++)box(i*3.39,10.41,-.46,i%2===0?.9:.72,3.92,1,clay);
  for(let i=-17;i<=17;i++)box(i*.398,8.96,-.5,.049,.93,.05,iron);
  box(0,9.43,-.5,14,.09,.09,iron);
  gable(f,0,12.56,.15,14.83,3.73,8.45);
  sign('McCOLL BUILDING',0,8.45,.126,5.8,.3,iron);
  // Perpendicular lecture wing, round auditorium at the back.
  const side=face(-37,14.41,half);
  side.box(0,4,-13.9,29.33,16.12,24,clay);
  side.add(new T.CylinderGeometry(14.67,14.67,16.08,24),0,4,-26.1,clay);
  side.add(new T.CylinderGeometry(14.89,14.89,.35,24),0,12.22,-26.1,slate);
  side.box(0,12.22,-13.9,29.68,.43,24.2,slate);
  arcade(side,0,0,6,4.08);
  side.box(0,10.29,-1.13,24.55,4.01,2.47,clay);
  for(let j=-2.5;j<=2.5;j++){
    side.windows(j*4.08,10.05,.16,2.26,2.09,3,cream);
    side.windows(j*4.08,3.1,-1.88,3,5.79,3,iron);
  }
  gable(side,0,12.38,.2,24.68,4.19,17);
  box(-50,6.89,-2.8,6.29,4.61,6.2,clay);
  windows(-50,6.89,.38,5.34,3,5);
  return finish();
}

function kenanCenter(ctx){
  const {box,add,face,doors,sign,finish}=site(ctx,-294,2034,.227);
  box(19.99,3.96,-6.32,68.43,16.1,12.64,clay);
  box(11.8,13.99,-7.64,52.04,11,15.28,'#b37656');
  box(16.1,19.04,-7.66,42.84,1.15,15.42,'#b37656');
  box(20,12.15,-6.32,68.89,.3,13.18,stone);
  roof({box},16.46,19.58,-7.5,44.9,15.9,4.58);
  const front=face(),back=face(0,-15.31,Math.PI);
  for(const f of [front,back]){
    const s=f===front?1:-1;
    courses(f,s*19.98,0,68.52,0,4);
    courses(f,s*16.32,.04,43,15.44,2);
    for(let j=0;j<5;j++)for(let i=-2;i<=10;i++){
      const x=i*4.83+.52;
      if((j>2&&(x< -6||x>38))||(j<2&&x<4&&x> -4)||(!j&&x>7&&x<14))continue;
      sash(f,s*x,j*3.86+1.92,.07,1.45);
    }
    for(const [x,w] of [[.47,15.23],[32.3,10.67]]){
      if(s<0){
        f.box(-x,6.89,3.99,w,25.28,8.27,clay);
        for(let j=-1;j<=4;j++)for(const i of [-1,0,1])sash(f,-x+i*2.83,j*3.86+2,8.12);
        courses(f,-x,8.11,w,0,6);
      }
      const z=s<0?8.14:.38;
      gable(f,s*x,19.49,z,w,5.74,8.7,clay,stone);
      f.add(new T.CylinderGeometry(1.43,1.43,.16,16).rotateX(half),s*x,20.69,z+.09,glass);
      for(const a of [0,half])f.add(new T.BoxGeometry(2.84,.09,.17).rotateZ(a),s*x,20.69,z+.19,white);
    }
  }
  for(const s of [-1,1]){
    const end=face(s<0?-14.2:54.21,-6.34,s*half);
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)sash(end,i*3.5,j*3.86+2);
    courses(end,0,0,12.68,0,4);
  }
  add(new T.CylinderGeometry(4.3,4.3,10,20),0,2.86,-1.52,clay);
  for(const y of [0,3.86,7.72])add(new T.CylinderGeometry(4.44,4.44,.44,20),0,y,-1.52,cream);
  for(let j=-2;j<=2;j++){
    const f=face(Math.sin(j*.49)*4.21,Math.cos(j*.49)*4.21-1.52,j*.49);
    sash(f,0,2,0,1.66);sash(f,0,5.75,0,1.66);
  }
  box(33.33,1.79,15.94,7.07,8.98,7.49,clay);
  box(33.33,5.69,6.2,4.95,1.1,13.02,stone);
  box(33.33,6.33,16.04,7.29,.3,7.71,cream);
  doors(11.02,0,.09,4,cream);
  box(11.02,3.55,1.13,8.43,.62,2.47,cream);
  sign('KENAN CENTER',11.02,3.54,2.38,8.22,.56,iron);
  return finish();
}

// Bell's west curtain wall follows a shallow curve around the wooded slope.
// The mapped polygon extends beyond the roof to the edge of the old work site.
function bell(ctx){
  const f=site(ctx,-375,1973,2.09),{box,face,windows,doors,sign,finish}=f;
  const bronze='#785a45', steel='#29333a';
  const curve=[[-24,-22],[-22,-33],[-17,-40],[-10,-43],[9,-43],[35,-46],[50,-49],[64,-54]];
  const plan=[[64,0],[-24,0],...curve];
  function slab(scale,y,h,color){
    const shape=new T.Shape(plan.map(([x,z])=>new T.Vector2(8+(x-8)*scale,30-(z+30)*scale)));
    f.add(new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}).rotateX(-half),0,y,0,color);
  }
  slab(.977,-1.89,20.67,steel);
  slab(1.089,18.73,.63,steel);
  box(-15.5,8.61,-.88,17.16,20.21,.67,clay);
  box(15,19.53,-13.6,44.5,2.5,17.43,silver);
  box(-38.7,10.61,-12.53,28.7,12.49,11.6,steel);
  box(-38.7,17.02,-12.53,29.7,.59,13.21,iron);
  const bridge=face(-38.72,-6.65);
  bridge.windows(0,12.74,0,28.48,7.08,18,iron);
  function fins(f,w,y=9.63){
    const n=Math.round(w/2.5);
    f.windows(0,y,-.46,w,17.64,n,steel);
    for(let i=0;i<n;i++)f.box((i-(n-1)/2)*w/n,y,.1,.28,18.53,1.2,bronze);
    for(const v of [4.86,9.15,13.78])f.box(0,v,-.26,w,.3,.13,steel);
  }
  for(const s of [-1,1]){
    box(s*7.44,9.41,-.37,1.52,18.73,2.04,clay);
  }
  for(let i=0;i<5;i++)sash(f,-21.82+i*2.87,12.12,-.5,1.47,10.82);
  fins(face(36.08,0),55.81);
  windows(0,9.61,-.54,13.62,17.64,8,steel);
  doors(0,.07,-.29,6);
  box(0,4.67,.9,14.24,.6,3.03,steel);
  sign('STEVEN D. BELL HALL',0,4.67,2.44,10.49,.61,white);
  for(let i=1;i<curve.length;i++){
    const [x,z]=curve[i-1],[u,v]=curve[i],w=Math.hypot(u-x,v-z);
    fins(face((x+u)/2,(z+v)/2,Math.atan2(v-z,x-u)),w);
  }
  fins(face(64.07,-27,half),53.94);
  return finish();
}

function stoneCenter(ctx){
  const f=site(ctx,-696.2,1151,-1.9315),{box,add,windows,doors,face,sign,finish}=f;
  box(12.23,4.94,-19.54,18,20.16,51.68,clay);
  const axis=face(12.22,-19.57,half);
  roof(axis,0,15.11,0,53,19.11,3.62,'#828682');
  for(const s of [-1,1]){
    const end=face(12.24,s>0?6.33:-45.42,s>0?0:Math.PI);
    gable(end,0,15.12,0,18.5,3.57,.46,'#828682',slate);
    for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)sash(end,3.07*i,2.86+4.55*j,.02,1.14,2.11);
    const side=face(12.23+9*s,-19.53,s*half);
    for(let j=-5;j<=5;j++)for(let i=0;i<3;i++)sash(side,4.23*j,2.79+4.55*i,.04,1.23,2);
  }
  box(-.02,2.17,-19.8,6.5,14.43,39.34,clay);
  box(-.01,8.09,-19.51,6.61,2.68,39.61,cream);
  windows(0,5.59,.05,5.98,2.72,5,iron);
  box(0,3.67,.07,6.4,1.07,.24,stone);
  doors(0,.02,.04,3,white);
  sign('SONJA HAYNES STONE CENTER',0,3.72,.22,5.84,.42,iron);
  face(0,-39.48,Math.PI).doors(0,-2.96,0,3,white);
  box(26.81,2.5,-8.97,11.46,12.39,17.32,stone);
  windows(26.44,3.52,-.21,10.02,8.59,7,iron);
  for(let j=0;j<=3;j++)box(26.4,.54+j*2.13,0,10.22,.13,.13,silver);
  box(26.84,8.66,-8.61,11.51,2,17.64,cream);
  // Round auditorium, pale upper drum, deeply inset doors and tall piers.
  add(new T.CylinderGeometry(10.62,10.62,9.41,32),39.66,.42,-9.41,'#99948a');
  add(new T.CylinderGeometry(11.93,11.93,5.19,32),39.66,7.65,-9.41,'#d4cbbc');
  add(new T.CylinderGeometry(12.05,12.05,.2,32),39.66,10.25,-9.41,cream);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8, side=face(39.66+11.19*Math.sin(a),-9.41+11.19*Math.cos(a),a);
    side.box(0,.48,0,1.03,9.25,1.45,stone);
    if(i>=5&&i<=11)side.windows(2.11,1.73,-.93,3.61,6.23,3,iron);
  }
  return finish();
}

const entry=frame(47.4,1055.9,2.19),lawCourt=frame(...entry.world(.9,-51.45),.233);
const posts=[14,21.6,28.2,34.7,41.22,47.54,54.16,60.37,66.53,72.35];
export function lawPorch(x,z){
  const [u,v]=lawCourt.local(x,z);
  if(u>28.75&&u<35.3&&v>11.36&&v<75.82)return true;
  if(u>10.66&&u<21.94&&v>5.89&&v<12.36)return true;
  const [a,b]=entry.local(x,z);
  return Math.abs(a)<3.35&&b>-6.66&&b<1;
}
export function lawWalk({barrier,surface,land}){
  const P=lawCourt.world;
  for(const z of posts){
    const p=P(33.64,z);
    barrier(p,p,land(...p)-.49,land(...p)-.49,10,.77);
  }
  const E=entry.world,y=land(...E(0,0))+.22;
  surface(E(0,1.18),E(0,-6.91),6.94,y,y,{draw:false});
  barrier(E(-3.41,-6.86),E(3.41,-6.86),y-.29,y-.29,6,.18);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4,p=E(4.21*Math.sin(a),-4.05+4.21*Math.cos(a));
    barrier(p,p,y-.24,y-.24,6,.74);
  }
}
function law(ctx){
  const f=site(ctx,47.4,1055.9,2.19),{box,face,add,doors,finish}=f;
  const brick='#904937', limestone='#dfd2bc';
  // The public entrance is at the Ridge Road end of the diagonal link.
  box(0,-1.2,-22.55,23.84,13.4,30.85,brick);
  box(0,5.56,-22.51,24.09,.22,31.31,iron);
  for(const s of [-1,1]){
    box(8.65*s,-1.24,-5.22,6.71,11.53,4.47,brick);
    box(8.65*s,4.53,-5.22,6.89,.18,4.67,iron);
    sash(f,s*6.55,1.65,-2.99,1.48,3.07);
    const side=face(s*11.91,-21.1,s*half);
    for(let j=-3;j<=3;j++)side.windows(j*4.52,1.99,.04,2.09,3.97,3,stone);
  }
  doors(0,.18,-7.1,3,cream);
  add(new T.CylinderGeometry(4.83,4.83,2.62,32),0,-1.09,-4.05,stone);
  for(let i=0;i<3;i++)box(0,-.49+i*.12,.89-.38*i,5.29,.69,.46,slate);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4;
    column(f,4.21*Math.sin(a),.17,-4.05+4.21*Math.cos(a),5.16,.32);
  }
  for(const [h,y,r,color] of [[2.23,6.41,4.88,limestone],[.21,7.57,4.99,silver],[.12,5.28,4.91,stone]]){
    const ring=new T.Shape();
    ring.absarc(0,0,r,0,Math.PI*2);
    ring.holes.push(new T.Path().absarc(0,0,1.38,0,Math.PI*2,true));
    add(new T.ExtrudeGeometry(ring,{depth:h,bevelEnabled:false,curveSegments:16}).rotateX(-half),0,y-h/2,-4.05,color);
  }
  f.sign('SCHOOL OF LAW',0,6.14,.91,5.91,.61,'#8b6734');
  // Lower wings use a second alignment around the rotunda and courtyard.
  const a=.233-2.19,c=Math.cos(a),s=Math.sin(a);
  const wing=(x,z,yaw)=>face(.9+x*c+z*s,-51.45-x*s+z*c,a+yaw);
  const hall=wing(0,0,0);
  hall.add(new T.CylinderGeometry(9.52,9.52,17.32,32),0,-3.65,0,brick);
  hall.add(new T.CylinderGeometry(9.71,9.71,.51,32),0,5.11,0,stone);
  hall.add(new T.CylinderGeometry(7.19,7.19,1.25,32),0,5.88,0,glass);
  function block(x,z,w,d,h,bottom=-16){
    hall.box(x,(h+bottom)/2,z,w,h-bottom,d,brick);
    hall.box(x,h,z,w+.44,.35,d+.44,stone);
    for(let j=0;j<4;j++){
      const angle=j*half,span=j%2?d:w,depth=j%2?w:d,bays=Math.floor(span/4.62);
      const side=wing(x+Math.sin(angle)*depth/2,z+Math.cos(angle)*depth/2,angle);
      for(let i=0;i<bays;i++)for(let k=0;k<4&&h-3.65-3.79*k>bottom;k++)
        side.windows(((i+.5)/bays-.5)*span,h-2.53-3.79*k,.03,2.64,2.24,2,stone);
    }
  }
  block(-20.57,13.44,16.55,41.3,4.72);
  block(-24.31,50.73,45.31,33.21,3.68);
  // The east wing is open at ground level. The long walk climbs to
  // the rotunda and joins two short paths running toward Ridge Road.
  block(23.08,43.22,22.31,61.69,5.36,.53);
  hall.box(20.13,-7.62,43.22,16.41,16.55,61.69,brick);
  hall.box(31.16,.54,43.22,6.27,.27,61.73,limestone);
  hall.box(16.41,2.34,9.44,8.94,5.68,6.21,brick);
  hall.box(16.41,-.49,9.44,9.21,.22,6.3,limestone);
  const arcade=wing(28.36,43.22,half);
  for(const z of posts)hall.box(33.64,-4,z,.77,9.1,.85,brick);
  for(let i=1;i<posts.length;i++){
    const z=(posts[i]+posts[i-1])/2;
    const x=43.22-z,y=f.grade(.9+31.53*c+z*s,-51.45-31.53*s+z*c);
    if(i===1||i===6)arcade.doors(x,y+.04,.05,2,silver);
    else arcade.windows(x,y+1.97,.04,3.55,1.98,3,stone);
    hall.box(31.3,.33,z,.39,.15,1.29,cream);
    hall.box(34.02,-.12,z,.52,.98,posts[i]-posts[i-1],brick);
  }
  hall.box(6.05,-4.19,53.53,16.33,15.57,7.52,brick);
  hall.box(0,-1.55,-.26,26.74,11.96,5.07,brick);
  hall.box(-24.44,.87,67.54,24.41,1.33,.35,cream);
  hall.sign('KATHRINE R. EVERETT LAW LIBRARY',-24.44,.88,67.75,21.26,.83,iron);
  return finish();
}

function knapp(ctx){
  const {box,face,add,sign,finish}=site(ctx,37,886,-2.913);
  const trim='#d0bea2';
  for(const [x,z,w,d,h] of [[0,-34.95,50.6,23.3,10.46],[28,-53,32.52,53.97,11.76],[-35,-32.98,19.29,27.26,10.62],[-30.1,-12.66,10.57,15,9.54]]){
    box(x,(h-6)/2,z,w,h+6,d,clay);
    box(x,h,z,w+.55,.48,d+.72,cream);
    roof({box},x,h+.2,z,w+.69,d+.85,2.73);
    for(let j=0;j<4;j++){
      const a=j*half,span=j%2?d:w,depth=j%2?w:d,n=Math.floor(span/4.67);
      const side=face(x+Math.sin(a)*depth/2,z+Math.cos(a)*depth/2,a);
      for(let i=0;i<n;i++)for(let k=0;k<3;k++)sash(side,span*((i+.5)/n-.5),h-2.29-k*3.91,.02,2.25,2.55);
    }
  }
  for(const s of [-1,1]){
    const f=face(s*16.91,3);
    f.box(0,2.11,-13.1,16.97,12.57,26.14,trim);
    f.box(0,3.68,-.12,11.54,8.9,.32,clay);
    for(const x of [-6.69,6.69]){
      f.windows(x,2.14,.1,2.95,3.34,4,cream);
      f.windows(x,6.18,.1,2.95,3.34,4,cream);
    }
    f.box(0,8.38,-13.11,17.42,.55,26.81,cream);
    roof(f,0,8.72,-13.11,17.68,27.04,2.19);
    f.box(0,3.36,.1,8.39,.58,.27,stone);
    for(let i=-1;i<=1;i++)for(const y of [1.76,6.07])sash(f,i*3.18,y,.11,1.89,2.83);
  }
  const port=face(0,-.59);
  for(const x of [-6.6,-2.31,2.31,6.6])column(port,x,.26,0,6.43,.35);
  port.box(0,7.11,-.97,17.12,1.14,3.41,trim);
  port.box(0,7.71,-.96,17.54,.27,3.72,cream);
  gable(port,0,7.76,1.09,6.59,1.71,3.62,trim);
  port.box(0,7.04,.69,6.32,.91,.67,cream);
  sign('KNAPP-SANDERS',0,7.1,.46,6.57,.54,iron);
  port.box(0,-.8,-11,16.99,2.16,24.92,walnut);
  for(let j=0;j<3;j++)box(0,-.19-j*.126,1.28+j*.39,5.97,.69,.43,walnut);
  const court=face(0,-23.23);
  court.doors(0,.27,.19,4,cream);
  court.box(0,4.03,1.16,10.2,.63,2.84,stone);
  court.sign('SCHOOL OF GOVERNMENT',0,4.04,2.61,9.74,.53,iron);
  const tower=face(-9,-29);
  tower.box(0,14.67,0,3.31,7.62,3.31,trim);
  for(let j=0;j<4;j++){
    const side=face(-9+1.66*Math.sin(j*half),-29+1.66*Math.cos(j*half),j*half);
    side.windows(0,15.73,.03,2.24,4.37,3,cream);
    side.box(0,15.54,.18,2.52,.09,.13,cream);
  }
  tower.box(0,18.55,0,3.72,.48,3.72,cream);
  add(new T.ConeGeometry(2.72,3.28,4).rotateY(Math.PI/4),-9,20.39,-29,'#458379');
  tower.box(0,22.46,0,.11,2.99,.11,iron);
  return finish();
}

export const southCampusLandmarks={
  w44687811:ctx=>sasb(ctx,true), w44687810:ctx=>sasb(ctx,false),
  w44664431:mccoll,w44345524:kenanCenter,w1445819159:bell,
  w30677844:stoneCenter,r318179:law,r324645:knapp,
};
