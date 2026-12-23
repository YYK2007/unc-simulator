import * as T from 'three';
import {stair} from '../lenoir.mjs';
import {parts,texture,labels} from './lenoirModel.js';

// An original landscape above the stairs, in the colors of the dining room.
function localFood(g){
  g.fillStyle='#42777b';g.fillRect(0,0,1024,512);
  g.fillStyle='#f2be6b';g.beginPath();g.arc(779,181,114,0,Math.PI*2);g.fill();
  for(const [i,color] of ['#89ac98','#466e5e','#234840'].entries()){
    const y=238+i*74;
    g.fillStyle=color;g.beginPath();g.moveTo(0,y);
    g.bezierCurveTo(352,y-156+i*139,640,y+189-i*162,1024,y);
    g.lineTo(1024,512);g.lineTo(0,512);g.fill();
  }
  g.strokeStyle='#b6cb92';g.lineWidth=5;
  for(let i=0;i<13;i++){
    g.beginPath();g.moveTo(582+i*12,362);g.quadraticCurveTo(328+i*61,405,81+i*82,520);g.stroke();
  }
  g.fillStyle='#faf2d8';g.font='bold 68px Georgia';g.fillText('Local harvest',47,106);
  g.font='bold 23px Arial';g.fillText('NORTH CAROLINA   /   PIEDMONT',51,153);
}

export function stairs(scene){
  const g=parts(),{box,rod,round}=g,{left,right,top,bottom,mid}=stair;
  const cream='#f3eade',steel='#bbbcb8',teal='#749a98',edge='#806147',metal='#545755';
  const sign=labels();
  const width=right-left;
  for(let j=0;j<26;j++){
    const z=top+.15+j*.3+(j>=13?1:0),y=(25-j)*4/26;
    box(mid,y/2-.014,z,width,y+.026,.301,'#99826c');
    box(mid,y+.007,z,width,.016,.299,'#d2bfa9');
    box(mid,y+.016,z+.126,width,.012,.035,metal);
    for(let n=-3;n<=3;n++)box(mid+.48*n,y+.016,z,.005,.003,.287,'#a99b8c');
  }
  box(mid,1,6,width,2,1,'#c5b09a');
  box(mid,1.75,1.62,width,3.5,.14,cream);
  for(const x of [left,right]){
    const dir=x===left?1:-1;
    box(x,2.44,6,.17,4.88,8.85,cream);
    box(x+dir*.087,2.44,6,.009,4.88,8.81,teal);
    box(x+dir*.116,3.92,6,.061,.055,8.81,steel);
    box(x,4.896,6,.21,.054,8.93,cream);
    box(x,5.047,6,.079,.048,8.92,metal);
    box(x,5.075,6,.081,.01,8.92,steel);
    box(x-dir*.087,.113,6,.02,.21,8.83,edge);
    for(let j=0;j<=10;j++)round(x,4.976,1.62+j*.869,.018,.151,metal);
    const u=x+dir*.158;
    for(const [z0,y0,z1,y1] of [[top,4.86,5.5,2.86],[5.5,2.86,6.5,2.86],[6.5,2.86,bottom,.86]]){
      rod([u,y0,z0],[u,y1,z1],.033,steel,.033,10);
      for(const k of [.1,.6])rod([x,y0+(y1-y0)*k-.08,z0+(z1-z0)*k],[u,y0+(y1-y0)*k,z0+(z1-z0)*k],.017,metal);
    }
  }
  box(mid,3.791,bottom,width,2.18,.16,teal);
  box(mid,4.896,bottom,width+.21,.054,.21,cream);
  for(const k of [-1,0,1])round(mid+k*1.15,4.976,bottom,.018,.151,metal);
  box(mid,5.05,bottom,width+.12,.054,.083,steel);
  box(mid,2.642,bottom,width,.151,.213,'#9d5a35');
  const mural=new T.Mesh(new T.PlaneGeometry(width-.16,2.16),new T.MeshBasicMaterial({map:texture(1024,512,localFood)}));
  mural.rotation.y=Math.PI;mural.position.set(mid,3.79,bottom-.091);scene.add(mural);
  box(mid,4.23,bottom-.115,width,.047,.084,steel);
  box(mid+1.112,2.92,bottom-.204,1.056,.599,.088,'#161a1d');
  sign.sign('DINING',mid+1.112,2.92,bottom-.25,.987,.524,Math.PI,'#265476','#fbf3d9','Today at Lenoir');
  sign.sign('MAINSTREET',mid,2.85,1.539,2.06,.38,Math.PI,cream,'#2c464f');
  sign.sign('↑   Top of Lenoir',mid,2.289,1.533,1.73,.32,Math.PI,cream,'#2c464f');
  sign.sign('↑   Top of Lenoir',mid,3.064,bottom+.086,2.45,.419,0,cream,'#2c464f');
  for(const side of [-1,1]){
    const x=mid+side*3.12;
    box(x,2.793,bottom,2.041,.395,.074,metal);
    for(const offset of [-.78,.78])round(x+offset,3.243,bottom,.013,.502,metal);
    sign.sign(side<0?'←   Mainstreet':'Seating   →',x,2.793,bottom+.04,1.99,.358,0,cream,'#2c464f');
  }
  sign.finish(scene);
  g.finish(scene,new T.MeshPhongMaterial({vertexColors:true,shininess:18,specular:0x33302d}));
}
