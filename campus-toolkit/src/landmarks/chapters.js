// Local +Z points out toward each building's main approach. See research/Chapters.md.
import * as T from 'three';
import { site } from './athleticsKit.js';

const white='#fcf7e8', stone='#d3c5b0', sand='#ae9b86', dark='#34363a';
const iron='#56605e', red='#a2533e', oak='#533226', glass='#384c57', wood='#eadfcf', green='#233a33';
const pi=Math.PI;
const fronts={
  w44341111:[15,franklin307],w44341172:[3,piKapp],w44341185:[9,tudor],
  w44341237:[9,lambda],w44341529:[2,anthony],w44341986:[2,chiPhi],
  w44342184:[8,phiDelt],w44342291:[8,webb],w44344123:[3,cameron207],
  w44341067:[1,alphaPhi],w44340618:[9,alphaDelta],
};
export const chapterLandmarks=Object.fromEntries(Object.entries(fronts).map(([id,[edge,draw]])=>
  [id,ctx=>{
    const ring=ctx.building.rings[0], [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
    const X=(x+u)/2,Z=(z+v)/2,a=Math.atan2(v-z,x-u);
    const b=site(ctx,X,Z,a);
    b.foot=Math.min(...ring.map(p=>ctx.heightAt(...p)))-ctx.heightAt(X,Z)-.87;
    draw(b);
    return b.finish();
  }]));

function pane(f,x,y,z,w,h,c){f.add(new T.PlaneGeometry(w,h),x,y,z,c);}
function arch(f,x,y,z,r,c,trim=stone,size=.115){
  f.add(new T.CircleGeometry(r,12,0,pi),x,y,z,c);
  f.add(new T.RingGeometry(r,r+size,12,1,0,pi),x,y,z+.015,trim);
}
function windowBay(f,x,y,w=1.26,h=2.11,rows=2,cols=2,z=0,c=white){
  f.box(x,y,z+.054,w+.165,h+.17,.161,c);
  pane(f,x,y,z+.147,w,h,glass);
  for(let i=1;i<rows;i++)pane(f,x,y+h*(i/rows-.5),z+.162,w,i*2===rows?.077:.038,c);
  for(let i=1;i<cols;i++)pane(f,x+w*(i/cols-.5),y,z+.165,.042,h,c);
  f.box(x,y-h/2-.122,z+.098,w+.314,.154,.336,stone);
}
function entry(f,x,y,z,w=1.75,h=2.65,c=oak,trim=white){
  f.box(x,y+h/2,z+.096,w+.524,h+.32,.221,trim);
  f.box(x,y+h/2,z+.226,w,h,.078,c);
  for(const k of [-1,1]){
    pane(f,x+k*w*.236,y+h*.58,z+.283,w*.381,h*.654,glass);
    for(const t of [.443,.669])pane(f,x+k*w*.236,y+h*t,z+.296,w*.392,.043,trim);
    f.box(x+k*.13,y+1.087,z+.31,.051,.386,.087,'#c4a366');
  }
  f.box(x,y+h+.19,z+.169,w+.746,.188,.38,trim);
}
function post(f,x,y,z,h,r=.185,round=true,c=white) {
  if(round)f.add(new T.CylinderGeometry(r*.873,r,h,12),x,y+h/2,z,c);
  else f.box(x,y+h/2,z,2*r,h,2*r,c);
  for(const t of [.112,h-.11])f.box(x,y+t,z,r*2.65,.229,r*2.65,c);
  if(round)for(const t of [.259,h-.287])f.add(new T.CylinderGeometry(r*1.11,r*1.17,.134,12),x,y+t,z,c);
}
function rail(f,x,y,z,w,c=white){
  const n=Math.ceil(w/.175);
  for(let j=0;j<=n;j++)f.box(x+w*(j/n-.5),y+.43,z,.05,.86,.052,c);
  for(const t of [.08,.888])f.box(x,y+t,z,w+.146,.09,.101,c);
}
function steps(b,x,y,z,w){
  const n=Math.max(1,Math.ceil((y-b.grade(x,z+1.733))/.164)),rise=Math.max(.03,y-b.grade(x,z+n*.327));
  b.steps(x,y,z,w,n,rise/n,.327,Math.max(0,z),n>=4?[.14-w/2,w/2-.14]:[]);
  for(let j=0;j<n;j++)b.box(x,y-j*rise/n-.921,z+.165+j*.327,w,1.841,.329,j%2?stone:'#b7aa94');
  if(n>=4)for(const side of [-1,1]){
    const u=x+side*(w/2-.14);
    for(let j=0;j<n;j+=2)b.box(u,y+.43-j*rise/n,z+.121+j*.327,.046,1.009,.049,dark);
    b.box(u,y+.957-rise/2,z+.11+n*.163,.058,.079,Math.hypot(rise,n*.327),dark,Math.atan2(rise,n*.327));
  }
}
function gable(f,x,y,z,w,h,d,c,roof=iron,trim=white){
  const shape=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,h)]);
  f.add(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),x,y,z-d,c);
  f.box(x,y,z,w+.334,.206,.303,trim);
  for(const k of [-1,1]){
    const a=-k*Math.atan2(h,w/2),l=Math.hypot(w/2,h)+.36;
    f.add(new T.BoxGeometry(l,.145,d+.388).rotateZ(a),x+k*w/4,y+h/2+.082,z-d/2,roof);
    f.add(new T.BoxGeometry(l,.16,.15).rotateZ(a),x+k*w/4,y+h/2,z+.208,trim);
  }
}
function hip(f,x,y,z,w,d,h,c=iron,rw=Math.max(.164,w-d*.81),rd=Math.max(.152,d-w*.81)){
  const g=new T.BoxGeometry().toNonIndexed(),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const ridge=p.getY(i)>0;
    p.setXYZ(i,p.getX(i)*(ridge?rw:w+.53),ridge?h:0,p.getZ(i)*(ridge?rd:d+.532));
  }
  g.computeVertexNormals();f.add(g,x,y,z-d/2,c);
  f.box(x,y-.071,z-d/2,w+.497,.21,d+.49,white);
}
function block(b,x,z,w,d,top,c,base=.38){
  b.box(x,(base+b.foot)/2,z-d/2,w+.053,base-b.foot,d+.056,sand);
  b.box(x,(base+top)/2,z-d/2,w,top-base,d,c);
  b.box(x,base,z-d/2,w+.164,.21,d+.164,stone);
  b.box(x,top-.105,z-d/2,w+.294,.223,d+.29,white);
}
function sides(b,x,z,w,d,top,levels,cols,rows=2){
  for(const s of [-1,1]){
    const f=b.face(x+s*w/2,z-d/2,s*pi/2);
    for(let j=0;j<levels;j++)for(let i=0;i<cols;i++)
      windowBay(f,d*((i+.5)/cols-.5),top-(j+.524)*(top-.265)/levels,1.114,1.944,rows);
  }
}
function rear(b,x,z,w,top,levels,cols,rows=2){
  const f=b.face(x,z,pi);
  for(let j=0;j<levels;j++)for(let i=0;i<cols;i++)
    windowBay(f,w*((i+.5)/cols-.5),top-(j+.5)*(top-.615)/levels,1.217,1.924,rows);
}

