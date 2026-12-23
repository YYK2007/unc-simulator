import {Grid,inside,rng,toPts} from './geom.js';
import {franklin} from './downtownRoad.js';
import {students} from './students.js';
import {U} from './look.js';
import {clubTables,pitOaks} from './gardens.js';

// Only evaluate nearby paths. Each person has a permanent appearance and
// phase on a real walkway independent of distance, viewport and frame rate.
export function footTraffic(data,scene,walks,buildings,roots,mobile){
  const draw=students(scene,mobile);
  const routes=new Grid(64),trees=new Grid(12),random=rng(37632),near=[];
  const range=mobile?64:94;
  let id=0;
  for(const [x,z,s] of roots){
    const r=.2+Math.min(.6,s*.3);
    trees.add({x,z,r},x-r,z-r,x+r,z+r);
  }
  function add(path,count,side=.36){
    const legs=[];
    let length=0,x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
    for(let i=0;i<path.length;i++){
      const [x,z]=path[i];
      x0=Math.min(x,x0);x1=Math.max(x,x1);z0=Math.min(z,z0);z1=Math.max(z,z1);
      if(!i)continue;
      const [u,v]=path[i-1],d=Math.hypot(u-x,v-z);
      if(d<.05)continue;
      legs.push({x:u,z:v,dx:(x-u)/d,dz:(z-v)/d,start:length,yaw:Math.atan2(u-x,v-z)});
      length+=d;
    }
    if(!legs.length)return;
    const total=count||Math.max(1,Math.round(length/39));
    for(let i=0;i<total;i++){
      const a={id:id++,legs,length,phase:(i+.1+random()*.8)*2*length/total,
        speed:1.15+random()*.52,offset:side*(.66+.46*random())};
      routes.add(a,x0-range,z0-range,x1+range,z1+range);
    }
  }
  for(const {p,k,w} of data.paths){
    if(k==='road')continue;
    const distance=Math.hypot(p.at(-2)-p[0],p.at(-1)-p[1]);
    if(k==='steps'?distance<7:distance<17)continue;
    if(distance<35&&random()>.62)continue;
    add(toPts(p),0,Math.min(.44,w*.18));
  }
  // Both sidewalks, keeping the center line beyond the tree wells.
  for(const side of [-1,1]){
    add([franklin.world(16,side*12.1),franklin.world(274,side*12.1)],20,.56);
    add([franklin.world(-829,side*8.9),franklin.world(-15,side*8.9)],33,.4);
  }
  add([[-562.7,915.3],[-558,924.6],[-553,936],[-549.2,943]],4);
  add([[-566,944.5],[-555,938.9],[-537,930.3],[-524.8,924.6]],5);
  add([[-544.5,912],[-540.2,920.2],[-534.1,932.4],[-532.1,936.6]],4);
  add([[-586,915],[-576,924.4],[-553,913.6],[-534,904.4],[-513,894]],7);
  add([[-532,880],[-527,890],[-523,905],[-520,917],[-512,934]],6);
  add([[-323,1354],[-309.4,1360.1],[-296.9,1365.4]],3);
  add([[-803,729],[-790,722],[-779,717],[-765,711]],4);
  add([[-801,909],[-623,827]],13);

  function stand(x,z,yaw){
    const a={id:id++,homeX:x,homeZ:z,yaw,phase:random()*6.28};
    routes.add(a,x-range,z-range,x+range,z+range);
  }
  // Volunteers face the Pit. Leave each table's ends free to walk around.
  for(const [x,z] of clubTables){
    stand(x-.4,z-.86,Math.PI+.44);
    stand(x+.4,z+.85,.44);
    stand(x+1.33,z+.52,1.05);
  }
  for(const [x,z] of [[-558.5,930],[-539.1,922.4],[-534.1,913],[-516.2,924.4],
    [-545.2,888.2],[-550.9,904.7],[-796,715.7],[-770.5,711.5],[-709.5,859.6],
    [-687,910],[-303.7,1360.1],[-320,1366.4],[-215,711],[-183.8,2052.6],[-435,1174],
    franklin.world(83,-12),franklin.world(134,11),franklin.world(197,-11.6)]){
    const yaw=random()*6.28;
    stand(x,z,yaw);stand(x-Math.sin(yaw)*1.27,z-Math.cos(yaw)*1.27,yaw+Math.PI);
  }

  function skirt(a,x,z,r){
    const dx=a.x-x,dz=a.z-z,d2=dx*dx+dz*dz;
    if(d2>=r*r)return;
    if(d2<.0001){a.x+=r;return}
    const size=r/Math.sqrt(d2);
    a.x=x+dx*size;a.z=z+dz*size;
  }
  function giveWay(a,pos){
    if(a.distance>26){a.side=0;return}
    const dx=a.x-pos.x,dz=a.z-pos.z,c=Math.cos(a.yaw),s=Math.sin(a.yaw);
    const across=dx*c-dz*s;
    // Stay on the chosen side until the player has gone by.
    a.side||=across<0?-1:1;
    const d=Math.min(1,Math.max(0,(5-Math.sqrt(a.distance))/3.5));
    const gap=Math.min(1.67,Math.max(0,1.47-Math.abs(across)))*d*d*(3-2*d);
    a.x+=c*gap*a.side;a.z-=s*gap*a.side;
    skirt(a,pos.x,pos.z,.88);
  }
  // Keep pedestrians clear of solid walls, raised planters, parked cars and
  // handrails. Sample the stair heights underfoot, even on a sloping deck.
  function clear(a){
    for(const b of buildings.grid.at(a.x,a.z)){
      if(a.y+1.76<b.soffit||a.y>b.top-.1)continue;
      if(inside(b.rings,a.x,a.z))return false;
    }
    if(Math.abs(a.x+548)<28&&Math.abs(a.z-927)<28){
      for(const [x,z] of pitOaks){
        const u=a.x-x,v=a.z-z;
        if(Math.abs(.905*u-.426*v)<1.93&&Math.abs(.426*u+.905*v)<1.93)return false;
      }
      for(const [x,z] of clubTables){
        const u=a.x-x,v=a.z-z;
        if(Math.abs(.905*u-.426*v)<1.4&&Math.abs(.426*u+.905*v)<.67)return false;
      }
    }
    return true;
  }
  return (pos,camera,still=false)=>{
    const t=U.uTime.value;
    near.length=0;
    for(const a of routes.at(pos.x,pos.z)){
      if(a.legs){
        if(still)continue;
        const l=a.length,phase=(a.phase+t*a.speed)%(l*2),d=phase<l?phase:2*l-phase;
        let i=0;
        while(i+1<a.legs.length&&a.legs[i+1].start<=d)i++;
        const leg=a.legs[i],s=d-leg.start;
        const end=Math.min(d,l-d),blend=Math.min(1,end/.94),offset=a.offset*(phase<l?blend:-blend);
        a.x=leg.x+leg.dx*s-leg.dz*offset;
        a.z=leg.z+leg.dz*s+leg.dx*offset;
        a.yaw=leg.yaw+(phase<l?0:Math.PI)+(1-blend)*(phase<l?1:-1)*(d>l/2?1:-1)*1.571;
        a.walk=Math.min(1,a.speed*.69)*(.45+.55*blend);
        a.step=d*4.54*(phase<l?1:-1)+a.phase;
      }else{
        a.x=a.homeX;a.z=a.homeZ;
        a.step=a.phase+t*1.83;
        a.walk=0;
      }
      a.distance=(a.x-pos.x)**2+(a.z-pos.z)**2;
      if(a.distance>range*range)continue;
      giveWay(a,pos);
      for(const tree of trees.at(a.x,a.z))skirt(a,tree.x,tree.z,tree.r);
      for(const o of near)skirt(a,o.x,o.z,.62);
      const x=a.x,z=a.z;
      a.y=walks.heightAt(x,z);
      walks.collide(a,.3,x,z);
      if(x!==a.x||z!==a.z)a.y=walks.heightAt(a.x,a.z);
      if(clear(a))near.push(a);
    }
    near.sort((a,b)=>a.distance-b.distance);
    draw(near,camera);
  };
}
