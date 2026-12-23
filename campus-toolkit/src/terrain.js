// terrain.js: the ground mesh and heightAt(x, z), which must agree exactly.
//
// A fine grid over campus meets the coarser outskirts on shared edges. Both
// meshes and the sampler use the same diagonal through each grid square.
import * as THREE from 'three';
import { polkGrade } from './landmarks/polkTerrace.js';
import { U, LIGHT, FOG, palette } from './look.js';

// Refine uneven footways, steps, walls and bridge approaches. On a
// boundary with an unsplit cell, keep its straight edge.
function refine(core,{ids,n,cm}){
  const binary=atob(cm),cells=new Map(),w=n+1;
  let offset=0;
  for(const id of ids){
    const h=new Float32Array(w*w);
    for(let k=0;k<h.length;k++,offset+=2){
      const v=(binary.charCodeAt(offset)|(binary.charCodeAt(offset+1)<<8))<<16>>16;
      const x=core.x0+(id%core.nx+k%w/n)*core.cx;
      const z=core.z0+(Math.floor(id/core.nx)+Math.floor(k/w)/n)*core.cz;
      h[k]=polkGrade(x,z,v*.01,true)??v*.01;
    }
    cells.set(id,{h,nx:w,nz:w});
  }
  for(const [id,{h}] of cells){
    for(const [neighbor,a,stride,i,j] of [[id-1,0,w,id,id+core.nx],[id+1,n,w,id+1,id+1+core.nx],
      [id-core.nx,0,1,id,id+1],[id+core.nx,n*w,1,id+core.nx,id+core.nx+1]]){
      if(cells.has(neighbor))continue;
      for(let k=0;k<=n;k++)h[a+stride*k]=core.h[i]+(core.h[j]-core.h[i])*k/n;
    }
  }
  core.cells=cells;
  core.subdivision=n;
}

export function makeHeightField(t) {
  const { x0, z0, dx, dz, nx, nz, h } = t;
  const sx=nx-1,sz=nz-1,W=sx*dx,D=sz*dz;
  function sample(c,F,G){
    const x=Math.max(0,Math.min(c.nx-1,F)),z=Math.max(0,Math.min(c.nz-1,G));
    const i=Math.min(x|0,c.nx-2),j=Math.min(z|0,c.nz-2),k=j*c.nx+i,u=x-i,v=z-j;
    const tile=c.cells?.get(k);
    if(tile)return sample(tile,(tile.nx-1)*u,(tile.nz-1)*v);
    const a=c.h[k],b=c.h[k+1],d=c.h[k+c.nx],e=c.h[k+c.nx+1];
    return u+v<=1?a+(b-a)*u+(d-a)*v:e+(d-e)*(1-u)+(b-e)*(1-v);
  }
  const grid=(x,z)=>sample(t,(x-x0)/dx,(z-z0)/dz);
  let core;
  if(t.core){
    const {x,z,nx:n,nz:m,cm,step}=t.core;
    const binary=atob(cm),fine=new Float32Array(n*m);
    for(let j=0,k=0;j<m;j++)for(let i=0;i<n;i++,k++){
      const v=(binary.charCodeAt(2*k)|(binary.charCodeAt(2*k+1)<<8))<<16>>16;
      fine[k]=i&&j&&i<n-1&&j<m-1?v*.01:sample(t,x+i/step,z+j/step);
    }
    core={x0:x0+x*dx,z0:z0+z*dz,cx:dx/step,cz:dz/step,nx:n,nz:m,h:fine,
          left:x,right:x+(n-1)/step,top:z,bottom:z+(m-1)/step};
  }
  if(core)for(let j=0;j<core.nz;j++){
    const z=core.z0+j*core.cz;
    if(z<732||z>798)continue;
    for(let i=0;i<core.nx;i++){
      const x=core.x0+i*core.cx,k=j*core.nx+i;
      core.h[k]=polkGrade(x,z,core.h[k],true)??core.h[k];
    }
  }
  if(t.core?.detail)refine(core,t.core.detail);
  function heightAt(x,z){
    const i=(x-x0)/dx,j=(z-z0)/dz;
    if(core&&i>=core.left&&j>=core.top&&i<=core.right&&j<=core.bottom)
      return sample(core,(x-core.x0)/core.cx,(z-core.z0)/core.cz);
    return sample(t,i,j);
  }
  // The Pit has five courses of seating below the surrounding walk.
  function grade(x,z){
    const u=x+548.4,v=z-929.8;
    const edge=Math.min(21.8-Math.abs(.9048*u-.4258*v+.58),10.6-Math.abs(.4258*u+.9048*v));
    const y=heightAt(x,z);
    if(x>-800&&x< -725&&z>736&&z<798)return polkGrade(x,z,y)??y;
    return y-.158*Math.max(0,Math.min(5,Math.ceil(edge/.43)));
  }
  return { heightAt:grade, baseHeight:heightAt, grid, core, x0, z0, W, D, sx, sz, cx:dx, cz:dz };
}

