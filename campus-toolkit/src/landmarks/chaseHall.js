// Chase's original dining room and glass addition share one walkable floor.
// Photo references and layout assumptions in research/Chase.md.
import * as T from 'three';
import {glazing} from './hallWindows.js';
import {rng} from '../geom.js';
import {tables,queues,seats,walls,counters,exits} from '../chase.mjs';
import {parts,labels,texture} from './lenoirModel.js';
import {seating} from './lenoirSeating.js';

const pi=Math.PI, cream='#e5dace', white='#fffbed', dark='#282627', oak='#bf8953';
const walnut='#7c402b', green='#335958', steel='#bcb9b0', brass='#74563a', ironColor='#4b4d50';

function floor(parent){
  const r=rng(172);
  const map=texture(1536,1536,p=>{
    p.scale(1536/31.6,1536/30.2);p.translate(15.8,14.4);
    p.fillStyle='#988571';p.fillRect(-16,-15,32,32);
    for(let i=-26;i<=26;i++)for(let j=-24;j<=26;j++){
      const x=i*.62,z=j*.62;
      p.fillStyle=x>7.5?['#98918a','#a59e94','#a29c92'][Math.floor(r()*3)]:
        z>=-5&&z<.2&&Math.abs(x)<7?'#c5885e':r()>.5?'#ded2bc':'#e2d7c1';
      p.fillRect(x,z,.609,.609);
      if(z< -5.5){
        p.fillStyle='#554e48';p.fillRect(x+.244,z+.25,.094,.094);
      }
    }
    for(let i=0;i<27000;i++){
      p.fillStyle=i%2?'#56300c22':'#fffdf642';
      p.fillRect(r()*32-16,r()*31-15,.047,.028);
    }
    p.fillStyle='#fff4d253';
    for(let i=0;i<10;i++){
      p.beginPath();p.moveTo(15.8,-7.61+2.35*i);
      for(const [x,z] of [[15.8,-5.41],[9.2,-8.91],[9.2,-11.11]])p.lineTo(x,z+2.35*i);
      p.fill();
    }
    p.shadowBlur=16;p.shadowColor='#311c15d4';p.fillStyle='#190b0928';
    for(const [a,b,c,d] of walls[0])p.fillRect(a+.27,b+.27,c-a-.54,d-b-.54);
    p.shadowBlur=0;
    for(const {x,z,count} of tables[0])for(let i=0;i<count;i++){
      const u=x+(i-(count-1)/2)*1.33;
      for(const s of [-1,1])for(const t of [-1,1]){
        const cx=u+s*.33,cz=z+t*.65;
        const grad=p.createRadialGradient(cx,cz,0,cx,cz,.45);
        grad.addColorStop(0,'#170909a3');grad.addColorStop(1,'#17090900');
        p.fillStyle=grad;p.fillRect(cx-.45,cz-.45,.9,.9);
      }
    }
  });
  parent.add(new T.Mesh(new T.PlaneGeometry(31.6,30.2).rotateX(-pi/2).translate(0,0,.7),
    new T.MeshPhongMaterial({map,shininess:25,specular:0x585650})));
}

