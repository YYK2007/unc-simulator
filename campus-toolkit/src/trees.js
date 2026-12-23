// One draw per species per occupied cell. All levels share the same silhouettes,
// cutout atlas and alpha-tested depth pass, including the branching at the trunk.
import { downtownTrees,franklin } from './downtownRoad.js';
import { frame } from './sitework.js';
import { wallaceFrame } from './landmarks/decks.js';
import { terraceTrees } from './landmarks/dentalBridge.js';
import { plazaTrees } from './landmarks/genomePlaza.js';
import { rams,ramsTrees } from './ramsHead.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, U, LIGHT, FOG } from './look.js';
import { closest, inside, rng, Grid } from './geom.js';

const CELL = 96;
const up = new THREE.Vector3(0, 1, 0);

// Three sprays of leaves and one patch of bark. Draw individual leaves around
// branching stems once, then use the mip chain to keep the canopy stable in motion.
export function foliageAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const c = canvas.getContext('2d'), r = rng(221);
  function line(x, y, u, v, width, value) {
    c.strokeStyle = 'rgb(' + value + ',' + value + ',' + value + ')';
    c.lineWidth = width;
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke();
  }
  for (let tile = 0; tile < 4; tile++) {
    c.save();
    c.translate((tile % 2)*512, (tile >> 1)*512);
    c.beginPath(); c.rect(0,0,512,512); c.clip();
    if (tile === 3) {
      c.fillStyle = '#999'; c.fillRect(0,0,512,512);
      for (let i=0; i<7200; i++) {
        const x = r()*512, y = r()*620-100;
        line(x,y,x+r()*11-6,y+5+r()*100, .8+r()*5, 58+r()*165);
      }
    } else {
      const pine = tile === 2;
      for (let i=0; i<40; i++) {
        const a = i*2.4, rad = Math.sqrt(r())*185;
        const x = 256+Math.cos(a)*rad, y = 255+Math.sin(a)*rad;
        line(256,275,x,y,1.1,41);
        const shade = 60 + (426-y)*.22 + 50*r();
        for (let j=0; j<7; j++) {
          const b = a+r()*4-2, u = x+Math.cos(b)*38, v = y+Math.sin(b)*38;
          line(x,y,u,v,1.8,57);
          if(!pine){
            // Leave sky between the clusters, including in the shadow map.
            for(let k=0;k<4;k++){
              const h=16+23*r(),n=Math.floor(6*r());
              c.save();c.translate(u+38*r()-19,v+38*r()-19);c.rotate(b+1.57+r()*3.4-1.7);
              if(tile===0)c.drawImage(U.uOak.value.image,n%3*256,Math.floor(n/3)*384,256,384,-h*.335,-h,.67*h,h);
              else c.drawImage(U.uTwig.value.image,0,0,326,384,-h*.46,-h,h*.92,h);
              c.restore();
            }
            continue;
          }
          for (let k=0; k<12; k++) {
            const ang = b + r()*3.4-1.7, size = 4+r()*9;
            const px = u+r()*46-23, py = v+r()*46-23;
            const lum = Math.round(shade+r()*74);
            c.fillStyle = 'rgb('+lum+',0,0)';
            c.beginPath(); c.ellipse(px,py,size*1.7,size*.13,ang,0,Math.PI*2); c.fill();
          }
        }
      }
    }
    c.restore();
  }
  const image=c.getImageData(0,0,1024,512),bytes=image.data;
  for(let y=0;y<512;y++)for(let x=0;x<1024;x++){
    const i=(1024*y+x)*4;
    if(!bytes[i+3])continue;
    // Red controls lightness. Group flowers by twig in the green channel.
    bytes[i]=bytes[i+1]*(x<512?.89:1.12)*(.81+(512-y)*.00074);
    bytes[i+1]=Math.sin(x*.044+Math.cos(y*.04))+Math.cos(y*.049)>.44?255:0;
  }
  c.putImageData(image,0,0);
  return new THREE.CanvasTexture(canvas);
}

