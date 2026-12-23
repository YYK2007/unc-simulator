// Coordinates, field alignments and photo references in research/Athletics.md.
import * as THREE from 'three';
import { solidMaterial } from '../look.js';
import { site, blue, navy, white, brick, stone, iron, silver, glass } from './athleticsKit.js';
import { carmichael, fetzer, studentRec, museum } from './athleticsHalls.js';
import { turf } from './athleticsTurf.js';

// Step the concrete all the way back to the concourse. Seat backs are quads
// with clipped top corners so even the long grandstand fits on a phone.
function stand(f,width,rows,base,blocks,color=blue) {
  const {box,add}=f, verts=[], bay=width/blocks;
  for(let i=0;i<rows;i++){
    const h=base+.4*i,z=-.79*i-.4;
    box(0,(h-3)/2,z,width,h+3,.8,stone);
    for(let j=0;j<blocks;j++){
      const x=(j-(blocks-1)/2)*bay, count=Math.floor((bay-1.25)/.57);
      box(x,h+.23,z,bay-1.19,.17,.46,color);
      for(let k=0;k<count;k++){
        const a=x+(k-(count-1)/2)*.57;
        verts.push(a-.259,h+.29,z-.13,a+.259,h+.29,z-.13,a+.217,h+.69,z-.21,
          a-.259,h+.29,z-.13,a+.217,h+.69,z-.21,a-.217,h+.69,z-.21);
      }
    }
  }
  const seats=new THREE.BufferGeometry();
  seats.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  seats.computeVertexNormals();add(seats,0,0,0,color);
  for(let j=0;j<=blocks;j++){
    const x=(j-blocks/2)*bay;
    box(x,base+.71+rows*.2,-rows*.395,.064,.074,rows*.886,silver,.469);
    for(let i=0;i<rows;i+=3)box(x,base+.4*i+.48,-.79*i-.42,.063,1.03,.065,iron);
  }
}

function floods(m,points,height=25) {
  for(const [x,z] of points){
    const f=m.face(x,z,Math.atan2(-x,-z)),h=m.grade(x,z)+height;
    f.add(new THREE.CylinderGeometry(.093,.24,height+1,8),0,h-height/2,0,silver);
    f.box(0,h,0,4.93,1.38,.35,iron);
    for(let i=-3;i<=3;i++)for(const y of [-.32,.32])f.box(i*.69,h+y,.21,.55,.5,.39,'#fffbe1',.46);
  }
}

function goal(m,x,z,yaw,width,h) {
  const {box}=m.face(x,z,yaw), y=m.grade(x,z);
  for(const s of [-1,1]){
    box(s*width/2,y+h/2-.13,0,.108,h+.33,.108,white);
    box(s*width/2,y+h/2-.06,-.93,.075,Math.hypot(h+.23,1.83),.075,white,-Math.atan2(1.83,h+.23));
  }
  box(0,y+h,0,width,.113,.113,white);
  for(let i=-7;i<=7;i++)box(width*i/14,y+h/2,-.94,.022,Math.hypot(h,1.85),.022,stone,-Math.atan2(1.85,h));
  for(let i=1;i<=6;i++)box(0,y+h*(1-i/6),-1.86*i/6,width,.023,.023,stone);
}

// Shared axes for the north and south stands, the east team building and Koman.
const soccer=[-177.4,1084.5,.226];
function dorrance(ctx) {
  const m=site(ctx,...soccer), {box,sign,face,windows,finish}=m;
  stand(face(0,-36.35),110,15,2.53,8);
  box(0,1.16,-36.19,110,2.7,.42,iron);
  box(-1,5.25,-50.47,108,6.98,4.89,brick);
  box(-1,8.72,-50.47,108.3,.27,5.11,stone);
  box(0,7.57,-50.35,30.28,7.5,7.77,stone);
  box(0,12.12,-50.35,30.42,3.7,7.87,iron);
  windows(0,11.81,-46.42,29.8,2.15,17,silver);
  box(0,13.97,-50.29,31.25,.36,8.9,silver);
  sign('DORRANCE FIELD',0,9.42,-46.43,19.22,1.34,blue);
  const back=face(-6,-55.67,Math.PI);
  back.box(0,7.73,0,22.5,5.47,9.54,brick);
  back.box(0,10.43,0,23.1,.31,9.88,stone);
  back.doors(0,5.59,4.79,6);
  back.sign('DORRANCE FIELD',0,9.36,4.8,13,1.1);
  for(const s of [-1,1]){
    const side=face(s*31,-52.95,Math.PI);
    side.windows(0,7.12,.06,23,1.76,13);
    goal(m,54.2*s,0,-s*Math.PI/2,7.32,2.44);
  }
  floods(m,[[-49,-52],[46,-52],[-47,45],[46,45]]);
  southStand(m);
  teamBuilding(m);
  return finish();
}

