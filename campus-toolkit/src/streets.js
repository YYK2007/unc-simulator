import * as T from 'three';
import {closest,Grid,rng} from './geom.js';
import {franklin} from './downtownRoad.js';
import {ride} from './style.js';
import {roadWidth} from './roadEdges.js';

// Shared by the player's car, parked cars, and background traffic.
export function streets(data,scene,heightAt){
  const grid=new Grid(24),roads=[],routes=[],random=rng(1793);
  for(const way of data.paths){
    if(way.k!=='road')continue;
    const {p}=way,w=roadWidth(way);
    let length=0;
    const route=[];
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],u=p[i],v=p[i+1],d=Math.hypot(u-x,v-z);
      if(d<.01)continue;
      const piece={x,z,u,v,d,w,start:length,yaw:Math.atan2(x-u,z-v)};
      const r=w/2+1;
      grid.add(piece,Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r);
      if(w>=6&&d>4)roads.push(piece);
      route.push(piece);length+=d;
    }
    if(w>=6&&length>52)routes.push({route,length,phase:random()*length*2,speed:6+random()*4});
  }
  // A street under a footbridge uses the lower surface for spawn, wheels
  // and pitch. The walker on the deck can share the same map coordinates.
  const roadY=(x,z)=>heightAt(x,z,-Infinity);
  function lane(pos,spawn=false){
    let gap=Infinity,point;
    for(const b of spawn?roads:grid.at(pos.x,pos.z)){
      let [x,z,d]=closest(pos.x,pos.z,b.x,b.z,b.u,b.v);
      d=Math.sqrt(d);
      const edge=d-(spawn?0:b.w/2-1.02);
      if(edge>=gap)continue;
      gap=edge;
      if(spawn){
        const t=Math.max(2,Math.min(b.d-2,Math.hypot(b.x-x,b.z-z)));
        x=b.x-Math.sin(b.yaw)*t+Math.cos(b.yaw)*b.w*.22;
        z=b.z-Math.cos(b.yaw)*t-Math.sin(b.yaw)*b.w*.22;
      }else if(edge>0){
        x+=(pos.x-x)*(1-edge/d);z+=(pos.z-z)*(1-edge/d);
      }
      point={x,z,yaw:b.yaw,gap,y:spawn?roadY(x,z):pos.y};
    }
    return point;
  }
  const [x,z]=franklin.world(-224,0),[u,v]=franklin.world(280,0);
  const road=[{x,z,u,v,d:504,start:0,w:7.3,yaw:Math.atan2(x-u,z-v)}];
  for(let i=0;i<5;i++)routes.unshift({route:road,length:504,phase:(i+.22)*201.6,speed:7});
  const cars=['#f9f7f0','#7f939c','#203353','#ae4134','#53675f','#181921'].map(shade=>ride('car',shade));
  const parked=ride('car');parked.visible=false;parked.userData.noShadow=true;scene.add(parked);
  for(const o of cars){o.userData.noShadow=true;scene.add(o)}
  function update(pos){
    let n=0;
    const time=performance.now()*.001;
    for(const {route,length,phase,speed} of routes){
      if(n===cars.length)break;
      const t=(phase+time*speed)%(length*2),s=t<length?t:length*2-t;
      const step=route.find(b=>b.start+b.d>=s);
      if(!step)continue;
      const yaw=step.yaw+(t<length?0:Math.PI);
      const side=step.w*.22;
      const x=step.x+(step.u-step.x)*(s-step.start)/step.d+Math.cos(yaw)*side;
      const z=step.z+(step.v-step.z)*(s-step.start)/step.d-Math.sin(yaw)*side;
      if((pos.x-x)**2+(pos.z-z)**2>145**2)continue;
      const o=cars[n++],dx=Math.sin(yaw),dz=Math.cos(yaw);
      o.position.set(x,roadY(x,z),z);
      o.rotation.set(Math.atan((roadY(x-dx,z-dz)-roadY(x+dx,z+dz))/2),yaw,0,'YXZ');
    }
    cars.forEach((o,i)=>o.visible=i<n);
  }
  return {lane,update,parked,cars};
}
