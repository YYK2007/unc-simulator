// Mapped street furniture and thin masonry share a few instanced shapes per block.
// Each walkable strip is also a height query. Underpasses can keep their lower path.
import * as T from 'three';
import { Grid, closest } from './geom.js';
import { solidMaterial } from './look.js';

export function frame(x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return {world:(u,v)=>[x+c*u+s*v,z-s*u+c*v],
          local:(X,Z)=>[c*(X-x)-s*(Z-z),s*(X-x)+c*(Z-z)]};
}

export function edge([x,z],[u,v]){
  const length=Math.hypot(u-x,v-z)||.0001,dx=(u-x)/length,dz=(v-z)/length;
  return {length,at:(t,d=0)=>[x+t*(u-x)-d*dz,z+t*(v-z)+d*dx]};
}

export function sitework(field){
  const group=new T.Group(),levels=new Grid(12),walls=new Grid(12),approaches=new Grid(12);
  group.name='Walkways and street furniture';
  const blocks=new Map(),material=solidMaterial(),tints=new Map();
  const land=field.heightAt;
  const boxShape=new T.BoxGeometry(),column=new T.CylinderGeometry(.5,.5,1,7);
  const shade=new T.CylinderGeometry(.5,.31,1,6);
  const matrix=new T.Matrix4(),color=new T.Color();
  for(const g of [boxShape,column,shade]){
    const n=g.attributes.position.count;
    g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3));
    g.setAttribute('aTint',new T.BufferAttribute(new Float32Array(n).fill(1),1));
  }
  // Use world-space coordinates so the paving shader and its shadow map work
  // continuously across lawn, street and bridge.
  const tops=new Map();
  function instance(shape,x,z,hex){
    const key=Math.floor(x/120)*65536+Math.floor(z/120);
    if(!blocks.has(key))blocks.set(key,new Map());
    const block=blocks.get(key);
    if(!block.has(shape))block.set(shape,{values:[],colors:[]});
    const b=block.get(shape);
    b.values.push(...matrix.elements);
    if(!tints.has(hex))tints.set(hex,color.set(hex).toArray());
    b.colors.push(...tints.get(hex));
  }
  function beam([x,z],[u,v],a,b,w,h,hex){
    const dx=u-x,dz=v-z,length=Math.hypot(dx,dz);
    if(length<.005)return;
    matrix.set(dx,0,-dz*w/length,(u+x)*.5, b-a,h,0,(a+b)*.5, dz,0,dx*w/length,(v+z)*.5, 0,0,0,1);
    instance(boxShape,(x+u)*.5,(z+v)*.5,hex);
  }
  function post([x,z],base,h,w,hex,shape='round'){
    matrix.makeScale(w,h,w).setPosition(x,base+h/2,z);
    instance(shape==='round'?column:shape==='shade'?shade:boxShape,x,z,hex);
  }
  function index(grid,item,[x,z],[u,v],pad){
    grid.add(item,Math.min(x,u)-pad,Math.min(z,v)-pad,Math.max(x,u)+pad,Math.max(z,v)+pad);
  }
  function barrier(a,b,y0,y1,h=1,w=.1){
    index(walls,{a,b,y0,y1,h,w},a,b,2.5+w/2);
  }
  function collide(pos,r,oldX,oldZ){
    for(const {a,b,y0,y1,h,w} of walls.at(pos.x,pos.z)){
      const [x,z,d2]=closest(pos.x,pos.z,...a,...b);
      const reach=r+w*.5;
      if(d2>=reach*reach)continue;
      const len=Math.hypot(a[0]-b[0],a[1]-b[1]);
      const y=y0+(y1-y0)*Math.hypot(x-a[0],z-a[1])/(len||1);
      if(pos.y>y+h-.025||pos.y<y-1.82)continue;
      const nx=pos.x-x,nz=pos.z-z,px=oldX-x,pz=oldZ-z;
      // Never tunnel through a thin rail at sprint or bike speed.
      const crossed=px*nx+pz*nz<0||d2<1e-9;
      const dx=crossed?px:nx,dz=crossed?pz:nz,d=Math.hypot(dx,dz);
      pos.x=x+(d?dx/d:1)*reach;pos.z=z+(d?dz/d:0)*reach;
    }
  }
  function top([x,z],[u,v],[a,b],[c,d],y0,y1,concrete=false,right0=y0,left1=y1){
    const key=(Math.floor(x/210)*65536+Math.floor(z/210))*2+Number(concrete);
    if(!tops.has(key))tops.set(key,{concrete,points:[]});
    tops.get(key).points.push(x,y0,z,u,right0,v,a,y1,b,x,y0,z,a,y1,b,c,left1,d);
  }
  // A bend joins two cross sections that need not be parallel. Use the
  // same pair of triangles for walking and rendering, including at the edges.
  function rampPanel(a,b,c,d,low,high,draw=true){
    if(draw)top(a,b,c,d,low,high,true);
    function triangle([x,z],[u,v],[p,q],y0,y1){
      const det=(u-x)*(q-z)-(v-z)*(p-x);
      levels.add({x,z,triangle:true,ux:(q-z)/det,uz:(x-p)/det,vx:(z-v)/det,vz:(u-x)/det,y0,y1},
        Math.min(x,u,p),Math.min(z,v,q),Math.max(x,u,p),Math.max(z,v,q));
    }
    triangle(a,b,c,low,high);
    triangle(c,d,a,high,low);
  }
  function surface(a,b,width,y0,y1,{n=0,draw=true,bridge=false,cut=false,concrete=bridge,lawn=false}={}){
    const {length,at}=edge(a,b);
    if(length<.004)return;
    const dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
    const half=width/2;
    // Long outdoor flights sometimes span more elevation than their
    // risers alone. Spread the remainder along each sloped tread.
    const stairRise=n?Math.min(y1-y0,n*.184):0;
    index(levels,{x:a[0],z:a[1],dx,dz,half,length,y0,y1,n,stairRise,bridge,cut,lawn},a,b,half+.04);
    if(!draw)return;
    if(!n){top(at(0,-half),at(0,half),at(1,half),at(1,-half),y0,y1,concrete);return}
    for(let i=0;i<n;i++){
      const dh=stairRise/n,y=y0+(y1-y0)*i/n+dh;
      const l=at(i/n,-half),r=at(i/n,half);
      top(l,r,at((i+1)/n,half),at((i+1)/n,-half),y,y0+(y1-y0)*(i+1)/n,concrete);
      beam(l,r,y-dh*.5,y-dh*.5,.027,dh+.008,'#8d7366');
      beam(l,r,y-.009,y-.009,.064,.025,'#d2bba6');
    }
  }
  // Follow both curbs independently across the slope. Split on the same
  // diagonal in the height sampler as in the two triangles drawn above.
  function sidewalk(a,b,w,ha=.145,hb=.145){
    const {at,length}=edge(a,b);
    // The storefront edge can be well above the gutter. Follow the ground
    // across wide sidewalks instead of spanning the whole width in one quad.
    if(w>2.76){
      const n=Math.ceil(w/2.55);
      for(let i=0;i<n;i++){
        const offset=w*((i+.5)/n-.5);
        sidewalk(at(0,offset),at(1,offset),w/n,ha,hb);
      }
      return;
    }
    const corners=[at(0,-w/2),at(0,w/2),at(1,w/2),at(1,-w/2)];
    const heights=corners.map((p,i)=>land(...p)+(i<2?ha:hb));
    const [A,B,C,D]=corners,[a0,b0,b1,a1]=heights;
    top(A,B,C,D,a0,b1,false,b0,a1);
    const dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
    index(levels,{x:a[0],z:a[1],dx,dz,half:w/2,length,heights},a,b,w/2+.03);
  }
  function heightAt(x,z,feet,grass=false){
    let y=land(x,z);
    for(const q of levels.at(x,z)){
      const X=x-q.x,Z=z-q.z;
      if(q.triangle){
        const u=X*q.ux+Z*q.uz,v=X*q.vx+Z*q.vz;
        if(u< -1e-6||v< -1e-6||u+v>1.000001)continue;
        if(grass)return null;
        y=Math.max(y,q.y0+(q.y1-q.y0)*v);
        continue;
      }
      const d=X*q.dx+Z*q.dz;
      if(d<-.008||d>q.length+.008||Math.abs(Z*q.dx-X*q.dz)>q.half+.008)continue;
      if(grass&&!q.lawn)return null;
      const t=Math.max(0,Math.min(1,d/q.length));
      if(q.heights){
        const u=(Z*q.dx-X*q.dz)/q.half*.5+.5;
        const [a,b,c,d]=q.heights;
        y=Math.max(y,u>=t?a+u*(b-a)+t*(c-b):a+t*(d-a)+u*(c-d));
        continue;
      }
      let level=q.y0+(q.y1-q.y0)*t;
      if(q.n)level+=q.stairRise*(Math.min(q.n,Math.floor(t*q.n)+1)/q.n-t);
      if(q.cut)return level;
      if(q.bridge&&feet<level-1.85)continue;
      y=Math.max(y,level);
    }
    return y;
  }
  function rail(a,b,y0,y1,bridge=false){
    const {at,length}=edge(a,b),count=Math.max(1,Math.ceil(length/(bridge?2.45:1.64)));
    const iron='#363738',h=bridge?1.07:.92;
    for(let i=0;i<=count;i++)post(at(i/count),y0+(y1-y0)*i/count-.08,h+.09,.055,iron,'square');
    beam(a,b,y0+h,y1+h,.063,.066,iron);
    if(bridge)for(const level of [.29,.54,.79])beam(a,b,y0+level,y1+level,.036,.033,'#565858');
    barrier(a,b,y0,y1,h,.07);
  }
  // Landmarks already draw their own treads. Register those same dimensions
  // after all buildings have sampled the undisturbed local ground.
  function addFlight(id,lip,yaw,width,y,n,rise,run,landing=0,rails=[]){
    const P=frame(...lip,yaw).world;
    const foot=P(0,n*run),back=P(0,-landing);
    // Join at the door even when the map node is just inside the facade.
    if(landing>0)surface(P(0,-landing-1),lip,width,y,y,{draw:false});
    for(let i=0;i<n;i++){
      const h=y-rise*i;
      surface(P(0,i*run),P(0,(i+1)*run),width,h,h,{draw:false});
    }
    // A recessed door can be several metres inside the map outline. Stop
    // at the wall here so the footprint collision never ejects a visitor.
    barrier(P(-width/2,-landing),P(width/2,-landing),y-1,y-1,4,.074);
    for(const u of rails)barrier(P(u,0),P(u,n*run),y,y-n*rise,1,.066);
    index(approaches,{id,...frame(...back,yaw),length:landing+n*run,half:width/2-.22},foot,back,width/2);
  }
  function approach(id,x,z){
    for(const f of approaches.at(x,z)){
      if(id!==f.id)continue;
      const [u,v]=f.local(x,z);
      if(v>.33&&v<f.length+.36&&Math.abs(u)<f.half)return f;
    }
  }
  // If a step off the landing would hit a wall, slide along the recess.
  // Unobstructed sides are still open to the adjoining sidewalk.
  function slide(id,pos,x,z){
    const f=approach(id,x,z);
    if(!f)return false;
    const [u,v]=f.local(pos.x,pos.z),edge=f.half-.001;
    [pos.x,pos.z]=f.world(Math.min(edge,Math.max(-edge,u)),Math.max(.331,Math.min(v,f.length+.359)));
    return true;
  }
  function finish(){
    for(const block of blocks.values())for(const [geo,b] of block){
      const mesh=new T.InstancedMesh(geo,material,b.colors.length/3);
      mesh.instanceMatrix.array.set(b.values);
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(b.colors),3);
      mesh.computeBoundingSphere();group.add(mesh);
    }
    blocks.clear();
    field.tops=tops;field.heightAt=heightAt;field.addFlight=addFlight;
    field.grassHeight=(x,z)=>heightAt(x,z,undefined,true);
    function update({x,z}){
      for(const m of group.children){
        const {center,radius}=m.boundingSphere;
        m.visible=(center.x-x)**2+(center.z-z)**2<(radius+178)**2;
      }
    }
    return {group,collide,update,heightAt,onSteps:approach,slide,barrier};
  }
  return {group,beam,post,surface,rampPanel,sidewalk,barrier,rail,land,heightAt,finish};
}
