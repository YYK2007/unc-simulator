// buildings.js: every ordinary building, extruded from its OSM footprint.
//
// - Each building stands on a level pad: the median ground height along its outline. Walls start below the lowest
//   ground point so nothing floats on a slope; facade details are measured from the pad so doors and floors line up.
// - Flat roofs get a parapet. roof:shape gabled / hipped / pyramidal get a simple pitched roof over the footprint's
//   minimum-area rectangle (only when the footprint is close to that rectangle; otherwise flat).
// - One merged geometry per 250 m chunk, with shared procedural masonry, glazing and roof materials.
// - Landmark ids (src/landmarks/) are skipped here; they still collide via their footprint.
import * as THREE from 'three';
import { U, LIGHT, FOG, GLASS, palette } from './look.js';
import { toPts, hash, area, Grid } from './geom.js';

const CHUNK = 250;
const SMALL = new Set(['house', 'detached', 'semidetached_house', 'terrace', 'bungalow', 'shed', 'garage', 'hut', 'cabin']);

// Per vertex: position, normal, color, aFac (u along the wall, v above the pad, wall top above the pad, kind),
// aStyle (floor height, window width, bay width, span of whole bays).
// kind 0 = roof, 1 = brick, 2 = trim, 3 = stone, 4 = shop, 5 = painted brick, 6 = siding.
class Batch {
  constructor() { this.P = []; this.N = []; this.C = []; this.F = []; this.S = []; }
  tri(verts, n, col, fac = [], style = NO_STYLE) { // verts: [[x, y, z], [u, v]?]
    for (const [p, uv] of verts) {
      this.P.push(...p); this.N.push(...n); this.C.push(...col);
      this.F.push(uv ? uv[0] : 0, uv ? uv[1] : 0, fac[0] ?? 0, fac[1] ?? 0); this.S.push(...style);
    }
  }
  quad(a, b, c, d, n, col, fac, style) { this.tri([a, b, c, a, c, d], n, col, fac, style); }
  mesh(material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3));
    g.setAttribute('aFac', new THREE.Float32BufferAttribute(this.F, 4));
    g.setAttribute('aStyle', new THREE.Float32BufferAttribute(this.S, 4));
    g.computeBoundingSphere();
    return new THREE.Mesh(g, material);
  }
}
const NO_STYLE = [3.6, 0, 1, 0];
const rgb = (hex, k = 1) => { const c = new THREE.Color(hex); return [c.r * k, c.g * k, c.b * k]; };

// Outward wall normal of edge a->b (outer rings are counter-clockwise in x/z, holes the other way; fetch_campus.py
// orients them), so this points away from the solid for both.
const outward = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [dz / L, 0, -dx / L]; };

// Miter-offset a ring by d metres toward its solid side.
function inset(r, d) {
  return r.map((p, i) => {
    const n1 = outward(r[(i - 1 + r.length) % r.length], p), n2 = outward(p, r[(i + 1) % r.length]);
    let mx = n1[0] + n2[0], mz = n1[2] + n2[2]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const k = d / Math.max(0.5, mx * n1[0] + mz * n1[2]);
    return [p[0] - mx * k, p[1] - mz * k];
  });
}

