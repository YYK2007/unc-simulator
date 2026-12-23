import * as T from 'three';
import {Grid,inside,toPts,rng,closest} from './geom.js';
import {streetParking} from './downtownRoad.js';
import {dial,moreheadBays} from './moreheadGrounds.js';
import {governmentBays} from './landmarks/governmentDeck.js';
import {approaches} from './sites.js';
import {ride} from './style.js';

// Infer stalls alongside mapped aisles. Reject corners, lawns and islands.
export function parking(data,scene,{heightAt,barrier},mobile){
  // Never infer a bay across a footpath, stair, or arrival point. Use a
  // capsule along the car's long axis for both the clearance and player.
  const reserve=new Grid(18);
  function clearWay(x,z,u=x,v=z,w=1.14){
    const r=w+3;
    reserve.add({x,z,u,v,w},Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r);
  }
  for(const {p,k,w} of data.paths)if(k==='path'||k==='steps')
    for(let i=2;i<p.length;i+=2)clearWay(p[i-2],p[i-1],p[i],p[i+1],w/2);
  for(const b of data.buildings)for(const [x,z] of b.doors||[])clearWay(x,z);
  for(const [x,z,yaw] of Object.values(approaches))clearWay(x,z,x-7*Math.sin(yaw),z-7*Math.cos(yaw));
  function blocked(x,z,s,c){
    for(const p of reserve.at(x,z))for(const d of [-1.43,0,1.43])
      if(closest(x+d*s,z+d*c,p.x,p.z,p.u,p.v)[2]<(p.w+1.14)**2)return true;
    return false;
  }
  const index=new Grid(40),lots=data.areas.filter(a=>a.k==='parking'),random=rng(781);
  const cells=new Map(),colors=['#d7dbe3','#263443','#ac4136','#f6f5e9','#466984','#777d84'];
  function park(x,z,yaw,street=false){
    const key=Math.floor(x/64)*10000+Math.floor(z/64);
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push({x,z,yaw,street});
  }
  for(const a of lots){
    const line=a.rings[0],xs=line.filter((_,i)=>!(i%2)),zs=line.filter((_,i)=>i%2);
    const [u,v]=dial.local(line[0],line[1]);
    if(Math.hypot(u-45,v+36)<1.5){
      a.bays=moreheadBays();
      for(const b of a.bays)if(b.occupied)park(b.x,b.z,b.yaw+(random()<.22?Math.PI:0));
      continue;
    }
    a.bays=[];
    index.add({a,rings:a.rings.map(toPts)},Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));
  }
  for(const {aisle,p} of data.paths){
    if(!aisle)continue;
    for(let i=2;i<p.length;i+=2){
      const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],len=Math.hypot(dx,dz);
      if(len<9)continue;
      const ux=dx/len,uz=dz/len;
      for(const side of [-1,1])for(let d=3;d<len-2;d+=2.82){
        const x=p[i-2]+d*ux-5.05*uz*side,z=p[i-1]+d*uz+5.05*ux*side;
        const lot=index.at(x,z).find(({rings})=>inside(rings,x,z)&&inside(rings,x-uz*side*2.16,z+ux*side*2.16));
        if(!lot||lot.a.bays.some(b=>(b.x-x)**2+(b.z-z)**2<7.7))continue;
        const yaw=Math.atan2(-uz*side,ux*side);
        if(blocked(x,z,-uz*side,ux*side))continue;
        const occupied=random()<.6;
        lot.a.bays.push({x,z,yaw,occupied});
        if(!occupied)continue;
        park(x,z,yaw+(random()>.24?Math.PI:0));
      }
    }
  }
  for(const {x,z,yaw} of streetParking)park(x,z,yaw,true);
  for(const {x,z,yaw} of governmentBays)if(random()<.68)park(x,z,yaw);
  const car=ride('car','#ffffff');
  const distant=ride('car','#ffffff',true),batches=[];
  for(const {geometry} of [car,distant]){
    const color=geometry.getAttribute('color');
    geometry.setAttribute('aTint',new T.Float32BufferAttribute(Array.from({length:color.count},(_,i)=>color.getX(i)===1&&color.getY(i)===1?1:0),1));
  }
  distant.material.dispose();
  for(const list of cells.values()){
    const batch=new T.InstancedMesh(car.geometry,car.material,list.length);
    const obj=new T.Object3D();
    list.forEach(({x,z,yaw,street},i)=>{
      const s=Math.sin(yaw),c=Math.cos(yaw);
      const pitch=Math.atan((heightAt(x-s,z-c)-heightAt(x+s,z+c))/2);
      obj.position.set(x,heightAt(x,z),z);
      const roll=Math.atan((heightAt(x+.78*c,z-.78*s)-heightAt(x-.78*c,z+.78*s))/1.56);
      obj.rotation.set(pitch,yaw,roll,'YXZ');
      obj.scale.set(.94+random()*.08,.9+random()*.22,.88+random()*.23);
      if(!street){
        const r=obj.scale.z*1.26,a=[x-r*s,z-r*c],b=[x+r*s,z+r*c];
        barrier(a,b,heightAt(...a),heightAt(...b),1.38*obj.scale.y,1.89*obj.scale.x);
      }
      obj.updateMatrix();batch.setMatrixAt(i,obj.matrix);
      batch.setColorAt(i,new T.Color(colors[Math.floor(random()*colors.length)]));
    });
    batch.computeBoundingSphere();scene.add(batch);batches.push(batch);
  }
  return cam=>{
    for(const m of batches){
      const d=m.boundingSphere.center.distanceTo(cam)-m.boundingSphere.radius;
      m.visible=d<(mobile?148:240);
      if(m.visible)m.geometry=d<(mobile?24:52)?car.geometry:distant.geometry;
    }
  };
}