function diningRoom(g,lit,pane,text){
  const {box,round,rod}=g;
  box(0,3.84,.7,31.65,.12,30.24,cream);
  box(0,1.9,-14.48,31.83,3.8,.16,cream);
  box(-15.88,1.9,-4.42,.16,3.8,20,cream);
  box(-4.08,1.9,15.88,23.6,3.8,.16,cream);
  // Narrow silver glazing bars wrap the south end of the pavilion.
  for(const [x,z,yaw,len,n] of [[15.8,.7,-pi/2,30.2,15],[11.74,15.8,pi,8.12,4],[-15.8,10.65,pi/2,10.3,5]]){
    g.place(x,z,yaw);
    pane(yaw===pi?'bridge':x>0?'plaza':'drive',x,1.89,z,yaw,len,3.78);
    for(let i=0;i<=n;i++)box(len*(i/n-.5),1.9,.05,.078,3.8,.14,steel);
    for(const y of [.1,3.68])box(0,y,.048,len,.155,.16,steel);
    g.place();
  }
  for(const z of [-1.8,7]){
    box(7.67,1.91,z,.18,3.82,5.9,oak);
    for(let j=0;j<16;j++)box(7.67,1.91,z-2.79+j*.372,.2,3.79,.013,'#7d593d');
    box(7.67,.074,z,.22,.15,5.91,steel);
  }
  // White translucent ceiling with cross beams, flanked by two oak slat runs.
  lit.box(11.02,3.71,1,3.81,.13,29.45,'#f2f8f6');
  for(let j=0;j<58;j++){
    const x=7.72+j*.139;
    if(x<9.08||x>12.93)box(x,3.634,.7,.118,.117,30.22,j%3?oak:'#986838');
  }
  for(let i=0;i<15;i++){
    const z=-13.35+i*2.01;
    box(11,3.57,z,3.92,.154,.147,white);
    lit.box(14.29,3.56,z,1.24,.034,.071,white);
    lit.round(8.1,3.546,z,.083,.026,white);
  }
  // Bronze four-light clusters over the commons and suspended service lights.
  for(const x of [-11.49,-4.6,1,5.53])for(const z of [4.34,9.14,13.86]){
    round(x,3.51,z,.024,.64,dark);round(x,3.73,z,.161,.089,dark,.112);
    round(x,3.18,z,.106,.164,brass,.062);
    for(let i=0;i<4;i++){
      const a=i*pi/2+.58,u=x+.309*Math.sin(a),v=z+.309*Math.cos(a);
      rod([x,3.16,z],[u,3.18,v],.026,dark);
      round(u,3.117,v,.1,.112,brass,.05);
      lit.oval(u,3.01,v,.115,.136,.115,white,7);
    }
  }
  for(let i=0;i<9;i++)for(let j=0;j<7;j++){
    const x=-14.59+2.62*i,z=-12.52+j*4.45;
    round(x,3.745,z,.112,.06,ironColor);
    lit.round(x,3.708,z,.087,.025,white);
  }
  for(const x of [-13.68,-8.14,-3.72,3.72,6.9]){
    box(x,1.89,15.69,.71,3.78,.21,walnut);
    box(x,.123,15.655,.78,.246,.27,dark);
  }
  for(const x of [-1.56,-.52,.52,1.56]){
    box(x,1.37,15.72,1.02,2.72,.13,steel);
    pane('front',x,1.45,15.61,pi,.92,2.38);
    box(x,1.12,15.57,1.03,.076,.122,steel);
  }
  // In-game swipe point on the way in from the glass doors.
  box(-1.62,.517,11.79,.62,1.034,.858,walnut);
  box(-1.62,1.052,11.79,.681,.066,.892,steel);
  box(-1.62,1.134,11.94,.231,.105,.284,dark);
  box(-1.62,1.15,11.64,.062,.284,.061,dark);
  box(-1.62,1.322,11.64,.42,.255,.044,dark);
  text.sign('ONE CARD',-1.62,1.322,11.666,.38,.208,0,white,'#236083');
  for(const {x,z,yaw,name,gate} of exits){
    const dx=Math.sin(yaw),dz=Math.cos(yaw);
    if(gate!=='plaza'){
      g.place(x+.5*dx,z+.5*dz,yaw+pi);
      for(const u of [-1.02,0,1.02])box(u,1.36,.08,.093,2.72,.14,steel);
      for(const y of [.13,1.09,2.67])box(0,y,.13,2.11,.103,.136,steel);
      box(0,.007,.77,2.14,.014,1.48,dark);
      g.place();
    }
    text.sign('EXIT',x+.29*dx,3.32,z+.29*dz,.65,.27,yaw+pi,'#fff9ed','#b63224');
    text.sign(name,x+.29*dx,2.93,z+.29*dz,2.01,.335,yaw+pi,white,green);
  }
}