function southStand(m) {
  stand(m.face(1,37.8,Math.PI),101,8,.52,7);
  m.box(1,1.34,44,101,4.43,.33,brick);
  m.box(1,3.65,44,101,.2,.53,stone);
}

function teamBuilding(m) {
  const f=m.face(58.75,-1,-Math.PI/2);
  f.box(0,3.74,-9,72,11.74,18,brick);
  f.box(0,4.13,0,72.35,.26,.45,stone);
  f.box(0,9.71,-8.5,73,.44,20,iron);
  f.windows(0,6.91,.09,45.2,3.72,26,white);
  f.box(0,7,.31,45.19,.085,.15,white);
  f.sign('HOME',-29,7,.04,10.59,1.62,white);
  f.sign('VISITORS',29,7,.04,10.59,1.62,white);
  const rear=m.face(76.75,-1,Math.PI/2);
  for(let j=-5;j<=5;j++)rear.windows(j*6.39,6.85,.06,4.9,3.64,4);
  rear.doors(0,.44,.09,4);
}

function koman(ctx) {
  const m=site(ctx,...soccer), {box,face,finish}=m;
  box(46.4,8.23,84.27,126.9,25.6,67.71,'#d4dbdc');
  box(46.4,21.11,84.27,127.89,.47,68.8,silver);
  for(const s of [-1,1])for(const end of [false,true]){
    const f=end?face(46.4+63.45*s,84.27,s*Math.PI/2):face(46.4,84.27+s*33.856,s<0?Math.PI:0);
    const n=end?7:13, span=end?67.71:126.9;
    for(let i=0;i<=n;i++){
      const x=span*(i/n-.5);
      f.box(x,8,.28,.62,25.75,.78,'#818f96');
      if(i<n)f.windows(x+span/(2*n),1.9,.05,span/n-.65,6.6,5,iron);
    }
    for(const y of [5,16.23,20.29])f.box(0,y,.26,span,y>20?1.95:.46,.85,'#8a9498');
    f.windows(span/2-4.9,12.4,.24,9,4.23,5,iron);
    if(!end)f.sign('BILL KOMAN PRACTICE COMPLEX',43.1,20.33,.73,38.6,1.65);
  }
  return finish();
}

const hockey=[-166,1471,-.324];
function shelton(ctx) {
  const m=site(ctx,...hockey), {box,sign,face,finish}=m;
  stand(face(3.7,-31.67),59,5,2.78,5);
  box(3.7,3.39,-36.55,59.7,5.48,2,brick);
  box(3.7,6.12,-36.55,59.95,.24,2.22,stone);
  sign('KAREN SHELTON STADIUM',3.7,5.52,-35.5,17.8,.86);
  stand(face(3.7,-37.4),59,9,6.19,5);
  for(const s of [-1,1]){
    box(3.7+s*15,7.38,-38.98,2.8,2.61,3.72,iron);
    box(3.7+s*15,8.72,-38.98,3.41,.2,4,stone);
    goal(m,45.68*s,0,-s*Math.PI/2,3.66,2.14);
  }
  floods(m,[[-30,-36],[-12,-45],[20,-45],[40,-33]]);
  return finish();
}

