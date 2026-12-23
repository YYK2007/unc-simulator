import * as T from 'three';
import {inside} from './geom.js';
import {stadiumFrame} from './landmarks/sports.js';

// Trace the approach from each arrival point to the first accessible facade.
export function entrances(places,scene,field,free){
  // Oriented spans cover all leaves of the glass doors. The threshold is
  // measured from the facade, independent of where a map pin places you.
  const doors=[];
  const entrance=(p,x,z,yaw,halfWidth,gate)=>{
    const h=field.heightAt(x,z);
    doors.push({p,x,z,h,yaw,halfWidth,gate});
  };
  const byName=name=>places.find(p=>p.name===name);
  const davis=byName('Davis Library');
  entrance(davis,-524.14,855.9,-1.1288,1.68);
  const cobb=byName('Cobb Residence Hall'),wilson=byName('Wilson Library');
  entrance(cobb,-208.65,695.65,-.5025,1.78);
  for(const [x,z] of [[-670.41,972.51],[-667.38,971.15],[-664.36,969.79]])
    entrance(wilson,x,z,-2.719,1.08);
  entrance(byName('Bottom of Lenoir'),-560.8,908.6,.442,3.87,'pit');
  entrance(byName('Lenoir Hall'),-587.6,851.6,-2.7,2.16);
  entrance(byName('Bottom of Lenoir'),-551.5,899.4,.442,1.85,'side');
  const chase=byName('Chase Dining Hall');
  entrance(chase,-296.2,1365.6,-1.9934,2.38,'plaza');
  entrance(chase,-294.38,1421.44,-1.9934,1.17,'bridge');
  for(const [x,z] of [[-250.54,1368.5],[-264.65,1399.9],[-278.64,1431]])entrance(chase,x,z,1.1482,2.6,'drive');
  entrance(byName('Carolina Union'),-498.57,925.84,-1.1278,3.96);
  entrance(byName('Carolina Union · South Road'),-482.19,956.86,.443,3.88);
  const dome=byName('Dean Dome'),kenan=byName('Kenan Stadium');
  for(const [x,z,a] of [[-166.3,2064.2,3.8705],[-78.3,2064.2,2.4127],[-166.3,2143.2,-.7289],[-78.3,2143.2,.7289]])
    entrance(dome,x,z,a,4.2);
  entrance(kenan,-440.04,1183.39,2.7066,6.2);
  entrance(kenan,-524.37,1364.86,-.435,6.2);
  entrance(kenan,...stadiumFrame.world(-104.55,2.96),-.435-Math.PI/2,2.45);
  for(const p of places){
    if(p.door&&(p.type==='food'||p.b&&p.type==='party')){
      const {x,z,yaw,w}=p.door;
      entrance(p,x,z,yaw,Math.min(1.57,p.b?w/2+.19:w*.29));
      continue;
    }
    if(!p.b||p.hall||[dome,kenan,davis,cobb,wilson].includes(p)||!['hoops','food','archive','study'].includes(p.type))continue;
    if(['archive','study'].includes(p.type)&&!p.name.includes('Library'))continue;
    const angle=p.yaw;
    const dx=Math.sin(angle),dz=Math.cos(angle);
    let d=0;
    while(d<120&&!inside(p.b.rings,p.x-dx*d,p.z-dz*d))d+=.5;
    if(d>=120)continue;
    d=Math.max(0,d-3.5);
    const x=p.x-d*dx,z=p.z-d*dz;
    if(!free(x,z))continue;
    const h=field.heightAt(x,z);
    const sign=document.createElement('canvas');
    sign.width=768;sign.height=256;
    const g=sign.getContext('2d');
    g.fillStyle='#112d50';g.fillRect(0,0,768,256);
    g.fillStyle='#79b8e5';g.fillRect(0,0,768,13);
    g.fillStyle='#f6fbff';g.textAlign='center';g.font='bold 57px Georgia';g.fillText(p.name,384,114,710);
    g.font='600 35px system-ui';g.fillStyle='#bce2ff';
    g.fillText(({hoops:'BASKETBALL',football:'FOOTBALL',food:'DINING',kitchen:'RESIDENCE HALL',study:'STUDY',archive:'COLLECTIONS'})[p.type]+'    →',384,190);
    const texture=new T.CanvasTexture(sign);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
    const panel=new T.Mesh(new T.BoxGeometry(2.88,.96,.103),new T.MeshBasicMaterial({map:texture}));
    const post=new T.Mesh(new T.BoxGeometry(.086,2.45,.086),new T.MeshBasicMaterial({color:0x253447}));
    post.position.y=-.53;panel.add(post);
    panel.position.set(x-1.9*dz,h+1.47,z+1.9*dx);panel.rotation.y=angle;
    scene.add(panel);doors.push({x,z,p,panel});
  }
  const pSign=p=>!['w36570363','w157963564','w44343213','w44343534','w30677827'].includes(p.b.id);
  let gate;
  function doorway(pos){
    gate=undefined;
    for(const door of doors){
      const r=Math.hypot(door.x-pos.x,door.z-pos.z);
      if(door.panel){
        door.panel.visible=r<80&&pSign(door.p);
        if(r<3.1)gate=door;
      }else if(r<5.7&&Math.abs(pos.y-door.h)<1.83){
        const dx=pos.x-door.x,dz=pos.z-door.z,c=Math.cos(door.yaw),s=Math.sin(door.yaw);
        const across=dx*c-dz*s,out=dx*s+dz*c;
        if(Math.abs(across)<door.halfWidth&&out>=-1.05&&out<1.86)gate=door;
      }
    }
    // Sensing a threshold only changes the prompt. The player decides to enter.
    return gate?.p;
  }
  doorway.start=p=>gate?.p===p?gate.gate:undefined;
  // Honor the indoor exit first, then pick the closest matching street door.
  doorway.outside=(p,floor,pos,gate)=>{
    let chosen,distance=Infinity;
    for(const door of doors){
      if(door.panel||gate&&door.gate!==gate)continue;
      const v=door.p;
      if(p.hall?v.hall!==p.hall||floor!==(v.hall==='lenoir'?Number(!v.bolo):v.level||0):p!==v)continue;
      const d=Math.hypot(pos.x-door.x,pos.z-door.z);
      if(d<distance){chosen=door;distance=d}
      if(p.hall==='lenoir'&&!floor&&!p.bolo)break; // The indoor stairs lead to the Pit doors.
    }
    if(!chosen)return;
    const {x,z,yaw}=chosen;
    return {x:x+2.27*Math.sin(yaw),z:z+2.27*Math.cos(yaw),yaw:yaw+Math.PI};
  };
  return doorway;
}
