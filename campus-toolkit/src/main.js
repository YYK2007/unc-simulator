import {walkways} from './walkways.js';
import {assetUrl} from './assets.js';
import {roadEdges} from './roadEdges.js';
import {parking} from './parking.js';
import {U,loadSurfaces} from './look.js';
import {streets} from './streets.js';
import {footTraffic} from './footTraffic.js';
import {gardens} from './gardens.js';
import {cemetery} from './landmarks/cemetery.js';
// main.js: load the baked Chapel Hill map,
// build the world in stages while the HTML loading bar moves, then run the loop.
//
// The world, in drawing terms: sky dome, terrain (one mesh + far plane), building chunks (one draw call per 250 m),
// landmarks, tree cells (one InstancedMesh per prototype per cell), the player. Everything shares the uniforms and
// shader chunks in look.js.
import * as THREE from 'three';
import { makeHeightField, buildTerrain } from './terrain.js';
import { paintGround } from './ground.js';
import { buildBuildings } from './buildings.js';
import { buildTrees } from './trees.js';
import { buildSky } from './sky.js';
import { createPlayer } from './player.js';
import { installDebug } from './debug.js';
import { LANDMARKS, buildLandmarks } from './landmarks/index.js';
import { outdoors } from './outdoors.js';
import { contactLight } from './contact.js';
import { hallViews } from './landmarks/hallWindows.js';
import { campus } from './campus.js';

const $ = id => document.getElementById(id);
const bar = (p, text) => { $('bar').style.transform = `scaleX(${p})`; if (text) $('status').textContent = text; };
const tick = () => new Promise(r => setTimeout(r, 0)); // let the bar paint between build stages
const fail = msg => { $('status').textContent = msg; $('loading').classList.add('error'); throw new Error(msg); };

async function load(name, progress=true) { // streamed, so the bar moves while the file downloads
  const res = await fetch(assetUrl(`data/${encodeURIComponent(name)}.json`)).catch(() => null);
  if (!res || !res.ok) fail('Couldn’t load the campus map. Check your connection and reload.');
  const total = +res.headers.get('Content-Length') || 0, reader = res.body.getReader(), parts = [];
  for (let got = 0; ;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length;
    if (progress && total) bar(0.4 * Math.min(1,got / total));
  }
  return JSON.parse(await new Blob(parts).text());
}