const baseball=[-49,1352,-.22], softball=[996,1286,2.08];
function boshamer(ctx) {
  const m=site(ctx,...baseball), {box,face,windows,sign,finish}=m;
  const front=face(-4,-37.45,Math.PI-.18);
  front.box(0,7.31,-7.18,29,11.8,12,brick);
  front.box(0,12.71,-1.21,29.6,.54,2.87,brick);
  front.box(0,13.07,-1.2,29.76,.15,3,stone);
  front.sign('BOSHAMER STADIUM',0,12.22,.246,10.52,.83);
  for(const x of [-9.93,-4.42,0,4.42,9.93]){
    if(Math.abs(x)>9){
      front.box(x,7.29,-.83,9.05,10.34,1.72,brick);
      front.box(x,6.53,-.82,9.13,1.26,1.91,stone);
      front.sign('BRYSON FIELD',x,11.45,.079,4.72,.58);
      front.sign(x<0?'01':'02',x,10.1,.08,3.26,1.81,blue);
    }else{
      front.box(x,7.93,-1.13,3.64,3.92,.25,'#202428');
      front.add(new THREE.CircleGeometry(1.82,16,0,Math.PI),x,9.86,-.98,iron);
      front.add(new THREE.TorusGeometry(1.96,.16,5,14,Math.PI),x,9.86,.02,'#834232');
      front.box(x,9.6,.18,3.67,.18,1.45,iron);
      for(let i=-8;i<=8;i++)front.box(x+i*.208,7.68,-.24,.049,3.74,.052,iron);
      front.box(x,7.25,-.24,3.66,.08,.07,iron);
    }
  }
  for(const x of [-6.62,-2.21,2.21,6.62]){
    front.box(x,8.18,-.71,.86,8.55,1.69,brick);
    front.box(x,6.57,-.76,1.04,1.21,1.97,stone);
    front.box(x,10.48,.33,.28,1.19,.39,iron);
    front.box(x,10.58,.54,.19,.62,.22,'#ffe6a6');
  }
  // Club level, wraparound seating and dugouts, separate east bleachers below.
  box(-2,8.28,-23.55,26,12.9,9.04,iron);
  windows(-2,12.66,-19,25,2.8,14,silver);
  sign('CHAPEL HILL BASEBALL',-2,10.38,-18.99,16,.96);
  box(-2,14.95,-27.2,32,.64,22,iron);
  stand(face(0,-13.8),20,7,5.8,2,'#506557');
  for(const s of [-1,1]){
    const f=face(s*21,-6,-s*.78);
    f.box(0,5.3,-13.42,30,14.09,11.47,brick);
    f.box(0,12.43,-13.42,30.68,.59,12,iron);
    f.windows(0,10,-7.6,25.1,2.16,14,silver);
    stand(f,29,10,4.04,3,'#4a6058');
    const dug=face(s*24,-.88,-s*.78);
    dug.box(0,1.38,0,18,4.62,3.2,iron);
    dug.box(0,3.76,.31,18.38,.29,4.12,navy);
    dug.sign(s>0?'HOME':'VISITORS',0,3.02,1.63,9,.87);
  }
  const left=face(-39.5,17,.95);
  stand(left,39,14,2.21,4,'#425851');
  left.box(0,4,-14.88,39,11.69,8.03,brick);
  box(-51,4.05,-8,23,12.52,12.47,brick);
  box(-51,10.27,-8,23.3,.43,13,iron);
  box(35,3.72,-15.4,16,11.42,19.23,brick);
  stand(m.face(42.88,28.62,-1.035),46.9,19,.54,5,'#475d51');
  diamond(m,false);
  return finish();
}

