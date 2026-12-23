// Local +z faces away from each deck along the selected street edge.
// Site photos, level counts and limitations are in research/Decks.md.
import * as T from 'three';
import {frame as coordinates} from '../sitework.js';
import { site } from './athleticsKit.js';

const pi=Math.PI, cream='#efe8da',stone='#c7bfaf',slate='#75736c',tan='#c8b59d';
const brick='#994e39',iron='#414a51',metal='#a4acac',glass='#385469',night='#27292b';
const navy='#233755',blue='#779eb6',yellow='#ecb52f',white='#fffaf0';
const decks={
  w130520286:[0,bell],w44072869:[15,cobb],w44344541:[17,craige],
  w95496576:[3,cardinal],w95496578:[1,dogwood],w95496579:[2,jackson],
  w44664429:[4,business],w44341392:[17,wallace],
};
export const deckLandmarks=Object.fromEntries(Object.entries(decks).map(([id,[edge,draw]])=>
  [id,ctx=>{
    const r=ctx.building.rings[0],[x,z]=r[edge],[p,q]=r[(edge+1)%r.length];
    const b=site(ctx,(x+p)/2,(z+q)/2,Math.atan2(q-z,x-p));
    const origin=ctx.heightAt((x+p)/2,(z+q)/2);
    b.bottom=Math.min(...r.map(pt=>ctx.heightAt(...pt)))-origin-1.63;
    b.localY=y=>y-origin;
    draw(b);
    return b.finish();
  }]));

