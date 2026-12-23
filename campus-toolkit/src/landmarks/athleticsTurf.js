// Paint markings once, then drape them over the same grid and diagonals used
// for walking. The baseball and hockey surfaces both cross appreciable slopes.
import * as THREE from 'three';
import { U, LIGHT, FOG } from '../look.js';
import { blue, navy, white } from './athleticsKit.js';

const bounds={
  hockey:[-49,-31,98,62],soccer:[-56,-36,112,72],hooker:[-63,-48,165,97],
  baseball:[-81,-16,162,137],softball:[-48,-7,96,76],football:[42,123,111,104],
};

function mark(p,name){
  const [x,z,w,h]=bounds[name];
  function ring(a,b,r,fill,start=0,end=Math.PI*2){
    p.beginPath();p.arc(a,b,r,start,end);
    if(fill){p.fillStyle=fill;p.fill();}else p.stroke();
  }
  function line(a,b,c,d){
    p.beginPath();p.moveTo(a,b);p.lineTo(c,d);p.stroke();
  }
  p.strokeStyle=white;p.lineWidth=.21;
  if(name==='baseball'||name==='softball'){
    const small=name==='softball',d=small?12.9:19.4, r=small?64:111, clay='#bd744d';
    p.beginPath();p.moveTo(-3,small?-6:-13);
    p.lineTo(-r*.71-1,r*.71);p.arc(0,0,r,Math.PI*.75,Math.PI*.25,true);
    p.lineTo(3,small?-6:-13);p.closePath();p.clip();
    p.fillStyle='#538637';p.fillRect(x,z,w,h);
    for(let i=-8;i<=8;i+=2){p.fillStyle='#5e923f';p.fillRect(i*9,z,9,h);}
    p.strokeStyle=clay;p.lineWidth=6;ring(0,0,r);
    ring(0,d,d*1.59,clay);
    if(!small){
      p.fillStyle='#548534';p.save();p.rotate(Math.PI/4);p.fillRect(1.2,1.2,25,25);p.restore();
      ring(0,d,2.7,clay);ring(0,2*d,2.4,clay);
      for(const s of [-1,1])ring(d*s,d,2.45,clay);
    }
    p.strokeStyle=white;p.lineWidth=.21;
    if(small)ring(0,d,2.51);
    for(const s of [-1,1]){
      line(0,0,r*s,r);p.strokeRect(.43*s,-.93,.92*s,1.87);
    }
    p.fillStyle=white;p.fillRect(-.32,d-.38,.64,.19);p.fillRect(-.24,-.21,.48,.42);
    return;
  }
  if(name==='hooker'){
    for(const a of [-42.2,0,42.5,82.3]){
      const length=a>20?37.5:44.2;
      p.fillStyle='#537b42';p.fillRect(a-20,-length-2,40,length*2+4);
      p.strokeStyle=white;p.strokeRect(a-17.8,-length,35.6,2*length);
      line(a-17.8,0,a+17.8,0);ring(a,0,6.1);
      for(const s of [-1,1]){
        p.strokeStyle='#e8bb57';p.strokeRect(a-9.8,s*length,19.6,-s*8.27);
        p.strokeStyle='#323e73';line(a-17.8,s*length/2,a+17.8,s*length/2);
        p.strokeStyle='#bf4a38';line(a+14*s,-length,a+14*s,length);
      }
    }
    return;
  }
  if(name==='football'){
    for(const v of [123.35,177.49]){
      p.fillStyle='#548738';p.fillRect(42.72,v,109.7,48.8);
      p.fillStyle=blue;
      for(const a of [42.72,143.28])p.fillRect(a,v,9.14,48.8);
      p.strokeRect(42.72,v,109.7,48.8);
      for(let j=1;j<24;j++){
        const a=42.72+j*4.57;
        line(a,v,a,v+48.8);
        for(let k=1;k<5;k++)for(const u of [18.2,30.6])line(a+k*.914,v+u,a+k*.914,v+u+.66);
      }
    }
    return;
  }
  const hockey=name==='hockey', width=hockey?45.7:54.2,depth=hockey?27.4:33.6;
  p.fillStyle=navy;p.fillRect(x,z,w,h);
  for(let i=0;i<16;i++){
    p.fillStyle=i%2?'#518038':'#5b8b40';
    p.fillRect(-width+width*i/8,-depth,width/8+.035,2*depth);
  }
  p.strokeRect(-width,-depth,2*width,2*depth);line(0,-depth,0,depth);
  if(!hockey){ring(0,0,9.15);ring(0,0,.24,white);}
  for(const s of [-1,1]){
    p.save();p.scale(s,1);
    if(hockey){
      line(width/2,-depth,width/2,depth);
      ring(width,-1.83,14.63,null,Math.PI,1.5*Math.PI);
      ring(width,1.83,14.63,null,.5*Math.PI,Math.PI);
      line(width-14.63,-1.83,width-14.63,1.83);ring(width-6.4,0,.17,white);
    }else{
      p.strokeRect(width,-20.16,-16.5,40.32);p.strokeRect(width,-9.16,-5.5,18.32);
      ring(width-11,0,.24,white);ring(width-11,0,9.15,null,Math.PI-.92,Math.PI+.92);
    }
    p.restore();
  }
}

export function turf(name,[x0,z0,yaw],heightAt,field){
  const [x,z,w,h]=bounds[name],s=Math.sin(yaw),c=Math.cos(yaw);
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=Math.round(1024*h/w);
  const ctx=canvas.getContext('2d');
  ctx.scale(canvas.width/w,canvas.height/h);ctx.translate(-x,-z);mark(ctx,name);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const pos=[],uv=[],idx=[],xx=[],zz=[];
  for(const u of [x,x+w])for(const v of [z,z+h]){
    xx.push((x0+c*u+s*v-field.x0)/field.cx);
    zz.push((z0-s*u+c*v-field.z0)/field.cz);
  }
  const i0=Math.floor(Math.min(...xx)),j0=Math.floor(Math.min(...zz));
  const i1=Math.ceil(Math.max(...xx)),j1=Math.ceil(Math.max(...zz));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const u=field.x0+i*field.cx,v=field.z0+j*field.cz;
    const a=pos.length/3,b=a+1,d=a+i1-i0+1;
    pos.push(u,heightAt(u,v)+.034,v);
    uv.push(((u-x0)*c-(v-z0)*s-x)/w,1-((u-x0)*s+(v-z0)*c-z)/h);
    if(i<i1&&j<j1)idx.push(a,d,b,d,d+1,b);
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geom.setIndex(idx);geom.computeVertexNormals();
  const material=new THREE.ShaderMaterial({
    uniforms:{...U,uMap:{value:map}},
    vertexShader:`varying vec3 world,n;varying vec2 tex;
      void main(){world=position;n=normal;tex=uv;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader:`${LIGHT}${FOG}
      varying vec3 world,n;varying vec2 tex;uniform sampler2D uMap;uniform vec3 uFeet;
      void main(){
        vec4 pixel=texture2D(uMap,tex);
        if(pixel.a<.5||max(abs(tex.x-.5),abs(tex.y-.5))>.5)discard;
        vec3 c=pixel.rgb*(.77+.25*fleck(world.xz*23.)+.2*fleck(world.xz*91.));
        vec2 foot=world.xz-uFeet.xz;
        c*=1.-.6*exp(-dot(foot,foot)*5.);
        gl_FragColor=vec4(fog(twoTone(c,normalize(n),1.),world),1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new THREE.Mesh(geom,material);
  mesh.name='field:'+name;mesh.userData.noShadow=true;
  return mesh;
}
