// Two connected levels, with the West Lounge and its skylights over South Road.
// Photos, floor maps and reconstruction choices are documented in research/Union.md.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from '../geom.js';
import {rise,stair} from '../lenoir.mjs';
import {tables,seats,walls,queues,counters,sofas} from '../union.mjs';
import {parts,labels,texture} from './lenoirModel.js';
import {seating} from './lenoirSeating.js';
import {glazing} from './hallWindows.js';

const pi=Math.PI, blue='#79a8c8',navy='#16334f',white='#fdfbf3',wall='#dedbd1';
const frame='#393f47',steel='#acaeaa',wood='#a47046',red='#af2721',gold='#f9bb3f';

function floor(parent,f){
  const r=rng(532+f),map=texture(1536,1536,p=>{
    p.scale(1536/31.6,1536/30.2);p.translate(15.8,14.4);
    p.fillStyle='#686057';p.fillRect(-16,-15,32,32);
    const stone=['#8b8880','#837264','#a59d92','#a39283','#645e5b','#877b70','#8c8280'];
    for(let x=-15.8;x<15.8;x+=.61)for(let z=-14.4;z<15.8;z+=.61){
      p.fillStyle=stone[Math.floor(r()*stone.length)];p.fillRect(x,z,.602,.602);
    }
    for(let i=0;i<21000;i++){
      p.fillStyle=i%2?'#eeeeea15':'#160e0d15';p.fillRect(32*r()-16,31*r()-15,.077,.038);
    }
    p.fillStyle='#eaf8ff27';
    for(let i=0;i<12;i++)p.fillRect(10.49,-14.19+2.53*i,5.4,1.82);
    p.shadowBlur=21;p.shadowColor='#221609e0';p.fillStyle='#140e0c40';
    for(const [l,t,b,d] of walls[f])p.fillRect(l+.256,t+.256,b-l-.512,d-t-.512);
  });
  const {left:l,right:rgt,top:a,bottom:b}=stair;
  const patches=f?[[-15.8,-14.4,l,15.8],[rgt,-14.4,15.8,15.8],[l,-14.4,rgt,a],[l,b,rgt,15.8]]:[[-15.8,-14.4,15.8,15.8]];
  const geom=mergeGeometries(patches.map(([x,z,u,v])=>{
    const g=new T.PlaneGeometry(u-x,v-z).rotateX(-pi/2).translate((u+x)/2,0,(v+z)/2);
    const {position:p,uv}=g.attributes;
    for(let i=0;i<4;i++)uv.setXY(i,(p.getX(i)+15.8)/31.6,(15.8-p.getZ(i))/30.2);
    return g;
  }));
  parent.add(new T.Mesh(geom,new T.MeshPhongMaterial({map,shininess:24,specular:0x686060})));
}

function shell(m,f){
  const {g,lit,sky,text}=m,{box,round}=g,h=f?7.66:3.7;
  box(0,h/2,-14.48,31.96,h,.16,wall);
  box(-15.88,h/2,.7,.16,h,30.4,wall);
  box(0,h/2,15.88,31.9,h,.16,wall);
  // East curtain wall with full-height panes and sun shades.
  sky(f?'upper':'lower',15.87,h*.5,.7,-pi/2,30.24,h);
  for(let i=0;i<15;i++)box(15.79,h*.5,-14.4+30.2*i/14,.17,h,.108,steel);
  for(let i=0;i<=(f?6:3);i++)box(15.79,i*h/(f?6:3),.7,.22,.121,30.2,frame);
  for(const z of [2.94,10.14]){
    round(15.25,.292,z,.279,.58,frame,.346,9);
    for(let j=0;j<10;j++){
      const a=2*pi*j/10;
      g.add(new T.SphereGeometry(1,6,4).scale(.081,.427,.12).rotateX(.71).rotateY(a),
        15.25+.21*Math.sin(a),.84+j%3*.145,z+.21*Math.cos(a),j%2?'#395b39':'#6b8d43');
    }
  }
  for(const x of [-1.18,6.92]){
    round(x,h/2,-6.13,.254,h,'#78797b');
    round(x,.15,-6.13,.268,.3,frame);
  }
  const [x,z,yaw]=f?[-15.75,.34,pi/2]:[-3.8,15.76,pi];
  g.place(x,z,yaw);
  for(const s of [-1,1]){
    box(s*1.28,1.42,.016,2.56,2.85,.091,frame);
    for(const u of [.65,1.91]){
      sky(f?'pit':'south',x+s*u*Math.cos(yaw)+.117*Math.sin(yaw),1.41,
        z-s*u*Math.sin(yaw)+.117*Math.cos(yaw),yaw,1.18,2.58);
      box(s*u,1.03,.18,1.18,.066,.063,steel);
      box(s*u,2.36,.16,1.18,.061,.058,frame);
    }
  }
  g.place();
  text.sign(f?'THE PIT':'SOUTH ROAD',x+.13*Math.sin(yaw),3.06,z+.13*Math.cos(yaw),2.66,.387,yaw,white,navy);
  if(!f){
    const {left:l,right:r,top:t,bottom:b}=stair;
    for(const [x,z,w,d] of [[(-15.8+l)/2,.7,15.8+l,30.2],[(15.8+r)/2,.7,15.8-r,30.2],
      [stair.mid,(t-14.4)/2,r-l,14.4+t],[stair.mid,(b+15.8)/2,r-l,15.8-b]])
      box(x,3.842,z,w,.288,d,wall);
    for(let j=0;j<8;j++)for(let i=0;i<7;i++){
      const x=-13.9+4.04*j,z=-12.5+i*4.34;
      if(x>l&&x<r&&z>t&&z<b)continue;
      box(x,3.669,z,1.34,.055,.75,steel);
      lit.box(x,3.631,z,1.23,.034,.664,white);
    }
  }
}