const food={
  grill:['#c18033','#844322','#e8af45'],kitchen:['#b85c29','#fcc750','#5b8837'],
  greens:['#6c9736','#d24c2a','#e3c16c'],plant:['#719d39','#d8862a','#a8c345'],
  pasta:['#f7cc60','#c73e1f','#e7bd57'],grab:['#d9b966','#6c9736','#be4830'],
};
export function display(g,lit,s){
  const {box,round,oval}=g, r=rng(s.id.length*201);
  if(s.id==='drinks'){
    for(const a of [-1.12,0,1.12]){
      box(a,1.54,-.69,1.04,1.23,.41,dark);
      box(a,1.9,-.46,1.04,.54,.38,ironColor);
      lit.box(a,1.91,-.24,.95,.39,.04,a<0?'#67b3da':a?'#d55742':'#da983f');
      box(a,1.04,-.43,1.03,.1,.68,steel);
      for(let i=-2;i<=2;i++){
        const x=a+i*.178;
        box(x,1.58,-.361,.14,.16,.15,[green,brass,walnut,dark,steel][i+2]);
        round(x,1.46,-.335,.026,.105,dark);
        box(x,1.31,-.42,.017,.19,.024,steel);
      }
    }
  }else for(let j=-1;j<=1;j++){
    const x=j*.91;
    box(x,1.01,-.51,.854,.083,.639,steel);
    if(s.id==='pizza'){
      round(x,1.074,-.5,.307,.057,'#c77832',.317,20);
      round(x,1.107,-.5,.284,.023,'#f3bd4d',.285,20);
      for(let k=0;k<9;k++)round(x+Math.sin(.7*k)*.193,1.126,-.5+Math.cos(.7*k)*.193,.046,.016,j>0?'#6b8734':'#ba412d',.045,7);
    }else if(s.id==='fruit'||s.id==='bakery'||s.id==='waffle'){
      const fruit=s.id==='fruit',bread=s.id==='bakery';
      for(let i=0;i<12;i++){
        const u=x-.285+i%4*.193,v=-.72+.2*Math.floor(i/4);
        if(fruit)oval(u,1.14,v,.09,.105,.086,['#af2922','#ec8824','#f6c34d'][j+1],7);
        else if(bread&&j===0)box(u,1.103,v,.16,.112,.162,'#5d2d17');
        else{
          round(u,1.082,v,.085,.054,'#cf8b42',.091,9);
          for(let k=-1;k<=1;k++)box(u+.033*k,1.112,v,.012,.012,.112,bread?'#764621':'#f6c864');
        }
      }
    }else{
      const c=(food[s.id]||['#df9795','#f5dcc2','#895335'])[j+1];
      box(x,1.056,-.51,.785,.054,.566,c);
      for(let k=0;k<21;k++)oval(x+(r()-.5)*.67,1.11,-.51+(r()-.5)*.44,.073,.054+r()*.061,.067,c,6);
      g.rod([x+.05,1.105,-.31],[x+.17,1.195,-.025],.013,steel);
    }
  }
  for(let i=0;i<8;i++)round(-1.61,1.01+i*.027,-.47,.126,.024,white,.153,12);
}