function shutter(b,x,y,z,w=1.18,h=1.91,c=green){
  windowBay(b,x,y,w,h,4,3,z);
  for(const k of [-1,1]){
    const u=x+k*(w*.697+.106);
    b.box(u,y,z+.092,w*.387,h+.11,.111,c);
    for(const v of [-.417,0,.417])pane(b,u,y+v*h,z+.156,w*.387,.064,'#41473f');
  }
}
function flue(b,x,z,h,w=1.035){
  b.box(x,(h+b.foot)/2,z,w,h-b.foot,.81,red);
  b.box(x,h,z,w+.132,.246,.953,red);
  b.box(x,h+.178,z,w+.06,.126,.89,sand);
}
function deck(b,x,y,z,w,d,c=red) {
  b.box(x,(y+b.foot)/2,z-d/2,w,y-b.foot,d,c);
  b.box(x,y-.041,z-d/2,w+.21,.162,d+.209,stone);
}
function siding(f,x,z,w,h){
  for(let y=.618;y<h-.211;y+=.198)pane(f,x,y,z+.012,w,.014,'#b2afa2');
}
function dormer(f,x,y,z,w=1.66){
  f.box(x,y+.779,z-1.381,w,1.572,2.762,white);
  windowBay(f,x,y+.729,w-.47,1.275,4,3,z);
  gable(f,x,y+1.546,z,w,.587,2.826,wood);
}
function triple(f,x,y,z){
  f.box(x,y+.645,z-1.35,3.87,1.29,2.7,white);
  for(const dx of [-1.146,0,1.146])windowBay(f,x+dx,y+.627,.955,.874,2,2,z);
  hip(f,x,y+1.364,z,4,3,.817);
}
function gambrel(f,x,y,z,w,d){
  const shape=new T.Shape([[-.5,0],[.5,0],[.298,3.16],[0,4.386],[-.298,3.16]].map(([a,h])=>new T.Vector2(a*w,h)));
  f.add(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),x,y,z-d,wood);
  for(const s of [-1,1])for(const [p,l,t,h] of [[.399,.202,1.58,3.16],[.149,.298,3.773,1.226]]){
    const a=-s*Math.atan2(h,w*l),len=Math.hypot(w*l,h)+.15;
    f.add(new T.BoxGeometry(len,.19,d+.432).rotateZ(a),x+s*p*w,y+t+.096,z-d/2,iron);
    f.add(new T.BoxGeometry(len,.198,.174).rotateZ(a),x+s*p*w,y+t,z+.231,white);
  }
}