async function main() {
  const canvas = $('view');
  const context=canvas.getContext('webgl2',{powerPreference:'high-performance'});
  if (!context) fail('This needs WebGL 2. Try a recent Chrome, Firefox or Safari.');
  const name = 'unc';
  bar(0.02, 'Loading Chapel Hill…');
  const [data,canopy] = await Promise.all([load(name),load('canopy',false),loadSurfaces()]);
  data.crowns=canopy.crowns;
  const slow = setTimeout(() => bar(0.6, 'Building the campus…'), 12000);

  const renderer = new THREE.WebGLRenderer({ canvas, context });
  const mobile=innerWidth<800||matchMedia('(pointer:coarse)').matches;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.15, 9000);
  const view=contactLight(renderer,camera,mobile);
  const render=()=>view.render(scene);

  bar(0.45, 'Terrain and ground'); await tick();
  const field = makeHeightField(data.terrain);
  const roads=roadEdges(data.paths);
  const walks=walkways(data,field,roads), {heightAt}=field;
  scene.add(walks.group);
  const parked=parking(data,scene,walks,mobile);
  const ground = paintGround(data, field, renderer, roads);
  const landscape=buildTerrain(field, ground.texture);
  scene.add(landscape);

  bar(0.6, 'Buildings'); await tick();
  const buildings = buildBuildings(data, heightAt, new Set(Object.keys(LANDMARKS)));
  const landmarks = buildLandmarks(buildings.records, heightAt, field);
  scene.add(buildings.group, landmarks.group);
  const blocks=[...buildings.group.children,...landmarks.group.children].map(obj=>{
    const bounds=new THREE.Box3().setFromObject(obj);
    const range=Math.max(mobile?245:408,bounds.max.y*7);
    return {obj,bounds,range};
  });

  bar(0.8, 'Trees and sky'); await tick();
  const trees = buildTrees(data, heightAt, buildings, ground, mobile);
  const sky = buildSky();
  scene.add(trees.group, sky.mesh, gardens(heightAt),cemetery(data,field));

  const street=streets(data,scene,heightAt);
  const pedestrians=footTraffic(data,scene,walks,buildings,trees.roots,mobile);
  const player = createPlayer({ camera, dom: canvas, heightAt, buildings,street,walks });
  scene.add(player.rig);
  const play = campus({scene,camera,render,player,data,buildings,field,trees,street,renderStorefront});
  canvas.onwebglcontextlost = e => {
    e.preventDefault();
    $('loading').classList.remove('done');
    $('status').innerHTML = 'Graphics interrupted. <button onclick="location.reload()">Reload</button>';
  };
  const light = outdoors(scene,renderer,field,data,player,sky.mesh,mobile,trees.roots);
  const resize = () => {
    const w = innerWidth || 1280, h = innerHeight || 800; // a hidden pane can report 0x0
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile?1.25:1.5, Math.sqrt((mobile?1200000:2500000)/(w*h))));
    renderer.setSize(w, h); view.resize(); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();

  function prepareWorld(still=false){
    pedestrians(player.pos,camera,still);
    sky.update(camera.position);trees.update(camera.position);
    for(const {obj,bounds,range} of blocks)obj.visible=bounds.distanceToPoint(camera.position)<range;
    parked(camera.position);
    landscape.update(camera.position,mobile);
    walks.update(camera.position);
    light();
  }

  // Shops use three panels from one door. The larger dining halls each
  // have several different sights outside. Capture them once on entry.
  function renderStorefront(out){
    if(!out)return;
    const previous=camera.clone();
    // Exclude moving subjects from a still view through a window.
    const hidden=[player.rig,...street.cars,...scene.children.filter(o=>o.userData.peer)].filter(o=>o.visible);
    const hall=hallViews[out];
    const size=mobile?360:540;
    for(const o of hidden)o.visible=false;
    camera.aspect=hall?2:1/Math.sqrt(3);
    camera.fov=2*Math.atan(hall?1.2:1.05)*180/Math.PI;
    camera.updateProjectionMatrix();
    function capture(x,z,yaw,y){
      const image=document.createElement('canvas'),width=hall?2*size:size;
      image.width=hall?width:3*size;image.height=hall?size:Math.round(size*Math.sqrt(3));
      const ctx=image.getContext('2d');
      camera.position.set(x,y,z);
      for(let i=0;i<(hall?1:3);i++){
        camera.rotation.set(0,yaw+(hall?0:1-i)*Math.PI/3,0,'YXZ');
        prepareWorld(true);
        ctx.drawImage(render(),width*i,0,width,image.height);
      }
      return image;
    }
    const image=hall?Object.fromEntries(Object.entries(hall).map(([key,v])=>[key,capture(...v)]))
      :capture(out.x,out.z,out.yaw,heightAt(out.x,out.z)+1.6);
    for(const o of hidden)o.visible=true;
    camera.copy(previous);
    return image;
  }
  const frame = dt => {
    if (document.getElementById("court") || document.querySelector('#activity:not([hidden]) canvas')) return;
    U.uTime.value+=dt;
    player.update(dt);
    if(play(dt))return; // A static title view covers the WebGL canvas.
    if(!document.body.classList.contains('intro'))street.update(player.pos);
    const car=player.state.vehicle==='car'?player.rig:street.parked;
    U.uCar.value.set(car.visible?car.position.x:1e5,car.position.z,Math.sin(car.rotation.y),Math.cos(car.rotation.y));
    const fc = import.meta.env?.PROD?null:window.toolkit?.freeCam; // debug: a free camera { pos: [x, y, z], at: [x, y, z] }
    if (fc) { camera.position.set(...fc.pos); camera.lookAt(...fc.at); }
    prepareWorld();
    render();
  };
  const info = { name, buildings: buildings.stats, landmarks: landmarks.stats, trees: trees.stats };
  if(!import.meta.env?.PROD){
    installDebug({ renderer, frame, player, heightAt, info });
    console.info('toolkit: built', info);
  }

  let last = performance.now();
  renderer.setAnimationLoop(t => { frame(Math.min(0.1, (t - last) / 1000)); last = t; });
  clearTimeout(slow);
  bar(1, '');
  $('loading').classList.add('done');
}

main().catch(e => { console.error(e); if (!$('loading').classList.contains('error')) fail(`Something went wrong: ${e.message}`); });