function atrium({g,lit,glass,text}){
  const {box,round}=g;
  box(0,7.78,.7,31.8,.24,30.38,wall);
  // Three-by-five skylight bays and spotlights over the double-height room.
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
    const x=-4.34+i*4.75,z=-9.83+j*5.17;
    box(x,7.43,z,4.08,.47,3.88,'#cecac5');
    lit.box(x,7.182,z,3.82,.034,3.62,'#f7fbff');
    for(let k=-1;k<=1;k++)lit.round(x+k*1.55,7.61,z+2.29,.113,.105,white);
  }
  // The high glass gallery is scenery. The art wall at the north end is walkable.
  for(const [x,z,yaw,w] of [[-10.5,.7,pi/2,30.2],[0,-10.52,0,21.1]]){
    g.place(x,z,yaw);glass.place(x,z,yaw);
    box(0,3.68,-2.65,w,.28,5.53,frame);
    box(0,3.51,-2.65,w,.095,5.48,wall);
    glass.box(0,4.39,0,w,1.18,.066,'#aed0df');
    box(0,4.99,.01,w,.09,.103,wood);
    for(let i=0;i<Math.floor(w/2.31);i++){
      box(-w/2+i*2.31,4.41,0,.065,1.16,.07,steel);
      box(-w/2+i*2.31,5.48,-3.35,1.24,1.34,.16,i%2?blue:'#e8a966');
    }
  }
  g.place();glass.place();
  for(let j=0;j<3;j++){
    const x=-6.95+j*2.36;
    box(x,4.91,3.18,2.06,3.28,.04,[navy,blue,'#565275'][j]);
    for(const u of [-.89,.89])round(x+u,7.09,3.18,.014,1.14,frame);
    for(let i=0;i<5;i++)g.add(new T.BoxGeometry(.91,.32,.061).rotateZ(pi/4),x+.38*Math.sin(i),4.39+i*.396,3.182,
      [white,'#e0ab5e',navy,blue,white][i]);
    text.sign(['CREATE','CONNECT','BELONG'][j],x,3.59,3.212,2,.52,0,white,navy);
  }
  for(const [x,z,s] of sofas){
    g.place(x,z,s===1?0:pi);
    box(0,.258,0,3.07,.412,.99,frame);
    for(const u of [-.943,0,.943]){
      box(u,.487,.1,.93,.172,.774,blue);
      box(u,.822,-.356,.928,.762,.24,'#537995');
    }
    for(const u of [-1.47,1.47])box(u,.514,-.04,.159,.66,1.02,'#557a8b');
  }
  g.place();
}

function artAndDesk({g,text,lit}){
  const {box}=g;
  box(6.84,1.69,-14.318,16.47,3.4,.15,'#eae8df');
  text.sign('UNION ART GALLERY',6.8,3.04,-14.21,5.12,.45,0,navy,white);
  for(let j=0;j<5;j++){
    const x=.83+3*j;
    box(x,1.65,-14.187,2.18,1.92,.136,frame);
    box(x,1.65,-14.095,2.08,1.827,.06,white);
    for(let k=0;k<6;k++)box(x,1.06+.233*k,-14.046,1.78,.23,.061,
      [navy,blue,'#efb874','#895c67','#679889','#a2d4de'][(k+j)%6]);
    g.add(new T.CircleGeometry(.312,20),x+.41*Math.sin(j),1.96,-14.004,j%2?navy:white);
    box(x+.758,.561,-14.188,.422,.149,.179,white);
    lit.round(x,3.4,-13.28,.095,.153,white);
  }
  g.place(11.8,-1.5,-pi/2);
  box(0,.55,-.5,4.59,1.07,1.17,navy);
  box(0,1.097,-.5,4.79,.088,1.28,wood);
  for(let j=-7;j<=7;j++)box(j*.294,.523,.087,.215,.941,.043,'#264a6a');
  box(0,1.51,-.43,.937,.59,.118,frame);
  box(0,1.29,-.46,.096,.33,.124,steel);
  box(-1.228,1.214,-.38,.58,.145,.411,white);
  for(const x of [-1.54,1.54])box(x,1.55,-.57,.33,.801,.19,blue);
  box(0,2.57,-2.97,4.4,1.13,.144,navy);
  text.sign('WELCOME DESK',14.681,2.55,-1.5,4.18,.82,-pi/2,white,navy,'CAROLINA UNION    ·    2107');
  text.sign('INFORMATION',11.652,.55,-1.5,2.86,.46,-pi/2,white,navy);
  g.place();
}