function alphaPhi(b){
  const y=.29;
  block(b,0,-1.55,10.9,8.625,6.31,'#f0ede5',y);
  siding(b,0,-1.55,10.9,6.31);
  gable(b.face(5.45,-5.862,pi/2),0,6.31,0,8.625,2.79,10.9,wood,'#8c8476');
  sides(b,0,-1.55,10.9,8.625,6.31,2,2);
  flue(b,-5.64,-5.62,9.42);
  for(const k of [-1,1]){
    shutter(b,3.27*k,2.236,-1.55,1,1.48);
    shutter(b,3.27*k,5.055,-1.55,1,1.4);
    deck(b,k*6.856,y,-2,2.842,6.552);
    for(const z of [-2.14,-5.3,-8.38])post(b,k*8.139,y,z,2.326,.094,false);
    const f=b.face(k*6.856,-2,0);
    for(const [c,d] of [[white,.206],[iron,.087]])
      f.add(new T.BoxGeometry(3.318,d,6.99).rotateZ(-k*.287),0,c===white?3.15:3.304,-3.25,c);
    for(const dx of [-.161,.161])post(b,k*1.242+dx,y,-.153,2.887,.101,false);
    windowBay(b,k*.796,1.808,.267,1.72,4,1,-1.55);
  }
  shutter(b,0,5.055,-1.55,1,1.4);
  entry(b,0,y,-1.55,1.06,2.192,green);
  b.box(0,1.45,-1.245,1.04,2.18,.078,green);
  gable(b,0,3.17,0,3,1.126,1.585,white);
  arch(b,0,3.117,.206,1.015,'#bcb1a0',white,.076);
  b.sign('ΑΦ',0,3.786,.268,3.921,.39,dark);
  deck(b,0,y,0,3,1.59);steps(b,0,y,0,2.3);

  // The addition steps down the lot behind a narrow pitched connector.
  const c='#e6e2d8',top=6.23;
  b.foot=Math.min(b.foot,b.grade(-7.96,-38.13)-.81);
  block(b,-1.645,-9.09,9.13,11.53,6.244,c);
  gable(b,-1.645,6.244,-6.009,9.13,2.647,14.804,c,'#8c8476');
  sides(b,-1.645,-9.09,9.13,11.53,6.244,2,3,4);
  block(b,-2.025,-20.59,11.87,17.54,top,c);
  rear(b,-2.025,-38.13,11.87,top,2,4,4);
  sides(b,-2.025,-20.59,11.87,17.54,top,2,5,4);
  // Truncated hip with a flat center, visible from northeast.
  hip(b,-2.025,top,-20.59,11.87,17.54,2.077,'#999283',6.55,10.41);
  b.box(-2.025,top+2.099,-29.36,6.538,.119,10.412,'#bdbbae');
}

