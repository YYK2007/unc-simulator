import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {stair,tables,walls} from '../lenoir.mjs';
import {rng} from '../geom.js';
import {texture} from './lenoirModel.js';

const W=31.6,D=30.2,near=-14.4;
const U=x=>(x+15.8)/W,V=z=>(z-near)/D;
const size=1536;
function pool(g,x,y,w,h,center,edge){
  g.save();g.translate(x,y);g.scale(w,h);
  const grad=g.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,center);grad.addColorStop(1,edge);
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
}

function flooring(g,f,r,people){
  g.fillStyle=f?'#6b4e3d':'#776a5a';g.fillRect(0,0,size,size);
  if(!f){
    // Dark, medium and cream tiles visible in the Mainstreet line.
    const colors=['#483e36','#736255','#cdab7c','#e0c7a4','#e9d5b0'];
    for(let i=0;i<64;i++)for(let j=0;j<64;j++){
      const dark=(i+j)%2===0?r()<.71:r()<.16;
      g.fillStyle=colors[dark?(r()<.62?0:1):2+Math.floor(r()*3)];
      g.fillRect(i*24+.4,j*24+.4,23.2,23.2);
      if(dark)for(let k=1;k<6;k++){
        g.fillStyle=k%2?'#bdae9617':'#38292121';
        g.fillRect(i*24+.5,j*24+k*4,23,1.75);
      }
    }
  }else{
    for(let i=0;i<280;i++)pool(g,r()*size,r()*size,r()*143+15,r()*145+26,i%2?'#5e48441e':'#efc9910b','#d6b37400');
  }
  for(let i=0;i<52000;i++){
    g.fillStyle=i%2?'#2c130e12':'#fff1ca16';
    g.fillRect(r()*size,r()*size,r()*2+.5,r()+.7);
  }
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const x=(i+.5)*192,z=(j+.5)*192;
    pool(g,x,z,115,115,'#fff3bc1c','#ffe3b500');
    if(i>5)pool(g,x+25,z,184,24,'#fffce632','#edffff00');
  }
  // Bake soft shadows into the floor. This also works on phones without shadow maps.
  g.scale(size/W,size/D);g.translate(W/2,-near);
  if(f){
    // Broad, broken reflections beside the hot line and the fruit shelves.
    for(const x of [-7.02,-.64]){
      for(let j=0;j<9;j++){
        const z=-4.8+j*1.39;
        pool(g,x,z,1.91,2.04,'#feb65347','#efbd7900');
        pool(g,x+.28,z,.68,.112,'#fff9e227','#ffe6b000');
      }
    }
    for(const x of [-5.12,-4.49,-3.88,-2.94]){
      pool(g,x,7.72,.51,1.7,'#ffe4a431','#ffedb600');
    }
  }
  const shadow=(x,z,w,d,alpha)=>pool(g,x,z,w,d,'rgba(28,12,10,'+alpha+')','#160a0800');
  for(const [x,z,a,b] of walls[f]){
    g.shadowColor='#160c0dc9';g.shadowBlur=19;g.fillStyle='#180f1080';
    g.fillRect(x+.26,z+.26,a-x-.52,b-z-.52);
  }
  g.shadowBlur=0;
  for(const {x,z,count} of tables[f]){
    for(let j=0;j<count;j++){
      const u=x+(j-(count-1)/2)*1.33;
      shadow(u,z,.68,.54,.54);
      for(const s of [-1,1])for(const k of [-1,1]){
        shadow(u+s*.32,z+k*.61,.42,.38,.62);
      }
    }
  }
  for(const p of people)shadow(p.x,p.z,.44,.39,.65);
  for(let i=0;i<8;i++){
    shadow(-15.8,-13+4*i,1.55,4,.39);
    pool(g,15.45,-12+3.76*i,4.9,1.23,'#deeff85e','#c7eaff00');
  }
  for(const s of [stair.left,stair.right])shadow(s,6,f?.52:.81,6,.56);
}