// Walls of one ring from y0 to y1. Window bays are centred on each wall, so corners never cut a window in half.
function walls(B, r, y0, y1, base, top, col, kind, style) {
  const bay = style[2];
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.05) continue;
    const retail = kind === 4 && Math.abs(outward(a,b)[2]) > 0.68;
    const count = Math.max(0, Math.floor((L - (retail ? 0.25 : 1)) / bay));
    const o = (L - count * bay) / 2, st = [style[0], style[1], bay, count * bay];
    const v0 = y0 - base, v1 = y1 - base;
    B.quad([[a[0], y0, a[1]], [-o, v0]], [[b[0], y0, b[1]], [L - o, v0]], [[b[0], y1, b[1]], [L - o, v1]], [[a[0], y1, a[1]], [-o, v1]],
      outward(a, b), col, [top, kind === 4 && !retail ? 1 : kind], st);
    // Real projecting canvas on street-facing shop bays, split at door groups.
    if (retail && top > 3.8 && count > 0) {
      const [nx,,nz] = outward(a,b);
      const pt = (u,y,d) => [[a[0]-nz*u+nx*d,base+y,a[1]+nx*u+nz*d]];
      const fabric = [rgb('#2e5449'),rgb('#8c3640'),rgb('#275377'),rgb('#d6ad67')];
      for (let k=0;k<count;k+=3) {
        const l=o+k*bay+0.08, r=o+Math.min(k+3,count)*bay-0.08;
        const tint = fabric[Math.floor(hash(a[0]+':'+k)*fabric.length)];
        B.quad(pt(l,3.44,0),pt(r,3.44,0),pt(r,2.81,1.58),pt(l,2.81,1.58),[nx*0.37,0.93,nz*0.37],tint,[0,2]);
        B.quad(pt(l,2.81,1.58),pt(r,2.81,1.58),pt(r,2.53,1.58),pt(l,2.53,1.58),[nx,0,nz],tint,[0,2]);
      }
    }
  }
}

function cap(B, rings, y, col) {
  const V = THREE.Vector2, contour = rings[0].map(p => new V(p[0], p[1])), holes = rings.slice(1).map(r => r.map(p => new V(p[0], p[1])));
  const all = [contour, ...holes].flat();
  for (const f of THREE.ShapeUtils.triangulateShape(contour, holes)) B.tri(f.map(i => [[all[i].x, y, all[i].y]]), [0, 1, 0], col);
}

// Minimum-area rectangle over the convex hull edges: [cx, cz, ux, uz (long axis), L, W].
function obb(r) {
  let best = null;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.5) continue;
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    let s0 = Infinity, s1 = -Infinity, t0 = Infinity, t1 = -Infinity;
    for (const p of r) { const s = p[0] * ux + p[1] * uz, t = -p[0] * uz + p[1] * ux; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
    if (!best || (s1 - s0) * (t1 - t0) < best.A) best = { A: (s1 - s0) * (t1 - t0), ux, uz, s: (s0 + s1) / 2, t: (t0 + t1) / 2, L: s1 - s0, W: t1 - t0 };
  }
  const { ux, uz, s, t } = best, cx = s * ux - t * uz, cz = s * uz + t * ux;
  return best.L >= best.W ? [cx, cz, ux, uz, best.L, best.W, best.A] : [cx, cz, -uz, ux, best.W, best.L, best.A];
}

// Gabled, hipped or pyramidal roof over the rectangle, ridge along the long axis, 0.4 m overhang.
function pitchedRoof(B, box, shape, eave, rise, wallCol, roofCol, base) {
  const [cx, cz, ux, uz, L0, W0] = box, ov = 0.4, L = L0 / 2 + ov, W = W0 / 2 + ov;
  const at = (s, t, y) => [cx + ux * s - uz * t, eave + y, cz + uz * s + ux * t];
  const half = shape === 'gabled' ? L : shape === 'pyramidal' ? 0 : Math.max(0, L - W);
  const ridge = rise * (W / (W0 / 2)); // the overhang continues the slope down past the eave line
  const yE = rise - ridge;
  const face = (a, b, c, d) => { // planar quad (or triangle when c == d), normal from its corners
    const e1 = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), e2 = new THREE.Vector3(...c).sub(new THREE.Vector3(...a));
    let n = e1.cross(e2).normalize(); if (n.y < 0) n.negate();
    B.tri([[a], [b], [c]], n.toArray(), roofCol);
    if (c !== d) B.tri([[a], [c], [d]], n.toArray(), roofCol);
  };
  const r0 = at(-half, 0, rise), r1 = at(half, 0, rise);
  face(at(-L, -W, yE), at(L, -W, yE), r1, r0);
  face(at(L, W, yE), at(-L, W, yE), r0, r1);
  if (shape === 'gabled') { // gable end walls, on the wall plane
    for (const sgn of [-1, 1]) {
      const a = at(sgn * L0 / 2, -W0 / 2, 0), b = at(sgn * L0 / 2, W0 / 2, 0), c = at(sgn * L0 / 2, 0, rise);
      B.tri([[a, [0, a[1] - base]], [b, [0, b[1] - base]], [c, [0, c[1] - base]]], [ux * sgn, 0, uz * sgn], wallCol, [0, 2]);
    }
  } else {
    face(at(L, -W, yE), at(L, W, yE), r1, r1);
    face(at(-L, W, yE), at(-L, -W, yE), r0, r0);
  }
}