function alphaDelta(b){
  const c='#d9d2bf',y=.62;
  block(b,3.24,-9.175,19.424,20.93,7.414,c);
  hip(b,3.24,7.414,-9.175,19.424,20.93,4.17,'#91897b');
  sides(b,3.24,-9.175,19.424,20.93,7.414,2,6);
  rear(b,3.24,-30.105,19.424,7.414,2,6);
  for(const x of [7.106,10.514]){
    dormer(b,x,7.405,-9.465);
    for(const v of [2.429,5.935])shutter(b,x,v,-9.175);
  }
  flue(b,12.921,-14,10.65);
  block(b,-.38,-2.199,12.942,9.8,7.58,c);
  siding(b,-.38,-2.199,12.942,7.58);
  hip(b,-.38,7.58,-2.199,12.942,9.9,3.198,'#928879');
  flue(b,-6.955,-5.212,10.49);
  for(const x of [-4.64,-.38,3.88]){
    shutter(b,x,5.959,-2.199);
    if(x!==-.38)for(const k of [-1,1])windowBay(b,x+k*.658,2.28,1.124,2.211,4,3,-2.199);
  }
  for(const k of [-1,1]){
    const f=b.face(-.38+k*6.471,-5.496,k*pi/2);
    shutter(f,0,5.959,0);
  }
  entry(b,-.38,y,-2.199,1.871,2.68);
  deck(b,0,y,0,16.88,9.161);
  hip(b,0,3.886,0,16.932,9.197,1.475);
  for(const x of [-8.229,-5.141,-2.013,1.674,4.819,8.229])post(b,x,y,-.14,3.191,.113,false);
  for(const z of [-3.061,-5.947,-8.966])post(b,8.229,y,z,3.19,.113,false);
  hip(b,-10.754,3.831,-8.675,5.816,5.206,1.137);
  for(const x of [-13.381,-8.253])for(const z of [-8.966,-13.49])post(b,x,b.foot,z,3.772-b.foot,.125,false);
  b.sign('ALPHA DELTA PI',-.38,3.769,.34,4.857,.45,green);
  steps(b,-.38,y,0,3.19);
}

function franklin307(b){
  const y=.693,c='#e8e6de';
  block(b,0,-2.835,15.98,14.59,7.94,c);
  hip(b,0,7.94,-2.835,15.98,14.59,3.925,dark);
  siding(b,0,-2.835,15.94,7.94);
  sides(b,0,-2.835,15.98,14.59,7.94,2,4);
  block(b,-1.406,-17.411,11.82,10.7,7.245,c);
  hip(b,-1.406,7.245,-17.411,11.82,10.7,2.351);
  sides(b,-1.406,-17.411,11.82,10.7,7.245,2,3);
  rear(b,-1.406,-28.111,11.82,7.245,2,4);
  block(b,8.05,-19.349,7.03,7.54,3.442,c);
  hip(b,8.05,3.442,-19.349,7.03,7.54,1.207);
  sides(b,8.05,-19.349,7.03,7.54,3.442,1,2);
  block(b,9.685,-26.572,10.529,7.324,6.493,c);
  hip(b,9.685,6.493,-26.572,10.529,7.324,1.829);
  sides(b,9.685,-26.572,10.529,7.324,6.493,2,2);
  for(const x of [6.128,9.655,13.159])windowBay(b,x,5.15,1.232,1.913,4,3,-26.572);
  windowBay(b,13.159,1.8,1.232,1.913,4,3,-26.572);
  rear(b,9.685,-33.896,10.529,6.493,2,4);
  for(const x of [6.36,9.671])windowBay(b,x,1.848,2.324,2.163,4,5,-19.349);
  triple(b,0,8.151,-3.62);
  for(const k of [-1,1]){
    triple(b.face(7.26*k,-10.14,k*pi/2),0,8.18,0);
    flue(b,4.253*k,-10.746,11.689);
    for(const v of [2.492,6.209])shutter(b,k*5.033,v,-2.835,1.539,2.126,dark);
    for(const x of [2.34,7.341]){
      b.box(k*x,y+.481,-.371,.92,.958,.91,white);
      for(const dx of [-.227,.227])post(b,k*x+dx,y+.961,-.372,2.351,.135);
    }
    rail(b,k*4.84,y,-.371,4.22);
  }
  b.box(0,6.005,-2.675,3.564,3.484,.446,white);
  for(const k of [-1,1])windowBay(b,k*.756,6.176,1.285,2.211,4,3,-2.452);
  entry(b,0,y,-2.835,1.429);
  deck(b,0,y,0,15.972,2.864);hip(b,0,4.148,0,16.21,3.79,1.337,dark);
  steps(b,0,y,0,3.735);
}

