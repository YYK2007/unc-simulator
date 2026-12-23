// Original counters and seating. Local and other-branch references are
// distinguished in research/QuickService.md. All measurements are in metres.
import * as T from 'three';
import {parts,labels} from './lenoirModel.js';
import {person} from './lenoirSeating.js';
import {windowLight} from './lenoirSurfaces.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {patio,lounge} from './sideRooms.js';
import {rng} from '../geom.js';

const wood='#a4683f',maple='#c58a52',black='#202324',blue='#79acd1',navy='#14324b',clay='#b2462c',white='#f7f0db',steel='#acb2b5';
const finishes={
  // back wall, side walls, floor, counter face, writing surface, lettering
  'Al’s Burger Shack':['#eee3ce','#9cc4d6','#9e7755','#bea576','#282320',white],
  'Panera Bread':['#c6ad83','#ac533a','#726151','#a76136','#fff6da','#472f1a'],
  Chipotle:[steel,'#b6aba3','#a09a90','#6d7273','#a03926',white],
  "Brandwein's Bagels":['#ede7dd','#fafffb','#adaca9','#f6f7ef','#fafbf8','#13529a'],
  'Heavenly Buffaloes':['#ea8a35','#d99b38','#8a7d71','#2b7f91','#b4dfff','#1d1b1e'],
  'Cat Tales Cat Cafe':['#f2e3d9','#a4bdac','#734629','#926451','#4a685e',white],
  'Cook Out':['#aac8dc','#a1c0d9','#bfae94',navy,navy,white],
  'Einstein Bros. Bagels':['#e2bb63','#e9dcc1','#c1b390',maple,black,white],
  'Shake Shack':['#e9e4d7','#225346','#afa693','#f1eadb',black,'#c6de8b'],
  "McDonald's":['#6d5949','#655447','#ad9f88','#ece1c8',black,'#ffd455']
};
export function quick(scene,plan,name){
  const {shack,cats}=plan;
  const brand=name.startsWith('Brandwein'),bagel=name.startsWith('Einstein'),panera=name==='Panera Bread';
  const cook=name==='Cook Out',wings=name==='Heavenly Buffaloes',shake=name==='Shake Shack';
  const chip=name==='Chipotle',mac=name==="McDonald's";
  const [wall,side,floor,front,bg,ink]=finishes[name];
  const g=parts(),{box,round,rod,add}=g,signs=labels(),{sign}=signs,r=rng(name.length*17);
  const limit=shack?3.72:4.7,edge=cats?3.279:limit;
  const width=edge+limit,offset=(edge-limit)*.5;
  const bakery=brand||bagel||panera;
  const top=shack||cats?maple:chip||cook?steel:mac?white:bakery?'#e6d8b9':'#c39d76';
  const orderTag=shack?'WEST FRANKLIN':brand?'W ROSEMARY ST':cook?'S ELLIOTT RD':wings?'407 W FRANKLIN':name;
  box(offset,1.99,-1.461,width,4.04,.122,wall);
  box(offset,3.946,3.14,width,.098,9.381,chip||shake||cook?black:bakery?'#dcd6c8':'#d4cbb9');
  if(!shack)box(-limit-.051,1.98,3.16,.102,3.98,9.36,side);
  if(!cats)box(edge+.051,1.98,3.16,.102,3.98,9.36,side);
  else box(edge+.051,1.98,-.38,.102,3.98,2.25,side);
  if(shack)patio(g,signs,plan);
  if(cats)lounge(scene,g,signs,plan);
  box(cats?2.21:offset,-.073,3.132,cats?13.84:width,.14,9.417,floor);
  if(cats||shack){
    const w=cats?13.821:width;
    for(let i=0;i<50;i++){
      const z=i*.189-1.311;
      box(w*.5-limit,-.004,z,w,.011,.185,i%3===0?(cats?'#795238':'#93694c'):floor);
      box(w*.5-limit+(i%7-3)*.681,.002,z,.013,.005,.185,'#54361f');
    }
  }else{
    for(let i=-1;i<=10;i++)box(0,0,i*.782,9.386,.005,.009,'#766e68');
    for(let i=-5;i<=5;i++)box(i*.782,0,3.161,.009,.005,9.184,'#766e68');
  }
  if(shack){
    for(let i=0;i<5;i++){
      const z=2.31+i*.97;
      round(2.93,.467,z,.209,.13,black,.22,12);
      round(2.93,.213,z,.043,.428,steel,.043,8);
      round(2.93,.024,z,.171,.05,black,.121,8);
    }
    box(3.471,.768,4.265,.514,.094,4.882,wood);
    box(3.7,2.132,4.265,.09,2.427,4.882,'#e9dcb9');
    for(let j=0;j<11;j++)box(3.643,1.057+j*.217,4.265,.029,.017,4.831,side);
    sign('ORDER',3.591,2.365,4.295,1.71,.54,-Math.PI/2,black,white);
    box(3.695,1.968,.862,.101,3.934,1.705,side);
  }
  function pendant(x,z,h,tint){
    round(x,(3.89+h)*.5,z,.011,3.89-h,black,.011,5);
    if(chip){
      add(new T.TorusGeometry(.402,.031,6,22).rotateX(Math.PI/2),x,h,z,steel);
      for(const i of [0,1,2])round(x+.25*Math.cos(i*2.094),h-.016,z+.25*Math.sin(i*2.094),.042,.104,white,.028,7);
    }else{
      round(x,h,z,.195,.233,tint,.082,9);
      round(x,h-.126,z,.172,.028,'#fff0b4',.171,9);
    }
  }
  const windows=[];
  for(const {k,x,z,j} of plan.tables){
    if(shack)continue;
    const windowed=(k<0&&!wings&&!cats&&!chip)||(k>0&&(panera||shake));
    if(windowed){
      windows.push(new T.PlaneGeometry(1.7,2.092).rotateY(-k*Math.PI/2).translate(k*4.664,2.264,z));
      for(const a of [-1,1]){
        box(k*4.62,2.258,z+a*.854,.113,2.257,.077,black);
        box(k*4.613,2.26+a*1.077,z,.143,.081,1.791,black);
      }
      if(mac)for(let i=0;i<10;i++)box(k*4.567,1.962+i*.127,z,.041,.071,1.663,wood);
    }else if(cook){
      box(k*4.65,1.221,z,.081,.089,1.83,navy);
      if(j===1){
        add(new T.CylinderGeometry(.447,.447,.05,20).rotateZ(Math.PI/2),4.64,2.453,z,navy);
        sign('1982',4.592,2.453,z,.694,.311,-Math.PI/2,white,navy);
      }else for(let l=0;l<10;l++)box(4.638,2.4,z-.491+l*.099,.039,.071+.048*l,.105,navy);
    }else if(chip){
      for(let i=0;i<18;i++)box(k*4.651,1.655,z-.862+i*.102,.064,3.205,.053,steel);
      box(k*4.566,1.182,z,.081,.338,1.828,wood);
    }else{
      box(k*4.65,1.97,z,.056,1.216,1.381,black);
      box(k*4.61,1.97,z,.031,1.133,1.313,wings?'#357d93':white);
      if(brand)sign(['BOILED','BAKED','505'][j],k*4.582,1.976,z,1.231,.406,-k*Math.PI/2,ink,white);
      else for(let i=0;i<7;i++)box(k*4.582,1.826+.29*r(),z-.513+i*.168,.014,.201+r()*.479,.138,
        [wood,wings?'#f8ec4c':side,cats?'#e8bdbb':front][i%3]);
    }
    const booth=cook||mac&&k>0||wings||chip&&k===1;
    const table=wings?'#e4db35':cook?white:panera?'#b98955':chip?wood:maple;
    box(x,.772,z,2.007,.086,.869,table);
    for(const s of [-1,1]){
      box(x+s*.69,.367,z,.073,.719,.073,black);
      box(x+s*.69,.036,z,.126,.058,.613,black);
      if(booth){
        const color=cook?blue:wings?'#328794':mac?'#9c432d':wood;
        box(x,.454,z+s*.633,1.984,.142,.434,color);
        box(x,.224,z+s*.645,1.947,.436,.328,black);
        box(x,.597,z+s*.858,1.982,1.194,.098,color);
        box(x,1.184,z+s*.858,1.991,.046,.121,black);
      }else for(const u of [3,3.889]){
        const X=k*u,Z=z+s*.636;
        const frame=brand?['#79a384','#e28281',blue,'#d6b841'][(k+1+j+(s===1?1:0))%4]:shake?black:wood;
        box(X,.491,Z,.492,.066,.408,frame);
        box(X,.824,Z+s*.185,.464,.278,.047,frame);
        for(const d of [-1,1]){
          box(X+d*.194,.474,Z+s*.181,.033,.944,.039,frame);
          box(X+d*.194,.247,Z-s*.177,.033,.478,.039,frame);
        }
      }
    }
    if(wings||chip||shake||cats)pendant(k*3.6,z,2.591,wings?'#eca641':black);
    if(!brand&&!cats){
      box(k*4.41,.914,z,.141,.201,.124,steel);
      box(k*4.404,1.023,z,.103,.019,.071,white);
    }
  }
  if(windows.length)scene.add(new T.Mesh(mergeGeometries(windows),windowLight()));
  // Broad openings into the working kitchen. Rails, trays and menu
  // typography vary with the kind of food served at this counter.
  const length=shack?6.65:cats?6.248:8.029;
  box(0,.451,.132,length,.875,.871,front);
  box(0,.922,.129,length+.12,.126,.943,top);
  box(0,.073,.577,length,.145,.023,black);
  if(shack||brand||shake||panera)for(let i=0;i<54;i++){
    const c=shack?['#ad8261','#c6b8a0','#a89177','#e4d3bb','#bfb5a0'][Math.floor(r()*5)]:front;
    box((i-26.5)*length/54,.506,.579,length/56,.695,.041,c);
    if(shack)for(let j=0;j<3;j++)box((i-26.5)*length/54+(r()-.5)*.064,.309+r()*.372,.602,.008+r()*.032,.051+r()*.267,.003,j%2?'#c6b8a0':'#8c7057');
  }
  if(brand||chip||shake)for(let i=0;i<11;i++)box(0,.595+i*.265,-1.379,9.383,.011,.011,steel);
  const opening=shack?'#756456':chip?'#43464a':bakery?'#99775d':'#413831';
  box(0,1.28,-1.319,length,1.926,.159,opening);
  box(0,.512,-1.003,length,.975,.532,steel);
  box(0,.978,-1.021,length+.08,.061,.589,white);
  const fascia=shack?side:brand||shake?white:mac?'#645348':chip?steel:front;
  box(0,2.814,-.873,length+.282,1.197,1.06,fascia);
  box(0,2.198,-.808,length+.287,.063,1.179,shack||brand?white:black);
  if(bakery||cook||mac||brand)for(let i=-4;i<=4;i++){
    const x=i*.889;
    box(x,3.845,3.157,.028,.044,9.129,'#867e70');
    box(0,3.845,3.157+x,9.366,.044,.022,'#867e70');
  }
  for(let i=-1;i<=1;i++){
    if(chip||shake){
      rod([i*2.617,3.512,7.767],[i*2.617,3.512,.714],.215,steel,.215,10);
      for(let j=0;j<6;j++)box(i*2.622,3.525,1.427+j*1.151,.443,.445,.042,'#808080');
    }else if(cook)continue;
    else if(bakery||mac)box(i*2.653,3.784,3.198,.632,.104,2.509,white);
    else pendant(i*2.422,2.085,3.138,shack?'#674739':cats?white:'#3b7c88');
  }
  if(shack||brand||cats||wings){
    sign(orderTag,0,3.216,-.298,shack?2.826:4.132,.344,0,ink,bg);
    if(shack)for(const x of [-3.064,3.064])for(let j=0;j<17;j++)box(x+r()*.32-.16,.709+j*.081,-1.211,.083+r()*.09,.069,.014,
      [clay,white,blue,black][j%4]);
  }
  if(cook){
    for(let i=0;i<14;i++)box(4.62,1.953,-1.269+i*.19,.131,3.902,.184,['#946b47','#754b34','#a77d59'][i%3]);
    for(let i=-4;i<=4;i++)box(4.536,2.249+.112*i,.10,.024,.114,1.629,i%2?blue:navy);
    sign('CHAPEL HILL',4.509,2.249,.10,1.545,.336,-Math.PI/2,white,navy);
    for(const k of [-1,1])for(const z of [1.15,3.834,6.511])box(k*1.334,3.801,z,1.722,.111,.804,'#f0f5ff');
    box(4.492,1.929,3.241,.159,3.854,.15,wood);
    box(4.492,1.911,5.418,.159,3.834,.139,wood);
  }
  if(chip||panera){
    const glass=new T.Mesh(new T.BoxGeometry(chip?6.551:1.511,chip?.45:.682,.021),
      new T.MeshBasicMaterial({color:0xb5e5f6,transparent:true,opacity:.157,depthWrite:false}));
    glass.rotation.x=-.19;
    glass.position.set(chip?0:-3.191,chip?1.232:1.349,chip?.029:.221);
    scene.add(glass);
    if(panera){
      for(let j=0;j<3;j++){
        const y=1.043+.226*j;
        box(-3.222,y,-.041,1.55,.034,.444,steel);
        for(let k=0;k<7;k++){
          const x=-3.859+k*.21;
          if(j===2)round(x,y+.052,.036,.085,.056,'#7a4126',.091,10);
          else g.oval(x,y+.083,.058,.089,.051,.105,j?'#cc8e4c':'#dfaa65',7);
        }
      }
      for(const x of [-3.974,-2.477])box(x,1.373,.22,.034,.746,.033,black);
      box(-3.221,1.731,-.062,1.56,.061,.614,black);
    }
  }
  if(mac){
    // Freestanding order screen on the unplayable end of the line.
    box(4.137,1.093,.651,.293,2.177,.192,steel);
    box(4.136,1.676,.687,.769,1.415,.187,'#f1eee2');
    box(4.136,1.749,.795,.658,1.12,.034,'#372e27');
    for(let i=0;i<3;i++)for(const s of [-1,1]){
      box(4.136+s*.156,1.356+i*.302,.819,.285,.261,.018,'#e0c2a6');
      box(4.136+s*.156,1.341+i*.302,.833,.182,.071,.018,clay);
      box(4.136+s*.156,1.397+i*.302,.831,.168,.045,.018,'#ecab3a');
    }
    sign('PICK UP',4.14,2.196,.838,.598,.143,0,white,black);
    box(-3.911,1.36,-.025,1.127,1.489,.733,'#39393b');
    for(let j=0;j<5;j++)box(-4.317+j*.195,1.764,.358,.175,.192,.085,j%2?clay:blue);
  }
  if(shake){
    for(let i=0;i<35;i++){
      const x=(i-17)*.239;
      box(x,3.647,-.556,.166,.284,.345,'#4b3828');
      for(let k=0;k<3;k++)g.oval(x+.088*(r()-.5),3.574+r()*.254,-.289,.081,.081+.153*r(),.065,k%2?'#3b6735':'#64933e',6);
    }
    sign('BURGERS    FRIES    SHAKES',0,3.338,-.201,4.692,.319,0,white,black);
  }
  if(brand||bagel){
    for(let j=0;j<6;j++){
      const x=-2.919+j*1.161;
      box(x,1.345,-.568,.027,.677,.04,steel);
      for(let i=0;i<6;i++)box(x+.461,1.11+i*.122,-.569,.93,.012,.021,steel);
    }
  }
  const sub=chip?['SALSAS','BEANS  ·  RICE','GREENS']:brand?['BAKED','BREAKFAST','HOT']:bagel?['NOVA','BREAKFAST','COLD']:
    shake?['ON THE GRILL','CRINKLE CUT','FROZEN']:cook?['CHARGRILLED','SIDES','MILKSHAKES']:
    panera?['SANDWICHES','SOUPS','MELTS']:mac?['GRILL','CHICKEN','SIDES']:wings?['SAUCE','SIDES','DRY RUB']:['','',''];
  for(const [i,s] of plan.counters.entries()){
    const x=s.x,h=shack||brand||cats||wings?2.646:2.832;
    const paper=cook?white:mac&&i===1?'#982018':bg;
    box(x,h,-.298,2.122,sub[i]?.809:.592,.069,black);
    sign(s.name,x,h,-.245,2.056,sub[i]?.754:.527,0,cook?navy:ink,paper,sub[i]);
    if(chip){
      for(let j=0;j<4;j++){
        const u=x-.77+j*.51;
        box(u,1.011,-.078,.474,.05,.363,steel);
        box(u,1.043,-.079,.415,.023,.332,['#8e5127','#ebcf96','#509343','#d95626'][j]);
        for(let k=0;k<14;k++)box(u+.363*(r()-.5),1.056,-.076+.294*(r()-.5),.036,.028,.04,k%2?'#b37948':'#e5e4a7',r()*3);
      }
      box(x,1.474,.041,2.161,.054,.053,steel);
      box(x+.992,1.232,.041,.036,.481,.042,steel);
    }else{
      const a=x+(i===2?-.715:.718);
      box(a,1.1,.209,.096,.22,.124,black);
      box(a,1.243,.205,.331,.249,.053,black);
      box(a,1.243,.244,.304,.201,.02,i%2?'#617d91':'#627279');
      for(let m=0;m<4;m++)box(a,1.183+.039*m,.26,.215-m*.022,.014,.008,white);
    }
    if((bakery&&i!==1)||panera){
      for(let j=0;j<3;j++){
        const y=1.042+j*.283;
        box(x,y,-.887,1.829,.047,.607,steel);
        for(const k of [-1,1])box(x+.885*k,y+.12,-.551,.021,.296,.033,steel);
        for(let k=0;k<6;k++){
          const u=x-.73+k*.289;
          if(panera)g.oval(u,y+.11,-.79,.131,.073,.143,k%3?'#bf7734':'#e1a557',7);
          else add(new T.TorusGeometry(.086,.046,5,10).rotateX(-1.066),u,y+.099,-.789,k%3?'#c77729':'#ebae64');
        }
      }
    }else if(cats||bakery){
      box(x,1.323,-.921,1.21,.652,.557,steel);
      box(x,1.262,-.634,1.079,.362,.079,black);
      for(const k of [-1,1]){
        round(x+k*.226,1.802,-.897,.087,.304,'#603d28',.173,9);
        round(x+k*.226,1.153,-.54,.065,.138,white,.077,9);
      }
    }else{
      box(x,1.756,-.978,1.983,.509,.519,steel);
      for(let j=-5;j<=5;j++)box(x+j*.164,1.743,-.702,.099,.328,.049,'#606064');
      box(x,1.463,-.835,1.88,.045,.444,'#efd3a1');
      for(const j of [-1,0,1]){
        box(x+j*.538,1.133,-.922,.453,.241,.362,'#636161');
        box(x+j*.538,1.136,-.736,.327,.151,.017,'#8b543a');
      }
    }
  }
  for(const [i,x] of (shack||cats?[-.798]:panera||brand?[-.769]:shake||chip?[-1.329,1.759]:[-.864,1.45]).entries()){
    const team=parts();
    person(team,i+4,false,true);
    add(team.geometry().rotateY(i?-.226:.218),x,.014,-.491);
  }
  if(wings||shack){
    for(const x of [-2.896,.582,2.927])for(const d of [-1,1]){
      round(x+d*.079,1.113,.112,.052,.256,d===1?clay:'#dba51c',.047,8);
      round(x+d*.079,1.294,.112,.039,.113,white,.004,8);
    }
  }
  signs.finish(scene);
  const light=new T.PointLight(bakery?0xffcda4:0xffead6,4.64,5.58);
  light.position.set(0,2.169,.848);scene.add(light);
  return g.geometry();
}