export function treeMaterial(map) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { ...U, uTree: { value: map }, uTreeSeason: {value: 0} },
    vertexShader: `
      attribute float leaf;
      attribute vec2 wood;
      uniform float uTime;
      varying vec2 vWood;
      uniform int uTreeSeason;
      varying float vBloom;
      varying vec2 vUv;
      varying vec3 vWorld, vNormalTree, vColorTree;
      void main(){
        mat4 m = modelMatrix * instanceMatrix;
        vWorld = (m * vec4(position,1.)).xyz;
        vWood=wood*vec2(length(m[0].xyz),length(m[1].xyz));
        if(leaf>0.){
          float wind=sin(.78*vWorld.x+.6*vWorld.z+uTime*1.44);
          vWorld.xz+=vec2(.031,.018)*wind*leaf;
        }
        vNormalTree = normalize(mat3(m)*normal);
        vUv = uv;
        vColorTree = leaf > 0. ? instanceColor * leaf : vec3(.125,.084,.055);
        vBloom = 0.;
        if (leaf > 0. && uv.y > .5 && uTreeSeason != 0) {
          // Same tree identity at every detail level and on every visit.
          float seed = fract(dot(m[3].xz,vec2(.34783,.71711)));
          if (uTreeSeason == 1) {
            vColorTree = mix(instanceColor,vec3(.41,.66,.10),.42)*leaf;
            if (seed < .32) vBloom = seed < .15 ? 1. : 2.;
          } else if (uTreeSeason == 2) {
            // Gold at the sunlit tips of a copper or scarlet canopy.
            float warm = clamp(seed*1.25 + .32*(leaf-.95),0.,1.);
            vec3 autumn = mix(vec3(.46,.027,.013),vec3(.95,.21,.024),smoothstep(.05,.58,warm));
            autumn = mix(autumn,vec3(.96,.57,.045),smoothstep(.55,1.,warm));
            vColorTree = (seed>.91 ? instanceColor : autumn)*leaf;
          }
        }
        gl_Position = projectionMatrix * viewMatrix * vec4(vWorld,1.);
      }`,
    fragmentShader: `${LIGHT}${FOG}
      uniform sampler2D uTree,uBark;
      varying vec2 vWood;
      uniform int uTreeSeason;
      varying float vBloom;
      varying vec2 vUv;
      varying vec3 vWorld, vNormalTree, vColorTree;
      void main(){
        vec4 texel = texture2D(uTree,vUv);
        if (texel.a < .34) discard;
        float tone = texel.r;
        vec3 col = vColorTree * tone * (.72 + tone);
        vec3 n = normalize(vNormalTree);
        if(vUv.x>.5&&vUv.y<.5){
          vec3 bark=texture2D(uBark,vWood).rgb;
          col=bark*vec3(.46,.41,.43)*(.78+.46*fleck(vWorld.xz*6.));
        }else{
          float transmission=pow(max(0.,dot(normalize(vWorld-cameraPosition),uSunDir)),5.);
          col*=vec3(.94,1.02,.88)+vec3(.41,.38,.12)*transmission;
        }
        if (vBloom > .5) {
          vec3 petals = vBloom < 1.5 ? vec3(.98,.37,.57) : vec3(1.,.91,.76);
          col = mix(col, petals*(.38+tone), texel.g);
        }
        if (uTreeSeason == 3) {
          float frost = smoothstep(.48,.93,n.y)*smoothstep(.38,.84,tone);
          col = mix(col*vec3(.74,.90,.98),vec3(.68,.79,.85),.54*frost);
        }
        gl_FragColor = vec4(fog(twoTone(col,n,1.),vWorld),1.);
        #include <colorspace_fragment>
      }`
  });
}

