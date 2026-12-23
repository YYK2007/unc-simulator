import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {paint} from './look.js';
import {skinColor,savedLook} from './style.js';
import {rng} from './geom.js';
import {basketballSeats,courtHall} from './courtHall.js';

export function venue(canvas,football,stadium,name){
  const carmichael=name.includes('Carmichael');
  const gym=!football&&name!=='Dean Dome'&&!carmichael;
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,12/7,.35,2200);
  const clamp=T.MathUtils.clamp,focus=new T.Vector3(0,19,0);
  const pi=Math.PI;
  scene.background=new T.Color(football?'#91c6ea':'#172944');
  scene.fog=new T.Fog(scene.background,football?440:575,football?1200:1450);
  const sun=new T.DirectionalLight(0xffefd7,football?2.25:1.75);
  sun.position.set(-185,485,145);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-368,right:368,bottom:-300,top:300,near:30,far:1050});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.58;
  scene.add(sun,new T.HemisphereLight(0xf5fbff,0xb2acb8,1.7));
  const rand=rng(12),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),parts=[];
  const add=(geo,color,x,y,z)=>parts.push(paint((geo.index?geo.toNonIndexed():geo).deleteAttribute('uv').translate(x,y,z),color));
  const box=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d),c,x,y,z);
  const merge=(material=mat)=>new T.Mesh(mergeGeometries(parts.splice(0)),material);
  const blue='#77b1e0',white='#fffcf4',navy='#143260';
  // Painted yard numbers, batched with the playing surface.
  const glyphs={0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,7,1,7],
    4:[5,5,7,1,1],5:[7,4,7,1,7]};
  function lettering(text,size,pixel){
    [...text].forEach((ch,i)=>glyphs[ch].forEach((mask,j)=>{
      for(let k=0;k<3;k++)if(mask&(4>>k))pixel(((i-(text.length-1)/2)*4+k-1)*size,(2-j)*size,size);
    }));
  }
  const hall=football?null:courtHall(scene,name,gym,{box,add,merge});
  const display=hall?.display;
  if(football){
    const bowl=new T.Mesh(stadium.geometry,mat);
    bowl.scale.set(262/45.72,5.35,6.1);bowl.position.y=-1.25;
    bowl.receiveShadow=true;
    scene.add(bowl);
    // One yard between hashes. Keep the two goal lines aligned with match coordinates.
    for(let i=-49;i<=49;i++)if(i%5!==0){
      for(const z of [-141,-35,35,141])box(i*5.24,.23,z,.89,.25,3.65,white);
    }
    for(const side of [-1,1])for(const x of [-262,262])box(x,3.6,149*side,2.1,8,2.1,'#ff682b');
    for(const side of [-1,1])for(let k=-4;k<=4;k++){
      lettering(String(50-Math.abs(k)*10),2.64,(u,v,w)=>{
        box(k*52.4+side*u,.24,side*(96-v),w,.2,w,white);
      });
    }
  }else{
    for(const side of [-1,1]){
      const light=new T.PointLight(0xfff4dc,gym?6200:12300,355,2);
      light.position.set(side*167,gym?124:178,0);scene.add(light);
    }
    for(const s of [-1,1]){
      if(!gym){
        box(s*309,29,0,8,58,8,navy);
        box(s*292,61,0,36,5,5,white);
        add(new T.BoxGeometry(39,3,3).rotateZ(s*-.5),white,s*293,50,0);
        box(s*311,18,0,17,36,23,blue);
        box(s*316,3,0,29,6,25,navy);
        add(new T.BoxGeometry(1,11,11).rotateX(pi/4),white,s*302,20,0);
      }
      box(s*273,58,0,6,1.8,6,'#df4923');
      const board=new T.Mesh(new T.BoxGeometry(1.1,26,48),new T.MeshPhongMaterial({color:0xd9f1fa,transparent:true,opacity:.33,depthWrite:false}));
      board.position.set(s*275,67,0);scene.add(board);
      for(const sign of [-1,1]){
        box(s*275,67,sign*24,2,26,1.6,white);
        box(s*273.8,65,sign*10,1.2,13,1,white);
      }
      for(const y of [58.5,71.5])box(s*273.8,y,0,1.2,1,21,white);
      box(s*275,80,0,2,1.5,49,white);
      box(s*275,55,0,4,3,49,navy);
      add(new T.TorusGeometry(9.5,1.3,8,30).rotateX(pi/2),'#df4923',s*262,58,0);
      for(let j=0;j<12;j++){
        const a=j*pi/6;
        for(const sign of [-1,1]){
          const strand=new T.CylinderGeometry(.29,.29,13.5,4).rotateZ(sign*.29).rotateX(.22).rotateY(a);
          add(strand,white,s*262+Math.sin(a)*8,51.8,Math.cos(a)*8);
        }
      }
      add(new T.TorusGeometry(6.5,.48,4,24).rotateX(pi/2),white,s*262,45.6,0);
    }
  }
  const court=merge();court.receiveShadow=true;scene.add(court);
  // Three instanced batches, with aisles and the Kenan bowl's curved profile.
  const stands=(geometry)=>new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),3500);
  const fans=stands(new T.CylinderGeometry(3.9,2.8,8,6)),heads=stands(new T.IcosahedronGeometry(2.9,0));
  const seats=stands(new T.BoxGeometry(8,7,7));
  let population=0;
  function fan(x,y,z) {
    if(gym||rand()<.06)return;
    const matrix=new T.Matrix4().makeTranslation(x,y+3,z);
    seats.setMatrixAt(population,matrix);seats.setColorAt(population,new T.Color(blue));
    const h=y+8+2*rand();
    fans.setMatrixAt(population,matrix.makeTranslation(x,h,z+1));
    heads.setMatrixAt(population,matrix.makeTranslation(x,h+5.6,z+1.5));
    fans.setColorAt(population,new T.Color([white,blue,blue,navy,'#498dcd'][Math.floor(rand()*5)]));
    heads.setColorAt(population++,new T.Color(['#d59170','#673e32','#ecbc93','#382e29'][Math.floor(rand()*4)]));
  }
  if(football)for(let j=0;j<22;j++)for(let i=-39;i<=39;i++){
    if(i%10===0)continue;
    const u=i/40,v=(j%11)/11,upper=j>=11;
    for(const s of [-1,1])fan(u*(64+17*v)*5.73,(upper?80:0)+v*74,s*((11+4*v)*u*u-(upper?64:43)-v*(upper?25:29))*6.1);
  }
  if(!football&&!gym)basketballSeats(fan,carmichael);
  for(const batch of [fans,heads,seats]){batch.count=population;scene.add(batch)}
  const roster=Array.from({length:4},(_,i)=>{
    const shirt=i<2?'#358ed3':white,trim=i<2?white:navy,skin=['#9d6145','#764632','#ce8f60','#754330'][i];
    const hair=['#2d231f','#241c1a','#6a4225','#211816'][i];
    const group=new T.Group(),rig=new T.Group();
    // Waist pivot. Hands and feet use separate elbow and knee pivots.
    add(new T.CylinderGeometry(6.6,5.2,13,12).scale(1,1,.7),shirt,0,7,0);
    add(new T.CylinderGeometry(2.34,2.54,3,10),skin,0,14,0);
    add(new T.CylinderGeometry(3.42,3.16,.83,10),trim,0,13.6,0);
    add(new T.SphereGeometry(4.48,12,10).scale(.94,1.15,1),skin,0,19.3,.54);
    add(new T.SphereGeometry(football?5.3:4.6,14,8,0,pi*2,0,football?2.04:1.33),football?shirt:hair,0,20,0);
    if(football){
      box(0,24.93,0,1.36,.48,6.23,trim);
      box(0,17.8,5.15,8,.52,.52,navy);
      box(0,16.53,5.15,8,.52,.52,navy);
    }
    box(0,.25,0,10.5,2.5,7.3,shirt);box(0,.8,0,10.82,.79,7.4,trim);
    for(const face of [-1,1]){
      // Numbers one through four are built into the jersey, front and back.
      const z=face*4.65;
      const strokes=[[0,2,3.8,.7],[1.6,1,.7,2],[1.6,-1,.7,2],[0,-2,3.8,.7],[-1.6,-1,.7,2],[-1.6,1,.7,2],[0,0,3.8,.7]];
      for(const n of [[1,2],[0,1,6,4,3],[0,1,2,3,6],[5,6,1,2]][i]){
        const [x,y,w,h]=strokes[n];box(face*x,7+y,z,w,h,.27,trim);
      }
      box(0,11,z,6.63,.49,.33,trim);
      box(face*1.67,19.32,4.72,.65,.47,.52,hair);
      if(football)box(face*3.23,18.27,5,.46,3.75,.52,navy);
    }
    rig.add(merge());
    const limbs=[];
    for(const side of [-1,1]){
      add(new T.CylinderGeometry(2.87,2.27,7.7,9),football?white:shirt,0,-3.42,0);
      add(new T.CylinderGeometry(2.37,2.35,.61,9),football?navy:trim,0,-6.41,0);
      const thigh=merge();thigh.position.set(side*2.97,0,0);
      add(new T.CylinderGeometry(2.12,1.46,7.61,9),skin,0,-3.18,0);
      add(new T.CylinderGeometry(1.79,1.56,4.11,9),white,0,-5.36,0);
      box(0,-7.4,1.21,3.8,2.5,6.63,i%2?navy:white);
      box(0,-8.62,1.21,3.9,.65,6.86,i%2?blue:navy);
      const shin=merge();shin.position.y=-7.32;thigh.add(shin);
      add(new T.CylinderGeometry(1.93,1.52,6.87,8),skin,0,-3.14,0);
      add(new T.SphereGeometry(football?3.4:2.14,10,7),football?shirt:skin,0,-.38,0);
      const arm=merge();arm.position.set(side*6.56,12,0);
      add(new T.CylinderGeometry(1.67,1.19,6.4,8),skin,0,-3,0);
      add(new T.CylinderGeometry(1.39,1.39,1.05,8),trim,0,-5.41,0);
      add(new T.SphereGeometry(1.7,9,6),football?trim:skin,0,-6.72,0);
      const forearm=merge();forearm.position.y=-6.34;arm.add(forearm);
      limbs.push({side,arm,forearm,thigh,shin});rig.add(arm,thigh);
    }
    rig.traverse(o=>{if(o.isMesh)o.castShadow=true});
    const ring=new T.Mesh(new T.RingGeometry(13,15.2,48),new T.MeshBasicMaterial({color:0xffd124}));
    ring.rotation.x=-pi/2;ring.position.y=1.47;
    if(football)group.scale.setScalar(.3);
    group.add(rig,ring);scene.add(group);
    return {rig,limbs,ring,group,phase:0,running:0};
  });
  add(new T.SphereGeometry(6,24,16),football?'#91441e':'#f37919',0,0,0);
  if(football){
    box(0,6,0,5,.31,.46,white);
    for(let i=-2;i<=2;i++)box(i*.85,6,0,.27,.39,1.72,white);
    for(const s of [-1,1])add(new T.TorusGeometry(4.85,.38,5,24).rotateY(pi/2),white,3.66*s,0,0);
  }else{
    for(const a of [0,pi/2])add(new T.TorusGeometry(6,.17,4,28).rotateY(a),'#402323',0,0,0);
    add(new T.TorusGeometry(6,.17,4,28).rotateX(pi/2),'#402323',0,0,0);
  }
  const ball=merge();ball.castShadow=true;
  if(football)ball.scale.set(.23,.138,.138);
  const spot=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x172333,transparent:true,opacity:.36,depthWrite:false}));
  spot.rotation.x=-pi/2;scene.add(ball,spot);
  let lastTime,owner,pass,distance=252;
  const start=new T.Vector3();
  // First-person grip. The ball stays in world space through the release.
  const grip=new T.Group(),handColor=skinColor(savedLook()[4]);
  for(const side of [-1,1]){
    add(new T.CylinderGeometry(1.65,2.05,13,12).rotateX(1.06), handColor,side*7,-3,5.7);
    add(new T.SphereGeometry(2.5,12,10).scale(.63,1,.99),handColor,side*5.6,-1,.6);
    for(let j=0;j<4;j++)add(new T.CapsuleGeometry(.46,2,4,6).rotateX(1.52).rotateY(side*.48),handColor,side*5.2,j*.88-2,-1.8);
    add(new T.CylinderGeometry(1.98,1.98,2.3,10).rotateX(1.06),white,side*6.9,-2.3,4.4);
  }
  grip.add(merge());scene.add(grip);
  if(football)grip.scale.setScalar(.19);
  const point=new T.Vector3();
  const project=a=>point.set(a.x-300,football?17:52,a.y-150).project(camera);
  const leap=(a,t)=>Math.sin(pi*clamp((t-(a.jump??-510))/510,0,1));
  let w=0,h=0,shown;
  function updateScreens(m,time){
    const clock=m.practice?'PRACTICE':Math.max(0,Math.ceil((m.until-time)/1000))+'s';
    const key=clock+' '+m.score;
    if(shown===key)return;
    shown=key;
    const ctx=display.image.getContext('2d');
    ctx.fillStyle='#061328';ctx.fillRect(0,0,640,224);
    ctx.textAlign='center';ctx.fillStyle=blue;ctx.font='bold 36px system-ui';
    ctx.fillText('BLUE',105,55);ctx.fillStyle=white;ctx.fillText('WHITE',535,55);
    ctx.font='bold 102px monospace';
    ctx.fillText(m.score[0],105,170);ctx.fillText(m.score[1],535,170);
    ctx.fillStyle='#ffba51';ctx.font='bold 40px monospace';ctx.fillText(clock,320,126);
    display.needsUpdate=true;
  }
  function render(m,slot,time,look){
    if(w!==canvas.clientWidth||h!==canvas.clientHeight){
      w=canvas.clientWidth||1;h=canvas.clientHeight||1;
      renderer.setSize(w,h,false);camera.aspect=w/h;
    }
    if(display)updateScreens(m,time);
    const first=look&&m.players[slot];
    // The spectator camera can pull back above the rafters on a long pass.
    if(hall){
      hall.roof.visible=!!first;
      hall.panel.visible=!carmichael||!!first;
    }
    camera.fov=first?(w<h?91:73):49;
    camera.updateProjectionMatrix();
    const dt=lastTime===undefined?0:clamp((time-lastTime)/1000,0,.12);
    const f=m.flight,shot=f?clamp(1-(f.end-time)/560,0,1):0;
    if(owner!==undefined && owner!==m.owner){
      pass=(owner^1)===m.owner?time:null;
      start.copy(ball.position);
    }
    owner=m.owner;
    const bounce=(time%490)/490,dribble=4*bounce*(1-bounce);
    roster.forEach((player,i)=>{
      const {group,rig,ring,limbs}=player,a=m.players[i],x=a.x-300,z=a.y-150;
      const dx=x-group.position.x,dz=z-group.position.z,d=Math.hypot(dx,dz);
      const moved=dt>0&&d>.06&&d<45;
      if(moved)player.phase+=d*.156;
      player.running+=((moved?1:0)-player.running)*(1-Math.exp(-dt*18));
      const shoot=f&&i===owner,hasBall=!f&&!m.rebound&&i===owner;
      const dir=i<2?1:-1;
      const yaw=shoot?Math.atan2(f.gx-a.x,f.gy-a.y):moved?Math.atan2(dx,dz):dir*pi/2;
      const delta=yaw-rig.rotation.y;
      rig.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(dt?1-Math.exp(-dt*19):1);
      const jump=shoot?Math.sin(pi*Math.min(1,shot*1.55)):leap(a,time);
      const stride=player.running*Math.sin(player.phase);
      group.visible=(!first||slot!==i)&&(!m.practice||i===slot);
      group.position.set(x,football?1.26:0,z);ring.visible=slot===i;
      rig.position.y=16.58+Math.abs(stride)*1.53+12*jump;
      rig.rotation.x=.046+.14*player.running;
      rig.rotation.order='YXZ';
      for(const {arm,forearm,thigh,shin,side} of limbs){
        thigh.rotation.x=-side*stride*.76-.15;
        shin.rotation.x=.27+player.running*(.43+.42*side*Math.cos(player.phase));
        arm.rotation.z=side*.15;
        arm.rotation.x=side*stride*.66+.18;
        forearm.rotation.x=-.53-.56*player.running;
        if(!shoot&&jump>.001){
          arm.rotation.x=-2.85;forearm.rotation.x=-.18;
        }else if(shoot){
          arm.rotation.x=-1.87-.76*jump;
          forearm.rotation.x=-.86+.76*jump;
        }else if(hasBall&&side===1){
          arm.rotation.x=football?-.12:-.16-.78*dribble;
          forearm.rotation.x=football?-1.5:-.48-.46*dribble;
        }
      }
    });
    const a=m.players[owner],yaw=roster[owner].rig.rotation.y;
    if(m.rebound){
      const b=m.rebound,t=clamp((time-b.start)/(b.blocked?250:540),0,1);
      ball.position.set(T.MathUtils.lerp(b.fromX,b.x,t)-300,
        7+(b.blocked?0:30)*(1-t)+(b.blocked?40:100)*t*(1-t),T.MathUtils.lerp(b.fromY,b.y,t)-150);
      pass=null;
    }else if(f){
      const t=Math.min(1,shot/.86);
      ball.position.set(f.x+(f.gx-f.x)*t-300,f.blocked?42-35*t+42*t*(1-t):42+16*t+178*t*(1-t)-Math.max(0,shot-.86)*154,f.y+(f.gy-f.y)*t-150);
    }else{
      const side=football?1.8:12,front=football?2.1:9.1;
      ball.position.set(a.x-300+Math.cos(yaw)*side+Math.sin(yaw)*front,
        football?8.4:7.22+15.3*dribble,a.y-150-Math.sin(yaw)*side+Math.cos(yaw)*front);
      if(pass!=null && time-pass<260){
        const t=clamp((time-pass)/260,0,1);
        ball.position.lerp(start,1-t);
        ball.position.y+=82*t*(1-t);
      }
    }
    ball.rotation.z+=dt*(owner<2?-1:1)*(f?12:football?0:4);
    ball.rotation.y=football?yaw+pi/2:time*.0013;
    grip.visible=false;spot.visible=!football;
    if(first){
      const self=roster[slot],eye=football?11.6:35.7;
      camera.position.set(first.x-300,eye+12*leap(first,time)+.021*eye*self.running*Math.sin(self.phase*2),first.y-150);
      camera.rotation.set(look.pitch, -pi/2-look.angle,0,'YXZ');
      if(slot===owner&&!f&&!m.rebound&&!(pass!=null&&time-pass<260)){
        const k=football?.19:1;
        ball.position.set(k*(w<h?3.9:9),k*(football?-13:-22+10*dribble),-k*(w<h?29:24))
          .applyQuaternion(camera.quaternion).add(camera.position);
        ball.rotation.copy(camera.rotation);
        if(football)ball.rotateY(.42);
        else ball.rotateX(time*.004);
        grip.position.copy(ball.position);grip.quaternion.copy(camera.quaternion);
        if(!football)grip.position.y+=Math.max(0,1-dribble)*9;
        grip.visible=true;
      }
      camera.updateMatrixWorld();
    }
    const high=ball.position.y/110;
    spot.scale.set(5+high*4,4+high*2,1);
    spot.material.opacity=.41-.26*high;
    spot.position.set(ball.position.x,1.28,ball.position.z);
    fans.position.y=heads.position.y=time-Math.max(m.lastCheer||0,m.result?.hit?m.result.at:0)<1200?Math.abs(Math.sin(time*.013))*6:0;
    if(first){lastTime=time;renderer.render(scene,camera);return}
    // Keep shot and pass targets visible while following the local player. The axes
    // stay parallel to the sidelines to preserve left/right control across turnovers.
    const me=m.players[slot],bx=ball.position.x,bz=ball.position.z;
    const x=me?me.x-300:bx,z=me?me.y-150:bz;
    const lead=(owner<2?1:-1)*Math.max(0,1-Math.abs(x-bx)/155)*(f?0:46);
    const nextX=clamp((x+bx)*.5+lead,-232,232);
    const nextZ=(z+bz)*.5;
    const nextDistance=Math.max(football?256:240,Math.abs(x-bx)*.93+86,Math.abs(z-bz)*1.26+106);
    const snap=lastTime===undefined||Math.abs(nextX-focus.x)>237;
    const follow=snap?1:1-Math.exp(-dt*10);
    focus.x+=(nextX-focus.x)*follow;focus.z+=(nextZ-focus.z)*follow;
    focus.y+=((f?34:19)-focus.y)*follow;
    distance+=(nextDistance-distance)*(snap?1:1-Math.exp(-dt*(distance<nextDistance?12:5)));
    // A turnover can put the new ball carrier on the opposite end of the pitch in a
    // single tick. Open the lens enough to keep both subjects inside the safe area.
    const tan=Math.tan(camera.fov*pi/360);
    function keepInFrame(px,py,pz){
      const dy=py-focus.y,dz=pz-focus.z;
      const depth=Math.max((Math.abs(px-focus.x)+15)/(tan*camera.aspect*.92),Math.abs(.81*dy-.587*dz)/(tan*.85));
      distance=Math.max(distance,depth+.587*dy+.81*dz);
    }
    keepInFrame(x,0,z);
    keepInFrame(x,45,z);
    keepInFrame(bx,ball.position.y,bz);
    camera.position.set(focus.x,focus.y+.587*distance,focus.z+.81*distance);
    camera.lookAt(focus);camera.updateMatrixWorld();
    lastTime=time;
    renderer.render(scene,camera);
  }
  camera.position.set(0,166,204);camera.lookAt(focus);camera.updateMatrixWorld();
  function dispose(){
    const materials=new Set();
    scene.traverse(o=>{
      if(o.geometry&&o.geometry!==stadium?.geometry)o.geometry.dispose();
      if(o.material)materials.add(o.material);
      if(o.isInstancedMesh)o.dispose();
    });
    for(const material of materials)material.dispose();
    hall?.parquet.dispose();hall?.signs.dispose();display?.dispose();
    sun.shadow.dispose();
    renderer.dispose();renderer.forceContextLoss();
  }
  return {render,dispose,project};
}
