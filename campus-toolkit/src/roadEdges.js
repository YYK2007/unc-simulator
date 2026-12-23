import {closest,Grid} from './geom.js';

export const roadWidth=way=>way.franklin&&way.p[0]<-840?Math.max(12,way.w):way.w;
export const stripeWidth=w=>Math.max(2.44,Math.min(5.4,w));

// Roads are polylines swept by a circle, matching the round joins on the map.
export function roadEdges(paths){
  const grid=new Grid(16);
  function index(way){
    const p=way.p,r=(way.cross?stripeWidth(way.w):roadWidth(way))*.5;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],u=p[i],v=p[i+1],pad=r+6;
      grid.add({x,z,u,v,r,way},Math.min(x,u)-pad,Math.min(z,v)-pad,Math.max(x,u)+pad,Math.max(z,v)+pad);
    }
  }
  for(const way of paths)if(way.k==='road'||way.cross)index(way);

  // Many sidewalks continue straight across a street with no separate OSM
  // crossing way. Infer the painted portion at a centerline intersection.
  // Explicit crossings (including unmarked ones) and bridges take priority.
  const crossings=[];
  function crossing(x,z,dx,dz,length,width,q){
    const vx=q.u-q.x,vz=q.v-q.z;
    const det=dx*vz-dz*vx,angle=det/Math.hypot(vx,vz);
    if(!Number.isFinite(angle)||Math.abs(angle)<.68)return;
    const t=((q.x-x)*vz-(q.z-z)*vx)/det,u=((q.x-x)*dz-(q.z-z)*dx)/det;
    if(t<-.02||t>length+.02||u<-.001||u>1.001)return;
    const a=x+t*dx,b=z+t*dz;
    for(const prev of grid.at(a,b)){
      if(!prev.way.cross)continue;
      if(Math.hypot((prev.u+prev.x)/2-a,(prev.v+prev.z)/2-b)<3.3)return;
      const along=(prev.u-prev.x)*dx+(prev.v-prev.z)*dz;
      if(Math.abs(along)<.68*Math.hypot(prev.u-prev.x,prev.v-prev.z))continue;
      if(closest(a,b,prev.x,prev.z,prev.u,prev.v)[2]<22)return;
    }
    const half=q.r/Math.abs(angle);
    const path={p:[a-dx*half,b-dz*half,a+dx*half,b+dz*half],
      w:Math.min(4,Math.max(2.66,width)),cross:q.way.aisle?'lines':'zebra',
      skew:(vx*dx+vz*dz)/det};
    crossings.push(path);index(path);
  }
  for(const way of paths){
    if(way.k!=='path'||way.cross||way.id||/dirt|gravel|grass|ground|unpaved/.test(way.surface))continue;
    const p=way.p;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,length=Math.hypot(dx,dz);
      if(length<.02)continue;
      const n=Math.ceil(length/10),seen=new Set();
      for(let j=0;j<n;j++){
        const t=(j+.5)/n;
        for(const q of grid.at(x+dx*t,z+dz*t)){
          if(q.way.cross||seen.has(q))continue;
          seen.add(q);
          crossing(x,z,dx/length,dz/length,length,way.w,q);
        }
      }
    }
  }
  // A tangent at the nearest road edge separates the entire curb panel from
  // that lane. Trim parallel edges and ramp down paths meeting the road.
  function sidewalk([x,z],[u,v],w){
    const a=(x+u)/2,b=(z+v)/2,dx=u-x,dz=v-z,length=Math.hypot(dx,dz);
    let left=-w/2,right=w/2,start=1,end=1;
    for(const q of grid.at(a,b)){
      if(q.way.cross)continue;
      const [X,Z,d2]=closest(a,b,q.x,q.z,q.u,q.v);
      const d=Math.sqrt(d2),gap=d-q.r-.068;
      if(gap>w/2+length/2+1.6)continue;
      if(d<.001)return;
      const nx=(a-X)/d,nz=(b-Z)/d;
      const side=(nz*dx-nx*dz)/length,along=(nx*dx+nz*dz)*.5;
      const available=gap-Math.abs(along);
      if(Math.abs(side)<.01){
        if(available<0)return;
      }else if(side>0)left=Math.max(left,-available/side);
      else right=Math.min(right,-available/side);
      if(right-left<.42)return;
      if(Math.abs(side)<.82){
        const edge=gap-w/2*Math.abs(side);
        start=Math.min(start,Math.max(0,(edge-along)/1.6));
        end=Math.min(end,Math.max(0,(edge+along)/1.6));
      }
    }
    return {left,right,start,end};
  }

  // Break the center stripe at junctions and before pedestrian markings.
  // Do this once when loading the map, not whenever the camera moves.
  function markings(road){
    const runs=[],p=road.p;
    let run;
    for(let i=2;i<p.length;i+=2){
      const a=p[i-2],b=p[i-1],dx=p[i]-a,dz=p[i+1]-b,length=Math.hypot(dx,dz);
      const n=Math.ceil(length/.67);
      for(let j=0;j<n;j++){
        const x=a+(j+.5)*dx/n,z=b+(j+.5)*dz/n;
        const stop=grid.at(x,z).some(q=>{
          if(q.way===road||q.way.cross==='none')return false;
          if(!q.way.cross){
            if(q.way.aisle||q.way.w<5||road.name&&q.way.name===road.name)return false;
            if(Math.abs((q.u-q.x)*dz-(q.v-q.z)*dx)<.36*length*Math.hypot(q.u-q.x,q.v-q.z))return false;
          }
          const limit=q.r+(q.way.cross?.78:.62);
          return closest(x,z,q.x,q.z,q.u,q.v)[2]<limit*limit;
        });
        if(stop){run=null;continue}
        if(!run){run=[a+j*dx/n,b+j*dz/n];runs.push(run)}
        if(j&&run.length>2)run.length-=2;
        run.push(a+(j+1)*dx/n,b+(j+1)*dz/n);
      }
    }
    return runs;
  }
  return {sidewalk,markings,crossings};
}