export function buildBuildings(data, heightAt, skip = new Set()) {
  const chunks = new Map(), grid = new Grid(16), records = [];
  let extruded = 0;
  for (const b of data.buildings) {
    const rings = b.rings.map(toPts), outer = rings[0];
    // level pad: median ground along the outline (sampled every ~4 m)
    const g = [];
    for (let i = 0; i < outer.length; i++) {
      const p = outer[i], q = outer[(i + 1) % outer.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4));
      for (let k = 0; k < n; k++) g.push(heightAt(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n));
    }
    g.sort((x, y) => x - y);
    const base = g[g.length >> 1], foot = g[0] - 0.6, top = base + b.h;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of outer) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    const rec = { id: b.id, name: b.name, doors: b.doors, rings, base, top, h: b.h, box: [x0, z0, x1, z1] };
    if(b.gap)rec.soffit=g.at(-1)+b.gap;
    records.push(rec);
    grid.add(rec, x0, z0, x1, z1);
    if (skip.has(b.id)) continue;
    extruded++;

    const key = `${Math.floor((x0 + x1) / 2 / CHUNK)},${Math.floor((z0 + z1) / 2 / CHUNK)}`;
    if (!chunks.has(key)) chunks.set(key, new Batch());
    const B = chunks.get(key), j = hash(b.id);
    if(b.gap){
      const y=rec.soffit,capY=y+(b.id==='w44344968'?.74:4.06);
      const band=rgb('#cabda9'),glass=rgb('#3f5667');
      cap(B,rings,y,band);
      walls(B,outer,y,y+.44,y,0,band,2,NO_STYLE);
      if(capY-y>1)walls(B,outer,y+.44,capY-.32,y+.44,3.3,glass,3,[3.28,1.71,1.94,0]);
      walls(B,outer,capY-.32,capY,y,0,band,2,NO_STYLE);
      cap(B,rings,capY,rgb('#756d62'));
      rec.top=capY;
      continue;
    }
    const small = SMALL.has(b.kind), old = /^Old (East|West)$/.test(b.name);
    const x=(x0+x1)/2, z=(z0+z1)/2;
    const downtown = x > -2045 && x < -948 && Math.abs(z-592+0.47*(x+1197.6)) < 46;
    const store = b.kind==='retail' || (downtown && !b.kind && b.h<14);
    const stone = /Library|Hospital|Sciences|Medical|Physics|Chemistry|Memorial Hall/.test(b.name);
    const kind = old ? 5 : store ? 4 : stone ? 3 : small && j>0.48 ? 6 : 1;
    const clay = ['#954f40','#a95946','#a35642','#8b4737','#a56450'];
    const paint = old ? '#d2b995' : stone ? '#dcc9ac' : kind===6 ? '#ccced0'
      : store && j<0.24 ? '#dbba88' : clay[Math.floor(j*clay.length)];
    const wall = rgb(paint,0.91+hash(b.id+'shade')*0.18);
    const shape = b.roof || (old ? 'gabled' : small ? 'hipped' : null);
    const box = shape ? obb(outer) : null;
    const pitched = box && rings.length===1 && area(outer)/box[6] > (small ? 0.84 : 0.72);
    const rise = pitched ? Math.min(box[5]*(old ? 0.20 : 0.32), b.h*0.43) : 0;
    const eave = top - (old ? 0.72 : rise), available = eave-base-0.4;
    const levels = old ? 3 : b.lv || Math.max(1,Math.round(available/(small?3:store?4.4:3.75)));
    const fh = Math.min(5,Math.max(2.68,available/levels));
    const ww = small ? 1 : old ? 1.12 : 1.2+hash(b.id+'w')*(stone?1.1:0.45);
    const style = [fh,ww,old ? 3.21 : store ? 2.96 : ww+1.58+hash(b.id+'b')*0.84,0];
    if (pitched) {
      for (const r of rings) walls(B, r, foot, eave, base, eave - base, wall, kind, style);
      pitchedRoof(B, box, shape, eave, rise, wall, rgb(palette.roofPitched,0.78+j*0.4), base);
      if(old) {
        const [mx,mz,ux,uz,L] = box;
        for (const t of [-0.39,-0.14,0.14,0.39]) {
          const chimney = [[-0.6,-0.38],[0.6,-0.38],[0.6,0.38],[-0.6,0.38]].map(([s,d]) =>
            [mx+(t*L+s)*ux-d*uz,mz+(t*L+s)*uz+d*ux]);
          const y=eave+rise+1.7, lip=inset(chimney,-0.09);
          walls(B,chimney,eave,y,base,0,wall,2,NO_STYLE);
          walls(B,lip,y-0.19,y,base,0,rgb('#ae9b85'),2,NO_STYLE);
          cap(B,[lip],y,rgb('#473a36'));
        }
      }
    } else if (area(outer) > 80) { // flat roof with a 0.7 m parapet
      const par = top + 0.7, trim = rgb(palette.trim), ins = rings.map(r => inset(r, 0.3));
      for (const r of rings) walls(B, r, foot, par, base, par - base, wall, kind, style);
      for (const r of ins) walls(B, [...r].reverse(), top, par, base, 0, trim, 2, NO_STYLE); // inner face, facing the roof
      rings.forEach((r, k) => { const s = ins[k]; // parapet top
        for (let i = 0; i < r.length; i++) { const n = (i + 1) % r.length;
          B.quad([[r[i][0], par, r[i][1]]], [[r[n][0], par, r[n][1]]], [[s[n][0], par, s[n][1]]], [[s[i][0], par, s[i][1]]], [0, 1, 0], trim); } });
      cap(B, ins, top, rgb(palette.roof, 0.94 + j * 0.12));
    } else {
      for (const r of rings) walls(B, r, foot, top, base, top - base, wall, kind, style);
      cap(B, rings, top, rgb(palette.roof));
    }
  }

  const material = buildingMaterial(), group = new THREE.Group();
  let triangles = 0;
  for (const B of chunks.values()) { const m = B.mesh(material); triangles += B.P.length / 9; group.add(m); }
  return { group, grid, records, material, stats: { buildings: extruded, chunks: chunks.size, drawCalls: chunks.size, triangles } };
}

