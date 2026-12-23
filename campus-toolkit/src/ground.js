// ground.js: paint land cover into one canvas texture that the terrain shader samples in world space.
//
// Order matters (later paints over earlier): base ground, lawns and parks, woods, pitches, paving, water, then paths,
// steps and roads as round-capped strokes of their real width. Variation at two scales (big soft patches, small dabs)
// keeps large lawns from reading as flat fills. A second, coarse mask (1 px per metre) records where trees must not
// grow (paths, roads, water, pitches, paving); trees.js asks it through blocked(x, z).
import * as THREE from 'three';
import {roadWidth,stripeWidth} from './roadEdges.js';
import {paintDowntown} from './downtownRoad.js';
import {paintRams} from './ramsHead.js';
import {paintMorehead} from './moreheadGrounds.js';
import { palette } from './look.js';
import { toPts, rng, Grid } from './geom.js';

const survey={drive:palette.road,slab:'#bdbbb3',walk:palette.path};
const AREA_ORDER = ['grass','park','wood','pitch',...Object.keys(survey),'paving','parking','water'];
const NO_TREES = new Set(['pitch',...Object.keys(survey),'paving','parking','water']);

// The near map spans 96 metres. Index expanded bounds once, so crossing a
// street doesn't require repainting the other side of town every 19 metres.
export function nearbyGround(data,roots){
  const areas=new Grid(60),paths=new Grid(60),water=new Grid(60),walls=new Grid(60),trunks=new Grid(60);
  function put(grid,item,p){
    let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
    for(let i=0;i<p.length;i+=2){
      x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);
      z0=Math.min(z0,p[i+1]);z1=Math.max(z1,p[i+1]);
    }
    grid.add(item,x0-62,z0-62,x1+62,z1+62);
  }
  for(const a of data.areas)put(areas,a,a.rings.length===1?a.rings[0]:a.rings.flat());
  for(const p of data.paths)put(paths,p,p.p);
  for(const p of data.crossings)put(paths,p,p.p);
  for(const l of data.details.lines)if(l.k==='stream')put(water,l,l.p);
  for(const b of data.buildings)for(const ring of b.rings)put(walls,ring,ring);
  for(const p of roots)trunks.add(p,p[0]-53,p[1]-53,p[0]+53,p[1]+53);
  return (x,z)=>({areas:areas.at(x,z),paths:paths.at(x,z),details:{lines:water.at(x,z)},
    walls:walls.at(x,z),trunks:trunks.at(x,z)});
}

