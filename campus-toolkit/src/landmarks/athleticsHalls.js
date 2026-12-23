import * as THREE from 'three';
import { site, blue, navy, white, brick, stone, iron, silver, glass } from './athleticsKit.js';

// Carmichael's shallow barrel roof and the deep, sheltered ticket entrance.
export function carmichael(ctx) {
  const {box,face,doors,windows,sign,add,grade,finish}=site(ctx,-257.65,938.5,-2.915);
  box(-1,4,-49,64,21,78,brick);
  const section=new THREE.Shape();
  section.moveTo(-32,0);
  for(let j=-8;j<=8;j++)section.lineTo(j*4,4.7*(1-(j/8)**2));
  section.closePath();
  add(new THREE.ExtrudeGeometry(section,{depth:78,bevelEnabled:false}),-1,14.45,-88,silver);
  for(let j=-8;j<8;j++){
    const x=(j+.5)*4, slope=Math.atan(-.00918*x);
    add(new THREE.BoxGeometry(4.08/Math.cos(slope),.25,79).rotateZ(slope),
      x-1,19.29-.00459*x*x,-49,j%2?'#b5bcc0':'#c1c9cd');
  }
  for(const s of [-1,1]){
    const side=face(-1+s*32,-49,s*Math.PI/2);
    for(let i=-5;i<=5;i++){
      side.box(i*6.9,5,0,.46,20,.5,stone);
      side.windows(i*6.9,11.8,.18,4.35,2.8,4);
      side.windows(i*6.9,2,.21,3.6,2.1,4);
    }
    side.box(0,8,0,78,.38,.65,stone);
    side.box(0,14.48,0,79,.32,.72,white);
    const end=face(-1,s===1?-10:-88,s===1?0:Math.PI);
    for(let i=-4;i<=4;i++)end.windows(i*6.95,12.7,.02,5.84,2.45,5);
    end.box(0,14.5,0,64,.35,.65,white);
  }
  box(0,3,-7.15,46,13,6.3,'#d5cfc0');
  box(0,9.65,-7.15,46.5,.32,6.76,silver);
  windows(0,7.83,-4,44.7,2.44,35,white);
  box(0,5.97,-1.81,46.96,.47,5.31,stone);
  box(0,6.21,.82,46.98,.24,.2,silver);
  box(0,-.74,-1.56,46.1,1.56,5.24,'#a6604b');
  for(let i=-3;i<=3;i++){
    const x=i*7.45;
    box(x,3,-.38,1.09,5.98,1.18,brick);
    box(x,.41,-.38,1.13,1.12,1.22,stone);
    box(x,5.51,-1.69,1.12,.54,4.28,white);
    box(x,4.22,.32,1.29,1.89,.08,blue);
    sign(String(i+4),x,4.26,.375,1.13,.68);
    box(x,2.68,.34,.33,.88,.25,iron);
    box(x,2.69,.47,.21,.67,.16,'#ffebc0');
    if(i<3)doors(x+3.73,.04,-4,4,white);
    const ground=grade(x,2.42);
    add(new THREE.CylinderGeometry(.22,.24,1,10),x,ground+.43,2.42,stone);
  }
  box(0,5.86,.89,16.5,.99,.15,navy);
  sign('CARMICHAEL ARENA',0,5.86,.98,15,.88);
  return finish();
}

// Two different portal arrangements on the contiguous Fetzer and SRC footprints.
function recEntrance(model,src) {
  const {box,sign,doors,windows}=model, span=src?10.8:8.3;
  box(0,3,-3.15,span,10,1,iron);
  const count=src?2:1;
  for(let i=0;i<count;i++){
    const x=src?(i-.5)*5.4:0, w=span/count;
    doors(x,.08,-2.64,src?4:6);
    windows(x,6.57,-2.62,w-.1,2.66,Math.round(w/.64),iron);
    box(x,4.95,-1.1,w,.17,3.27,src?silver:'#7699a2',.55);
    for(let j=0;j<=10;j++)box(x+w*(j/10-.5),5.03,-1.1,.04,.046,3.28,iron,.55);
    box(x,3.63,.26,w,src?.68:1.36,.24,iron);
    for(const s of [-1,1])box(x+s*(w*.5-.1),1.82,.1,.16,3.8,.18,iron);
  }
  box(0,-.6,-1.16,span+.26,1.33,3.67,stone);
  box(0,3.22,.41,span,.66,.11,src?navy:'#a3afb0');
  sign(src?'STUDENT RECREATION CENTER':'ROBERT ALLISON FETZER',0,3.21,.48,span-.57,.57,src?white:iron);
  for(const s of [-1,1]){
    const x=s*(span*.5+1.8), y=model.grade(x,2.7);
    box(x,y,2.7,2.57,1.23,2.21,brick);
    box(x,y+.6,2.7,2.64,.13,2.29,stone);
    for(let j=-1;j<=1;j++)model.add(new THREE.DodecahedronGeometry(.78),x+j*.66,y+.82,2.7,j?'#406229':'#517334');
  }
}