function lambda(b){
  const y=.64,c='#dce2df',top=7.381;
  block(b,0,-2.854,14.396,11.61,top,c);
  gable(b.face(7.198,-8.659,pi/2),0,top,0,11.61,3.876,14.396,white);
  siding(b,0,-2.854,14.396,top);
  block(b,-.946,-14.454,12.894,5.413,7.24,c);
  gable(b.face(-.946,-19.867,pi),0,7.24,0,12.894,3.631,8.74,c);
  rear(b,-.946,-19.867,12.894,7.24,2,5);
  sides(b,-.946,-14.454,12.894,5.413,7.24,2,2);
  for(const k of [-1,1]){
    const f=b.face(k*7.757,-8.659,k*pi/2);
    flue(b,4.327*k,-10.684,11.052);
    for(const n of [2.326,5.928])shutter(b,k*4.727,n,-2.854,1.331,1.932,iron);
    windowBay(b,k*.706,5.913,1.156,1.956,3,2,-2.854);
    f.box(0,(top+b.foot)/2,-.38,5.02,top-b.foot,.76,c);
    gable(f,0,top,0,5.02,2.001,3.428,white);
    arch(f,0,7.902,.051,.662,iron,white);
    for(const x of [-1.292,1.292])for(const v of [2.319,5.931])windowBay(f,x,v);
    for(const x of [1.925,4.876,6.692])post(b,k*x,y,-.221,3.25,.164,false);
    rail(b,4.29*k,y,-.219,4.711);
  }
  b.box(0,7.687,-4.28,5.192,1.059,3.109,white);
  gable(b,0,8.184,-2.728,5.192,2.117,5.891,c);
  windowBay(b,0,8.437,1.211,1.214,2,3,-2.728);
  arch(b,0,9.056,-2.52,.65,glass,white);
  for(const k of [-1,1])windowBay(b,k*1.162,8.30,.814,.898,2,2,-2.728);
  entry(b,0,y,-2.854,1.564,2.529);
  deck(b,0,y,0,13.996,2.92);
  hip(b,0,4.032,0,14.023,4.227,1.157);
  steps(b,0,y,0,3.234);
}

function piKapp(b){
  const y=.888,c='#8e4836';
  for(const [x,z,w,d,h,g,n] of [[-8.247,-4.366,8.33,7.445,7.416,3.25,2],[9.133,-3.9,10.318,12.421,7.899,5.091,3]]){
    block(b,x,z,w,d,h,c,y);
    gable(b,x,h,z,w,g,d,c,dark);
    sides(b,x,z,w,d,h,2,n+1);
    arch(b,x,h+g*.563,z+.06,.617,glass);
    b.box(x,h+g*.563,z+.08,1.483,.136,.26,stone);
    if(n===3)for(const k of [-1,1])windowBay(b,x+k*.56,h+1.356,.901,1.728,4,2,z);
    for(let j=0;j<n;j++){
      const u=x+w*((j+.5)/n-.5);
      windowBay(b,u,h-1.575,1.964,1.818,4,4,z);
      windowBay(b,u,n===3?2.172:2.513,1.964,n===3?2.465:1.943,5,4,z);
    }
    const front=n===3?-1.328:-1.936;
    deck(b,x,y,front,w,front-z);
    hip(b,x,4.036,front,w,front-z+.394,.769,dark);
    for(let j=0;j<=n;j++)post(b,x+(w-.463)*(j/n-.5),y,front-.226,3.063,.151,false);
  }
  block(b,-6.453,-11.651,8.63,12.635,6.957,c);
  hip(b,-6.453,6.957,-11.651,8.63,12.635,2.522,dark);
  rear(b,-6.453,-24.286,8.63,6.957,2,3);
  sides(b,-6.453,-11.651,8.63,12.635,6.957,2,3);
  rear(b,6.063,-16.321,16.42,7.899,2,5);
  flue(b,-12.525,-9.864,9.221);
  block(b,-.05,-4.433,8.206,11.875,7.368,'#c7b49f',y);
  gable(b.face(4.052,-10.37,pi/2),0,7.368,0,11.875,3,8.206,wood);
  for(const x of [-2.826,0,2.826]){
    windowBay(b,x,5.99,1.5,1.736,4,4,-4.433);
    if(x)windowBay(b,x,2.507,1.862,1.944,4,6,-4.433);
  }
  entry(b,0,y,-4.433,1.501,2.369,'#263e4c');
  deck(b,0,y,-1.823,8.5,2.697);deck(b,0,y-.012,0,5,1.971);
  hip(b,0,4,-1.5,8.839,3.55,.98,dark);
  for(const k of [-1,1]){
    b.box(k*2.148,y+.393,-.337,.645,.814,.645,c);
    post(b,k*2.148,y+.8,-.337,2.214,.162,false);
    const g=b.grade(k*7.39,3);
    b.box(k*7.39,g-.213,3,10.789,1.255,.476,'#847668');
    b.box(k*7.39,g+.445,3,10.932,.095,.598,sand);
  }
  gable(b,0,3.86,0,4.792,1.39,4.23,white,dark);
  b.sign('ΠΚΦ',0,4.28,.168,6,.639,dark);
  steps(b,0,y,0,3.619);
}