// The ONE material for every extruded building. Restyle the facade here (window shapes, bands, glass) or add more
// window types keyed on an extra attribute; keep it a single shared material.
function buildingMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexColors: true,
    uniforms: { ...U, uTrim: { value: new THREE.Color(palette.trim) }, uBase: { value: new THREE.Color(palette.base) }, uGlass: { value: new THREE.Color(palette.glass) } },
    vertexShader: /* glsl */`
      attribute vec4 aFac, aStyle;
      varying vec3 vWorld, vN, vCol; varying vec4 vFac, vStyle;
      void main() {
        vWorld = position; vN = normal; vCol = color; vFac = aFac; vStyle = aStyle;
        gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}${GLASS}
      uniform sampler2D uBrick;
      uniform vec3 uTrim, uBase, uGlass, uSkyMid;
      varying vec3 vWorld, vN, vCol; varying vec4 vFac, vStyle;
      float randCell(vec2 p) {
        vec3 v=fract(floor(p.xyx)*vec3(.1031,.1030,.0973));
        v+=dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      float grain(vec2 p) { return fleck(p)-0.5; }
      float rect(vec2 p, vec2 halfSize, float aa) {
        vec2 d = abs(p)-halfSize;
        return 1.-smoothstep(-aa,aa,max(d.x,d.y));
      }
      // Running bond, with recessed mortar and a darker lower lip on each unit.
      vec3 masonry(vec3 color, vec2 p, vec2 pitch, float px, float contrast) {
        float fade=1.-smoothstep(0.24,0.95,px/pitch.y);
        if(fade<0.001) return color;
        vec2 tile=p/pitch;
        tile.x+=mod(floor(tile.y),2.)*0.5;
        float k=randCell(tile)-0.5;
        vec2 local=(fract(tile)-0.5)*pitch;
        float inside=rect(local,pitch*0.5-0.0048,px);
        vec3 unit=color*(1.+k*contrast);
        unit*=1.-0.24*(1.-smoothstep(0.005,0.014+px,local.y+pitch.y*0.5));
        return mix(color,mix(color*0.54+vec3(0.17,0.146,0.116),unit,inside),fade);
      }
      void main() {
        vec3 n = normalize(vN), col = vCol;
        float u = vFac.x, v = vFac.y, top = vFac.z, kind = vFac.w;
        vec3 view = normalize(cameraPosition-vWorld);
        float px = 0.55*length(fwidth(vWorld))+0.0003;
        vec2 uv=kind<0.5 ? vWorld.xz : vec2(dot(vWorld.xz,vec2(-n.z,n.x)),vWorld.y);
        float grainFine=grain(uv*35.);
        float rain=grain(uv*vec2(1.7,0.18));
        float stain=grain(uv*0.39);
        vec3 glint=vec3(0.);
        if (kind<0.5) {
          // Shingles follow the eave instead of sliding with compass direction.
          if (n.y<0.9999) {
            vec2 across=normalize(n.xz);
            vec2 shingle=vec2(dot(vWorld.xz,vec2(-across.y,across.x)),dot(vWorld.xz,across)/n.y)/vec2(.37,.19);
            shingle.x+=mod(floor(shingle.y),2.)*.5;
            float seam=smoothstep(.01,.09+px,fract(shingle.y));
            col*=mix(1.,(.75+.22*randCell(shingle))*(.67+.42*seam),1.-smoothstep(.04,.16,px));
          } else {
            vec2 strip=abs(fract(uv*.87)-.5);
            col*=1.-.18*smoothstep(.48-px,.5+px,max(strip.x,strip.y))*(1.-smoothstep(.02,.25,px));
          }
          col*=1.+0.28*rain+0.22*stain+0.39*grainFine;
        } else if (abs(kind-2.)>0.1) {
          bool stone=abs(kind-3.)<0.1, shop=abs(kind-4.)<0.1;
          float detail=1.-smoothstep(.13,.5,px);
          float fh=vStyle.x, bay=vStyle.z, span=vStyle.w;
          float fl=floor(v/fh), fy=v-fl*fh, row=floor(u/bay);
          float cx=u-(row+.5)*bay;
          bool displayBay=shop && fl==0.;
          bool door=fl==0. && row==floor(span*.5/bay+0.01) && (span>5. || shop);
          float low=door?0.02:displayBay?0.31:fh*.235;
          float high=displayBay?min(fh*.89,3.22):fh*.804;
          vec2 size=vec2(displayBay?bay*.447:door?.83:vStyle.y*.5,(high-low)*.5);
          vec2 p=vec2(cx,fy-(low+high)*.5);
          vec3 distant=mix(col,uGlass,.23);
          if (kind>5.5) {
            col*=mix(.71,1.,smoothstep(0.,.038+px,mod(v,.185)));
          } else if(!stone&&col.r>col.g*1.58) {
            col*=mix(vec3(.96),texture2D(uBrick,uv/vec2(1.32,1.51)).rgb*vec3(3.16,6.54,10.6),.74);
          } else {
            col=masonry(col,vec2(uv.x,v)+grainFine*.002,stone?vec2(.83,.39):vec2(.213,.072),px,stone?.13:kind>4.5?.19:.54);
          }
          float edge=top-v;
          col*=1.+.16*stain+.21*grainFine+rain*(.1+.32*(1.-smoothstep(0.,1.8,edge)));
          col=mix(col,uBase*(.64+.12*stain+.2*grainFine),1.-smoothstep(.56-px,.56+px,v));
          col*=.63+.37*smoothstep(-.1,1.35,v);
          col*=1.-.31*(1.-smoothstep(.34,.7,edge));
          col=mix(col,uTrim*(.76+.2*rain),1.-smoothstep(.37-px,.37+px,edge));
          col*=1.-.34*rect(vec2(0.,edge-.22),vec2(1.,.035),px);
          if (u>=0. && u<span && fl>=0. && fl*fh+high<top-.24 && detail>0.) {
            float seed=randCell(vec2(row+floor(vStyle.y*100.),fl));
            vec3 frame=shop ? vec3(.065,.057,.045) : uTrim*.83;
            // Recess, surround, sill, drip shadow and capstone.
            col*=1.-.48*rect(p+vec2(.04,.075),size+.16,px+.045);
            col=mix(col,frame*.74,rect(p,size+.105,px));
            col=mix(col,frame,rect(p+vec2(0.,size.y+.08),vec2(size.x+.22,.075),px));
            col=mix(col,uBase,rect(p-vec2(0.,size.y+.108),vec2(size.x+.15,.086),px));
            vec3 refl=reflect(-view,n);
            vec3 pane=glazing(uGlass*(.65+.61*seed),vWorld,n);
            pane+=vec3(.26,.14,.04)*step(.895,seed);
            if(displayBay && !door) {
              // Offset the back wall behind the glass so the light fixtures and displays
              // move against the mullions as the player passes by on the sidewalk.
              vec2 back=p-vec2(dot(view.xz,vec2(-n.z,n.x)),view.y)*1.3/max(.27,dot(view,n));
              vec2 shopUV=vec2(back.x+row*bay,back.y);
              float lamp=length(vec2(fract(shopUV.x*.72)-.5,shopUV.y-.69));
              vec2 display=shopUV*vec2(4.,2.6);
              float wares=randCell(display)*step(-.88,back.y)*step(back.y,.23);
              pane+=vec3(.91,.53,.25)*(.1+.34*wares+.58*exp(-lamp*5.)+1.2*(1.-smoothstep(.05,.11,lamp)));
              pane*=.57+.43*smoothstep(.02,.08,fract(display.y));
            }
            pane*=.58+.42*smoothstep(.0,.18,min(size.x-abs(p.x),size.y-p.y));
            vec2 count=displayBay ? vec2(2.,2.) : stone ? vec2(2.,3.) : vec2(3.,5.);
            vec2 gap=size*2./count;
            vec2 bar=abs(fract((p+size)/gap+.5)-.5)*gap;
            float rails=1.-smoothstep(.013-px,.013+px,min(bar.x,bar.y));
            rails=max(rails,1.-smoothstep(.032-px,.032+px,abs(p.y)));
            if(door) {
              rails=1.-smoothstep(.047-px,.047+px,min(abs(p.x),abs(p.y-size.y*.58)));
              if(abs(kind-5.)<.1) pane=mix(vec3(.086,.035,.02),pane,step(size.y*.58,p.y));
              pane=mix(pane,vec3(.093,.049,.03),1.-smoothstep(.66-px,.66+px,fy));
              pane=mix(pane,vec3(.8,.56,.19),rect(vec2(abs(cx)-.157,fy-1.12),vec2(.026,.22),px));
            }
            float mask=rect(p,size,px);
            col=mix(col,mix(pane,frame,rails),mask);
            glint=uSunTint*(mask*(1.-rails)*detail*2.6*pow(max(dot(refl,uSunDir),0.),140.));
            if(displayBay) col*=.86+.14*smoothstep(2.45,3.64,v);
          }
          col=mix(distant,col,detail);
        }
        gl_FragColor = vec4(fog(twoTone(col, n, 1.0)+glint, vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
