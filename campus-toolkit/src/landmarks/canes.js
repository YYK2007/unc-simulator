// Two-storey Franklin Street location. Reference photographs and estimated
// dimensions in research/QuickService.md. The navigation plan is in indoor.mjs.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from '../geom.js';
import {parts,texture,labels} from './lenoirModel.js';
import {person} from './lenoirSeating.js';
import {windowLight} from './lenoirSurfaces.js';

export function canes(scene,{stair,tables,chairs,counters},windows){
  const g=parts(),{box,round,rod,add}=g,signs=labels(),r=rng(152);
  const dark='#282729',steel='#77777a',steel2='#b9b6b3',blue='#72a8cc',paper='#fff5d9',wood='#a8663d',red='#b8212d';
  const {left,right,top,bottom,mid}=stair;
  const half=Math.PI/2;
  const map=texture(1024,1024,c=>{
    c.fillStyle='#8d7767';c.fillRect(0,0,1024,1024);
    for(let i=0;i<32;i++)for(let j=-1;j<12;j++){
      const x=(j+i%2*.5)*1024/12,y=i*32;
      c.fillStyle=['#994733','#88412e','#b45a38','#a04b32','#7d3323','#bd7450','#603330','#ae623e'][Math.floor(r()*8)];
      c.fillRect(x+1,y+1,83,29);
      c.fillStyle='#26140965';c.fillRect(x+2,y+28,82,2);
      c.fillStyle='#ffcfa942';c.fillRect(x+2,y+1,82,2);
      for(let n=0;n<34;n++){
        c.fillStyle=n%2?'#3a201d2a':'#ffcfa927';
        c.fillRect(x+1+r()*75,y+2+25*r(),9*r(),4*r());
      }
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  const masonry=[];
  function wall(x,y,z,width,h,yaw=0){
    const plane=new T.PlaneGeometry(width,h).rotateY(yaw).translate(x,y,z);
    const uv=plane.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*width/3.55,uv.getY(i)*h/3.55);
    masonry.push(plane);
  }
  for(const k of [-1,1])wall(k*5.1,4.12,2,23.2,8.26,-k*half);
  wall(0,6.15,-9.43,10.22,4.32);
  wall(0,2,1.26,10.22,4);
  wall(0,7.691,13.5,10.22,1.37,Math.PI);
  scene.add(new T.Mesh(mergeGeometries(masonry),new T.MeshLambertMaterial({map})));

  // Street floor and the opening above the waiting line.
  box(0,-.052,7.38,10.24,.1,12.27,'#aaa092');
  for(let i=-5;i<=5;i++)box(i,.001,7.4,.008,.004,12.18,'#71675c');
  for(let i=2;i<=13;i++)box(0,.001,i,10.18,.004,.008,'#71675c');
  box(0,3.86,-3.94,10.22,.28,11.08,dark);
  box(1.18,3.86,2.955,7.82,.28,2.71,dark);
  box(4.051,3.86,8.03,2.1,.28,7.47,dark);
  for(let i=0;i<49;i++)box(0,3.991,-9.31+i*.224,10.19,.023,.222,['#b77a4c','#c68c56','#cd925f','#a86a43'][i%4]);
  box(1.18,4,2.947,7.82,.014,2.7,'#aa6f4b');
  box(4.051,4,8.03,2.1,.014,7.47,'#ad7451');
  box(0,8.19,2,10.26,.24,23.3,'#343231');
  for(let i=0;i<23;i++){
    const z=-9+i;
    box(0,7.924,z,10.21,.27,.158,'#494548');
    for(const s of [-1,1]){
      box(s*2.34,7.728,z,.138,.181,.16,steel);
      box(s*2.34,7.63,z,.111,.016,.135,paper);
    }
  }
  for(const k of [-1,1]){
    const x=k*4.08;
    rod([x,7.54,-9.43],[x,7.54,13.36],.247,'#8e8b87',.247,10);
    for(let i=0;i<11;i++)box(x,7.58,i*2-8,.533,.537,.049,steel2);
    for(const z of [4.38,11.71]){
      box(k*4.968,4.07,z,.23,8.14,.268,dark);
      box(k*4.968,3.81,z,.268,.25,.425,steel);
    }
  }

  // Two flights share the level landing with the movement code.
  const width=right-left;
  for(let i=0;i<26;i++){
    const z=top+.15+i*.3+(i>=13?1:0),h=(25-i)*4/26;
    box(mid,h-.091,z,width,.178,.312,'#413f40');
    box(mid,h,z,width,.029,.31,'#918983');
    box(mid,h+.01,z+.126,width,.019,.041,steel2);
  }
  box(mid,1.935,6,width,.13,1,'#5c5855');
  function rail(a,b){
    const [x,y,z]=a,[u,v,w]=b;
    const n=Math.ceil(Math.hypot(x-u,z-w)/1.2);
    for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n+.476,z+(w-z)*i/n,.059,1.075,.059,dark);
    for(const h of [.13,.296,.458,.62,.786,1.024]){
      const radius=h>1?.036:.011;
      rod([x,y+h,z],[u,v+h,w],radius,h>1?dark:steel2,radius,5);
    }
  }
  for(const x of [left,right]){
    const line=[[x,4,top],[x,2,5.5],[x,2,6.5],[x,0,bottom]];
    for(let i=1;i<line.length;i++){
      rail(line[i-1],line[i]);
      rod(line[i-1].map((v,k)=>k===1?v-.138:v),line[i].map((v,k)=>k===1?v-.138:v),.105,dark,.105,4);
    }
  }
  rail([right,4,top],[right,4,4.272]);
  rail([right,4,4.272],[3.074,4,4.272]);
  rail([3.074,4,4.272],[3.074,4,11.69]);
  rail([3.074,4,11.69],[4.94,4,11.69]);
  box(.6,3.835,4.316,6.71,.396,.152,'#413c3a');
  signs.sign('FRANKLIN ST',.58,3.858,4.404,3.54,.399,0,paper,'#413c3a');

  // Counter screens, pass, register and the tall pickup dispenser.
  box(.68,.46,2.74,7.06,.92,.82,dark);
  box(.68,.925,2.75,7.29,.12,.911,'#e1dcd2');
  for(let j=0;j<40;j++)box(-2.699+j*.172,.469,3.147,.166,.76,.044,j%3?wood:'#bb7043');
  box(.36,2.55,1.98,7.5,.974,.62,dark);
  box(.27,1.823,1.543,7.31,.398,.526,steel);
  box(.27,.94,1.436,7.34,1.36,.283,'#343337');
  box(.27,1.07,1.708,7.37,.087,.485,steel2);
  box(.27,1.64,1.729,7.37,.031,.127,'#fff6b8');
  for(const x of [-2.05,-.235,.492,2.828]){
    box(x,1.212,1.791,.587,.223,.264,steel);
    box(x,1.214,1.926,.544,.143,.012,'#753e24');
    box(x,1.383,1.723,.56,.055,.29,paper);
    for(let i=0;i<5;i++)box(x-.17+i*.084,1.451,1.711,.066,.113,.136,'#dd9340');
  }
  for(let i=0;i<25;i++)box(-2.684+i*.25,1.861,1.823,.2,.231,.039,i%2?'#4f5151':dark);
  for(const [i,c] of counters.entries()){
    const x=c.x;
    box(x,2.762,2.331,2.119,.82,.108,dark);
    box(x,2.773,2.391,2.063,.76,.053,i%2?'#38546c':'#245c85');
    signs.sign(c.name,x,2.951,2.427,2.024,.291,0,paper,i%2?'#38546c':'#245c85');
    box(x-.471,2.628,2.426,.72,.345,.023,paper);
    for(let j=0;j<(i===2?10:3);j++){
      if(i===1)box(x-.66+.184*j,2.619,2.445,.164,.211,.02,'#df9a58');
      else box(x-.729+(i?.058:.244)*j,2.623,2.445,i?.033:.185,.207+r()*.06,.021,j%2?'#df8734':'#f0af49');
    }
    for(let j=0;j<4;j++)box(x+.457,2.522+.069*j,2.426,.744-(j%3)*.143,.028,.016,paper);
    const u=x+.834;
    box(u,1.087,2.84,.093,.236,.1,steel);
    box(u,1.231,2.84,.349,.23,.063,dark);
    box(u,1.23,2.879,.319,.19,.009,'#7e9faa');
  }
  for(const [j,x] of [-1.01,1.52].entries()){
    const staff=parts();
    person(staff,2+j,false,true);
    add(staff.geometry().rotateY(.193-j*.351),x,0,2.09);
  }
  box(4.238,1.479,2.41,1.106,2.958,1.411,'#e8dfd1');
  signs.sign('PICK UP',4.238,2.451,3.126,1.03,.418,0,dark,'#e8dfd1');
  for(let i=0;i<5;i++)box(4.23,.552+i*.323,3.119,.932,.263,.016,dark);
  const glow=new T.PointLight(0xffd4a1,4.25,5);
  glow.position.set(.6,3.27,3.683);scene.add(glow);

  // Wall ledge with white stools, a long blue table and wood side tables.
  box(4.79,.784,7.28,.631,.063,5.64,wood);
  box(0,4.77,-4.267,1.523,.09,5.927,blue);
  for(const k of [-1,1]){
    for(const z of [-1.592,-4.267,-6.932])box(k*.652,4.374,z,.066,.748,.073,dark);
    box(k*.655,4.181,-4.267,.049,.044,5.51,dark);
  }
  for(const t of tables){
    box(t.x,4.772,t.z,1.93,.086,.873,'#c58a54');
    for(const k of [-1,1]){
      box(t.x+.69*k,4.378,t.z,.092,.719,.127,dark);
      box(t.x+.69*k,4.032,t.z,.176,.061,.649,dark);
    }
    box(t.x+Math.sign(t.x)*.69,4.921,t.z,.164,.212,.146,steel);
  }
  const diners=parts();
  const ends=[{x:0,z:-7.31,yaw:Math.PI,floor:1},{x:0,z:-1.075,yaw:0,floor:1}];
  for(const [i,{z,yaw}] of ends.entries()){
    const student=parts(),at=z+(i?-.565:.565);
    person(student,5+i,true,false);
    diners.add(student.geometry().rotateY(Math.PI+yaw),0,4.046,z);
    diners.box(0,4.833,at,.43,.021,.273,red);
    diners.round(.11,4.926,at,.043,.17,paper,.062,9);
    for(let j=0;j<4;j++)diners.box(-.156+.053*j,4.87,at,.046,.039,.151,'#d68424',j*.16);
  }
  diners.finish(scene);
  for(const {x,z,yaw,floor} of [...chairs,...ends]){
    if(!floor){
      round(x,.451,z,.209,.152,'#e2dde0',.224,10);
      round(x,.204,z,.061,.408,dark,.061,8);
      round(x,.034,z,.19,.062,dark,.146,9);
      continue;
    }
    g.place(x,z,yaw,4);
    box(0,.475,0,.44,.068,.418,wood);
    for(const d of [-1,1]){
      box(d*.189,.232,-.167,.036,.462,.036,dark);
      box(d*.189,.443,.163,.036,.886,.036,dark);
    }
    box(0,.8,.176,.422,.205,.043,'#a86434');
  }
  g.place();
  // Upper dining room, framed sports prints, suspended discs and blade fans.
  for(const k of [-1,1]){
    for(const z of [-7.58,-4.95,-2.32]){
      box(k*5.031,5.985,z,.107,1.129,1.444,dark);
      box(k*4.974,5.985,z,.023,1.036,1.376,paper);
      box(k*4.956,5.985,z,.022,.926,1.256,k>0?blue:'#422425');
      for(let i=-4;i<=4;i++)box(k*4.939,5.85+.162*Math.cos(i),z+i*.139,.021,.481,.086,i%2?dark:'#b0a88f');
    }
  }
  for(const z of [-6.57,-4.28,-1.99]){
    rod([0,7.9,z],[0,6.92,z],.026,dark);
    round(0,7.072,z,.879,.127,dark,.92,16);
    round(0,7.003,z,.843,.039,steel2,.84,16);
    round(0,6.913,z,.214,.164,steel,.119,10);
    for(let k=0;k<4;k++){
      const a=k*Math.PI*.5+.23;
      box(.502*Math.cos(a),6.824,z-.502*Math.sin(a),.718,.038,.134,'#414042',a);
    }
  }
  for(let k=-1;k<=1;k++){
    box(k*3,5.742,-9.373,2.4,2.294,.068,dark);
    box(k*3,5.742,-9.328,2.239,2.159,.044,k?'#728699':'#285a72');
    for(let i=0;i<4;i++)box(k*3-.82+i*.535,5.748,-9.291,.033,2.16,.028,steel2);
  }
  signs.sign('GAME NIGHT',0,7.34,-9.39,4.55,.67,0,'#e5f1fb','#40596c');
  // Original game-day lettering in place of the trademarked wall graphics.
  signs.sign('FRANKLIN ST',-5.054,4.38,6.037,4.444,.764,half,'#dae9f4','#6b8fa9');
  signs.sign('CHAPEL HILL',5.068,2.432,7.01,4.134,1.116,-half,paper,red);
  signs.sign('1795',5.043,5.838,8.533,2.126,.815,-half,blue,dark);
  box(-5,1.899,11.941,.113,3.792,.852,red);
  for(let i=0;i<8;i++)box(-4.93,.522+.323*i,11.941,.038,.034,.451,'#790f1a');
  if(!windows){
    const glass=new T.Mesh(new T.PlaneGeometry(10.2,7.091),windowLight());
    glass.rotation.y=Math.PI;glass.position.set(0,3.542,13.43);scene.add(glass);
  }
  for(const k of [-1,1]){
    for(let i=0;i<4;i++)box((.06+i*1.322)*k,3.542,13.376,.105,7.096,.14,dark);
    box(k*.188,1.217,13.267,.053,.587,.111,steel2);
  }
  for(let i=0;i<4;i++)box(0,i*2.337+.041,13.367,10.178,.091,.174,dark);
  box(0,.012,12.76,2.31,.025,1.41,dark);
  signs.sign('EXIT',0,2.886,13.232,.66,.226,Math.PI,paper,red);
  signs.finish(scene);
  return g.geometry();
}
