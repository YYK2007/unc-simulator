import {joystick} from './stick.js';
import * as THREE from 'three';
import {character,disposeAvatar,pose,ride,savedLook} from './style.js';
import { porch } from './walkways.js';
import { inside, closest } from './geom.js';

const WALK = 2.65, SPRINT = 6.7, STRIDE = 1.5, DIST = 4.5, EYE = 1.65;

export function createPlayer({ camera, dom, heightAt, buildings,street,walks }) {
  const pos = new THREE.Vector3(0, heightAt(0, 0), 0);
  const st = { yaw: 0, camYaw: 0, camPitch: -0.18, vy: 0, ground: true, phase: 0, camDist: DIST, sprint: false };
  const keys = new Set();

  let R=.35,speed=0;
  const rig=new THREE.Group();rig.rotation.order='YXZ';
  let body;
  function outfit(look){
    if(body){rig.remove(body);disposeAvatar(body)}
    st.outfit=look;
    body=character(look);rig.add(body);
  }
  outfit(savedLook());
  const bikes=ride('bike'),car=ride('car');
  rig.add(bikes,car);
  function transport(kind){
    const parked=street.parked;
    if(car.visible&&kind!=='car'){
      parked.position.copy(pos);parked.rotation.copy(rig.rotation);parked.visible=true;
      pos.x+=Math.cos(st.yaw)*1.65;pos.z-=Math.sin(st.yaw)*1.65;
    }
    if(kind==='car'){
      const nearby=parked.visible&&parked.position.distanceTo(pos)<6;
      const point=nearby?{...parked.position,yaw:parked.rotation.y}:street.lane(pos,true);
      parked.visible=false;
      pos.set(point.x,heightAt(point.x,point.z,point.y),point.z);
      st.camYaw=point.yaw;
    }
    st.vehicle=kind;speed=0;
    R=kind==='car'?2.1:kind==='bike'?.74:.35;
    bikes.visible=kind==='bike';car.visible=kind==='car';body.visible=!car.visible;
    st.firstPerson=kind==='walk'&&st.firstPerson;
    st.camPitch=kind==='walk'?-.12:-.28;
    st.yaw=st.camYaw;
  }
  car.visible=false;transport('walk');
  const stick = document.querySelector('#stick');
  const pad=joystick(stick);
  const jump = () => { if (st.ground&&st.vehicle==='walk') {st.vy=5;st.ground=false;} };
  addEventListener('keydown', e => { if (st.paused) return; keys.add(e.code); if (e.code === 'Space') { e.preventDefault();jump(); } });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  document.querySelector('#jump').onpointerdown = jump;
  let px,py;
  dom.onpointerdown = e => {dom.setPointerCapture(e.pointerId);px=e.clientX;py=e.clientY};
  dom.onpointermove = e => {
    if(!dom.hasPointerCapture(e.pointerId)||st.paused) return;
    st.camYaw -= (e.clientX-px)*.006;
    st.camPitch = Math.max(-1.1,Math.min(.75,st.camPitch-(e.clientY-py)*.005));
    px=e.clientX;py=e.clientY;
  };

  // ---- collision: push the circle out of nearby footprint edges (only below the roof)
  const near = (x, z) => { const s = new Set(); for (const [a, b] of [[R, R], [-R, R], [R, -R], [-R, -R]]) for (const r of buildings.grid.at(x + a, z + b)) s.add(r); return s; };
  function collide(oldX,oldZ) {
    for (const b of near(pos.x, pos.z)) {
      if (pos.y+1.8<b.soffit||porch(b.id,pos.x,pos.z)||walks.onSteps(b.id,pos.x,pos.z)) continue;
      if (pos.y > b.top - 0.2 || pos.y + 1.8 < b.base - 2) continue;
      let best = null;
      for (const r of b.rings) for (let i = 0; i < r.length; i++) {
        const c = closest(pos.x, pos.z, ...r[i], ...r[(i + 1) % r.length]);
        if (!best || c[2] < best[2]) best = c;
      }
      if (!best) continue;
      const d = Math.sqrt(best[2]), into = inside(b.rings, pos.x, pos.z);
      if (!into && d >= R) continue;
      if(walks.slide(b.id,pos,oldX,oldZ))continue;
      const nx = (pos.x - best[0]) / (d || 1), nz = (pos.z - best[1]) / (d || 1), s = into ? -1 : 1; // inside: out past the nearest edge
      pos.x = best[0] + nx * s * R; pos.z = best[1] + nz * s * R;
    }
  }
  const solid = (x, y, z) => y < heightAt(x, z, pos.y) + 0.25 || [...buildings.grid.at(x, z)].some(b => !porch(b.id,x,z) && !walks.onSteps(b.id,x,z) && y < b.top + 0.7 && y > (b.soffit??b.base-3) && inside(b.rings, x, z));

  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), move = new THREE.Vector3();
  function update(dt) {
    dt = Math.min(dt, 0.05);
    fwd.set(-Math.sin(st.camYaw), 0, -Math.cos(st.camYaw)); right.set(-fwd.z, 0, fwd.x);
    move.set(0, 0, 0);
    if (keys.has('KeyW') || keys.has('ArrowUp')) move.add(fwd);
    if (keys.has('KeyS') || keys.has('ArrowDown')) move.sub(fwd);
    if (keys.has('KeyD') || keys.has('ArrowRight')) move.add(right);
    if (keys.has('KeyA') || keys.has('ArrowLeft')) move.sub(right);
    st.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
    if(st.paused){keys.clear(); move.set(0,0,0)}
    else if(Math.hypot(pad.x,pad.y)>.1){move.addScaledVector(right,pad.x).addScaledVector(fwd,-pad.y);st.sprint=Math.hypot(pad.x,pad.y)>.87}
    const x0 = pos.x, z0 = pos.z;
    if(st.vehicle!=='walk'){
      const throttle=move.dot(fwd),steer=move.dot(right);
      const max=car.visible?17:9;
      speed=st.paused?0:THREE.MathUtils.damp(speed,throttle*max,throttle?2.6:5,dt);
      st.yaw-=steer*dt*(car.visible?1.45:2.1)*Math.min(1,Math.abs(speed)/3)*Math.sign(speed);
      if(Math.abs(speed)>1)st.camYaw+=Math.atan2(Math.sin(st.yaw-st.camYaw),Math.cos(st.yaw-st.camYaw))*Math.min(1,dt*6);
      pos.x-=Math.sin(st.yaw)*speed*dt;pos.z-=Math.cos(st.yaw)*speed*dt;
      if(car.visible){
        const point=street.lane(pos);
        if(!point){pos.x=x0;pos.z=z0;speed=0}
        else if(point.gap>0){pos.x=point.x;pos.z=point.z;speed*=.86}
      }
    }else if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar((st.sprint ? SPRINT : WALK) * dt);
      pos.add(move);
      const want = Math.atan2(-move.x, -move.z); // turn toward where it walks
      st.yaw += Math.atan2(Math.sin(want - st.yaw), Math.cos(want - st.yaw)) * Math.min(1, dt * 12);
    }
    pos.x=THREE.MathUtils.clamp(pos.x,-2204,2204);
    pos.z=THREE.MathUtils.clamp(pos.z,-2704,2704);
    walks.collide(pos,R,x0,z0);
    collide(x0,z0);
    st.mph=car.visible?Math.round(2.237*Math.hypot(pos.x-x0,pos.z-z0)/Math.max(.001,dt)):0;
    const g = heightAt(pos.x, pos.z,pos.y);
    st.vy -= 14 * dt; pos.y += st.vy * dt;
    if (pos.y <= g) { pos.y = g; st.vy = 0; st.ground = true; }
    else if (st.ground && pos.y - g < 0.4 && st.vy <= 0) pos.y = g; // stick to downhill slopes

    st.walking=st.vehicle==='walk'&&move.lengthSq()>0;
    // step phase by distance: one full cycle per two strides
    const moved = Math.hypot(pos.x - x0, pos.z - z0);
    st.phase = (st.phase + moved / (STRIDE * (st.sprint ? 1.6 : 1) * 2)) % 1;
    const swing = Math.sin(st.phase * Math.PI * 2) * Math.min(1, moved / Math.max(dt,0.0001) / WALK);
    rig.position.copy(pos);
    rig.rotation.y = st.yaw;
    pose(body,swing,bikes.visible,Math.cos(st.phase*Math.PI*2)*Math.min(1,moved/Math.max(dt,.0001)/WALK));
    rig.rotation.x=st.vehicle==='walk'?0:Math.atan((heightAt(pos.x-Math.sin(st.yaw),pos.z-Math.cos(st.yaw),pos.y)-heightAt(pos.x+Math.sin(st.yaw),pos.z+Math.cos(st.yaw),pos.y))/2);
    // camera: orbit the pivot, pull in when blocked
    const pivot = new THREE.Vector3(pos.x, pos.y + (car.visible?2.2:EYE), pos.z);
    const dir = new THREE.Vector3(Math.sin(st.camYaw) * Math.cos(st.camPitch), -Math.sin(st.camPitch), Math.cos(st.camYaw) * Math.cos(st.camPitch));
    const want = car.visible?7.85:bikes.visible?5.6:DIST * (st.sprint ? 1.12 : 1);
    let free = want;
    for (let t = 0.3; t <= want; t += 0.25) { const p = pivot.clone().addScaledVector(dir, t); if (solid(p.x, p.y, p.z)) { free = Math.max(0.3, t - 0.3); break; } }
    st.camDist = free < st.camDist ? free : st.camDist + (free - st.camDist) * Math.min(1, dt * 3);
    camera.position.copy(pivot).addScaledVector(dir, st.camDist);
    rig.visible = st.camDist > 1.2; // pressed against a wall: don't fill the screen with the back of the character
    camera.lookAt(pivot);
    if(st.firstPerson){
      rig.visible=false;
      camera.position.copy(pivot);
      if(st.ground&&st.walking)camera.position.y+=.019*Math.cos(st.phase*4*Math.PI);
      camera.lookAt(camera.position.clone().sub(dir));
    }
    const fov = (camera.aspect < 1 ? 78 : 64) + (st.sprint && moved > 0 ? 4 : 0);
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); }
  }

  return {
    rig, pos, outfit, transport, state: st, update, input:{keys,pad},
    go(x, z) { pos.set(x, heightAt(x, z), z); st.vy = 0; },
    look(yaw, pitch = st.camPitch) { st.camYaw = yaw; st.camPitch = pitch; },
  };
}