function underground({g,text,lit}){
  const {box,round}=g;
  box(-4.2,1.82,-14.238,9.16,3.66,.266,navy);
  box(-4.2,.53,-11.99,4.93,1.06,4.78,frame);
  box(-4.2,1.07,-11.99,4.97,.109,4.79,wood);
  box(-4.2,2.12,-13.97,4.94,1.8,.136,darkScreen);
  text.sign('THE UNDERGROUND',-4.2,2.219,-13.87,4.77,1.159,0,white,navy,'GAME ZONE    ·    1100');
  text.sign('GAME CHECKOUT',-4.2,.682,-9.57,3.1,.42);
  for(let j=0;j<7;j++)box(-5.49,1.17+.118*j,-10.35,1.08,.11,.537,[blue,red,gold,white][j%4]);
  for(const [x,z,pool] of [[-10.83,-8.37,true],[2.16,-8.3,false]]){
    g.place(x,z);
    for(const s of [-1,1])for(const k of [-1,1])box(s*1.07,.38,k*.53,.16,.76,.16,frame);
    box(0,.72,0,2.8,.143,1.61,pool?wood:white);
    box(0,.8,0,2.74,.034,1.55,pool?'#337963':'#4287a9');
    if(pool){
      for(const s of [-1,1]){
        box(0,.78,s*.819,2.99,.18,.135,wood);
        box(s*1.418,.78,0,.157,.18,1.56,wood);
        for(const k of [-1,0,1])round(k*1.354,.864,s*.75,.077,.017,darkScreen);
      }
      for(let j=0;j<9;j++)g.oval(Math.sin(j*9)*.98,.858,.5*Math.cos(j*5),.042,.042,.042,[white,red,blue,gold][j%4]);
      g.rod([-1.06,.891,.383],[.54,.891,.66],.017,'#e5ca96',.009);
    }else{
      box(0,.914,0,.027,.192,1.626,frame);
      box(0,1.017,0,.035,.015,1.64,white);
      box(0,.826,0,2.71,.012,.016,white);
      for(const s of [-1,1]){round(s*.94,.84,.19,.085,.024,red);box(s*1.05,.84,.19,.129,.022,.025,wood)}
    }
  }
  g.place();
  box(11.38,.332,-12.47,6.46,.597,1.36,navy);
  for(let i=0;i<5;i++)box(8.832+i*1.27,.775,-12.94,1.248,1.01,.318,blue);
  for(const x of [-10.89,2.1])lit.box(x,2.93,-8.4,2.45,.082,.32,white);
}