function flat(f,x,y,z,w,h,c){f.add(new T.PlaneGeometry(w,h),x,y,z,c);}
function rail(f,x,y,z,w,c=metal){
  const n=Math.ceil(w/2.05);
  for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),y+.53,z,.078,1.047,.075,c);
  for(const h of [.218,.58,1.061])f.box(x,y+h,z,w,.065,.067,c);
}
function grid(f,x,y,z,w,h,cols,rows,c=glass){
  flat(f,x,y,z,w,h,c);
  for(let i=0;i<=cols;i++)f.box(x+w*(i/cols-.5),y,z+.037,.074,h,.084,metal);
  for(let j=0;j<=rows;j++)f.box(x,y+h*(j/rows-.5),z+.04,w,.068,.09,metal);
}
function door(f,x,y,z,w=2.321){
  f.box(x,y+1.446,z+.042,w+.341,2.918,.239,cream);
  grid(f,x,y+1.391,z+.176,w,2.751,2,1);
  for(const s of [-1,1])f.box(x+.169*s,y+1.223,z+.238,.053,.407,.072,white);
}
function gate(f,x,y,w,name,paint=yellow){
  const h=3.382;
  f.box(x,y+1.593,.369,w,3.237,.376,night);
  f.box(x,y-.365,-1.07,w,.94,4.937,slate);
  f.box(x,y+2.989,.677,w,.309,.451,iron);
  f.box(x,y+2.759,.659,w,.068,.102,'#7e4b3d');
  for(const dx of [-.39,-.107,.107,.39]){
    f.box(x+w*dx,y+1.493,.574,.211,2.69,.048,'#3d4245');
    f.box(x+w*dx,y+.437,.604,.22,.784,.021,'#8a743e');
  }
  for(const dx of [-w/2,0,w/2]){
    const u=x+dx;
    f.box(u,y+.12,.737,.74,.24,1.277,paint);
    f.box(u,y+.677,.743,.314,1.194,.317,paint);
    f.box(u,y+1.271,.743,.339,.081,.334,white);
  }
  for(const k of [-1,1]){
    const u=x+k*w/4;
    f.box(u,y+2.836,.915,2.543,.062,.083,'#ffebba');
    flat(f,u,y+2.426,.568,1.243,.043,'#aa9d82');
    f.box(x+k*.324,y+.712,.672,.46,1.221,.431,paint);
    f.box(u,y+1.11,.719,w/2-.847,.116,.119,white);
    for(let i=-1;i<=1;i++)f.box(u+i*.646,y+1.113,.789,.212,.125,.033,'#b53c34');
    f.box(x+k*(w/2+.187),y+h/2,.244,.653,h,.731,stone);
  }
  f.box(x,y+h,.296,w+1.228,.523,1.137,cream);
  f.box(x,y+h,.906,w-.147,.624,.149,navy);
  f.sign(name,x,y+h,.994,Math.min(9.41,w-.71),.595,white);
}
function stair(b,x,z,w,d,h,clad,angle=0,raised=false){
  const f=b.face(x,z,angle),base=b.bottom;
  const y=b.grade(x+Math.sin(angle)*d*.5,z+Math.cos(angle)*d*.5);
  f.box(0,(h+base)/2,0,w,h-base,d,clad);
  f.box(0,h,0,w+.391,.327,d+.444,cream);
  const height=h-y-(raised?3.38:1.045),width=w-1.25;
  const Z=d/2+.026,n=Math.max(1,Math.round(height/3.189));
  grid(f,0,y+height/2+.165,Z,width,height,Math.ceil(width/1.284),2*n);
  for(let i=0;i<n;i++){
    const L=height/n,U=y+.213+L*i;
    if(!raised){
      for(const k of [-1,1]){
        const a=-k*Math.atan2(.472*L,width*.7);
        f.add(new T.BoxGeometry(Math.hypot(width*.7,.472*L),.135,.041).rotateZ(a),0,U+L*(.5+k*.25),Z+.022,stone);
      }
    }
    f.box(0,U,Z+.039,width,.157,.112,stone);
  }
  if(raised)grid(f,0,h-1.665,Z,w-1.117,2.031,4,2,glass);
  door(f,0,y,Z+.107);
}
function roof(b,x,z,w,d,h){
  const line=new T.PlaneGeometry(.086,4.675).rotateX(-pi/2);
  const n=Math.floor((w-8)/2.681);
  for(const s of [-1,1])for(let i=0;i<=n;i++)
    b.add(line.clone(),x+(i-n/2)*2.681,h+.041,z-d/2+s*(d/2-4.387),white);
  const count=Math.max(2,Math.floor(w/18));
  for(let i=0;i<count;i++){
    const u=x+w*((i+.5)/count-.5);
    b.box(u,h+2.517,z-d/2,.108,5.034,.108,slate);
    b.box(u,h+5.024,z-d/2,.332,.178,1.396,iron);
    b.box(u,h+4.911,z-d/2,.306,.063,1.346,white);
  }
}
// Inset shadow planes sit behind deep slab edges and continuous piers.
function frame(b,x,z,w,d,y,n,pitch,c,bay,parapet=.966,parking=true){
  const top=y+(n-1)*pitch,base=Math.min(y,b.bottom);
  b.box(x,(base+top)/2,z-d/2,w-5.276,top-base,d-5.287,night);
  b.box(x,(base+y)/2-.244,z-d/2,w,y-base+.488,d,c);
  for(let i=0;i<n;i++){
    const h=y+i*pitch;
    b.box(x,h-.187,z-d/2,w,.374,d,c);
    if(i<n-1)b.box(x,h+.094,z-d/2,w-1.731,.19,d-1.739,slate);
  }
  for(const [u,v,angle,width] of [[x,z,0,w],[x,z-d,pi,w],[x+w/2,z-d/2,pi/2,d],[x-w/2,z-d/2,-pi/2,d]]){
    const f=b.face(u,v,angle),m=Math.ceil(width/bay);
    for(let j=0;j<=m;j++){
      const t=(width-.663)*(j/m-.5);
      f.box(t,(base+top)/2,-.265,.693,top-base,.774,c);
      if(j<m&&j%2===0){
        const xx=t+width/(2*m);
        f.box(xx,(base+top)/2,-2.265,.59,top-base,.619,slate);
        for(let i=1;i<n;i+=2)flat(f,xx+1.011,y+pitch*i-.631,-2.341,1.442,.05,'#fbe9b0');
      }
    }
    for(let i=0;i<n;i++){
      const h=y+pitch*i;
      f.box(0,h+parapet*.5,-.12,width,parapet,.264,c);
      f.box(0,h+parapet,-.112,width+.038,.067,.342,stone);
    }
  }
  if(parking)roof(b,x,z,w,d,top);
  return top;
}
function ramp(b,x,z,y,w,d,dy){
  const a=Math.atan2(dy,d);
  b.box(x,y+dy/2,z,w,.246,Math.hypot(d,dy),slate,-a);
  for(const s of [-1,1])b.box(x+s*w/2,y+.474+dy/2,z,.146,1.102,Math.hypot(d,dy),stone,-a);
}

