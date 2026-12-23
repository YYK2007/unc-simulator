import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from './geom.js';
import {solidMaterial,paint} from './look.js';
import {dial,westPortico} from './moreheadGrounds.js';

export const pitOaks=[[-556,933.8],[-541.4,927]];
export const clubTables=[[-565,924,'#70acdc'],[-533,909,'#15335c'],[-528,906,'#efeeee']];

// Individual sprays of azaleas on the edges of the Well plaza and Wilson steps.
export function gardens(heightAt) {
  const r=rng(1820),parts=[],group=new THREE.Group();
  const put=(geo,color,x,y,z)=>parts.push(paint(geo.toNonIndexed().deleteAttribute('uv').translate(x,y,z),color));
  const box=(x,y,z,w,h,d,c,yaw)=>put(new THREE.BoxGeometry(w,h,d).rotateY(yaw),c,x,y,z);
  function bed(x,z,length,yaw) {
    for(let i=-length/2;i<length/2;i+=.32){
      const u=x+i*Math.cos(yaw)+r()*.32,v=z+i*Math.sin(yaw)+r()*.32,y=heightAt(u,v);
      const shrub=new THREE.IcosahedronGeometry(.48+r()*.17,0).scale(1,.82,1).rotateY(i);
      parts.push(paint(shrub.deleteAttribute('uv').translate(u,y+.34,v),r()>.5?'#395623':'#456526'));
      for(let j=0;j<42;j++){
        const a=r()*Math.PI*2,h=r(),l=.6*Math.sqrt(1-h*h),bloom=j%8===0;
        const geo=new THREE.OctahedronGeometry(bloom?.086:.14).scale(.7,.5,1.45).rotateX(-h).rotateY(a);
        const c=bloom?(r()<.5?'#fbdeeb':'#d2487d'):(r()>.5?'#668130':'#335626');
        parts.push(paint(geo.deleteAttribute('uv').translate(u+Math.sin(a)*l,y+.36+h*.52,v+Math.cos(a)*l),c));
      }
    }
  }
  for(const sign of [-1,1]){
    bed(-787+sign*8,712-sign*3,5,1.12);
    bed(-672+sign*19,961-sign*9,9,-.42);
  }
  const dark='#242a2c';
  for(let i=0;i<7;i++)for(const side of [-1,1]){
    const x=-757+14*i+side*23,z=767+29*i-side*11,y=heightAt(x,z);
    for(const [wide,h,offset] of [[.2,.52,0],[.065,3.5,.5],[.15,.2,3.95]]){
      put(new THREE.CylinderGeometry(wide*.76,wide,h,10),dark,x,y+offset+h/2,z);
    }
    put(new THREE.CylinderGeometry(.32,.19,.59,6),'#fff6d8',x,y+4.4,z);
    put(new THREE.ConeGeometry(.4,.31,6),dark,x,y+4.83,z);
    if(i%2===1){
      for(let j=0;j<5;j++)box(x+2,y+.45+j*.012,z+j*.12,1.9,.07,.1,'#6b4430',-.4);
      for(const dir of [-1,1])box(x+2+dir*.65,y+.22,z+.24+dir*.28,.12,.47,.5,dark,-.4);
    }
  }
  // The two mapped oaks in the Pit sit in raised brick planters.
  for(const [x,z] of pitOaks){
    const y=heightAt(x,z);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+.44;
      box(x+1.54*Math.sin(a),y+.175,z+1.54*Math.cos(a),3.27,.65,.26,'#9d4935',a);
      box(x+1.54*Math.sin(a),y+.51,z+1.54*Math.cos(a),3.4,.085,.37,'#bb7556',a);
    }
    box(x,y+.235,z,2.96,.25,2.96,'#5a4232',.44);
  }
  // Folding tables with handouts on the Lenoir side.
  for(const [x,z,c] of clubTables){
    const y=heightAt(x,z);
    box(x,y+.47,z,2.35,.72,.85,c,.44);
    box(x,y+.85,z,2.39,.055,.89,'#eeeddf',.44);
    for(let i=-1;i<=1;i++)box(x+i*.58,y+.91,z-i*.28,.31,.09,.34,i===0?'#8bbde1':'#faf7f4',.42);
  }
  group.add(new THREE.Mesh(mergeGeometries(parts),solidMaterial()));
  parts.length=0;
  for(const s of [-1,1]){
    bed(...westPortico.world(s*13.66,7),8,-.44);
    for(const t of [-1,1]){
      bed(...dial.world(20.04*s,20.05*t),4.42,-.442);
      bed(...dial.world(23.23*s,15.26*t),4.64,1.129);
    }
  }
  group.add(new THREE.Mesh(mergeGeometries(parts),solidMaterial()));
  return group;
}
