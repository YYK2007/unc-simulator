// Original interior inspired by the Granville marketplace. See research/Agora.md.
import * as T from 'three';
import {counters,tables,seats,queues,columns} from '../agora.mjs';
import {parts,labels,texture} from './lenoirModel.js';
import {seating} from './lenoirSeating.js';
import {glazing} from './hallWindows.js';
import {display} from './chaseHall.js';

const cream='#eee5cb',steel='#b8b3ac',honey='#c08540',maple='#ad602f',iron='#40362e';
const pi=Math.PI;

// Curving strips of rust and slate tile, laid across the service lines.
function tile(scene){
  const map=texture(2048,2048,g=>{
    g.fillStyle='#b27858';g.fillRect(0,0,2048,2048);
    for(const [x,y,r,c] of [[0,450,694,'#776e62'],[1990,100,990,'#d0bd9f'],
      [1040,1150,966,'#a56d51'],[1000,1190,881,'#81766c'],[1024,1640,782,'#d3bc99']]){
      g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();
    }
    for(let i=0;i<64;i++)for(let j=0;j<64;j++){
      const x=i*32,y=j*32;
      g.strokeStyle='rgba(255,236,205,.45)';g.lineWidth=1;g.strokeRect(x,y,32,32);
      g.fillStyle='rgba(70,48,26,'+(Math.cos(i*827+j*133)*.045+.045)+')';g.fillRect(x,y,32,32);
    }
  });
  const floor=new T.Mesh(new T.PlaneGeometry(32,32).rotateX(-pi/2),new T.MeshLambertMaterial({map}));
  scene.add(floor);
}

export function agoraHall(scene,shared,chairs,views){
  const g=parts(),light=parts(),glass=parts(),letters=labels();
  const {box,round}=g;
  tile(scene);
  box(0,3.62,0,32,.12,32,cream);
  for(let i=-12;i<=12;i++){
    box(i*1.23,3.55,0,.014,.017,32,steel);
    box(0,3.55,i*1.23,32,.017,.014,steel);
  }
  for(let x=-14;x<=14;x+=3.69)for(let z=-13;z<16;z+=3.69){
    round(x,3.534,z,.156,.034,steel);
    light.round(x,3.509,z,.116,.023,'#fff9eb');
  }
  for(const s of [-1,1]){
    box(s*15.9,1.8,0,.21,3.6,32,'#dbb997');
    box(s*15.735,.53,0,.18,1.06,32,honey);
    box(0,1.8,s*15.88,32,3.6,.17,'#e7d3b3');
    box(0,.53,s*15.72,32,1.06,.19,honey);
  }
  const pane=glazing(scene,views);
  for(const s of [-1,1])for(let j=0;j<5;j++){
    const x=s*(5.46+j*2.14);
    box(x,2.03,15.69,2.09,2.38,.091,iron);
    pane('front',x,2.03,15.63,pi,1.97,2.26);
    box(x,2.45,15.586,2.04,.057,.062,iron);
    box(x,.914,15.51,2.15,.085,.42,cream);
  }
  for(const s of [-1,1]){
    box(.636*s,1.225,15.56,1.27,2.5,.21,iron);
    pane('front',.636*s,1.259,15.408,pi,1.122,2.11);
    box(.636*s,1.068,15.33,1.096,.08,.109,steel);
  }
  pane.finish();
  letters.sign('EXIT',0,2.8,15.71,.75,.245,pi,'#f5f1dd','#ac3933');
  box(-1.51,.496,11.79,.623,.99,.88,maple);
  box(-1.51,1.016,11.79,.696,.092,.933,cream);
  box(-1.51,1.127,11.86,.319,.142,.372,iron);
  light.box(-1.51,1.205,11.86,.245,.013,.259,'#93e3ad');
  letters.sign('Granville',-1.51,.73,12.24,.58,.217,0,cream,iron,'MEAL PASS');
  for(const [x,z] of columns){
    round(x,.55,z,.433,1.1,honey,.433,20);
    round(x,1.089,z,.46,.075,maple,.46,20);
    round(x,2.31,z,.399,2.44,'#814c34',.399,20);
    for(let n=0;n<16;n++){
      const a=n*pi/8;
      for(let i=0;i<18;i++){
        const swatch=['#be8f64','#693223','#ca9e53','#5b5145','#984830','#b6a77f'][(i*i+7*n+i*n*5)%6];
        box(x+Math.sin(a)*.402,1.196+i*.134,z+Math.cos(a)*.402,.147,.128,.023,swatch,a);
      }
    }
  }
  for(const [i,s] of counters.entries()){
    const {x,z,yaw,id,name}=s,c=Math.cos(yaw),a=Math.sin(yaw);
    const island=i===5||i===6,w=i<4?5.36:island?5:4.73;
    const hue=['#8b342a','#f4e1c3','#2d4345','#ab4524','#cbc8a7','#53744c','#693728','#a7622b'][i];
    for(const batch of [g,light,glass])batch.place(x,z,yaw);
    const tint=i%2?honey:maple;
    box(0,.47,island?-1:-.55,w,.88,island?2:1.13,tint);
    box(0,.942,island?-1:-.55,w+.041,.09,island?2.07:1.19,'#d7c7ab');
    box(0,.069,-.54,w,.137,1.131,steel);
    for(const k of [-2,-1,0,1,2])box(k*.2*w,.483,.022,.046,.852,.052,honey);
    if(!island){
      box(0,1.67,-3.23,w,3.42,.15,id==='plant'?'#a44826':'#ad9c85');
      box(0,.526,-2.83,w-.13,1.05,.83,steel);
      for(const v of [-1.9,-.96,0,.96,1.9])box(v,.54,-2.38,.905,.93,.14,'#9c9487');
      box(0,2.46,-2.89,w,.46,.8,steel);
      box(0,2.185,-2.84,w,.12,.941,iron);
    }
    if(id!=='drinks'){
      for(const j of [-1.75,0,1.75]){
        round(j,1.302,-.162,.021,.7,steel);
        round(j,2.812,-.49,.009,1.45,iron);
        light.round(j,2.117,-.49,.072,.169,i%2?'#fee2a5':'#beecfe',.056);
      }
      glass.box(0,1.337,-.161,3.57,.572,.012,'#bbd6da');
      glass.box(0,1.643,-.496,3.57,.029,.876,'#dbefea');
      box(0,1.647,-.098,3.65,.055,.067,steel);
    }
    for(const k of [-1.41,1.41])round(k,3.322,-.038,.014,.49,iron);
    box(0,2.842,-.069,3.61,.627,.106,iron);
    letters.sign(name,x+a*.02,2.842,z+c*.02,3.56,.607,yaw,i===1||i===4?iron:cream,hue,s.menu.join('    ·    '));
    display(g,light,s);
  }
  g.finish(scene);
  light.finish(scene,new T.MeshBasicMaterial({vertexColors:true}));
  glass.finish(scene,new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.17,depthWrite:false}));
  letters.finish(scene);
  const sun=new T.DirectionalLight(0xfff6e5,1.44);
  sun.position.set(-7,9,7);scene.add(sun,new T.HemisphereLight(0xfff9ec,0xf8e3c8,2.38));
  return seating(scene,0,shared,chairs,{tables,seats,queues,bottom:counters.filter((_,i)=>i<5)});
}