function bell(b){
  // Leave the lower two flights and the bridge door open. The slab stops
  // at the tower on each face. The glazed upper storeys retain the old grid.
  const h=frame(b,-4.47,0,68.74,38.49,-1.525,8,3.235,stone,7.912);
  frame(b,34.36,0,8.92,29.31,-1.525,8,3.235,stone,7.912,.966,false);
  const level=-1.525+3*3.235;
  const top=level+3.45;
  b.box(34.68,(h+3.48+top)/2,-33.88,9.25,h+3.48-top,9.22,brick);
  b.box(34.68,h+3.53,-33.88,9.68,.33,9.71,cream);
  const face=b.face(39.32,-33.88,pi/2);
  grid(face,0,(h+top)/2,.03,7.84,h-top-.4,6,7);
  grid(face,0,h+1.66,.045,7.84,2.3,6,2);
  for(const [x,w] of [[-3.08,3.07],[1.49,.22],[4.47,.45]])face.box(x,(top-1)/2,-.13,w,top+1,.39,brick);
  const ground=b.grade(39.6,-36.81);
  for(const [x,y] of [[0,level],[2.93,ground]]){
    face.box(x,(top+y+2.59)/2,-.15,2.77,top-y-2.59,.43,brick);
    face.box(x,(y-2)/2,-.19,2.77,y+2,.42,stone);
    face.box(x,y+2.84,.09,2.72,.51,.26,navy);
    face.sign(x?'LEVEL 4  ↑':'BELL TOWER',x,y+2.85,.236,2.38,.31,white);
    for(const s of [-1,1])face.box(x+s*1.29,y+1.31,.09,.145,2.66,.24,cream);
  }
  b.box(34.61,top/2,-38.4,9.43,top,.32,brick);
  b.box(34.61,top/2,-32.13,9.43,top,.43,brick);
  b.box(30.1,top/2,-35.43,.25,top,6.44,stone);
  for(const x of [31.72,36.51])b.box(x,top-.07,-35.47,.55,.13,2.67,white);
  const sign=b.face(30.25,-35.33,pi/2);
  sign.box(0,level-1.01,.091,2.02,.61,.12,navy);
  sign.sign('MEDICAL DR   ←',0,level-1.01,.17,1.77,.23,white);
  for(const s of [-1,1]){
    const f=b.face(0,s<0?-38.49:0,s<0?pi:0);
    for(let i=-5;i<=5;i++){
      f.box(i*7.556,h/2,.124,1.441,h,.651,brick);
      f.box(i*7.556,1.192,.153,1.614,2.384,.711,tan);
    }
    f.box(0,h+.643,.096,77.847,1.367,.419,brick);
    f.box(0,h+1.371,.076,78.142,.143,.736,cream);
  }
  stair(b,-34.759,-4.131,7.634,7.911,h+2.127,brick,-pi/2);
  const f=b.face(38.953,-10,pi/2),y=b.grade(39.676,-10);
  for(const k of [-1,1])f.box(5.638*k,y+2.231,.172,2.726,4.474,.754,brick);
  gate(f,0,y,8.471,'BELL TOWER DECK');
  f.box(-5.727,y+1.726,.601,1.821,1.159,.096,navy);
  f.sign('Bell Tower',-5.727,y+1.981,.671,2.459,.397,white);
  f.sign('BTD',-5.727,y+1.506,.671,3.291,.52,white);
  ramp(b,25.83,-19.66,h-1.716,5.64,27.192,3.235);
}
function cobb(b){
  const top=16.463,w=95.115;
  b.box(.884,(b.bottom+top)/2,-19.83,w-4.43,top-b.bottom,35.103,night);
  for(const [x,z,a,W,n] of [[.888,0,0,w,12],[.888,-39.629,pi,w,12],[-46.667,-19.807,-pi/2,39.581,5]]){
    const f=b.face(x,z,a),step=W/n;
    f.box(0,9.566,-.526,W,11.92,1.07,brick);
    f.box(0,4.165,.631,W+.441,.341,1.726,cream);
    f.box(0,15.822,-.112,W+.532,1.758,.716,stone);
    f.box(0,16.812,-.139,W+.665,.287,.972,iron);
    for(let i=0;i<n;i++){
      const u=step*(i+.5-n/2);
      for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
        const t=u+k*2.238,y=6.119+j*3.338;
        flat(f,t,y,.035,1.927,2.613,glass);
        for(let v=-1;v<=1;v++)flat(f,t+v*.486,y,.061,.039,2.612,metal);
        for(let v=-2;v<=2;v++)flat(f,t,y+v*.425,.063,1.93,.038,metal);
      }
      f.box(u-step/2,9.451,.092,.571,11.596,.656,brick);
      const pier=x+u-step/2;
      if(a!==0||Math.min(Math.abs(pier+33.677),Math.abs(pier-30.532))>3.964)
        for(const k of [-1,1])f.box(u-step/2+k*.411,(3.941+b.bottom)/2,.394,.433,3.941-b.bottom,1.049,brick);
    }
  }
  b.box(1,16.603,-19.76,95.116,.349,39.667,slate);
  roof(b,0,0,88.331,39.585,16.782);
  b.box(44.562,8.291,-24.327,38.416,21.231,36.437,brick);
  for(const s of [-1,1]){
    const f=b.face(44.52,-24.291+s*18.254,s<0?pi:0);
    for(let i=-3;i<=3;i++){
      f.box(i*5.167,10.412,.141,4.286,13.256,.341,iron);
      for(let j=0;j<25;j++)flat(f,i*5.167,4.21+j*.499,.348,4.28,.138,metal);
    }
  }
  for(const [x,z] of [[33,-17],[44,-17],[55,-17],[33,-29],[55,-29]]){
    b.add(new T.CylinderGeometry(4.156,4.178,1.935,16),x,19.578,z,cream);
    b.add(new T.CylinderGeometry(3.611,3.61,.125,16),x,20.541,z,iron);
    for(let i=0;i<5;i++)b.add(new T.BoxGeometry(6.828,.084,.464).rotateY(i*pi/5),x,20.617,z,metal);
  }
  stair(b,-43.96,-4.187,8.143,9.601,18.774,brick,-pi/2,true);
  stair(b,-42.73,-36.134,7.249,7.044,18.366,brick,pi,true);
  stair(b,43.944,-41.54,9.895,9.452,20.366,brick,pi,true);
  for(const x of [-33.677,30.532])gate(b,x,b.grade(x,.35),7.447,'COBB DECK');
}
function craige(b){
  const h=frame(b,.13,0,116.841,73.425,-8.921,9,3.119,'#d4d1c8',20.011,1.078);
  for(const side of [-1,1]){
    const x=65.295*side,a=side*pi/2,mid=side<0?-41.43:-32.42;
    const f=b.face(x,mid,a);
    // End bays frame the original five-level structure and glazed stair returns.
    f.box(0,2.033,-3.809,63.782,16.331,7.22,stone);
    f.box(0,10.237,-2.571,64.192,.761,5.067,cream);
    f.box(0,7.415,-.101,64.216,.54,.392,tan);
    for(const k of [-1,1])for(let j=0;j<4;j++){
      const u=k*(7.842+j*5.021);
      for(let i=0;i<3;i++)flat(f,u,.059+i*3.066,.036,4.159,1.974,night);
    }
    for(const z of [-5.335,-69.029])stair(b,x,z,8.343,9.617,12.517,cream,a);
    stair(b,x,mid,8.092,9.477,h+4.141,cream,a,true);
    const ground=b.grade(x+side*4.832,mid);
    for(const k of [-1,1]){
      f.box(k*4.153,(h+ground)/2,4.292,.342,h-ground,1.162,stone);
      for(let j=0;j<3;j++)f.box(k*(7.143+j*4.064),ground+1.466,.251,.633,3.257,.894,cream);
    }
    if(side<0)gate(f,-15.593,b.grade(x-.54,-25.84),10.541,'CRAIGE DECK');
  }
  gate(b,48.67,b.grade(48.67,.188),8.516,'CRAIGE DECK');
  // The local terrain rises sharply from the access road into the structure.
  // Bring the two entrance headers forward until both lanes clear the bank.
  for(const x of [17.272,51.172]){
    const z=-73.425,y=b.grade(x,-81.127);
    let reach=0;
    while(reach<6.8&&b.grade(x,z-reach)>y+.48)reach+=.348;
    const end=z-reach,level=b.grade(x,end-.565);
    const rear=b.face(x,end,pi);
    if(reach>0){
      for(const k of [-1,1])rear.box(k*4.385,level+1.011,-reach/2,.486,4.673,reach,stone);
      rear.box(0,level+3.391,-reach/2,9.363,.44,reach,cream);
    }
    gate(rear,0,level,8.22,'CRAIGE');
  }
  ramp(b,2.673,-40.713,h-1.871,6.832,31.261,3.119);
}
function cardinal(b){
  const h=frame(b,.673,0,73.674,164.218,-2.413,6,3.209,tan,9.462);
  const base=b.bottom;
  stair(b,29.491,-3.017,9.228,8.041,h+2.356,tan,0,true);
  const x=18.042;
  b.box(x,(h+base+2.147)/2,-2.364,12.052,h-base+2.147,7.917,tan);
  b.box(x,h+2.263,-2.364,12.43,.376,8.156,cream);
  grid(b,x,h-.795,1.638,8.347,4.222,5,3);
  b.box(x,7.722,1.672,10.393,1.662,.144,navy);
  b.sign('CARDINAL DECK',x,7.722,1.763,9.453,1.058,white);
  door(b,x,b.grade(x,2.221),1.692,2.617);
  // Manning Drive skywalk landing. Walkable surfaces live in hospitalBridge.js.
  const y=b.localY(20.48);
  b.box(-33.21,(h+base)/2,-3.49,8.409,h-base,6.983,tan);
  grid(b,-33.34,y+1.633,.031,6.227,3.478,4,1);
  b.box(-33.34,y-.137,.288,7.118,.359,1.134,metal);
  for(const v of [-70,-130]){
    const f=b.face(37.49,v,pi/2);
    gate(f,0,b.grade(37.658,v),9.249,'CARDINAL');
  }
  stairsAtEnd(b,h,32.8,-160.16,tan);
}
function stairsAtEnd(b,h,x,z,c){
  stair(b,x,z,8.411,7.859,h+2.541,c,pi);
}
function dogwood(b){
  const h=frame(b,-2.28,0,93.467,154.843,.019,6,3.238,'#c8c0af',6.309,1.18);
  const base=b.bottom;
  // The east skywalk abuts the corner bay. Both faces have tall glazing.
  const y=b.localY(16.22);
  b.box(-43.947,(h+3.312+base)/2,-4.459,12.312,h+3.312-base,23.16,tan);
  b.box(-43.947,h+3.379,-4.459,13.033,.578,23.718,cream);
  grid(b,-43.967,h/2+.322,7.153,8.734,h,5,10);
  const east=b.face(-50.116,-4.316,-pi/2);
  grid(east,0,y+2.226,.061,7.51,9.016,5,5);
  east.box(0,y-.145,.136,6.017,.371,1.045,stone);
  door(east,0,y,.184,3.247);
  stair(b,48.111,-4.346,12.56,18.995,h+4.043,tan);
  b.box(48.111,h+3.211,5.151,13.286,2.584,1.301,cream);
  b.sign('DOGWOOD',48.111,h+3.144,5.819,12.246,1.184,iron);
  for(let i=0;i<12;i++){
    const x=-34.614+6.289*i;
    b.box(x,(h+base)/2,.123,i%4===0?1.209:.752,h-base,.606,stone);
  }
  for(const v of [-75.478,-88.317])gate(b.face(-49.123,v,-pi/2),0,b.grade(-50.02,v),10.641,'DOGWOOD');
  b.box(-6.315,10.98,-157.263,51.025,8.368,6.271,stone);
  stairsAtEnd(b,h,-42.509,-159.29,tan);
}
function jackson(b){
  const c=stone,h=frame(b,0,0,58.168,85.921,-4.367,6,3.156,c,8.83,.652);
  for(const [u,z,a,w] of [[0,0,0,58.17],[0,-85.98,pi,58.17],[29.12,-42.982,pi/2,85.936],[-29.12,-42.982,-pi/2,85.936]])
    rail(b.face(u,z,a),0,h+.392,-.094,w,iron);
  const f=b.face(-3,-85.99,pi),y=b.grade(-3,-86.451);
  gate(f,0,y,12.448,'JACKSON DECK');
  for(const u of [-7.157,7.157]){
    f.box(u,(y+h)/2,.154,.893,h-y,.913,cream);
    f.box(u,(y+h)/2,.653,.238,h-y,.116,slate);
  }
  for(let i=1;i<=2;i++)f.box(0,h-i*3.156+.627,.15,14.29,.327,.334,cream);
  ramp(b,7.223,-41.435,h-1.521,7.17,33.311,3.156);
  stairsAtEnd(b,h,26.12,-90.264,c);
}
function business(b){
  const base=-8.343,top=frame(b,0,0,43.691,82.276,base,6,2.923,brick,7.356);
  const y=top+.875;
  b.box(-8.655,(base+y)/2,-.088,26.514,y-base,.624,brick);
  for(let i=-1;i<=1;i++){
    const x=-8.655+i*8.412;
    grid(b,x,top-1.738,.246,6.531,1.871,4,1,night);
    b.box(x,top-2.781,.252,6.861,.144,.266,stone);
  }
  const x=8.837;
  stair(b,x,-1.423,9.21,5.218,y+2.875,brick);
  b.box(-8.655,y,.096,26.792,.283,.804,stone);
  rail(b,17.632,y,.077,8.208);
  for(const v of [-7.888,-72.96])gate(b.face(-21.937,v,-pi/2),0,b.grade(-22.15,v),8.241,'BUSINESS SCHOOL');
  gate(b.face(21.942,-70.154,pi/2),0,b.grade(22.177,-70.154),8.62,'PARKING');
  stair(b,-1.157,-79.396,9.459,8.617,top+3.597,brick,pi);
}
function wallace(b){
  const brick='#854031',y=b.localY(plazaY);
  frame(b,-18.893,-1.252,97.636,34.198,y-11.43,4,3.169,brick,9.839,.341,false);
  const f=b.face(-18.893,-35.59,pi),west=-18.893-wallaceTower;
  f.box(west,y-1.832,1.685,4.428,11.961,4.157,brick);
  f.box(west,y+4.197,1.685,4.751,.205,4.415,stone);
  grid(f,west,y-.299,3.782,3.531,7.22,3,5);
  f.box(west,y+3.55,3.81,4.139,.745,.116,cream);
  f.sign('PLAZA',west,y+3.55,3.891,3.904,.549,navy);
  const lift=b.face(wallaceTower,-35.265,0);
  lift.box(0,y+1.156,.15,2.36,2.328,.187,slate);
  for(const s of [-1,1])lift.box(s*.488,y+1.059,.27,.948,2.116,.08,metal);
  lift.sign('WALLACE PLAZA',0,y+2.734,.28,3.526,.31,white);
  gate(f,41.014,b.grade(-59.907,-35.95),10.387,'WALLACE DECK');
  gate(f,-44.013,b.grade(25.134,-36.273),7.978,'PARKING');
  const east=-29.318;
  f.add(new T.CylinderGeometry(4.964,4.964,10.057,12),east,.616,-.377,brick);
  for(const k of [-1.5,-.5,.5,1.5]){
    const a=-k*.507;
    const face=b.face(-18.893-east-4.473*Math.sin(a),-35.24-4.473*Math.cos(a),pi+a);
    grid(face,0,2.512,.542,1.739,2.512,2,2);
  }
  const roofY=y+.023;
  for(const [x,z,w,d] of beds){
    b.box(x,roofY+.367,z,w,.791,d,brick);
    b.box(x,roofY+.814,z,w+.12,.151,d+.139,stone);
    b.box(x,roofY+.949,z,w-.669,.265,d-.651,'#6d7750');
  }
  stair(b,-36.799,.772,11.194,5.04,y+4.1,brick);
}