// The terrain mesh, textured with the painted ground canvas (ground.js) in world space, plus an apron out to the
// horizon so the edge of the data never shows as a cliff against the sky.
export function buildTerrain(field, groundTex) {
  const { grid, x0, z0, W, D, sx, sz, cx, cz, core } = field;
  const pos = [], idx = [];
  for (let j = 0; j <= sz; j++) for (let i = 0; i <= sx; i++) {
    const x = x0 + i * cx, z = z0 + j * cz;
    pos.push(x, grid(x, z), z);
  }
  const row = sx + 1;
  for (let j = 0; j < sz; j++) for (let i = 0; i < sx; i++) {
    if(core&&i>=core.left&&i<core.right&&j>=core.top&&j<core.bottom)continue;
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
    idx.push(a, c, b, c, d, b); // diagonal c-b: heightAt() splits the same way
  }
  // apron: every border vertex is pushed 8 km straight out at its own height, so the ground runs on to the horizon
  // with no seam or gap (outside the data it takes the plain ground colour)
  const ring = [];
  for (let i = 0; i <= sx; i++) ring.push(i);
  for (let j = 1; j <= sz; j++) ring.push(j * row + sx);
  for (let i = sx - 1; i >= 0; i--) ring.push(sz * row + i);
  for (let j = sz - 1; j >= 1; j--) ring.push(j * row);
  const base = pos.length / 3, mx = x0 + W / 2, mz = z0 + D / 2;
  ring.forEach(v => {
    const x = pos[v * 3], z = pos[v * 3 + 2];
    const ox = Math.abs(x - mx) > W / 2 - 0.01 ? Math.sign(x - mx) : 0, oz = Math.abs(z - mz) > D / 2 - 0.01 ? Math.sign(z - mz) : 0;
    pos.push(x + ox * 8000, pos[v * 3 + 1], z + oz * 8000);
  });
  ring.forEach((v, k) => { const w = ring[(k + 1) % ring.length], s0 = base + k, s1 = base + (k + 1) % ring.length; idx.push(v, w, s0, w, s1, s0); });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U, uMap: { value: groundTex }, uRect: { value: new THREE.Vector4(x0, z0, W, D) }, uEdge: { value: new THREE.Color(palette.ground) } },
    vertexShader: /* glsl */`
      varying vec3 vWorld, vN;
      void main() { vWorld = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform sampler2D uGrass,uPavers,uPaversNormal,uConcrete,uAsphalt;
      uniform vec4 uCar; uniform float uSeason; uniform sampler2D uMap,uClose; uniform vec2 uPatch; uniform vec3 uFeet; uniform vec4 uRect; uniform vec3 uEdge;
      varying vec3 vWorld, vN;
      void main() {
        vec2 uv = (vWorld.xz - uRect.xy) / uRect.zw;
        bool off = any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)));
        vec3 albedo = off ? uEdge : texture2D(uMap, vec2(uv.x, 1.0 - uv.y)).rgb;
        vec2 p=vWorld.xz;
        #ifndef PIT
        vec2 pit=mat2(.9048,.4258,-.4258,.9048)*(p-vec2(-548.4,929.8));
        if(abs(pit.x+.58)<21.8&&abs(pit.y)<10.6)discard;
        vec2 terrace=mat2(.911107923,.41216787,-.41216787,.911107923)*(p-vec2(-775.4,736.15));
        if(terrace.x>=-20.&&terrace.x<=19.&&terrace.y>=20.89&&terrace.y<=37.)discard;
        // Amber Alley descends through the block below Franklin's sidewalk.
        vec2 alley=mat2(.90381925,.42791443,-.42791443,.90381925)*(p-vec2(-1197.6,592.));
        if(alley.x>192.19&&alley.x<196.21&&alley.y<-15.44&&alley.y> -45.81)discard;
        vec2 lab=mat2(.998919,.046483,-.046483,.998919)*(p-vec2(-767.2,1213.35));
        if(lab.x>-13.05&&lab.x< -4.64&&abs(lab.y-9.65)<2.6)discard;
        #endif
        vec2 detail=p-uPatch;
        float fade=smoothstep(34.,47.,max(abs(detail.x),abs(detail.y)));
        vec4 localMap=texture2D(uClose,.5+detail*vec2(1.,-1.)/96.);
        albedo=mix(localMap.rgb,albedo,fade);
        #ifdef CONCRETE
        albedo=vec3(.502,.484,.446);
        #endif
        vec3 n=normalize(vN);
        // The green bike lanes on Franklin are bluer than the planted areas.
        float turf=smoothstep(.01,.065,albedo.g-albedo.r)*smoothstep(.108,.144,albedo.g-albedo.b);
        float brick=smoothstep(.045,.155,albedo.r-albedo.g)*(1.-smoothstep(.36,.5,albedo.g));
        float variability=fleck(p*.17)*.58+fleck(p*.83)*.42;
        if(turf>.001){
          // A short grass scan supplies blades and thatch. Rotating the second
          // scale keeps the pattern from repeating across open quadrangles.
          vec3 grass=texture2D(uGrass,p/1.62).rgb;
          vec3 thatch=texture2D(uGrass,mat2(.8,.6,-.6,.8)*p/3.45).rgb;
          grass=mix(grass,thatch,.29)*vec3(.91,1.15,1.25)*(.67+.71*variability);
          grass*=.79+.33*smoothstep(.15,.57,albedo.g);
          if (uSeason>2.5) grass=mix(grass*vec3(1.4,1.,1.),vec3(.46,.425,.29),.34);
          else if(uSeason>1.5)grass*=vec3(1.37,.9,.93);
          else if(uSeason<.5)grass*=vec3(.83,1.12,1.22);
          albedo=mix(albedo,grass,turf);
        }
        vec2 path=mat2(.905,.425,-.425,.905)*p;
        if(brick>.001){
          // Running bond on paths, with the same scale on step risers.
          vec2 uv=vec2(path.x,-path.y)/vec2(1.86,2.84);
          if(abs(n.y)<.52)uv=vec2(dot(p,vec2(n.z,-n.x)),vWorld.y)/vec2(1.86,2.84);
          vec3 clay=texture2D(uPavers,uv).rgb;
          vec2 relief=texture2D(uPaversNormal,uv).xy*2.-1.;
          vec2 course=uv*vec2(9.,28.);
          course.x+=.5*mod(floor(course.y),2.);
          float tone=fleck(floor(course)+.5);
          float near=1.-smoothstep(10.,27.,distance(cameraPosition,vWorld));
          clay*=vec3(1.69,1.99,2.28)*(.8+.41*variability);
          clay*=1.+near*(tone-.5)*.43;
          clay=mix(clay,vec3(.056,.041,.037),near*.72*(1.-smoothstep(.017,.125,tone)));
          albedo=mix(albedo,clay,brick);
          n=normalize(n+vec3(relief.x,0.,-relief.y)*(.68*brick));
        }
        if(turf<.07&&brick<.07){
          float grey=max(abs(albedo.r-albedo.g),abs(albedo.g-albedo.b));
          if(grey<.16){
            if(albedo.g<.31){
              vec3 grit=texture2D(uAsphalt,p/3.1).rgb;
              albedo*=grit*vec3(10.1,10.2,10.5)*(.73+.53*variability);
            }else{
              // A filtered stripe edge can sample the same grey as a slab.
              // Keep the concrete relief out of the bright road paint.
              float paint=smoothstep(.51,.64,albedo.g);
              vec3 cement=texture2D(uConcrete,path/2.64).rgb;
              albedo=mix(min(albedo,vec3(.5))*cement*vec3(1.78,1.87,2.47)*(.86+.29*variability),
                vec3(.79,.78,.69),paint);
            }
          }
        }
        albedo*=mix(localMap.a,1.,fade)*(.938+.126*fleck(p*75.));
        vec2 v=p-uCar.xy;
        vec2 area=abs(mat2(uCar.w,uCar.z,-uCar.z,uCar.w)*v);
        float chassis=length(max(area-vec2(.82,1.78),0.));
        albedo*=.36+.64*smoothstep(.0,.62,chassis);
        vec2 foot=p-uFeet.xz;
        albedo*=1.-.6*exp(-dot(foot,foot)*5.);
        vec2 shadow=foot+normalize(uSunDir.xz)*clamp(-dot(foot,normalize(uSunDir.xz)),0.,1.65);
        albedo*=1.-.48*exp(-dot(shadow,shadow)*14.);
        gl_FragColor = vec4(fog(twoTone(albedo, n, 1.0), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  const group = new THREE.Group();
  group.add(mesh);
  // Distant blocks share the near mesh's positions and normals but draw far
  // fewer triangles. Keep every perimeter vertex so adjacent blocks meet.
  const blocks=[],decks=[];
  const size=72;
  if(core)for(let j=0;j<core.nz-1;j+=size)for(let i=0;i<core.nx-1;i+=size){
    const n=Math.min(size,core.nx-1-i),m=Math.min(size,core.nz-1-j),points=[],faces=[],far=[];
    for(let v=0;v<=m;v++)for(let u=0;u<=n;u++){
      const x=core.x0+(i+u)*core.cx,z=core.z0+(j+v)*core.cz;
      points.push(x,core.h[(j+v)*core.nx+i+u],z);
      const a=v*(n+1)+u,b=a+n+1;
      if(u<n&&v<m&&!core.cells?.has((j+v)*core.nx+i+u))faces.push(a,b,a+1,b,b+1,a+1);
    }
    const extra=new Map();
    if(core.cells)for(let v=j;v<j+m;v++)for(let u=i;u<i+n;u++){
      const patch=core.cells.get(v*core.nx+u);
      if(!patch)continue;
      const w=patch.nx,step=w-1,ids=[];
      for(let r=0;r<w;r++)for(let q=0;q<w;q++){
        const x=(u-i)*step+q,z=(v-j)*step+r;
        if(x%step===0&&z%step===0){ids.push(z/step*(n+1)+x/step);continue}
        const key=z*(n*step+1)+x;
        if(!extra.has(key)){
          extra.set(key,points.length/3);
          points.push(core.x0+(i+x/step)*core.cx,patch.h[r*w+q],core.z0+(j+z/step)*core.cz);
        }
        ids.push(extra.get(key));
      }
      for(let r=0;r<step;r++)for(let q=0;q<step;q++){
        const a=r*w+q,b=a+w;
        faces.push(ids[a],ids[b],ids[a+1],ids[b],ids[b+1],ids[a+1]);
      }
    }
    const stride=n+1,step=core.subdivision||1,wide=n*step+1;
    // Reuse the fine vertices on perimeter edges. Otherwise a coarse
    // tile can open a crack next to a detailed hillside as the camera moves.
    function borderFan(mid,start,d){
      let prev=start;
      const delta=Math.abs(d)===1?d:Math.sign(d)*wide;
      let key=(Math.floor(start/stride)*wide+start%stride)*step;
      for(let s=1;s<=6*step;s++){
        key+=delta;
        const next=s%step?extra.get(key):start+d*s/step;
        if(next===undefined)continue;
        far.push(mid,prev,next);
        prev=next;
      }
    }
    for(let v=0;v<m;v+=6)for(let u=0;u<n;u+=6){
      const a=v*stride+u,b=a+6*stride;
      if(v&&u&&u+6<n&&v+6<m){far.push(a,b,a+6,b,b+6,a+6);continue}
      const mid=a+3*(stride+1);
      for(const [k,d,border] of [[a,stride,!u],[b,1,v+6===m],[b+6,-stride,u+6===n],[a+6,-1,!v]]){
        if(border)borderFan(mid,k,d);
        else far.push(mid,k,k+6*d);
      }
    }
    const tile=new THREE.BufferGeometry();
    tile.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    tile.setIndex(faces);tile.computeVertexNormals();
    const coarse=new THREE.BufferGeometry();
    coarse.setAttribute('position',tile.attributes.position);
    coarse.setAttribute('normal',tile.attributes.normal);
    coarse.setIndex(far);
    const block=new THREE.Mesh(tile,mat);
    group.add(block);
    blocks.push({block,tile,coarse,x:core.x0+(i+n/2)*core.cx,z:core.z0+(j+m/2)*core.cz});
  }
  group.update=({x,z},mobile)=>{
    for(const b of blocks)b.block.geometry=(b.x-x)**2+(b.z-z)**2<(mobile?275:370)**2?b.tile:b.coarse;
    for(const deck of decks){
      const {center,radius}=deck.geometry.boundingSphere;
      deck.visible=(center.x-x)**2+(center.z-z)**2<(radius+214)**2;
    }
  };
  const vertices=[],indices=[];
  function vertex(u,v,step){
    const x=-548.4+.9048*(u-.58)+.4258*v,z=929.8-.4258*(u-.58)+.9048*v;
    vertices.push(x,field.baseHeight(x,z)-.158*step,z);
    return vertices.length/3-1;
  }
  function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
  // Walkable treads follow the same height samples as the player.
  const xs=[0],zs=[0];
  for(let i=1;i<=16;i++)xs.push(i*19.65/16);
  for(let i=1;i<=6;i++)zs.push(i*8.45/6);
  for(let i=4;i>=0;i--){xs.push(21.8-.43*i);zs.push(10.6-.43*i)}
  for(const l of [xs,zs])l.unshift(...l.slice(1).map(x=>-x).reverse());
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
    const x=xs[i-1],z=zs[j-1],u=xs[i],v=zs[j];
    const step=Math.min(i,xs.length-i,j,zs.length-j,5);
    const corners=[[x,z],[x,v],[u,v],[u,z]];
    const ids=corners.map(([a,b])=>vertex(a,b,step));
    quad(...ids);
    for(let k=0;k<4;k++){
      const [x1,z1]=corners[k],[x2,z2]=corners[(k+1)%4];
      const edge=Math.min(21.8-Math.abs((x1+x2)/2),10.6-Math.abs((z1+z2)/2));
      if(Math.abs(edge-(step-1)*.43)<.001)
        quad(ids[k],vertex(x1,z1,step-1),vertex(x2,z2,step-1),ids[(k+1)%4]);
    }
  }
  const pitGeometry=new THREE.BufferGeometry();
  pitGeometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  pitGeometry.setIndex(indices);pitGeometry.computeVertexNormals();
  const paving=new THREE.ShaderMaterial({uniforms:mat.uniforms,vertexShader:mat.vertexShader,fragmentShader:mat.fragmentShader,defines:{PIT:1},side:THREE.DoubleSide});
  group.add(new THREE.Mesh(pitGeometry,paving));
  if(field.tops){
    const slab=new THREE.ShaderMaterial({uniforms:mat.uniforms,vertexShader:mat.vertexShader,fragmentShader:mat.fragmentShader,defines:{PIT:1,CONCRETE:1},side:THREE.DoubleSide});
    for(const {concrete,points} of field.tops.values()){
      const raised=new THREE.BufferGeometry();
      raised.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      raised.computeVertexNormals();raised.computeBoundingSphere();
      const deck=new THREE.Mesh(raised,concrete?slab:paving);
      group.add(deck);decks.push(deck);
    }
    field.tops.clear();
  }
  return group;
}