function tudor(b){
  const clay='#914936',beam='#402e27',c='#eae0c9',top=7.871;
  block(b,.831,-2.122,22.561,13.169,top,clay);
  gable(b.face(12.111,-8.706,pi/2),0,top,0,13.169,5.679,22.56,clay,dark,beam);
  block(b,7.622,-15.281,11.819,6.569,7.633,'#c5b29c');
  gable(b.face(7.622,-21.85,pi),0,7.633,0,11.819,4.345,9.94,c,dark,beam);
  sides(b,.831,-2.122,22.561,13.169,top,2,4);
  rear(b,-4.383,-15.291,12.121,top,2,4);
  rear(b,7.622,-21.85,11.819,7.633,2,4);
  sides(b,7.622,-15.281,11.819,6.569,7.633,2,2);
  flue(b,2.817,-9.101,13.818,1.729);
  for(const [x,w,z,east] of [[-7.833,5.352,-1.624,false],[8.396,8.386,-1.04,true]]){
    block(b,x,z,w,3.113,top,clay);
    gable(b,x,top,z,w,4.528,4.776,c,dark,beam);
    if(east)b.box(x,5.895,z+.06,w,4.071,.17,c);
    for(const t of [-.78,-.441,0,.441,.78]){
      const h=(1-Math.abs(t))*4.527+(east?4.06:0);
      b.box(x+t*w/2,top+h/2-(east?4.06:0),z+.202,.152,h,.128,beam);
    }
    for(const k of [-1,1]){
      if(east)b.box(x+w*.485*k,5.912,z+.23,.185,4,.109,beam);
      b.add(new T.BoxGeometry(.147,Math.hypot(.184*w,1.575),.117).rotateZ(-k*Math.atan2(.184*w,1.575)),x+k*w*.202,top+.788,z+.204,beam);
    }
    for(const h of (east?[4.053,5.016,7.171,top]:[top]))b.box(x,h,z+.242,w+.115,.148,.196,beam);
    for(const h of [2.453,6.037,9.227])windowBay(b,x,h,h>8?1.285:1.992,h>8?1.433:1.808,4,4,z+.194,beam);
  }
  // Cast-stone entry, tall stair bay and crenellated front.
  const rubble='#917d6a';
  b.box(-.446,(b.foot+8.373)/2,-1.729,9.509,8.373-b.foot,1.021,rubble);
  b.box(0,(b.foot+7.572)/2,-.67,4.605,7.572-b.foot,1.34,rubble);
  b.box(3.153,(b.foot+7.207)/2,-1.003,1.982,7.207-b.foot,1.121,sand);
  for(let j=0;j<7;j++)b.box(-4.715+j*1.45,8.587,-1.721,.78,.51,1.047,rubble);
  for(let j=0;j<4;j++)b.box(-1.946+j*1.285,7.775,-.672,.728,.459,1.345,rubble);
  for(const x of [-4.94,-2.765]){
    b.box(x,3.042,-.896,.431,6.742,.751,rubble);
    b.box(x,6.417,-.896,.512,.328,.814,stone,.27);
  }
  for(const v of [2.477,5.825]){
    windowBay(b,-3.83,v,.924,1.438,4,2,-1.218,sand);
    windowBay(b,3.131,v-.212,1.227,2.756,7,3,-.442,stone);
  }
  entry(b,0,.577,0,2.018,2.079,oak,stone);
  arch(b,0,2.657,.391,1.064,oak,stone,.345);
  for(const k of [-1,1]){
    windowBay(b,k*.591,5.738,.767,1.514,4,2,0,stone);
    b.box(k*1.256,1.642,.237,.367,2.287,.41,stone);
    b.add(new T.BoxGeometry(.917,.181,.532).rotateZ(-k*.367),k*.949,4.333,.209,stone);
  }
  b.box(0,4.346,.285,.688,.734,.537,white);
  b.add(new T.CylinderGeometry(.393,0,.393,5),0,3.791,.285,white);
  steps(b,0,.577,.38,3.039);
}