export function paint(ctx, data, field, s, mask) {
  const { x0, z0 } = field, X = x => (x - x0) * s, Z = z => (z - z0) * s;
  const ring = r => { ctx.moveTo(X(r[0][0]), Z(r[0][1])); for (const p of r) ctx.lineTo(X(p[0]), Z(p[1])); ctx.closePath(); };
  for (const k of AREA_ORDER) {
    if (mask && !NO_TREES.has(k)) continue;
    for(const a of data.areas)if(a.k===k){
      ctx.fillStyle=mask?'#fff':k==='parking'||a.surface==='asphalt'?'#777b7b':a.surface==='concrete'?'#bdbbb3':survey[k]||palette[k];
      ctx.beginPath();a.rings.map(toPts).forEach(ring);ctx.fill('evenodd');
    }
  }
  for(const stream of data.details.lines)if(stream.k==='stream'){
    ctx.beginPath();
    for(const [a,b] of toPts(stream.p))ctx.lineTo(X(a),Z(b));
    const w=Math.max(1.1,Math.min(stream.w||1.9,9));
    ctx.strokeStyle=mask?'white':'#767768';ctx.lineWidth=(w+.69)*s;ctx.stroke();
    ctx.strokeStyle=mask?'white':'#577582';ctx.lineWidth=w*s;ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(X(-787.45), Z(711.8), 8.2*s, 0, 2*Math.PI);
  ctx.fillStyle=mask?'#fff':palette.path;
  ctx.fill();
  // Downtown sidewalks, with the narrower roadway drawn over them.
  ctx.lineWidth=19*s;ctx.strokeStyle=mask?'#fff':'#c58a6c';
  ctx.lineJoin='round';
  for(const a of data.paths)if(a.franklin&&a.p[0]<-840){
    ctx.beginPath();for(const [x,z] of toPts(a.p))ctx.lineTo(X(x),Z(z));ctx.stroke();
  }
  ctx.lineCap = ctx.lineJoin = 'round';
  // The walkway continues beneath the roadway up to the curb, including
  // both sides of any pedestrian refuge island.
  for(const p of data.paths)if(p.k==='path'&&p.cross){
    ctx.strokeStyle=mask?'#fff':p.surface==='paving_stones'?palette.path:'#bdbbb3';
    ctx.lineWidth=(p.w+(mask?2:0))*s;
    ctx.beginPath();
    for(const [x,z] of toPts(p.p))ctx.lineTo(X(x),Z(z));
    ctx.stroke();
  }
  for (const k of ['path', 'steps', 'road']) {
    ctx.lineCap=k==='steps'?'butt':'round';
    ctx.strokeStyle = mask ? '#fff' : palette[k];
    for (const p of data.paths) if (p.k === k&&!p.cross) {
      if(p.id===45343837)continue; // Dey has two side approaches, paved below.
      ctx.strokeStyle=mask?'#fff':p.surface==='concrete'?'#bdbbb3':p.surface==='asphalt'?palette.road:
        ['fine_gravel','gravel','pebblestone','compacted'].includes(p.surface)?'#c4bbaa':
        ['unpaved','dirt','ground'].includes(p.surface)?'#a39a7f':
        ['bricks','brick','paving_stones'].includes(p.surface)?palette.path:palette[k];
      const pts = toPts(p.p);
      ctx.lineWidth = (roadWidth(p) + (mask ? 2 : 0)) * s;
      ctx.beginPath(); ctx.moveTo(X(pts[0][0]), Z(pts[0][1]));
      for (const q of pts) ctx.lineTo(X(q[0]), Z(q[1]));
      ctx.stroke();
    }
  }
  if(!mask)for(const way of data.paths)if(way.stripes){
    ctx.save();ctx.lineCap='butt';ctx.lineWidth=.14*s;
    ctx.strokeStyle='#e8d18e';ctx.beginPath();
    for(const r of way.stripes){
      ctx.moveTo(X(r[0]),Z(r[1]));
      for(let i=2;i<r.length;i+=2)ctx.lineTo(X(r[i]),Z(r[i+1]));
    }
    if(way.name&&/Franklin Street|South Road|Manning Drive|Columbia Street/.test(way.name)){
      ctx.lineWidth=.4*s;ctx.stroke();ctx.strokeStyle=palette.road;ctx.lineWidth=.113*s;
    }else ctx.setLineDash([3*s,4*s]);
    ctx.stroke();ctx.restore();
  }
  // The brick apron continues to Lenoir, the Union and Student Stores.
  ctx.save();ctx.translate(X(-548.4),Z(929.8));ctx.rotate(-.44);
  ctx.fillStyle=mask?'white':'#c18770';ctx.fillRect(-24*s,-22*s,58*s,39*s);ctx.restore();
  ctx.save();ctx.translate(X(-217.3),Z(553.2));ctx.rotate(-.2054);
  ctx.fillStyle=mask?'white':'#c9bba0';ctx.beginPath();
  ctx.ellipse(0,-2.34*s,9.15*s,10.89*s,0,0,Math.PI*2);ctx.fill();ctx.restore();
  // The brick terrace covers the gap from the Pit to Lenoir's doors and patio.
  ctx.fillStyle=mask?'white':'#c18770';
  for(const [x,z,angle,width,length] of [[-549.6,906,-.442,34.5,17.4],[-535,854,-.44,13,15],[-315.9,945,-.22,13,12],[-334.8,1377.5,.425,14,12],[-675,486,-.44,11,4]]){
    ctx.save();ctx.translate(X(x),Z(z));ctx.rotate(angle);
    ctx.fillRect(-width*s/2,-length*s/2,width*s,length*s);ctx.restore();
  }
  ctx.save();ctx.translate(X(0),Z(0));ctx.scale(s,s);
  ctx.save();ctx.translate(-483.45,1276.8);ctx.rotate(.435);
  ctx.fillStyle=mask?'#fff':'#777b7b';ctx.fillRect(-114.44,-45.6,10.43,91.2);ctx.restore();
  ctx.fillStyle=mask?'#fff':'#be7d66';
  // Polk Place's lower apron and the entrances at Cameron and Wilson.
  for(const [x,z,yaw,rects] of [
    [-775.4,736.15,.424832163,[[-20,20.89,39,16.11],[-6.7,37,14,5],[-1.1,41,3.6,38],[-20,37,3.4,4]]],
    [-627,861.9,.43,[[-3.85,-3.45,7.7,6.9]]],
    [-721.95,947.1,2.02386232,[[-7.24,3.94,2.78,2.06],[4.46,3.94,2.78,2.06]]],
    [-817.6,899.45,2.017,[[-8.48,3.88,16.96,2.14]]],
    [-624.7,644.45,.448391323,[[-35,-.63,69,5.71]]],
    [-858.5,1298.95,-1.786,[[-2.25,-1,4.5,25]]],
    // Brick from Lenoir to Davis, continuing along the sawtooth south wall.
    [-485.55,833.65,.442,[[-72.1,-3.55,29,36],[-70,30,29,16],[-54,27.5,108,17.6],[-46,44,65,5]]],
    [-509.5,902.8,.443,[[-49,-15,51,53],[-8,34,59,12.98],[-12,59.43,57,7.92],[-3.6,63.7,9.7,9.1]]],
    [-1050.4,1622,-.396,[[-7.9,-24.8,10.43,27.92],[-3.77,.59,7.89,49.9],[-3.3,50,4.2,9.73]]],
    [-1026.6,1550.4,-.374,[[-3.44,-50.45,6.26,55.4],[-2.48,4.5,4.87,46.83]]],
    [-1030.1,1359.7,-.365,[[-17.83,-2.28,15.07,4.68]]],
    [-767.2,1213.35,.0465,[[-.65,-39.91,37.38,81.2]]],
    [-325.54,901.4,-2.9141,[[-25.4,6.78,17.4,5.39]]],
    [-385.34,739.42,-1.1285,[[48.4,-8.29,6.5,4.84]]],
    [-638.65,871.5,.437,[[-2,-.93,4,3.18]]],
    [-669.7,966,.4224,[[-11,-8.5,22,9]]]
  ]){
    ctx.save();ctx.translate(x,z);ctx.rotate(-yaw);
    for(const q of rects)ctx.fillRect(...q);
    ctx.restore();
  }
  // The medical campus has broad concrete drop-offs under its canopies.
  ctx.fillStyle=mask?'#fff':'#c9c5ba';
  ctx.save();ctx.translate(4.98,1085.03);ctx.rotate(-.233);
  ctx.fillRect(28.1,11.94,6.71,63.41);
  ctx.fillRect(10.45,5.82,11.05,6.78);ctx.restore();
  ctx.save();ctx.translate(-15,941);ctx.rotate(-.2365);
  ctx.fillRect(-14.42,17,28.16,37.77);ctx.restore();
  for(const pts of [
    [[-190,2128],[-175,2116],[-155,2142],[-165,2157]],
    [[-103,2143],[-78,2120],[-58,2142],[-78,2165]],
    [[-367,1697],[-335,1687],[-331,1698],[-357,1709]],
    [[-449,1789],[-398,1767],[-393,1778],[-446,1800]],
    [[-779,1545],[-757,1545],[-704,1562],[-663,1551],[-645,1562],[-636,1581],[-665,1575],[-700,1590],[-736,1577],[-777,1574]],
    [[-685,1586],[-667,1581],[-677,1601],[-689,1605]],
    [[-652,1664],[-623,1662],[-622,1680],[-654,1681]],
    [[-789,1586],[-775,1582],[-765,1605],[-781,1608]],
    [[-389,1945],[-370,1980],[-379,1988],[-398,1947]],
    [[-863,1390],[-837,1397],[-840,1406],[-865,1403]]
  ]){
    ctx.beginPath();for(const p of pts)ctx.lineTo(...p);ctx.fill();
  }
  // Paint over the concrete drop-offs as well as the road. Custom streets
  // below have their own curbs, lane widths and matching crosswalks.
  if(!mask)for(const way of data.crossings?[...data.paths,...data.crossings]:data.paths){
    const {w,cross,skew}=way;
    if(!cross||cross==='none')continue;
    const width=stripeWidth(w);
    for(const [x,z,u,v] of way.marks||[way.p]){
      const run=Math.hypot(u-x,v-z),n=Math.max(2,Math.round(run/1.07));
      if(run<1.3)continue;
      ctx.save();ctx.translate(x,z);ctx.rotate(Math.atan2(v-z,u-x));
      if(skew)ctx.transform(1,0,skew,1,0,0);
      ctx.fillStyle='#e7e6d9';
      if(cross==='lines')for(const side of [-1,1])ctx.fillRect(.16,side*width/2-.08,run-.32,.16);
      else for(let i=0;i<n;i++)ctx.fillRect((i+.24)*run/n,-width/2,.51*run/n,width);
      ctx.restore();
    }
  }
  paintRams(ctx,mask);
  paintDowntown(ctx,mask);
  paintMorehead(ctx,mask);
  ctx.restore();
  if(mask)return;
  for(const a of data.areas)if(a.bays)for(const {x,z,yaw,occupied} of a.bays){
    if(X(x)<-5*s||X(x)>ctx.canvas.width+5*s||Z(z)<-5*s||Z(z)>ctx.canvas.height+5*s)continue;
    ctx.save();ctx.translate(X(x),Z(z));ctx.rotate(-yaw);ctx.scale(s,s);
    ctx.fillStyle='#dbdbce';ctx.fillRect(-1.41,-2.4,.11,4.8);ctx.fillRect(1.30,-2.4,.11,4.8);
    if(occupied){
      ctx.fillStyle='#22283248';
      for(const pad of [.35,.15,0,-.15])ctx.fillRect(-.98-pad,-2-pad,1.96+pad*2,4+pad*2);
    }
    ctx.restore();
  }
  // The camera patch stores contact shading in alpha. Keeping the surface
  // colour intact lets the terrain identify brick and turf in shaded areas.
  if(!data.walls)return;
  ctx.save();ctx.globalCompositeOperation='destination-out';
  ctx.beginPath();
  for(const p of data.walls)ring(toPts(p));
  ctx.strokeStyle='black';
  for(const [width,opacity] of [[3.1,.072],[1.75,.11],[.86,.14],[.43,.19],[.19,.26]]){
    ctx.lineWidth=width*s;ctx.globalAlpha=opacity;ctx.stroke();
  }
  ctx.globalAlpha=1;
  for(const [u,v,r] of data.trunks){
    const x=X(u),z=Z(v),radius=1.21*s*r;
    if(x<-radius||z<-radius||x>ctx.canvas.width+radius||z>ctx.canvas.height+radius)continue;
    const shade=ctx.createRadialGradient(x,z,.21*s*r,x,z,radius);
    shade.addColorStop(0,'#000b');shade.addColorStop(.33,'#0004');shade.addColorStop(1,'#0000');
    ctx.fillStyle=shade;ctx.fillRect(x-radius,z-radius,radius*2,radius*2);
  }
  ctx.restore();
}

export function paintGround(data, field, renderer, roads) {
  data.crossings=roads.crossings;
  for(const p of data.paths)if(p.k==='road'&&p.w>=7&&!p.aisle&&!p.oneway)p.stripes=roads.markings(p);
  const s = Math.min(2, 4096 / Math.max(field.W, field.D)); // pixels per metre
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(field.W * s); canvas.height = Math.ceil(field.D * s);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = palette.ground; ctx.fillRect(0, 0, canvas.width, canvas.height);
  paint(ctx, data, field, s, false);
  // variation: big soft patches, then small dabs, both faint so the palette still reads
  const r = rng(1);
  for (let i = 0; i < canvas.width * canvas.height / 9000; i++) {
    const x = r() * canvas.width, y = r() * canvas.height, rad = (8 + r() * 30) * s;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, r() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,240,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < canvas.width * canvas.height / 120; i++) {
    ctx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.035)';
    ctx.fillRect(r() * canvas.width, r() * canvas.height, 1 + r() * 2 * s, 1 + r() * 2 * s);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  // tree mask, 1 px per metre
  const m = document.createElement('canvas');
  m.width = Math.ceil(field.W); m.height = Math.ceil(field.D);
  const mc = m.getContext('2d', { willReadFrequently: true });
  paint(mc, data, field, 1, true);
  const px = mc.getImageData(0, 0, m.width, m.height).data;
  const blocked = (x, z) => {
    const i = Math.floor(x - field.x0), j = Math.floor(z - field.z0);
    return i < 0 || j < 0 || i >= m.width || j >= m.height || px[(j * m.width + i) * 4] > 127;
  };
  return { texture: tex, blocked };
}