const darkScreen='#20272d';
function counter({g,lit,glass,text},s){
  const lower=s.floor===0,w=lower?10.9:12.32;
  const {x,z,yaw}=s,c=Math.cos(yaw),d=Math.sin(yaw),{box,round}=g;
  const label=(name,u,y,v,width,h,ink,bg,sub)=>text.sign(name,x+c*u+d*v,y,z-d*u+c*v,width,h,yaw,ink,bg,sub);
  for(const group of [g,lit,glass])group.place(x,z,yaw);
  box(0,1.72,-2.87,w,3.46,.27,lower?'#e8ddcd':wood);
  box(0,.458,-.552,w,.91,1.103,lower?red:navy);
  box(0,.941,-.51,w+.04,.082,1.12,white);
  box(0,.088,-.482,w,.176,1.02,steel);
  box(0,3.07,-1.26,w,.924,2.98,lower?gold:navy);
  label(s.name,0,3.034,.249,6.8,.849,lower?red:white,lower?gold:navy);
  label(lower?'1600':'BAGELS  •  COFFEE',3.99,3.057,.248,1.31,.324,navy,white);
  for(const a of [-1,1])box(a*(w/2-.179),1.56,-1.42,.349,3.14,2.78,wood);
  for(let i=0;i<5;i++){
    const u=(i-2)*1.78;
    box(u,2.203,-1.376,1.76,.74,.116,darkScreen);
    label(s.menu[i],u,2.205,-1.302,1.676,.648,lower?red:navy,white);
    box(u,1.12,-2.3,1.73,1.43,.77,steel);
    for(const y of [.84,1.32])box(u,y,-1.882,1.521,.387,.079,frame);
  }
  for(let i=0;i<3;i++){
    const u=-3.819+i*1.31;
    box(u,1.253,-.44,.073,.572,.073,frame);
    g.add(new T.BoxGeometry(.625,.385,.084).rotateX(-.21),u,1.46,-.41,frame);
    round(u,2.4,-.31,.014,.401,darkScreen);
    lit.round(u,2.125,-.31,.148,.184,white,.08);
    for(let k=0;k<7;k++)round(u+.39,1.06+k*.039,-.346,.043,.13,white,.065,8);
  }
  for(const u of [-.69,1.7,4.18])box(u,1.36,-.22,.041,.761,.042,steel);
  glass.box(1.74,1.37,-.212,4.87,.78,.032,'#a1ccdb');
  for(let j=0;j<3;j++){
    const y=1.015+.308*j;
    box(1.74,y,-.559,4.91,.059,.712,steel);
    lit.box(1.74,y-.037,-.281,4.82,.014,.071,'#ffe8b5');
    if(j===2)break;
    for(let i=0;i<13;i++){
      const u=-.448+i*.36;
      if(lower){
        round(u,y+.075,-.57,.128,.085,'#e8ab58',.16);
        round(u,y+.138,-.57,.155,.076,'#b85c1a');
        round(u,y+.201,-.57,.159,.073,'#f0bd72',.128);
      }else g.add(new T.TorusGeometry(.104,.053,6,12).rotateX(pi/2),u,y+.095,-.58,i%2?'#d48a39':'#a05d29');
    }
  }
  for(const group of [g,lit,glass])group.place();
}

// Two runs and a level landing match the navigation profile in lenoir.mjs.
function stairs({g,glass,text}){
  const {left,right,mid,top,bottom}=stair,w=right-left,{box,rod}=g;
  for(let j=0;j<26;j++){
    const z=top+.15+.3*j+(j>=13?1:0),y=(25-j)*rise/26;
    box(mid,y/2-.01,z,w,y+.022,.301,'#7c7570');
    box(mid,y+.004,z,w,.023,.296,'#c6bfb3');
    box(mid,y+.019,z+.124,w,.012,.05,frame);
  }
  box(mid,1,6,w,2,1,wall);
  for(const x of [left,right]){
    box(x,1.97,6,.173,3.94,8.813,frame);
    glass.box(x,4.49,6,.076,1.109,8.814,blue);
    box(x,5.05,6,.113,.076,8.87,wood);
    for(let i=0;i<7;i++)box(x,4.48,top+i*1.45,.065,1.14,.078,steel);
    const u=x+(mid-x)*.088;
    for(const [a,h,b,k] of [[top,4.89,5.5,2.89],[5.5,2.89,6.5,2.89],[6.5,2.89,bottom,.89]])
      rod([u,h,a],[u,k,b],.041,steel);
  }
  box(mid,4.43,bottom,w,1.18,.139,navy);
  box(mid,3.135,bottom,w,.638,.158,navy);
  text.sign('West Lounge   ↑',mid,3.14,bottom+.089,3.44,.532,0,white,navy);
  text.sign('Dining Lounge   ↓',mid,4.68,bottom-.078,3.42,.492,pi,white,navy);
}

export function unionHall(scene,shared,chairs,views){
  const levels=[],updates=[];
  for(const f of [0,1]){
    const parent=new T.Group(),m={g:parts(),lit:parts(),glass:parts(),sky:glazing(parent,views),text:labels()};
    parent.position.y=f*rise;scene.add(parent);levels.push(parent);
    floor(parent,f);shell(m,f);counter(m,counters[f]);
    if(f){atrium(m);artAndDesk(m)}else{underground(m);stairs(m)}
    m.g.finish(parent);m.sky.finish();m.text.finish(parent);
    m.glass.finish(parent,new T.MeshPhongMaterial({transparent:true,opacity:.224,depthWrite:false,vertexColors:true}));
    m.lit.finish(parent,new T.MeshBasicMaterial({vertexColors:true}));
    updates.push(seating(parent,f,shared,chairs,{tables,seats,queues,bottom:[],palette:'union'}));
  }
  const sun=new T.DirectionalLight(0xfff9eb,1.48),fill=new T.DirectionalLight(0xfff3dc,.64);
  sun.position.set(9,10,2);fill.position.set(-5,7,-6);
  scene.add(sun,fill,new T.HemisphereLight(0xfffef8,0xe2d6ce,2.12));
  return (t,camera)=>{
    const {x,y,z}=camera.position;
    // Rails on the lower mesh extend above the upper slab.
    levels[1].visible=y>3.4||(x>1&&x<5.8&&z>.1);
    for(const update of updates)update(t);
  };
}