function anthony(b){
  const y=.4,c='#a0523b';
  block(b,0,0,25.759,10.267,6.93,c,y);
  gable(b.face(12.8795,-5.1335,pi/2),0,6.93,0,10.267,1.15,25.759,c,dark);
  rear(b,0,-10.267,25.759,6.93,2,5);
  sides(b,0,0,25.759,10.267,6.93,2,2);
  for(const x of [-9.617,-4.834,5.23,9.938]){
    b.box(x,3.552,.034,2.984,5.811,.098,'#d4cfb9');
    for(const k of [-1,1]){
      windowBay(b,x+k*.683,1.898,1.168,1.979,1,1,.083);
      windowBay(b,x+k*.683,5.111,1.168,2.185,1,1,.083);
      pane(b,x+k*.683,5.691,.259,1.183,.073,white);
    }
  }
  windowBay(b,0,5.146,4.765,2.373,2,4);
  windowBay(b,-.607,1.922,3.548,2.716,1,3);
  pane(b,-.607,2.662,.195,3.619,.089,white);
  entry(b,1.772,y,0,1.064,2.353,oak);
  b.box(1.772,y+1.195,.31,1.063,2.347,.038,'#81503a');
  b.box(1.443,y+1,.391,.043,.34,.065,stone);
  b.box(0,3.633,.895,5.566,.168,1.867,iron);
  deck(b,0,y,1.705,5.322,1.743);steps(b,0,y,1.705,4.396);
}

function cameron207(b){
  const y=.829,c='#a75942';
  block(b,0,-1.696,22.39,11.222,7.421,c,y);
  gable(b.face(11.195,-7.307,pi/2),0,7.421,0,11.222,3.872,22.39,c);
  rear(b,0,-12.918,22.39,7.421,2,7);
  b.box(0,8.241,-11.055,15.307,2.109,2.519,c);
  b.box(0,9.341,-10.899,15.619,.164,3.132,iron,.083);
  for(let j=-2;j<=2;j++)windowBay(b.face(0,-12.314,pi),j*2.957,8.363,1.33,1.29);
  for(let j=-3;j<=3;j++){
    windowBay(b,3.185*j,5.808,1.215,1.93,4,3,-1.696);
    if(j){
      windowBay(b,3.185*j,2.536,1.215,1.93,4,3,-1.696);
      dormer(b,3.185*j,7.508,-2.492);
    }
  }
  entry(b,0,y,-1.696,1.372,2.355,oak);
  b.box(0,2.046,-1.395,1.339,2.327,.041,oak);
  for(const k of [-1,1]){
    for(const t of [1.329,2.119,2.882])b.box(k*.309,t,-1.358,.501,t>2.6?.384:.662,.046,'#794a32');
    windowBay(b,k*1.079,2.193,.414,2.055,4,1,-1.696);
    const f=b.face(k*11.195,-7.307,k*pi/2);
    entry(f,0,y,0,1.293,2.511);
    for(const t of [5.808,8.87])windowBay(f,0,t,1.184,1.472);
    for(const x of [1.898,4.983])post(b,k*x,y,-.359,6.178,.239);
  }
  deck(b,0,y,0,10.689,1.741);
  b.box(0,7.184,-.85,11.181,.507,2.342,white);
  for(const t of [6.96,7.467])b.box(0,t,-.835,11.443,.091,2.478,stone);
  steps(b,0,y,0,3.223);
}

function chiPhi(b){
  const y=1.117,c='#eae5d8';
  block(b,-5.59,-2.424,21.913,10.999,7.912,c,y);
  gambrel(b.face(5.367,-7.924,pi/2),0,7.912,0,10.999,21.913);
  rear(b,-5.59,-13.423,21.913,7.912,2,7);
  sides(b,-5.59,-2.424,21.913,10.999,7.912,2,3);
  for(const x of [-3.824,0,3.824]){
    if(x)windowBay(b,x,2.584,1.419,2.669,5,4,-2.424);
    shutter(b,x,6.232,-2.424);
    dormer(b,x,8.099,-2.776);
  }
  entry(b,0,y,-2.332,1.564,2.617);
  deck(b,0,y,0,10.733,2.43);
  b.box(0,7.794,-1.244,11.164,.365,3.062,white);
  b.box(0,8.058,-1.329,11.329,.218,3.241,iron,-.124);
  for(const x of [-5,-1.94,1.94,5])post(b,x,y,-.336,6.496,.197,false);
  block(b,-9.231,.411,7.6,6.796,7.91,c,y);
  gambrel(b,-9.231,7.91,.411,7.6,9.852);
  for(const k of [-1,1]){
    windowBay(b,-9.218+k*.626,6.145,1.006,1.837,4,3,.411);
    b.box(-9.218+k*1.493,6.145,.497,.462,1.993,.122,green);
  }
  const left=b.face(-13.031,-2.738,-pi/2);
  for(const x of [-1.531,1.531])for(const h of [2.76,6.145])shutter(left,x,h,0);
  windowBay(b,-9.231,9.402,1.625,1.796,4,4,.411);
  b.box(-9.231,2.418,.779,4.143,3.466,1.113,wood);
  windowBay(b,-9.231,2.794,3.694,2.149,4,6,1.336);
  hip(b,-9.231,4.204,1.416,4.46,1.384,.821);
  flue(b,-12.459,-6.093,12.656);
  flue(b,4.819,-8.316,12.499);
  steps(b,0,y,0,3.37);
}

