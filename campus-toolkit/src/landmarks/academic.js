// Local +Z points out toward each building's main approach. See research/Academic.md.
import * as T from 'three';
import { site } from './athleticsKit.js';

const white='#fcf7e8', stone='#d3c5b0', sand='#ae9b86', dark='#34363a', tile='#ac523b';
const iron='#56605e', red='#a2533e', oak='#533226', glass='#384c57', warm='#eadac6';
const pi=Math.PI;
const fronts={
  w44342984:[13,swain],w44341749:[15,morehead],w44343570:[3,curtis],
  w33850373:[0,owl],w44342001:[6,hyde],w44342542:[6,person],
  w44341160:[13,love],w44341229:[17,president],w44341250:[6,hickerson],
  w44342711:[2,evergreen],w44341148:[14,press],w44341273:[9,coates],
};
export const academicLandmarks=Object.fromEntries(Object.entries(fronts).map(([id,[edge,draw]])=>
  [id,ctx=>{
    const ring=ctx.building.rings[0], [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
    const X=(x+u)/2,Z=(z+v)/2,a=Math.atan2(v-z,x-u),s=Math.sin(a),c=Math.cos(a);
    const b=site(ctx,X,Z,a);
    b.foot=Math.min(...ring.map(p=>ctx.heightAt(...p)))-ctx.heightAt(X,Z)-.87;
    b.ring=ring.map(([p,q])=>[c*(p-X)-s*(q-Z),s*(p-X)+c*(q-Z)]);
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
function hip(f,x,y,z,w,d,h,c=iron){
  const g=new T.BoxGeometry().toNonIndexed(),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const ridge=p.getY(i)>0;
    p.setXYZ(i,p.getX(i)*(ridge?Math.max(.164,w-d*.81):w+.53),ridge?h:0,
      p.getZ(i)*(ridge?Math.max(.152,d-w*.81):d+.532));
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
function clapboard(b,w,h,z){
  for(let y=.824;y<h-.263;y+=.179)pane(b,0,y,z+.018,w,.015,'#b3a793');
}

function swain(b){
  const brick='#cf9a7f',buff='#e6bc9c',y=1.04;
  block(b,-.339,-3.884,40.379,17.789,10.486,brick,y);
  gable(b.face(-.339,-12.779,pi/2),0,10.48,20.199,17.82,4.622,40.41,brick,tile,stone);
  sides(b,-.339,-3.884,40.379,17.789,10.486,2,4);
  block(b,6.501,-21.592,25.983,19.268,9.838,buff);
  hip(b,6.501,9.838,-21.592,25.983,19.268,3.61);
  sides(b,6.501,-21.592,25.983,19.268,9.838,2,5);
  block(b,-12.971,-26.19,13.027,14.274,7.126,brick);
  b.box(-12.971,7.155,-33.327,13.51,.13,14.51,stone);
  block(b,10.872,-40.671,14.032,16.78,9.312,buff);
  gable(b,10.872,9.289,-40.726,14.233,2.977,16.77,buff);
  sides(b,10.872,-40.671,14.032,16.78,9.312,2,4);
  rear(b,10.872,-57.451,14.032,9.312,2,4);
  rear(b,-12.971,-40.464,13.027,7.126,2,4);
  sides(b,-12.971,-26.19,13.027,14.274,7.126,2,4);
  const f=b.face(0,-3.884);
  for(const k of [-1,1]){
    for(let j=0;j<4;j++){
      const x=k*(6.491+j*3.567);
      for(const v of [3.236,7.67]){
        windowBay(f,x,v,2.015,2.594,3,2);
        f.box(x,v,.201,.154,2.771,.235,buff);
        f.box(x,v+.711,.204,2.264,.153,.199,buff);
        f.box(x,v+1.482,.214,2.621,.155,.381,stone);
      }
      f.box(x+k*1.774,5.597,.161,.423,9.02,.398,buff);
    }
    f.box(k*4.147,5.713,.394,.723,9.547,.842,buff);
  }
  f.box(0,9.897,.287,40.226,.325,.74,stone);
  f.box(0,5.752,.473,8.19,9.528,.96,buff);
  gable(f,0,10.275,.951,8.703,5.423,7.286,brick,tile,stone);
  for(const k of [-1,1])for(let j=0;j<2;j++)
    f.box(k*(3.968-j*1.903),10.868+j*2.215,.921,.566,1.688,.416,buff);
  f.box(0,15.532,.81,.818,.596,.53,brick);
  windowBay(f,0,12.619,.784,1.322,4,2,1.047);
  for(const k of [-1,1])windowBay(f,k*1.827,7.864,1.92,2.141,3,2,1.016);
  for(const x of [-2.773,0,2.773])entry(f,x,y,1.034,1.744,3.004);
  b.box(0,y-.887,-1.525,9.896,1.774,3.451,stone);
  for(let i=-1.5;i<=1.5;i++)b.box(i*2.692,2.771,-.122,.629,3.474,.71,buff);
  b.box(0,5.244,-1.529,8.899,1.41,3.449,brick);
  b.box(0,5.963,-1.509,9.154,.214,3.713,stone);
  for(const x of [-2.692,0,2.692]){
    // The arc soffits are cut out of the arch spandrels, leaving the porch open.
    const sh=new T.Shape();
    sh.moveTo(-1.053,0);sh.absarc(0,0,1.053,pi,0,true);sh.lineTo(1.053,1.16);sh.lineTo(-1.053,1.16);
    b.add(new T.ExtrudeGeometry(sh,{depth:.631,bevelEnabled:false}).scale(1,.481,1),x,4.015,-.454,buff);
  }
  steps(b,0,y,.206,8.689);
  b.sign('SWAIN HALL',0,5.267,.263,5.24,.522,oak);
  ramp(b,4.718,14.624,-1.131,y);
}
function owl(b){
  const c='#c6b9a2',h=14.574,y=.364;
  block(b,0,0,27.98,18.027,h,c,y);
  hip(b,0,h,0,27.98,18.027,2.316);
  for(const k of [-1,1])b.box(k*8.32,h+.781,-9.311,1.295,4.721,1.583,c);
  for(const [x,z,a,w,n] of [[0,0,0,27.98,9],[0,-18.027,pi,27.98,9],[-13.99,-9.014,-pi/2,18.027,5],[13.99,-9.014,pi/2,18.027,5]]){
    const f=b.face(x,z,a),front=a===0||a===-pi/2;
    f.box(0,h-.421,.117,w+.57,.23,.418,sand);
    f.box(0,h+.113,.106,w+.16,.46,.322,c);
    gable(f,0,h+.306,.179,6.923,2.285,4.691,c,iron,sand);
    arch(f,0,h+.634,.228,.419,glass,sand);
    for(let i=-(n-1)/2;i<=(n-1)/2;i++)for(let j=0;j<3;j++){
      if(front&&!i&&!j)continue;
      const u=i*w/n,v=2.774+j*4.413;
      windowBay(f,u,v,i===0&&n===5?2.959:1.426,2.771,2,i===0&&n===5?4:1);
      f.box(u,v+.633,.177,1.452,.077,.038,white);
      f.box(u,v+1.583,.081,1.912,.255,.273,sand);
    }
    if(!front)continue;
    f.box(0,9.452,.092,n===5?4.214:8.826,.596,.302,sand);
    for(let i=-4;i<=4;i++)f.add(new T.CircleGeometry(.177,8),i*(n===5?.414:.916),9.463,.266,warm);
    arch(f,0,y+2.405,.204,1.736,dark,c,.21);
    f.box(0,y+1.32,.144,3.603,2.612,.153,dark);
    for(let i=0;i<4;i++){
      const r=1.278+i*.201,z=.244+i*.109;
      f.add(new T.RingGeometry(r,r+.215,16,1,0,pi),0,y+2.404,z,sand);
      for(const k of [-1,1])post(f,k*(r+.101),y,z,2.429,.089,true,sand);
    }
    entry(f,0,y,.226,1.799,2.791,white,stone);
    f.box(0,y+4.668,.222,5.624,.779,.445,warm);
    f.sign('HENRY OWL BUILDING',0,y+4.674,.459,5.346,.57,sand);
    f.box(0,y-.411,.872,4.455,.846,1.847,stone);
  }
  steps(b,0,y,1.802,4.44);
}
function curtis(b){
  const wall='#974b39',metal='#a59b8e',glass2='#273e49';
  block(b,.437,-1.448,12.703,20.138,4.012,glass2,.128);
  b.box(.719,8.679,-11.336,13.972,9.079,22.671,wall);
  b.box(.719,4.086,-11.336,14.128,.201,22.913,dark);
  b.box(.719,13.278,-11.336,14.012,.153,22.788,iron);
  for(const [x,z,a,w,n] of [[.719,0,0,13.972,6],[.719,-22.671,pi,13.972,6],[-6.267,-11.336,-pi/2,22.671,10],[7.705,-11.336,pi/2,22.671,10]]){
    const f=b.face(x,z,a),pitch=(w-.481)/n;
    for(let i=0;i<n;i++){
      const u=(i+.5-n*.5)*pitch;
      f.box(u,8.821,.028,pitch-.378,7.572,.133,i%2?'#324d60':'#496479');
      f.box(u,8.821,.111,.053,7.621,.066,metal);
      f.box(u,8.928,.11,pitch-.337,.867,.07,'#62737a');
      f.box(u+pitch/2,8.838,.115,.357,7.816,.293,wall);
      for(const v of [7.102,10.981])pane(f,u,v,.157,pitch-.513,.045,white);
    }
  }
  for(const [x,z,a,w,n] of [[.437,-1.448,0,12.703,7],[.437,-21.586,pi,12.703,7],[-5.915,-11.517,-pi/2,20.138,12],[6.789,-11.517,pi/2,20.138,12]]){
    const f=b.face(x,z,a);
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5);
      f.box(u,2.083,.064,w/n-.081,3.665,.167,i%4===2?'#45535b':'#314653');
      f.box(u+w/n/2,2.076,.152,.076,3.82,.1,metal);
      if(!(i%2))f.add(new T.CylinderGeometry(.116,.116,.036,8),u,3.956,.753,'#ffebcc');
    }
    f.box(0,3.312,.179,w,.077,.059,metal);
    if(n===7){
      f.box(4.589,2.073,.19,3.468,3.738,.363,stone);
      entry(f,1.12,.121,.223,2.13,2.967,metal,metal);
    }
  }
  b.sign('C U R T I S   M E D I A   C E N T E R',-.517,4.615,.052,10.994,.607,white);
  b.box(0,.045,-.433,12.985,.141,2.367,stone);
}
function morehead(b){
  const c='#bfb9ac',slab='#9e978c',h=24.847;
  const outline=new T.Shape(b.ring.map(([x,z])=>new T.Vector2(x,-z)));
  b.add(new T.ExtrudeGeometry(outline,{depth:h-b.foot,bevelEnabled:false}).rotateX(-pi/2),0,b.foot,0,c);
  for(let j=0;j<b.ring.length;j++){
    const [x,z]=b.ring[j],[u,v]=b.ring[(j+1)%b.ring.length];
    const w=Math.hypot(x-u,z-v),f=b.face((x+u)/2,(z+v)/2,Math.atan2(v-z,x-u));
    const open=[1,8,11,13,17,19,22,25,27,31].includes(j);
    f.box(0,h-.228,.072,w+.22,.384,.283,stone);
    for(let i=0;i<5;i++){
      const y=2.78+4.881*i;
      f.box(0,y+2.137,.035,w,.104,.125,slab);
      if(w<2)continue;
      if(open){
        f.box(0,y,.076,w-.553,2.133,.175,glass);
        for(let k=1;k<w/1.519;k++)f.box(-w/2+k*1.519,y,.142,.117,2.178,.089,slab);
        f.box(0,y-1.119,.186,w,.354,.529,stone);
      }else{
        const n=Math.ceil(w/.919);
        for(let k=0;k<n;k++)f.box(w*((k+.5)/n-.5),y,.036,.081,4.322,.121,stone);
      }
    }
  }
  for(const [x,z,w,d] of [[-18.677,-12.188,14.622,8.051],[.3,-12.762,13.123,10.776],[16.193,-8.299,6.212,5.816]]){
    b.box(x,h+1.95,z,w,3.917,d,slab);
    for(let i=0;i<11;i++)b.box(x,h+.31+i*.315,z,w+.29,.131,d+.224,iron);
    b.box(x,h+3.927,z,w+.386,.216,d+.28,stone);
  }
  entry(b,-1.233,.249,.143,3.276,3.214,iron,slab);
  b.box(-1.223,4.017,.991,6.593,.452,2.414,stone);
  b.sign('MOREHEAD CHEMISTRY LABS',-1.224,4.024,2.216,6.116,.397,dark);
  steps(b,-1.23,.249,.54,4.449);
}
function person(b){
  const c='#884533',roof='#504a47',y=.728;
  for(const [z,d] of [[0,11.994],[-32.417,11.276]]){
    block(b,0,z,17.219,d,6.318,c,y);
    gable(b.face(0,z-d/2,pi/2),0,6.305,8.613,d,3.114,17.226,c,roof,stone);
    for(const s of [-1,1]){
      const f=b.face(s*8.61,z-d/2,s*pi/2);
      for(const x of [-2.344,2.344])roundBay(f,x);
      windowBay(f,0,7.61,.601,.955,2,1);
    }
  }
  block(b,0,-11.951,9.928,20.544,6.199,c,y);
  gable(b,0,6.18,-11.759,9.948,2.778,21.296,c,roof);
  function roundBay(f,x,blind=false){
    if(!blind)windowBay(f,x,2.801,1.51,2.657,6,4);
    else f.box(x,2.8,.033,1.54,2.725,.105,'#7c3d2e');
    arch(f,x,4.135,.131,.801,blind?'#7c3d2e':glass,blind?red:white);
    if(!blind)for(let i=1;i<6;i++){
      const a=i*pi/6;
      f.add(new T.BoxGeometry(.034,.798,.041).rotateZ(a),x-.399*Math.sin(a),4.135+.399*Math.cos(a),.191,white);
    }
  }
  for(const s of [-1,1]){
    const f=b.face(0,s<0?-43.693:0,s<0?pi:0);
    for(const x of [-6.698,-3.423,3.423,6.698])roundBay(f,x);
    entry(f,0,y,0,1.628,2.927,white,stone);arch(f,0,3.889,.191,1.123,glass,white);
    const side=b.face(s*4.964,-22.268,s*pi/2);
    for(let i=0;i<6;i++){
      const x=(i-2.5)*3.274;
      if(s<0&&(i===1||i===5))entry(side,x,y,0,1.343,2.672,white);
      else roundBay(side,x,true);
    }
  }
  steps(b,0,y,.344,2.739);
}
function hyde(b){
  const c='#a8543a',roof='#67706a',y=.62;
  for(const [x,z,w,d] of [[0,0,11.354,20.073],[-5.51,-22.016,34.376,11.256]]){
    block(b,x,z,w,d,9.441,c,y);
    hip(b,x,9.441,z,w,d,2.973,roof);
    const f=b.face(x,z),back=b.face(x,z-d,pi);
    for(let i=0;i<(x?7:3);i++){
      const u=(i-(x?3:1))*(x?4.412:3.243);
      windowBay(f,u,7.368,1.163,2.206,4,2);
      if(u)windowBay(f,u,2.872,1.224,2.426,3,2);
      windowBay(back,u,3.129,1.134,2.213,3,2);
      windowBay(back,u,7.181,1.187,2.223,4,2);
    }
    entry(f,0,y,0,1.814,2.917,white);
    arch(f,0,3.727,.193,1.073,glass,white);
    sides(b,x,z,w,d,9.441,2,x?3:4,4);
  }
  gable(b,0,9.414,.139,11.395,2.914,6.526,c,roof,stone);
  steps(b,0,y,.37,3.076);
  block(b,-.928,-18.763,14.344,3.373,8.326,red);
  block(b,-8.792,-7.513,6.514,3.789,4.499,c);
  const x=-17.227,z=-9.5;
  b.box(x+4.13,5.269,z-.233,1.192,3.671,1.307,c);
  const oct=(t,r,a,h,material)=>b.add(new T.CylinderGeometry(t,r,h,8).rotateY(pi/8),x,a,z,material);
  oct(6.126,6.126,(b.foot+4.993)/2,4.993-b.foot,c);
  oct(6.879,6.853,4.969,.464,white);
  oct(1.986,6.829,5.982,1.701,roof);
  oct(1.877,1.877,7.829,2.186,white);
  oct(2.149,2.149,8.934,.26,stone);
  oct(.127,2.267,9.522,1.052,roof);
  for(let i=0;i<8;i++){
    const f=b.face(x,z,i*pi/4);
    if(i!==2)windowBay(f,0,2.685,1.412,2.781,6,3,5.662);
    pane(f,0,7.854,1.748,.87,1.417,glass);
    for(let j=0;j<6;j++)pane(f,0,7.253+j*.226,1.766,.921,.089,stone);
  }
}
function coates(b){
  const c='#a25a48',y=.61;
  block(b,-.338,-2.459,22.997,11.293,9.496,c,y);
  // District survey, 223 E Franklin. Pedimented ends, seven rear dormers.
  const slate='#64676a';
  gable(b.face(11.16,-8.105,pi/2),0,9.496,0,11.293,3.613,22.997,c,slate);
  for(const k of [-1,1]){
    const end=b.face(-.338+k*11.4985,-8.105,k*pi/2);
    windowBay(end,0,10.522,1.09,1.106,3,3);
    arch(end,0,11.108,.127,.626,glass,white);
  }
  sides(b,-.338,-2.459,22.997,11.293,9.496,2,3,5);
  rear(b,-.338,-13.752,22.997,9.496,2,7,4);
  b.box(3.928,6.761,-13.798,1.207,13.941,1.365,c);
  const f=b.face(0,-2.459);
  for(let i=-3;i<=3;i++){
    const x=i*3.166;
    const dormer=b.face(x-.338,-12.808,pi);
    dormer.box(0,10.256,-1.023,1.531,1.598,2.051,white);
    hip(dormer,0,11.063,0,1.52,1.989,.548,slate);
    windowBay(dormer,0,10.321,1.056,1.173,4,3);
    if(i){
      windowBay(f,x,2.719,1.37,2.253,6,4);
      arch(f,x,3.846,.127,.712,glass,white);
      f.box(x,4.663,.133,.228,.269,.231,stone);
    }
    windowBay(f,x,7.033,1.33,2.308,4,4);
    if(Math.abs(i)<=1){
      f.box(x,10.123,-2.148,1.557,1.401,2.789,white);
      windowBay(f,x,10.213,1.126,1.274,3,3,-.751);
      arch(f,x,10.891,-.621,.628,glass,white);
    }
  }
  for(const k of [-1,1]){
    for(const t of [1.427,4.145])post(b,k*t,y,-.164,8.697,.24);
  }
  entry(f,0,y,0,1.807,2.97);
  arch(f,0,3.838,.362,.897,glass,white,.175);
  b.box(0,9.324,-1.102,9.398,.636,3.106,white);
  b.box(0,9.719,-1.128,9.581,.166,3.257,stone);
  b.box(0,y-1,-1.028,9.432,2,3.358,stone);
  steps(b,0,y,.657,4.66);
  ramp(b,-4.679,-11.041,-.819,y);
}
function ramp(b,x,end,z,y){
  const d=end-x, length=Math.abs(d),drop=y-b.grade(end,z),mid=(end+x)/2,ang=-Math.atan(drop/d);
  for(const [H,h,w,c] of [[-.134,.268,1.703,stone],[.967,.074,.07,dark]])
    b.add(new T.BoxGeometry(Math.hypot(length,drop),h,w).rotateZ(ang),mid,y+H-drop/2,z+(H>0?.781:0),c);
  for(let i=0;i<=8;i++)b.box(x+i*d/8,y+.473-drop*i/8,z+.781,.055,.991,.057,dark);
}
function evergreen(b){
  const y=.594;
  block(b,2.531,-2.654,15.448,12.342,7.736,white,y);
  gable(b,2.531,7.699,-2.481,15.532,3.286,12.571,white);
  arch(b,2.538,8.571,-2.317,.869,glass,stone);
  sides(b,2.531,-2.654,15.448,12.342,7.736,2,4,4);
  rear(b,2.531,-14.996,15.448,7.736,2,4,4);
  block(b,0,0,8.136,2.771,7.59,white,y);
  for(const v of [2.487,5.849]){
    for(const x of [-2.453,2.453])windowBay(b,x,v,1.29,1.91,4,3);
    windowBay(b,7.224,v,1.342,1.912,4,3,-2.654);
  }
  for(const s of [-1,1])for(const u of [3.384,3.881])post(b,s*u,y,.122,6.989,.168,false);
  windowBay(b,0,5.849,1.227,1.948,4,3);
  entry(b,0,y,0,1.412,2.463,white);
  b.box(0,7.587,-1.331,8.939,.296,3.471,stone);
  steps(b,0,y,.373,2.886);
}
function press(b){
  const s='#c0b8a5';
  for(const [x,z,w,d] of [[-.481,-.028,36.836,16.986],[10.43,6.976,14.601,7.087],
    [-10.366,.955,14.651,24.401],[-22.358,.095,9.616,17.063],[19.522,-.111,3.726,11.681],[-28.043,-2.32,2.982,11.967]]){
    const h=4.565+Math.abs(x)*.019;
    block(b,x,z,w,d,h,s,1.795);
    b.box(x,(1.724+b.foot)/2,z-d/2,w+.171,1.724-b.foot,d+.162,red);
    hip(b,x,h,z,w,d,2.049,iron);
    const f=b.face(x,z),n=Math.max(1,Math.round(w/3.423));
    if(w<30)for(let i=0;i<n;i++)
      windowBay(f,w*((i+.5)/n-.5),2.724,1.838,1.704,1,2);
    sides(b,x,z,w,d,h,1,Math.max(1,Math.floor(d/4)));
    if(w>7){
      rear(b,x,z-d,w,h,1,n);
      const rearFace=b.face(x,z-d,pi);
      for(let i=0;i<n;i++)windowBay(rearFace,w*((i+.5)/n-.5),-.711,1.46,1.189,1,2,.094);
    }
  }
  for(const x of [-1.978,0,1.978])windowBay(b,x,2.284,1.869,3.846,2,2);
  entry(b,0,.217,.221,1.846,2.886,iron);
  b.box(0,4.082,.433,6.316,.426,1.21,iron);
  b.sign('UNC PRESS',0,4.082,1.052,4.354,.479,white);
  steps(b,0,.217,.615,3.614);
  b.box(-22.364,.428,1.331,9.396,.411,2.471,sand);
  rail(b,-22.341,.641,2.433,9.336,oak);
}
function president(b){
  const y=.837,c='#eddbad',roof='#768783';
  block(b,0,-4.362,17.113,18.638,9.433,c,y);
  clapboard(b,17.1,9.431,-4.362);
  hip(b,0,9.433,-4.362,17.113,18.638,3.372,roof);
  sides(b,0,-4.362,17.113,18.638,9.433,2,4);
  for(const [x,z,w,d] of [[-.233,-22.975,18.524,8.551],[4.423,-30.01,11.349,9.368],[-6.311,-29.413,5.981,12.424]]){
    block(b,x,z,w,d,5.094,c,y);
    hip(b,x,5.094,z,w,d,2.191,iron);
    sides(b,x,z,w,d,5.094,1,3);
    rear(b,x,z-d,w,5.094,1,Math.ceil(w/3.338));
  }
  const f=b.face(0,-4.362);
  for(const k of [-1,1]){
    b.box(6.116*k,10.335,-12.1,1.012,4.971,1.256,stone);
    for(const x of [4.721,6.623])for(const v of [2.954,7.108])windowBay(f,k*x,v,1.351,2.431,2,1);
    for(const u of [2.694,3.514])post(b,k*u,y,-.643,8.672,.292);
    for(const x of [6.869,10.106])post(b,k*x,y,-1.931,4.331,.173);
    for(let j=1;j<=4;j++)post(b,k*10.106,y,-1.931-j*4.399,4.331,.168);
    b.box(k*9.622,5.099,-12.319,2.778,.299,20.439,white);
    b.box(k*9.622,y-.968,-12.32,2.668,1.936,21.15,stone);
  }
  for(const v of [y,5.123])entry(f,0,v,0,2.236,3.004,white);
  b.box(0,y-.987,-2.176,21.138,1.974,4.279,stone);
  b.box(0,5.16,-2.892,21.655,.405,3.206,white);
  b.box(0,5.133,-1.729,5.29,.315,2.53,white);
  rail(b,0,5.314,-.544,4.841);
  b.box(0,9.427,-2.152,8.48,.635,4.614,white);
  gable(b,0,9.789,.287,8.915,2.218,6.194,white,roof,stone);
  for(let i=-12;i<=12;i++)b.box(i*.328,9.116,.152,.142,.245,.241,stone);
  steps(b,0,y,-.014,5.261);
}
function love(b){
  const y=.805,c='#eee5cc',roof='#9d8870';
  block(b,.656,-3.08,13.743,15.958,4.642,c,y);
  gable(b.face(.656,-11.059,pi/2),0,4.624,6.883,15.99,3.581,13.784,c,roof);
  gable(b,-2.264,4.631,-2.988,7.283,2.459,8.119,c,roof);
  sides(b,.656,-3.08,13.743,15.958,4.642,1,4);
  block(b,-1.937,-18.753,10.389,8.885,4.916,c,y);
  block(b,7.576,-20.837,10.788,7.124,4.757,c,y);
  block(b,8.651,-27.824,6.674,7.769,4.265,c,y);
  hip(b,-1.937,4.916,-18.753,10.389,8.885,2.284,roof);
  hip(b,7.576,4.757,-20.837,10.788,7.124,2.246,roof);
  hip(b,8.651,4.265,-27.824,6.674,7.769,1.741,roof);
  for(const [x,z,w,d] of [[-1.937,-18.753,10.389,8.885],[7.576,-20.837,10.788,7.124],[8.651,-27.824,6.674,7.769]]){
    rear(b,x,z-d,w,4.325,1,Math.floor(w/3.16));
    sides(b,x,z,w,d,4.325,1,2);
  }
  entry(b,0,y,-3.08,1.581,2.603);
  arch(b,0,3.493,-2.781,.772,glass);
  for(const x of [-4.396,3.282,5.893])windowBay(b,x,2.453,1.278,2.481,3,2,-3.08);
  for(const [x,z,a,w] of [[.417,0,0,15.817],[-7.487,-11.017,-pi/2,21.916]]){
    const f=b.face(x,z,a);
    f.box(0,y-.911,-1.494,w,1.822,3.062,sand);
    f.box(0,4.297,-1.537,w+.053,.265,3.27,white);
    f.box(0,4.652,-1.522,w+.113,.142,3.551,roof,.165);
    for(const k of [-1,1]){
      for(const u of [2.432,w*.318,w*.48])for(const j of [-1,1])post(f,k*u+j*.122,y,-.244,3.405,.062,false);
      rail(f,k*(w/4+1.181),y,-.236,w/2-2.387);
    }
    gable(f,0,4.277,.133,4.937,1.191,3.99,white,roof);
  }
  steps(b,.358,y,.063,4.295);
}
function hickerson(b){
  const y=.733;
  block(b,0,-.843,13.977,14.126,7.891,white,y);
  clapboard(b,13.972,7.893,-.843);
  hip(b,0,7.891,-.843,13.977,14.126,3.122);
  sides(b,0,-.843,13.977,14.126,7.891,2,4);
  rear(b,0,-14.969,13.977,7.891,2,5);
  for(const x of [-5.162,-2.887,-.619,2.261,5.089])windowBay(b,x,6.051,1.119,1.822,4,3,-.843);
  block(b,-3.753,.414,4.957,1.299,4.126,white);
  hip(b,-3.753,4.126,.414,4.957,1.299,.677);
  for(const x of [-5.181,-3.757,-2.333])windowBay(b,x,2.619,1.133,1.895,4,3,.414);
  windowBay(b,5.351,2.629,1.113,1.924,4,3,-.843);
  entry(b,2.294,y,-.843,1.331,2.721);
  for(const x of [.449,4.167])post(b,x,y,.644,3.321,.158,false);
  b.box(2.273,y-.844,-.052,4.363,1.689,1.807,stone);
  hip(b,2.273,4.214,.976,4.478,2.651,.721);
  b.box(-8.692,5.998,-6.317,3.598,3.476,7.611,white);
  for(const x of [-9.882,-8.676,-7.499])windowBay(b,x,6.079,.955,1.763,4,3,-2.511);
  b.box(-8.692,y-1.178,-6.317,3.626,2.356,7.631,stone);
  for(const z of [-2.732,-6.217,-9.86])post(b,-10.143,y,z,3.581,.157,false);
  const side=b.face(-10.492,-6.317,-pi/2);
  for(const x of [-2.333,0,2.333])windowBay(side,x,6.074,1.294,1.742,4,3);
  hip(b,-8.692,7.784,-2.508,3.611,7.628,1.327);
  b.box(0,8.413,-4.301,4.017,1.571,3.551,white);
  windowBay(b,0,8.542,3.214,.996,3,9,-2.528);
  hip(b,0,9.201,-2.511,4.037,3.82,.755);
  steps(b,2.276,y,.876,2.878);
}
