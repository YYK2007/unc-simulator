import * as T from 'three';
import {approach,pickup,checkout} from '../lenoir.mjs';
import {students} from '../students.js';
import {parts} from './lenoirModel.js';

// Station, table end and optional second stop. Leave the chairs to the
// seated diners. In Mainstreet each customer goes through checkout.
const service={
  lenoir:[
    [['chicken',8.9,8.8],['lafarm',8.9,-4.7],['alpaca',-12.4,13.3],['med',6.7,10],['scoop',8.9,2]],
    [['pizza',7.1,12.6],['grill',-14.8,-7.9],['pasta',5.3,-5.9,'drinks'],['greens',-14.8,6.8],['kitchen',-1.8,13.2]]
  ],
  chase:[[['pizza',-5.8,6.2],['waffle',8.5,-3.1],['grill',-12.6,6.2,'drinks'],['bakery',8.5,7],['pasta',-5.8,12.6]]],
  union:[[['bojangles',-2,10.6],['bojangles',7.8,8.7]],[['draft',-1.1,-3.1],['draft',7.8,2.9]]],
  agora:[[['bowls',-11.4,6.5],['pizza',-6.1,6.5],['plant',7.5,6.5,'drinks'],['kitchen',3.5,6.5]]]
};

function tray(){
  const g=parts();
  g.box(0,1.126,-.361,.532,.025,.327,'#324c6c');
  g.round(-.058,1.158,-.361,.107,.034,'#fff6dc',.131);
  g.oval(-.079,1.201,-.376,.076,.043,.056,'#c3883e');
  for(let i=0;i<6;i++)g.oval(-.005+.028*Math.cos(i),1.19,-.341+.047*Math.sin(i),.029,.029,.028,i%2?'#689436':'#da9359',6);
  g.round(.157,1.221,-.381,.039,.156,'#8fc5df',.051);
  g.round(.157,1.302,-.381,.055,.014,'#fbfff3');
  return new T.InstancedMesh(g.geometry(),new T.MeshLambertMaterial({vertexColors:true}),12);
}

export function lunchRoutes(hall,layout){
  const routes=[];
  const counter=id=>pickup(layout.counters.find(c=>c.id===id));
  for(const [floor,visits] of service[hall].entries()){
    const bin=approach(layout.returns[floor],1.21);
    for(const [id,x,z,extra] of visits){
      const stops=[counter(id)];
      if(extra)stops.push(counter(extra));
      if(hall==='lenoir'&&!floor)stops.push(approach(checkout,1.63));
      stops.push({x,z,floor,yaw:-Math.PI/2},bin);
      let at=bin,end=0,carry=false;
      const points=[],speed=1.04+(routes.length%4)*.112;
      for(const stop of stops){
        for(const q of layout.pathTo(at,stop)){
          const d=Math.hypot(at.x-q.x,at.z-q.z);
          if(d>.001){
            const yaw=Math.atan2(at.x-q.x,at.z-q.z),length=d/speed;
            points.push({at,q,begin:end,end:end+length,yaw,carry});
            end+=length;
          }
          at=q;
        }
        const wait=stop===bin?1.65:stop.x===x&&stop.z===z?6.6:2.8;
        points.push({at,q:at,begin:end,end:end+wait,yaw:stop.yaw,carry,wait:true});
        end+=wait;
        carry=true;
      }
      const n=routes.length;
      routes.push({points,duration:end,floor,id:n*5+7,y:layout.height(bin.x,bin.z,floor),offset:(.21+n*.618)%1*end});
    }
  }
  return routes;
}

export function lunch(scene,hall,layout){
  const draw=students(scene,false,tray()),routes=lunchRoutes(hall,layout),visible=[];
  let elapsed=0;
  return (dt,camera,player)=>{
    elapsed+=dt;
    visible.length=0;
    for(const a of routes){
      const {floor}=a;
      if(floor!==player.floor&&!layout.inSteps(player.x,player.z))continue;
      const t=(elapsed+a.offset)%a.duration;
      const q=a.points.find(s=>s.end>t);
      const f=(t-q.begin)/(q.end-q.begin);
      const turn=q.yaw-(a.yaw??q.yaw);
      a.yaw=(a.yaw??q.yaw)+Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*14));
      a.walk=q.wait?0:.75;
      a.step=a.id+elapsed*(q.wait?1.7:5.7);
      a.carry=q.carry;
      a.x=q.at.x+(q.q.x-q.at.x)*f;a.z=q.at.z+(q.q.z-q.at.z)*f;
      // A diner passing close to the camera gives way in a wide aisle.
      // Leave the player full movement in narrow gaps beside the buffet.
      const dx=a.x-player.x,dz=a.z-player.z,d=Math.hypot(dx,dz);
      if(d<1.55&&floor===player.floor){
        const c=Math.cos(a.yaw),s=Math.sin(a.yaw);
        const k=(dx*c-dz*s<0?-1:1)*T.MathUtils.smoothstep(1.55-d,0,1.29);
        const x=a.x+c*k,z=a.z-s*k;
        if(layout.clear(floor,x,z)&&layout.clear(floor,(x+a.x)*.5,(z+a.z)*.5)){a.x=x;a.z=z}
        else if(d<.64)continue;
      }
      visible.push(a);
    }
    draw(visible,camera);
  };
}