function phiDelt(b){
  const y=1.552,c='#994935',base=8.367;
  block(b,0,-4.394,22.493,11.045,base,c,y);
  gambrel(b.face(11.2465,-9.917,pi/2),0,base,0,11.045,22.493);
  sides(b,0,-4.394,22.493,11.045,base,2,3);
  rear(b,0,-15.439,22.493,base,2,7);
  for(const x of [-9.231,-4.106,0,4.106,9.231]){
    shutter(b,x,6.779,-4.394,1.341,1.93,dark);
    if(x)shutter(b,x,3.329,-4.394,1.342,2.254,dark);
    if(Math.abs(x)>5||!x)dormer(b,x,8.49,-4.874);
  }
  deck(b,0,y,0,11.988,4.422);
  for(const x of [-5.526,-2.336,2.336,5.526])post(b,x,y,-.402,6.282,.27);
  b.box(0,8.063,-2.139,12.331,.51,4.875,white);
  b.box(0,8.392,-2.139,12.673,.16,5.007,stone);
  rail(b,0,8.428,-.269,11.771);
  for(const k of [-1,1])rail(b.face(k*5.861,-2.402,k*pi/2),0,8.428,0,4.309);
  entry(b,0,y,-4.394,1.767,2.473);
  gable(b,0,4.344,-3.919,2.571,.761,.521,white,stone);
  block(b,-17.976,-2.825,13.521,13.752,7.916,c,y);
  hip(b,-17.976,7.916,-2.825,13.521,13.752,3.811);
  rear(b,-17.976,-16.577,13.521,7.916,2,4);
  sides(b,-17.976,-2.825,13.521,13.752,7.916,2,4);
  for(const x of [-22.502,-18.026,-13.55])for(const h of [3.36,6.298])shutter(b,x,h,-2.825);
  deck(b,-19.313,y,-1.385,10.713,1.471);
  hip(b,-19.313,4.932,-1.385,10.713,1.977,.554);
  for(const x of [-24.228,-21.083,-17.672,-14.394])post(b,x,y,-1.634,3.271,.154);
  steps(b,0,y,0,3.978);
}

function webb(b){
  const y=.498,c='#e7e6df';
  block(b,0,-2.756,13.046,9.175,7.276,c);
  hip(b,0,7.276,-2.756,13.046,9.175,3.633);
  triple(b,0,7.635,-3.653);
  siding(b,0,-2.756,13.046,7.276);
  sides(b,0,-2.756,13.046,9.175,7.276,2,3);
  entry(b,0,y,-2.756,1.378,2.471,dark);
  windowBay(b,0,5.641,1.646,1.888,4,4,-2.756);
  for(const k of [-1,1]){
    for(const h of [2.365,5.641])shutter(b,k*4.29,h,-2.756,1.265,1.931,dark);
    for(const x of [1.844,5.317,9.056])post(b,k*x,y,-.362,3.015,.146);
    for(const z of [-3.054,-5.791,-8.459,-11.085])post(b,k*9.056,y,z,3.015,.146);
    hip(b,k*7.952,3.68,-.479,2.863,10.866,1.086);
  }
  deck(b,0,y,0,18.931,11.395);
  hip(b,0,3.645,0,18.931,3.896,1.122);
  block(b,-5.711,-10.429,23.728,7.535,6.964,c);
  hip(b,-5.711,6.964,-10.429,23.728,7.535,2.316);
  block(b,-8.957,-17.964,17.327,3.409,6.736,c);
  hip(b,-8.957,6.736,-17.964,17.327,3.409,1.387);
  rear(b,-13.302,-21.373,8.647,6.736,2,3);
  sides(b,-5.711,-10.429,23.728,7.535,6.964,2,3);
  block(b,-4.607,-21.352,8.686,8.55,6.781,c);
  hip(b,-4.607,6.781,-21.352,8.686,8.55,2.122);
  rear(b,-4.607,-29.902,8.686,6.781,2,3);
  sides(b,-4.607,-21.352,8.686,8.55,6.781,2,2);
  for(const x of [-15.393,-11.323])for(const h of [2.332,5.638])shutter(b,x,h,-10.429);
  steps(b,0,y,0,3.464);
}