function servery(g,lit,panes,text){
  const {box,round}=g;
  // Deep green curved soffit and the masonry piers of the hot line.
  g.add(new T.CylinderGeometry(1,1,.54,44).scale(7.62,1,3.55),.3,3.41,-3.04,green);
  g.add(new T.CylinderGeometry(1,1,.079,44).scale(7.69,1,3.61),.3,3.14,-3.04,cream);
  text.sign('C H A S E',.3,3.433,.55,3.42,.499,0,white,green);
  const tiles=['#dc7f2b','#eed28c','#7797a4','#ba5929','#deb153'];
  for(const s of counters){
    const island=s.z===-1.55, x=s.x,z=s.z;
    for(const set of [g,lit,panes])set.place(x,z,s.yaw);
    box(0,.458,-.583,4.196,.908,1.08,walnut);
    box(0,.94,-.55,4.199,.105,1.13,white);
    box(0,.074,-.51,4.197,.145,1,dark);
    for(const u of [-1.39,1.39])for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const color=tiles[(j*3+i*2+Math.round(Math.abs(x)))%tiles.length];
      box(u+(i-1.5)*.17,.236+j*.179,-.031,.163,.172,.061,color);
    }
    if(island){
      box(0,.437,-2,4.197,.87,1.87,walnut);
      box(0,.918,-2.03,4.196,.109,1.827,white);
      // Cereal hoppers, soup kettles and bread shelves on the return side.
      for(let j=-2;j<=2;j++){
        const u=j*.723;
        if(s.id==='fruit'){
          box(u,1.5,-2.18,.49,1.07,.39,steel);
          box(u,1.73,-1.89,.45,.62,.38,j%2?'#d7ab65':'#94552a');
          panes.box(u,1.73,-1.88,.5,.68,.43,'#cedfe2');
          box(u,2.08,-1.89,.55,.06,.49,dark);
          box(u,1.39,-1.83,.5,.08,.38,steel);
          round(u,1.27,-1.78,.061,.19,dark);
        }else if(s.id==='greens'){
          round(u,1.18,-1.77,.278,.421,ironColor,.3);
          round(u,1.43,-1.77,.31,.075,steel,.17);
          round(u,1.5,-1.77,.044,.071,dark);
        }else for(let k=0;k<3;k++){
          box(u,1.06+k*.26,-1.86,.72,.047,.58,brass);
          for(let i=-1;i<=1;i++)g.oval(u+.21*i,1.16+k*.26,-1.77,.1,.09,.152,k%2?'#d19a58':'#bd7133',7);
        }
      }
    }else{
      box(0,3.33,-1.25,4.195,.824,3.68,dark);
      box(0,2.895,-1.25,4.198,.112,3.71,cream);
      box(0,1.45,-2.57,4.197,2.9,1.15,'#856d55');
      for(let j=0;j<8;j++)for(let i=0;i<4;i++)box((i-1.5)*1.048,.182+j*.36,-1.971,1.031,.343,.077,
        ['#c5af92','#d9c6a9','#b7a281'][(i+j*2)%3]);
      box(0,1.28,-1.9,2.53,1.22,.31,steel);
      for(const y of [1.09,1.58])box(0,y,-1.716,2.25,.33,.09,ironColor);
    }
    if(s.id!=='drinks'){
      panes.box(0,1.4,-.14,3.91,.78,.022,'#91bac5');
      for(const u of [-1.97,1.97])box(u,1.4,-.14,.048,.823,.057,steel);
      box(0,1.796,-.153,3.99,.053,.082,ironColor);
      lit.box(0,1.753,-.194,3.91,.024,.042,'#ffe3b2');
    }
    const yaw=s.yaw;
    box(0,2.32,-.54,2.83,.687,.11,dark);
    text.sign(s.name,x-.469*Math.sin(yaw),2.323,z-.469*Math.cos(yaw),2.756,.606,yaw,white,'#193e4a',s.menu.join('   ·   '));
    for(const u of [-1.68,1.68]){
      round(u,2.59,-.47,.012,1.11,dark);
      round(u,2.264,-.47,.107,.066,brass,.076);
      lit.round(u,2.087,-.47,.078,.29,'#ffe2a3',.107);
    }
    display(g,lit,s);
  }
}

export function chaseHall(scene,shared,chairs,views){
  const g=parts(),lit=parts(),panes=parts(),text=labels();
  floor(scene);
  const pane=glazing(scene,views);
  diningRoom(g,lit,pane,text);
  pane.finish();
  servery(g,lit,panes,text);
  g.finish(scene);
  lit.finish(scene,new T.MeshBasicMaterial({vertexColors:true}));
  panes.finish(scene,new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.18,depthWrite:false,shininess:46}));
  text.finish(scene);
  scene.add(new T.HemisphereLight(0xfffbf2,0xf3e1d7,2.3));
  const sun=new T.DirectionalLight(0xfffcf5,1.38),fill=new T.DirectionalLight(0xffefd8,.51);
  sun.position.set(10,9,4);fill.position.set(-5,4,-4);scene.add(sun,fill);
  const tick=seating(scene,0,shared,chairs,{tables,queues,seats,bottom:[],palette:'chase'});
  return t=>tick(t);
}