function ceiling(g,f,r){
  g.fillStyle='#a09280';g.fillRect(0,0,size,size);
  const grid=size/50;
  for(let i=0;i<50;i++)for(let j=0;j<50;j++){
    const x=i*grid,y=j*grid;
    const dark=!f&&((i>5&&i<19&&j>=8&&j<10)||(i>6&&i<9&&j<42));
    g.fillStyle=dark?'#3e352e':['#c3b6a6','#c2b5a9','#c5b9ae','#c7bbb1'][Math.floor(r()*4)];
    g.fillRect(x+.34,y+.34,grid-.68,grid-.68);
    if(i%9===3&&j%7===2){
      for(let l=1;l<10;l++){
        g.fillStyle=['#554740','#948573','#afa18d','#b4a796'][l%4];
        g.fillRect(x+l,y+l,grid-l*2,grid-l*2);
      }
    }
  }
  for(let j=2;j<50;j+=4)for(let i=1;i<50;i+=4){
    const x=(i+.5)*grid,y=(j+.5)*grid;
    pool(g,x,y,grid*3,grid*3,'#fff6d976','#ffefd700');
    if(i<31&&i>12&&j%8===2){
      g.fillStyle='#9a9286';g.fillRect(x-30,y-15,60,30);
      g.fillStyle='#fffff8';g.fillRect(x-29,y-14,58,28);
    }else{
      for(const [radius,col] of [[5.3,'#493c37'],[4.6,'#d5cabf'],[4.1,'#fffef8']]){
        g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.fillStyle=col;g.fill();
      }
    }
    pool(g,x,y,grid,grid,'#ffffff8a','#fffdf300');
  }
  g.shadowColor='#3b2928';g.shadowBlur=40;g.strokeStyle='#423631';g.lineWidth=3;g.strokeRect(0,0,size,size);
}

export function surfaces(parent,f,people){
  const r=rng(3651+f);
  for(const above of [false,true]){
    const {left:l,right:b,top:t,bottom:d}=stair;
    const bounds=above===!!f?[[-W/2,near,W/2,15.8]]:[
      [-W/2,near,l,15.8],[b,near,W/2,15.8],[l,near,b,t],[l,d,b,15.8]
    ];
    const patches=bounds.map(([x,z,a,c])=>{
      const p=new T.PlaneGeometry(a-x,c-z).rotateX((above?1:-1)*Math.PI/2).translate((x+a)/2,above?(f?3.34:3.5):0,(z+c)/2);
      const {position,uv}=p.attributes;
      for(let i=0;i<4;i++)uv.setXY(i,U(position.getX(i)),1-V(position.getZ(i)));
      return p;
    });
    const map=texture(size,size,g=>above?ceiling(g,f,r):flooring(g,f,r,people));
    const mat=above?new T.MeshBasicMaterial({map}):new T.MeshPhongMaterial({map,shininess:26,specular:0x655b54});
    parent.add(new T.Mesh(mergeGeometries(patches),mat));
  }
}

export function windowLight(){
  // Bright treetops outside the deep window reveals.
  return new T.MeshBasicMaterial({map:texture(512,512,g=>{
    const r=rng(924),sky=g.createLinearGradient(0,0,0,512);
    sky.addColorStop(0,'#d4f2ff');sky.addColorStop(.5,'#fbffff');sky.addColorStop(1,'#b6cbab');
    g.fillStyle=sky;g.fillRect(0,0,512,512);
    for(let j=0;j<36;j++){
      const x=r()*512,y=r()*220+275;
      for(let i=0;i<80;i++){
        g.beginPath();g.arc(x+(r()-.5)*129,y+(r()-.5)*146,r()*11,0,Math.PI*2);
        g.fillStyle=['#b0ce863d','#8aaf7f46','#eafaa95c','#fffff054'][i%4];g.fill();
      }
    }
    pool(g,230,154,550,487,'#ffffffbb','#ffffff20');
  })});
}