function anderson(ctx){
  const m=site(ctx,...softball), {face,box,windows,sign,finish}=m;
  for(const s of [-1,1]){
    const wing=face(s*11.18,-.55,-s*.72);
    stand(wing,16.3,10,2.34,2);
    const dug=face(s*19.32,9.4,-s*.8);
    dug.box(0,.99,-1.35,13.4,4,3.5,brick);
    dug.box(0,1.64,.41,12.6,2.54,.12,iron);
    dug.box(0,3.09,.1,13.82,.35,2.1,blue);
  }
  stand(face(0,-6.25),10.9,8,2.48,1);
  box(0,4.83,-15,11.43,9,6.59,brick);
  windows(0,7.28,-11.68,9.14,2.08,7,white);
  sign('WILLIAMS FIELD AT ANDERSON STADIUM',0,8.9,-11.67,10.88,.62);
  m.add(new THREE.CylinderGeometry(2.1,9,2.08,4).rotateY(Math.PI/4).scale(1,1,.61),0,10.34,-15,iron);
  diamond(m,true);
  return finish();
}

function diamond(m,small){
  const r=small?63:110, d=small?12.9:19.4, posts=small?10:12;
  for(let i=0;i<posts;i++){
    const t=(i+.5-posts/2)*Math.PI/(2*posts), x=r*Math.sin(t), z=r*Math.cos(t);
    const y=m.grade(x,z), wall=m.face(x,z,Math.PI+t);
    wall.box(0,y+1.12,0,r*1.61/posts,4.53,.46,small?navy:'#315340');
  }
  for(const s of [-1,1]){
    const x=s*r*.706,z=r*.706;
    m.box(x,m.grade(x,z)+6.94,z,.16,14.03,.16,'#f5cc38');
    m.box(s*d,m.grade(s*d,d)+.065,d,.46,.13,.46,white);
  }
  m.box(0,m.grade(0,2*d)+.065,2*d,.46,.13,.46,white);
  const board=m.face(0,r,Math.PI), y=m.grade(0,r);
  board.box(0,y+7.18,0,15.05,8.46,.52,navy);
  board.box(0,y+6.22,.29,14,5.52,.15,iron);
  board.sign('CHAPEL HILL',0,y+10.13,.32,12,1.56);
  board.sign('HOME      3     7     0',0,y+7.72,.42,12.68,1.73,'#ffd27e');
  board.sign('GUEST     1     4     1',0,y+5.19,.42,12.68,1.73,'#ffd27e');
  for(const s of [-1,1])board.box(5*s,y+1,0,.47,5,.47,iron);
  floods(m,small?[[-23,-7],[23,-7],[-40,49],[40,49]]:[[-52,-8],[42,-13],[-65,40],[65,40]],small?21:30);
}

const hooker=[-138.8,956.2,.233];
function intramurals(ctx){
  const m=site(ctx,...hooker);
  for(const x of [-42.2,0,42.5,82.3]){
    for(const s of [-1,1])goal(m,x,(x>20?37.5:44.2)*s,(s>0?Math.PI:0),5.5,2.15);
  }
  floods(m,[[-62,-47],[-21,-47],[21,-47],[63,-47],[101,-38],[-62,48],[-21,48],[21,44],[63,40],[101,40]]);
  const f=m.face(-20.8,-46.2,Math.PI), y=m.grade(-20.8,-46.2);
  f.box(0,y+2.92,0,11,1.75,.24,navy);
  for(const s of [-1,1])f.box(s*4.67,y+1,0,.15,3,.15,iron);
  f.sign('HOOKER FIELDS',0,y+2.91,.15,10,1.08);
  return m.finish();
}

const attached=()=>new THREE.Group(); // merged with the main stand, keeping footprint collisions
export const athleticsLandmarks={
  w29299251:carmichael, w44341541:fetzer, w36570706:studentRec, w106487050:museum,
  w598417835:boshamer, w598417836:attached, w715980447:koman,
  w715980448:dorrance, w867180950:attached, w867180951:attached, w867180952:attached,
  w867180953:attached, w867180947:shelton,
};

export function athleticsFields(records,heightAt,field){
  const group=new THREE.Group();
  if(!records.some(b=>b.id==='w715980448'))return group;
  const ctx={heightAt,material:solidMaterial()};
  group.add(intramurals(ctx),anderson(ctx));
  for(const [name,frame] of Object.entries({soccer,hooker,hockey,baseball,softball,football:soccer})){
    group.add(turf(name,frame,heightAt,field));
  }
  return group;
}