// Level four exits the southwest tower above the walk on Stadium Drive.
// The bridge turns twice on the way to Medical Drive.
export const bellTower=coordinates(-677.45,1284.6,2.7706348);
export function bellTowerWalk({surface,beam,barrier,land,rail,post}){
  const P=bellTower.world;
  const low=land(...P(39.55,-36.96))+.057,high=land(...P(0,0))-1.525+3*3.235;
  const mid=(low+high)/2,threshold=land(...P(62.63,-89.6))+.03;
  function slab(x,a,u,b,w,y,v=y,bridge=false){
    const p=P(x,a),q=P(u,b);
    surface(p,q,w,y,v,{concrete:true,bridge});
    beam(p,q,y-.214,v-.214,w,.406,stone);
  }
  function guard(x,a,u,b,y,v=y){
    const p=P(x,a),q=P(u,b);
    beam(p,q,y-.077,v-.077,.22,.77,stone);
    rail(p,q,y,v,true);
  }
  const bottom=-36.81,top=-33.91;
  slab(40.05,bottom,37.17,bottom,2.79,low);
  slab(32.83,-35.36,30.36,-35.36,5.72,mid);
  for(const [x,u,z,y,v] of [[37.18,32.82,bottom,low,mid],[32.82,37.18,top,mid,high]]){
    const p=P(x,z),q=P(u,z);
    surface(p,q,2.88,y,v,{n:14,concrete:true});
    beam(p,q,y-.16,v-.16,2.88,.31,stone);
    rail(P(x,z-1.38),P(u,z-1.38),y,v);
    rail(P(x,z+1.38),P(u,z+1.38),y,v);
  }
  for(const [a,b] of [[[30.36,-38.24],[30.36,-32.49]],[[30.36,-38.24],[39.48,-38.24]],
      [[30.36,-32.49],[39.48,-32.49]],[[32.89,-35.36],[39.46,-35.36]]]){
    barrier(P(...a),P(...b),low-.33,low-.33,9,.12);
  }
  slab(37.17,top,43.82,top,2.9,high,high,true);
  guard(39.32,-32.49,43.82,-32.49,high);
  guard(39.32,-35.33,40.92,-35.33,high);
  // Independent lower surface at the mouth of the stair.
  const p=P(39.32,-36.81),q=P(40.4,-36.81);
  surface(p,q,2.67,low,land(...q)+.031,{concrete:true});
  const b=threshold-.32;
  slab(42.37,-35.34,42.37,-88.14,2.9,high,b,true);
  slab(40.92,-89.58,43.82,-89.58,2.9,b,b,true);
  slab(43.81,-89.58,62.63,-89.58,2.9,b,threshold,true);
  guard(40.92,-35.33,40.92,-91.02,high,b);
  guard(43.82,-32.49,43.82,-88.13,high,b);
  guard(40.92,-91.02,62.63,-91.02,b,threshold);
  guard(43.82,-88.13,62.63,-88.13,b,threshold);
  for(let i=0;i<=5;i++){
    const z=-36.69-i*10.6,p=P(42.37,z),y=land(...p),h=high+(b-high)*i/5-y;
    post(p,y-.19,h,.82,stone);
    beam(P(41.11,z),P(43.63,z),y+h-.49,y+h-.49,.87,.55,stone);
    barrier(p,p,y,y,h,.82);
  }
}