function prototype(pine, level, oldWell = false, bare = false, shrub = false) {
  const parts = [], r = rng(pine ? 764 : 304), near = level===0;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  function append(g, tile, leaf) {
    const uv = g.attributes.uv;
    for (let i=0; i<uv.count; i++) {
      uv.setXY(i, (tile%2)*.5+.015+uv.getX(i)*.47, (1-(tile>>1))*.5+.015+uv.getY(i)*.47);
    }
    if(!g.attributes.wood)g.setAttribute('wood',new THREE.Float32BufferAttribute(new Float32Array(uv.count*2),2));
    g.setAttribute('leaf', new THREE.Float32BufferAttribute(new Float32Array(uv.count).fill(leaf),1));
    parts.push(g);
  }
  function branch(a,b,base,tip,sides=5) {
    const dir = b.clone().sub(a), mid = a.clone().lerp(b,.5);
    const len=dir.length();
    const g = new THREE.CylinderGeometry(tip,base,len+.047,sides,1,true);
    const uv=g.attributes.uv.clone();
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*Math.max(.22,Math.PI*(tip+base)/1.48),uv.getY(i)*len/1.62);
    g.setAttribute('wood',uv);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,dir.normalize()));
    append(g.translate(mid.x,mid.y,mid.z),3,0);
  }
  function spray(p,size,angle,tilt) {
    if (bare) return;
    const g = new THREE.PlaneGeometry(size,size*(pine?.6:.86));
    g.rotateZ(r()*.8-.4).rotateX(tilt).rotateY(angle).translate(p.x,p.y,p.z);
    const pos = g.attributes.position, normals = g.attributes.normal;
    for (let j=0; j<pos.count; j++) {
      const n = new THREE.Vector3().fromBufferAttribute(pos,j);
      n.y -= shrub ? .23 : pine ? 6 : 4.6;
      n.addScaledVector(new THREE.Vector3().fromBufferAttribute(pos,j).sub(p),1.3).normalize();
      normals.setXYZ(j,n.x,n.y,n.z);
    }
    const shade = shrub ? .38+.95*p.y : .52+.13*(p.y-(pine?4.6:3))+.25*r();
    append(g,pine?2:r()<.5?1:0,shade);
  }
  if(shrub){
    // Curved, overlapping sprays keep the silhouette broken at walking height.
    const count=[17,9,4][level];
    for(let i=0;i<count;i++){
      const a=i*2.4,t=(i+.5)/count,d=.297*Math.sqrt(1-t*t);
      spray(V(Math.sin(a)*d,.27+.42*t,Math.cos(a)*d),.854+level*.238,a,-t*1.22);
    }
    return mergeGeometries(parts);
  }
  const base = V(0,0,0), fork = V(.09,2.18,-.08), top = V(-.13,pine?9.1:6.6,.1);
  branch(base,fork,.275,.20,near?10:5);
  branch(fork,top,.23,.045,near?8:4);
  if (near) for(let i=0; i<6; i++) {
    const a = i*1.05, width = .38 + r()*.42;
    branch(V(.015,.37+r()*.15,-.02),V(width*Math.cos(a),-.12,width*Math.sin(a)),.156,.072);
  }
  const limbs = pine?17:12, lengths = rng(pine?945:753);
  for (let i=0; i<limbs; i++) {
    const t = i/(limbs-1), angle = i*2.4+(pine?.6:0);
    const radial = (a,d,y) => V(Math.sin(a)*d,y,Math.cos(a)*d);
    const origin = fork.clone().lerp(top, pine?.31+t*.66:t*.82);
    const length = (pine?1.83-1.58*t:2.62-2.12*t*t)*(.86+lengths()*.35);
    const end = radial(angle,length,pine?4.4+t*4.6:3.7+t*3.1);
    const elbow = radial(angle+.22,length*.56,origin.y+(pine?-.12:.74));
    if (near) {
      branch(origin,elbow,pine?.071:.15-t*.085,.073);
      branch(elbow,end,.08,.028);
    } else if ((level===1 || bare) && !(i%2)) branch(origin,end,.1,.035,3);
    if (level===2 && i%2) continue;
    if (bare) {
      // Budded forks preserve the silhouette in winter and cast thin shadows
      // through the same depth pass. Distant trees keep only the larger limbs.
      if (near || (level===1 && !(i%2))) {
        for (const side of [-1,1]) {
          const twig = end.clone().add(radial(angle+side*.9,.55+r()*.42,.53+r()*.6));
          branch(end,twig,.036,.011,3);
          if (near) branch(twig.clone().lerp(end,.42),twig.clone().add(radial(angle,.48,.19)),.017,.005,3);
        }
      }
      continue;
    }
    const n = near?3:1;
    for (let j=0; j<n; j++) {
      const a = angle+2.4*j, size = (pine?1.95-.6*t:2.8)*(near?1:level===1?1.4:1.7);
      const p = near ? end.clone().add(radial(a,.86,r()-.3)) : end;
      if (near && j<2) branch(elbow,p,.041,.012,3);
      spray(p,size,a, j===2 ? 1.31 : .8*r()-.4);
      if (level!==2) spray(p,size*.92,a+1.57,-.3-.45*r());
    }
  }
  // A low, crooked limb reaches over the Old Well's brick approach. Its
  // shape is inferred from photographs. Keep the columns visible underneath.
  if (oldWell) {
    const limb = [V(.06,1.65,0), V(-.6,1.92,.57), V(-1.24,2.01,1.29),
      V(-1.73,2.17,1.68), V(-2.45,2.23,2.32), V(-2.92,2.57,3.2), V(-3.85,2.84,3.88)];
    for (let i=1; i<limb.length; i++) {
      const p = limb[i];
      branch(limb[i-1],p,.171-i*.02,.151-i*.02,9);
      const tip = p.clone().add(V(i%2?.34:-.84,.48+r()*.33,.64+r()*.35));
      branch(p,tip,.082,.018);
      for (let j=0; j<6; j++) {
        const leaf = tip.clone().add(V(r()*1.3-.68,r()*.9-.3,r()*1.3-.68));
        branch(tip,leaf,.022,.005,3);
        spray(leaf,1.29+r()*.51,j*2.4,j*.47);
      }
    }
  }
  return mergeGeometries(parts);
}
export function buildTrees(data, heightAt, buildings, ground, mobile) {
  const r = rng(42), pts = [];
  const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
  const free = (x, z) => !ground.blocked(x, z) && ![[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].some(([a, b]) => inBuilding(x + a, z + b));
  // The map and the CC BY canopy model remain separate datasets. Match each
  // peak to a mapped trunk here, or plant at the peak if there is space.
  const planted=new Grid(12),plant=rng(1875);
  function remember(x,z,kind,h){
    const tree=[x,z,kind,0,h];
    planted.add(tree,x-10,z-10,x+10,z+10);
    pts.push(tree);
  }
  for(let i=0;i<data.trees.length;i+=2){
    const x=data.trees[i],z=data.trees[i+1];
    if(!inBuilding(x,z))remember(x,z,r()<.15?1:0,0);
    else if(x> -1103&&x< -994&&z>385&&z<467){
      const [u,v]=wallaceFrame.local(x,z);
      if(u> -67&&u<29&&v> -34.5&&v< -2)remember(x,z,0,6.6+plant()*2.8);
    }
  }
  for(let i=0;i<data.crowns.length;i+=3){
    const x=data.crowns[i],z=data.crowns[i+1],h=data.crowns[i+2];
    let near,d=Infinity;
    for(const p of planted.at(x,z)){
      const gap=(p[0]-x)**2+(p[1]-z)**2;
      if(gap<d){near=p;d=gap}
    }
    if(d<4.6**2&&!near[4])near[4]=h;
    if(d<(3.5+.17*h)**2||!free(x,z))continue;
    if(Math.hypot(x+787,z-712)<23||Math.hypot(x+763,z-447)<22)continue;
    remember(x,z,plant()<.17?1:0,h);
  }
  for(const {p,k,w,franklin,aisle} of data.paths){
    if(aisle||k==='steps')continue;
    for(let i=2;i<p.length;i+=2){
      const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],length=Math.hypot(dx,dz);
      for(let d=plant()*10;d<length;d+=10+plant()*5){
        const offset=(w/2+3+plant()*3)*(plant()<.5?1:-1);
        const x=p[i-2]+(dx*d-dz*offset)/length,z=p[i-1]+(dz*d+dx*offset)/length;
        if(!franklin)continue;
        if(Math.hypot(x+787,z-712)<33||Math.hypot(x+763,z-447)<55)continue;
        if(planted.at(x,z).some(([a,b])=>(a-x)**2+(b-z)**2<60)||!free(x,z))continue;
        remember(x,z,plant()<.18?1:0,0);
      }
    }
  }

  // one InstancedMesh per prototype per cell
  const protos = [false,true].map(pine => [0,1,2].map(level => prototype(pine,level)));
  protos.push([prototype(false,0,true),protos[0][1],protos[0][2]]);
  protos.push([0,1,2].map(level=>prototype(false,level,false,false,true)));
  let winter, active = protos;
  function setSeason(name) {
    if (name==='winter' && !winter) {
      const oak = [0,1,2].map(level => prototype(false,level,false,true));
      winter = [oak,protos[1],[prototype(false,0,true,true),oak[1],oak[2]],protos[3]];
    }
    material.uniforms.uTreeSeason.value = {summer:0,spring:1,fall:2,winter:3}[name];
    active = name==='winter' ? winter : protos;
    for (const mesh of group.children) mesh.geometry = active[mesh.userData.kind][mesh.userData.level];
  }
  // Fill in the flanking trees visible in the library and Old Well photographs.
  for (const [x,z] of [[-798,720],[-779,716],[-773,704],[-686,971],[-655,955]]) {
    if (free(x,z)) pts.push([x,z,0]);
  }
  const atlas = foliageAtlas(), material = treeMaterial(atlas), cells = new Map();
  const depth = new THREE.MeshDepthMaterial({ map: atlas, alphaTest:.34, side:THREE.DoubleSide });
  const avoid=[[-586.6,885.8,2.2],[-632.2,818.7,2.2],[-653.8,914.5,1.9],[-714.7,941.8,2.1],
    [-627,861.9,4.3],[-671.6,715.2,3.2],[-827.5,624.9,4],[-817.1,623.1,4],[-797.2,615.9,4],[-841.3,594.8,2.8],[-837.7,568.3,3.4]];
  pts.push(...ramsTrees,...downtownTrees(data.trees),...plazaTrees,...terraceTrees);
  const north=frame(-587.6,851.6,-2.7).world;
  // The two planting beds flanking the north Lenoir entrance.
  pts.push([...north(-14.74,3.4),0,1.18],[...north(8.23,3.35),0,1.14]);
  for(let j=0;j<9;j++)for(const [x,k] of [[7.43,1],[-13.39,-1]]){
    pts.push([...north(x+k*(j%3)*.67,1.06+Math.floor(j/3)*.694),3,.91+.17*Math.cos(j*4.92)]);
  }
  const trim=rng(318);
  const dey=frame(-721.95,947.1,2.02386232).world;
  for(let i=-6;i<=6;i++)pts.push([...dey(i*.61,3.42),3,.93+.14*Math.cos(i*17)]);
  for(const s of [-1,1])for(let i=0;i<12;i++){
    pts.push([...dey(s*(7.91+(i%3)*.59),.88+Math.floor(i/3)*.64),3,1.51+.22*Math.sin(i*5)]);
  }
  for(const line of data.details.lines){
    if(line.k!=='hedge')continue;
    const {p,id}=line;
    const garden=id===721700519||id===721700521;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,n=Math.ceil(Math.hypot(dx,dz)/.49);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n;
        pts.push([x+dx*t,z+dz*t,3,(garden?.706:1.06)+trim()*.126]);
      }
    }
  }
  for (const p of pts) {
    const [x,z] = p;
    if(!p[3]){
      // The old tree at the north turn lies behind the revised lab wall.
      if(x> -1069&&x< -1049&&z>1592&&z<1615)continue;
      if((x+205.4)**2+(z-864.5)**2<23.04)continue;
      if(x>-840&&x< -471&&z>560&&z<962){
        if(avoid.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r))continue;
        if(closest(x,z,-584.7,625.8,-502.9,585.9)[2]<10.6)continue;
      }
      if(x>-251&&x< -171&&z>526&&z<606){
        const u=.979*(x+217.3)-.204*(z-553.2),v=.204*(x+217.3)+.979*(z-553.2);
        if(Math.abs(u)<19&&v>-13&&v<41)continue;
      }
      if(x>-410&&x< -215&&z>1270&&z<1510){
        const [u,v]=rams.local(x,z);
        if((u>=-27&&u<=54&&v>-68&&v<21)||(Math.abs(u-31.4)<4.6&&v>19&&v<97))continue;
      }
      const [u,v]=franklin.local(x,z);
      if(Math.abs(v)<16&&u>-835&&u<313)continue;
      if(Math.abs(x+260.8-.23*(z-925))<5.4&&z>916&&z<951)continue;
    }
    // Keep the view from Polk Place to Wilson's portico and the path to the Well open.
    if(Math.abs(.91*(x+668)-.415*(z-967))<14&&z>778&&z<968)continue;
    if(Math.abs(x+314.5-.222*(z-951))<7&&z>922&&z<952)continue;
    if(Math.abs(x+337+.45*(z-1384))<6&&z>1360&&z<1385)continue;
    if (Math.hypot(x+787.5,z-712)<7 || (Math.abs(x+795)<2 && Math.abs(z-699)<4)) continue;
    const k = Math.floor(x/CELL)*65536+Math.floor(z/CELL);
    if (Math.hypot(x+789.7,z-701.4)<.6) p[2]=2;
    if (!cells.has(k)) cells.set(k,[[],[],[],[]]);
    cells.get(k)[p[2]].push(p);
  }
  const group = new THREE.Group(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  const roots = [];
  const crowns = ['#758b3d','#526e32','#839944','#5e7d33'].map(c => new THREE.Color(c));
  const conifer = new THREE.Color(palette.conifer);
  let triangles = 0, trees = 0;
  for (const lists of cells.values()) lists.forEach((list,kind) => {
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(protos[kind][0],material,list.length);
    mesh.userData.depthMaterial = depth;
    mesh.userData.kind = kind;
    mesh.userData.level = 0;
    list.forEach(([x,z],i) => {
      const measured=list[i][4];
      const sy=kind===2?2.5:measured?measured/(kind===1?9.86:8.28):list[i][3]||.96+r()*.94;
      const s=kind===3?1+trim()*.18:kind===2?2.1:Math.min(2.38,sy*(.8+r()*.27));
      roots.push([x,z,kind===3?.46:s]);
      const random=kind===3?trim:r;
      q.setFromAxisAngle(up,kind===2?0:random()*Math.PI*2);
      m4.compose(new THREE.Vector3(x,heightAt(x,z)+(kind===3&&sy<1?.22:-.12),z),q,new THREE.Vector3(s,sy,s));
      mesh.setMatrixAt(i,m4);
      col.copy(kind===1?conifer:crowns[Math.floor(random()*crowns.length)]).offsetHSL((random()-.5)*.04,(random()-.5)*.08,(random()-.5)*.06);
      if(kind===3)col.multiplyScalar(.82);
      mesh.setColorAt(i,col);
    });
    mesh.computeBoundingSphere();
    triangles += list.length*mesh.geometry.index.count/3;
    if(kind!==3)trees += list.length;
    group.add(mesh);
  });
  function update(cam) {
    for (const mesh of group.children) {
      const dist = mesh.boundingSphere.center.distanceTo(cam)-mesh.boundingSphere.radius;
      mesh.visible = dist < (mesh.userData.kind===3?(mobile?95:165):mobile?274:462);
      if (mesh.visible) {
        mesh.userData.level = dist<(mobile?28:45)?0:dist<(mobile?128:184)?1:2;
        mesh.geometry = active[mesh.userData.kind][mesh.userData.level];
      }
    }
  }
  return { group, roots, update, setSeason, stats: { trees, drawCalls: group.children.length, triangles } };
}
