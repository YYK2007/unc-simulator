// Local +Z is out of each doorway, or towards the pitch for a grandstand.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from '../look.js';

export const blue='#7bafd4', navy='#13294b', white='#fbf7ec', brick='#9e5340', stone='#d3c5b5';
export const iron='#383b3d', glass='#364e63', silver='#adb4b4';
const cube=new THREE.BoxGeometry().toNonIndexed().deleteAttribute('uv');

export function site({heightAt,material,flight},x0,z0,yaw) {
  const group=new THREE.Group(), parts=[], labels=[];
  group.position.set(x0,heightAt(x0,z0),z0);
  group.rotation.y=yaw;
  const c=Math.cos(yaw), s=Math.sin(yaw);
  const grade=(x,z)=>heightAt(x0+c*x+s*z,z0-s*x+c*z)-group.position.y;
  function face(u=0,v=0,a=0) {
    function place(g,x,y,z) {
      return g.translate(x,y,z).rotateY(a).translate(u,0,v);
    }
    function add(g,x,y,z,color) {
      parts.push(paint(place(g.index?g.toNonIndexed():g,x,y,z).deleteAttribute('uv'),color));
    }
    function box(x,y,z,w,h,d,color,pitch=0) {
      add(cube.clone().scale(w,h,d).rotateX(pitch),x,y,z,color);
    }
    function sign(text,x,y,z,w,h,color=white) {
      labels.push({text,color,geometry:place(new THREE.PlaneGeometry(w,h),x,y,z)});
    }
    function windows(x,y,z,w,h,count,trim=stone) {
      box(x,y,z,w+.15,h+.16,.19,trim);
      box(x,y,z+.11,w,h,.12,glass);
      for(let i=1;i<count;i++)box(x+w*(i/count-.5),y,z+.2,.085,h,.095,trim);
    }
    function doors(x,y,z,n,trim=iron) {
      windows(x,y+1.51,z,n*1.07,3,n,trim);
      box(x,y+2.42,z+.2,n*1.07,.115,.125,trim);
      for(let i=0;i<n;i++){
        const mid=x+(i-(n-1)/2)*1.07;
        box(mid,y+1.09,z+.22,.94,.065,.095,silver);
        box(mid+(i%2?-.4:.4),y+1.17,z+.25,.058,.45,.102,silver);
      }
    }
    function steps(x,y,z,w,...profile){
      const X=x0+c*u+s*v,Z=z0-s*u+c*v,t=yaw+a;
      flight([X+x*Math.cos(t)+z*Math.sin(t),Z-x*Math.sin(t)+z*Math.cos(t)],t,w,y+group.position.y,...profile);
    }
    return {add,box,sign,windows,doors,steps};
  }
  function finish() {
    group.add(new THREE.Mesh(mergeGeometries(parts),material));
    // All the lettering at a site shares one small texture and a single draw.
    if(labels.length){
      const canvas=document.createElement('canvas');
      canvas.width=1024; canvas.height=labels.length*96;
      const ctx=canvas.getContext('2d');
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold 78px Georgia, serif';
      labels.forEach(({text,color,geometry},i)=>{
        ctx.fillStyle=color;
        ctx.fillText(text.split('').join(' '),512,96*i+51,1000);
        const uv=geometry.attributes.uv;
        for(let j=0;j<uv.count;j++)uv.setY(j,1-(i+1-uv.getY(j))/labels.length);
      });
      const map=new THREE.CanvasTexture(canvas);
      map.colorSpace=THREE.SRGBColorSpace;
      const letters=new THREE.Mesh(mergeGeometries(labels.map(l=>l.geometry)),
        new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
      letters.userData.noShadow=true;
      group.add(letters);
    }
    return group;
  }
  return {...face(),grade,face,finish};
}