export function fetzer(ctx) {
  const model=site(ctx,-409.5,981.8,-2.918);
  const {box,face,sign,finish}=model;
  for(const s of [-1,1]){
    box(s*21.28,3.63,-6.6,34.25,11.25,13.2,brick);
    box(s*21.28,9.28,-6.6,34.49,.22,13.45,iron);
    box(s*27.2,4.47,.05,1.66,4.03,.12,blue);
    sign(s<0?'GYM':'REC',s*27.2,4.46,.14,1.46,.73);
  }
  recEntrance(model,false);
  sign('FETZER GYMNASIUM',-7.98,3.33,.03,5.96,.49,iron);
  // The plan wraps around the neighbouring recreation building.
  for(const [x,z,w,d,h] of [[-5.44,-29.5,48.8,34,15.5],[10,-65.3,80,37.6,16],[65.5,-57.55,31,27.9,12],[5.7,-90,35.3,12.2,10],[11.84,-101.9,23.15,11.6,8],[11.63,-110.7,6,6.4,7]]){
    box(x,(h-6)/2,z,w,h+6,d,brick);
    box(x,h,z,w+.48,.39,d+.48,iron);
    box(x,h-.52,z,w+.18,.19,d+.18,stone);
    for(const s of [-1,1]){
      const side=face(x+s*w/2,z,s*Math.PI/2);
      for(let i=3.3;i<d;i+=6)side.windows(i-d/2,h-2.63,.09,3.5,2.41,4,iron);
    }
  }
  return finish();
}

export function studentRec(ctx) {
  const model=site(ctx,-457,1000.4,-2.918);
  const {box,face,finish}=model;
  box(-14.9,5,-22.88,33.2,15.9,32.22,brick);
  box(-14.9,13,-22.88,33.62,.31,32.7,iron);
  box(5.4,4.45,-26,33.5,14.36,20,brick);
  box(5.4,11.65,-26,33.8,.24,20.42,iron);
  box(2.6,4.06,-11.5,17.8,12.1,10,brick);
  box(0,4.27,-4.91,11.63,11.67,4.16,brick);
  for(const s of [-1,1])box(s*6.83,3.77,-3.4,2.86,12.9,6.8,brick);
  const west=face(22.15,-26,Math.PI/2);
  for(let i=-1;i<=1;i++)west.windows(i*6.4,5.42,.02,5.09,6.55,5,iron);
  recEntrance(model,true);
  return finish();
}

// Ernie Williamson Athletics Center, museum entry on the short, west face.
export function museum(ctx) {
  const {box,windows,doors,sign,face,finish}=site(ctx,8.14,2057.5,-Math.PI/2);
  const sandstone='#cfac93', bronze='#53413d';
  box(0,5,-23.5,26.2,20,47,sandstone);
  for(const y of [.65,6.31,10.41,14.47])box(0,y,-23.5,26.46,.23,47.23,stone);
  box(0,15.18,-23.5,27.91,.5,48.6,bronze);
  for(const s of [-1,1]){
    const wall=face(s*13.1,-23.5,s*Math.PI/2);
    wall.windows(0,12.73,.08,45,2.45,28,bronze);
    for(let i=-3;i<=3;i++){
      wall.windows(i*6.31,8.68,.085,4.72,2,4,bronze);
      wall.windows(i*6.31,3.72,.14,4.72,4.12,4,bronze);
      wall.box(i*6.31,4.6,.32,4.91,.48,.63,bronze);
    }
    for(const y of [3.82,8.86,12.73])windows(s*8.81,y,.1,5.19,y<5?4:2.51,4,bronze);
    box(s*4.69,5.81,.66,1.59,13.45,1.82,sandstone);
    box(s*4.69,12.49,.66,1.79,.34,1.98,stone);
  }
  // Raised corner and broad projecting eaves turn the corner onto the long face.
  box(-9.74,5.7,-43.7,8.41,21.5,8.61,sandstone);
  box(-9.74,16.54,-43.7,10,.55,10.21,bronze);
  for(const f of [face(-13.95,-43.7,-Math.PI/2),face(-9.74,-48,Math.PI)]){
    f.windows(0,7,.08,6.43,9.44,4,bronze);
    f.windows(0,14.34,.08,6.43,2.46,4,bronze);
    for(const y of [5.95,10.31])f.box(0,y,.24,6.55,.22,.22,bronze);
  }
  box(0,11.8,.58,9.4,1.66,2.1,sandstone);
  windows(0,6.11,.2,7.51,9.47,5,bronze);
  doors(0,1.38,.52,6,bronze);
  box(0,6.52,.65,7.66,1.61,.34,stone);
  sign('ERNIE WILLIAMSON',0,6.83,.85,7,.59,bronze);
  sign('ATHLETICS CENTER',0,6.21,.85,7,.56,bronze);
  box(0,4.6,.79,7.42,.73,.3,bronze);
  sign('CAROLINA BASKETBALL MUSEUM',0,4.6,.96,7.29,.52);
  box(0,-.19,1.44,11.37,3.15,2.95,stone);
  for(let i=0;i<8;i++)box(0,.28-i*.16,3.1+i*.36,11.37,1.88,.37,i%2?stone:'#ded6c8');
  for(const x of [-5.33,-1.9,1.9,5.33]){
    box(x,1.7,4.29,.056,.057,3.5,bronze,.418);
    for(let i=-1;i<=1;i++)box(x,1.13-i*.65,4.29+i*1.46,.065,1.19,.065,bronze);
  }
  return finish();
}