export const wallaceFrame=coordinates(-1024.9,439.55,.431060874);
const plazaY=20.53,wallaceTower=-22.4;
const beds=[[-49,-10.16,23,13.31],[-64,-16,4.82,23.6],[-47,-30,18.91,9.1],
  [-29,-5.5,7.02,6.23],[-8,-26.24,12.87,7.4],[8.4,-23.4,9.55,7.67],
  [20,-25.39,10.67,8.7],[4.4,-4.8,5.92,4.3],[19,-4.81,12.47,3.76]];
export function onWallace(x,z){
  const [u,v]=wallaceFrame.local(x,z);
  return u> -68.29&&u<30.15&&v>= -36.93||Math.abs(u-wallaceTower)<16.7&&v>= -41.15;
}
export function wallaceWalk({surface,beam,barrier,land,rail}){
  const P=wallaceFrame.world,y=plazaY;
  const rim=(a,b,h=y,k=h)=>{
    const p=P(...a),q=P(...b);
    beam(p,q,h-.29,k-.29,.32,1.39,brick);
    beam(p,q,h+.42,k+.42,.37,.087,stone);
    rail(p,q,h,k,true);
  };
  // A sloping paved court meets the alley on the Franklin Street side.
  const lo=land(...P(-2.83,.85))+.042;
  surface(P(-6.6,.85),P(-6.6,-17.1),15.5,lo,y,{concrete:true});
  beam(P(-6.6,-1.24),P(-6.6,-17.1),lo-.54+(y-lo)*2.09/17.95,y-.54,15.5,1.057,stone);
  for(const u of [-14.38,1.18])rim([u,-1.22],[u,-17.12],y);
  for(const [x,l,w] of [[-41,-1.24,53.3],[15.51,-1.24,28.74],[-6.6,-17.09,15.5]]){
    const p=P(x,l),q=P(x,-35.63);
    surface(p,q,w,y,y,{concrete:true});
    beam(p,q,y-.95,y-.95,w,1.874,brick);
  }
  for(const [a,b] of [
    [[-67.53,-1.34],[-14.29,-1.34]],[[1.1,-1.34],[29.78,-1.34]],
    [[-67.53,-1.34],[-67.53,-35.54]],[[29.78,-1.34],[29.78,-35.54]],
    [[-67.53,-35.54],[-27.76,-35.54]],[[-17.04,-35.54],[29.78,-35.54]]
  ])rim(a,b);
  for(const [u,v,w,d] of beds)
    barrier(P(u-w/2+d/2,v),P(u+w/2-d/2,v),y,y,1,d);
  barrier(P(-43.5,2),P(-31.1,2),y-1,y-1,7,3.8);
  barrier(P(-23.55,-37.26),P(-21.25,-37.26),y-1,y-1,7,3.84);
  // Stairs flanking the lift connect the Rosemary Street sidewalk.
  for(const s of [-1,1]){
    const X=t=>wallaceTower+s*t,Z=-37.22;
    const base=land(...P(X(15.52),Z))+.04,k=(base+y)/2;
    const steps=(l,r,h,j,n)=>{
      const a=P(X(l),Z),b=P(X(r),Z);
      surface(a,b,3.21,h,j,{n,concrete:true});
      beam(a,b,h-1.03,j-1.03,3.21,2.021,brick);
      rail(P(X(l),Z-1.59),P(X(r),Z-1.59),h,j);
      if(r>=5.34)barrier(P(X(l),Z+1.58),P(X(r),Z+1.58),h,j,5,.2);
    };
    const count=Math.round((y-base)/.344);
    steps(15.52,11.08,base,k,count);
    steps(11.08,9.78,k,k,0);
    steps(9.78,5.34,k,y,count);
    steps(5.34,2.23,y,y,0);
  }
}
