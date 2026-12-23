// Local metre grids, shared by the room models and first-person controls.
export const rise=4, stair={left:1.6,right:5.2,top:1.6,bottom:10.4,mid:3.4};

// A chair can only be approached from its own aisle. Don't jump the table
// or reach through the glass partition in Chase to take a seat.
export function chairNearby(player,chairs,others=[],number=1){
  let best,low=Infinity;
  for(const seat of chairs){
    if(seat.floor!==player.floor)continue;
    const dx=seat.x-player.x,dz=seat.z-player.z,d=Math.hypot(dx,dz);
    const across=Math.abs(seat.yaw)===Math.PI/2;
    const reach=seat.sofa&&Math.abs(dz)>.54?1.39:.72;
    if(d>1.7||(across?dx:dz)*seat.side>reach||Math.abs(across?dz:dx)>1.46)continue;
    if(player.x<7.67&&seat.pavilion&&player.z<10.15)continue;
    if(others.some(p=>p.floor===seat.floor&&p.seated&&Math.hypot(p.x-seat.x,p.z-seat.z)<.34))continue;
    const behind=dx*Math.sin(player.yaw)+dz*Math.cos(player.yaw);
    const score=d+.39*behind+(seat.slot===number?-.32:0);
    if(score<low){best=seat;low=score}
  }
  return best;
}

export function seatApproaches(seat){
  const side=seat.side;
  if(seat.sofa)return [[-1.09,.879],[-1.09,-.879]];
  return Math.abs(seat.yaw)===Math.PI/2
    ?[[.68*side,0],[-.52*side,.92],[-.52*side,-.92]]
    :[[0,.68*side],[-.88,0],[.88,0],[-1.44,0],[1.44,0]];
}

export function boothPlan(name,dishes){
  const counters=dishes.map((dish,i)=>({name:dish,menu:[dish],id:'special'+i,x:(i-1)*2.15,z:0,floor:0,yaw:0}));
  if(name==='Raising Cane’s')return canesPlan(name,counters);
  const tables=[],chairs=[];
  const takeout=name==='Sunrise Biscuit Kitchen',cats=name.includes('Cat Tales'),shack=name==='Al’s Burger Shack';
  const west=shack?-8.22:-4.24,east=cats?8.86:shack?3.39:4.24;
  const walls=[[-16,-16,16,.93],[-16,7.5,16,16],[-16,0,west,8],[east,0,16,8],[-2.94,6.78,-1.11,8]];
  if(takeout)for(const [i,c] of counters.entries())c.x=(i-1)*1.42;
  if(cats){
    // Opening between two glass screens. Keep the climbing posts out of the entrance.
    walls.push([2.93,0,3.63,4.13],[2.93,5.82,3.63,8],[3.35,0,6.91,2.06],
      [4.55,6.36,6.01,8],[8.09,1.29,9.55,7.5]);
    for(const z of [2.55,4.49,6.43]){
      walls.push([7.28,z-.62,8.3,z+.62]);
      chairs.push({x:8.29,z,side:1,yaw:Math.PI/2,floor:0,sofa:true});
    }
  }
  if(shack){
    walls.push([-4.05,0,-3.39,3.69],[-4.05,5.75,-3.39,8],[2.34,1.8,4,6.81]);
    for(let i=0;i<5;i++)chairs.push({x:2.93,z:2.31+i*.97,side:-1,yaw:-Math.PI/2,floor:0});
    for(const z of [2.25,5.82]){
      tables.push({x:-6.98,z});
      walls.push([-8.24,z-1.124,-5.732,z+1.124]);
      for(const x of [-7.43,-6.53])for(const side of [-1,1]){
        chairs.push({x,z:z+side*.63,side,yaw:side>0?0:Math.PI,floor:0});
      }
    }
  }
  for(const k of [-1,1])for(let j=0;j<3;j++){
    if(takeout||shack||k>0&&cats)continue;
    const z=2.3+j*1.83,x=k*3.65;
    tables.push({x,z,k,j});
    walls.push([x-1.28,z-1.12,x+1.28,z+1.06]);
    for(const side of [-1,1]){
      chairs.push({x:k*2.99,z:z+side*.61,side,yaw:side>0?0:Math.PI,floor:0});
      if(j===1&&!cats)chairs.push({x:k*3.78,z:z+side*.61,side,yaw:side>0?0:Math.PI,floor:0});
    }
  }
  const entry=[{x:0,z:6.45,floor:0,yaw:0,pitch:-.044}];
  const exits=[{x:0,z:7.36,yaw:0,floor:0,half:1.03}];
  const returns=[{x:-1.96,z:7.16,yaw:Math.PI,floor:0}];
  const annex=cats?{name:'Cat lounge',x:4.66,z:4.65,floor:0}:shack?{name:'Patio',x:-4.91,z:4.64,floor:0}:null;
  if(takeout)returns[0].bins=true;
  return {tables,chairs,counters,entry,levelName:[name],takeout,cats,shack,annex,exits,returns,...navigation([walls])};
}

// Franklin Street has a double-height entrance with a left stair to a
// dining room over the kitchen. The only street door is downstairs.
function canesPlan(name,counters){
  const flight={...stair,left:-4.94,right:-2.74,mid:-3.84};
  const sides=[[-16,-16,-4.76,16],[4.76,-16,16,16]];
  const bottom=[...sides,[-6,-16,6,3.53],[-6,13.08,6,16],[3.66,4.46,6,10.12],[1.47,12.34,3.45,14]];
  const top=[...sides,[-6,-16,6,-9],[-6,11.35,6,16],[-6,4,3.36,16],
    [-1.54,-7.62,1.54,-.86],[.8,3.08,2.9,4.5]];
  const chairs=[],tables=[];
  const stool=(x,z,side,floor)=>chairs.push({x,z,yaw:side*Math.PI/2,side,floor});
  for(let j=0;j<6;j++)stool(4.24,5+j*.91,-1,0);
  for(const k of [-1,1]){
    for(let j=0;j<6;j++)stool(k*1.04,-6.66+j*.95,k,1);
    for(let j=0;j<3;j++){
      const x=k*4.04,z=-7.58+j*2.63;
      tables.push({x,z});
      top.push([x-1.24,z-1.08,x+1.24,z+1.08]);
      for(const side of [-1,1])for(const u of [3.44,4.31]){
        chairs.push({x:k*u,z:z+side*.64,yaw:side>0?0:Math.PI,side,floor:1});
      }
    }
  }
  for(const c of counters){c.x+=.65;c.z=2.6}
  const entry=[{x:0,z:12.15,floor:0,yaw:0,pitch:.118}];
  const exits=[{x:0,z:12.98,floor:0,yaw:0,half:1.08}];
  const returns=[{x:2.46,z:12.92,floor:0,yaw:Math.PI},{x:1.85,z:3.73,floor:1,yaw:Math.PI}];
  return {chairs,tables,counters,entry,levelName:[name,name+' · Upstairs'],exits,returns,
    stair:flight,...navigation([bottom,top],flight)};
}

export function doorwayAt(exits,player,dx,dz){
  return exits.find(door=>{
    if(door.floor!==player.floor)return false;
    const c=Math.cos(door.yaw),s=Math.sin(door.yaw);
    const x=player.x-door.x,z=player.z-door.z;
    return Math.abs(x*c-z*s)<door.half&&x*s+z*c>-.28&&dx*s+dz*c>0;
  });
}

export function navigation(walls,flight=stair){
  const stair=flight;
  const stairs=walls.length>1;
  function inSteps(x,z){
    return stairs&&z>=stair.top&&z<=stair.bottom&&x>stair.left+.25&&x<stair.right-.25;
  }
  function height(x,z,floor){
    if(!inSteps(x,z))return floor*rise;
    // A flat landing separates two flights.
    return (z<5.5?1-(z-stair.top)/7.8:z>6.5?(stair.bottom-z)/7.8:.5)*rise;
  }
  const shaft=[stair.left-.38,stair.top-.36,stair.right+.38,stair.bottom+.36];
  const barriers=stairs?walls.map(row=>[shaft,...row]):walls;
  function clear(f,x,z){
    if(Math.abs(x)>15.45||z< -14.03||z>15.42)return false;
    return !barriers[f].some(([l,t,r,b])=>x>l&&x<r&&z>t&&z<b);
  }
  function move(p,dx,dz){
    for(const [x,z] of [[p.x+dx,p.z],[null,p.z+dz]]){
      const u=x??p.x;
      if(inSteps(u,z)){
        if(!inSteps(p.x,p.z)&&(p.floor? p.z>stair.top:p.z<stair.bottom))continue;
        p.floor=z<6?1:0;
      }else if(inSteps(p.x,p.z)){
        if(z>=stair.top&&z<=stair.bottom)continue;
        p.floor=z<stair.top?1:0;
      }else if(!clear(p.floor,u,z)){
        if(!stairs||!(u>stair.left+.25&&u<stair.right-.25&&(p.floor?z<=stair.top&&z>1:z>=stair.bottom&&z<11)))continue;
      }
      p.x=u;p.z=z;
    }
  }

  // Directions use the same footprint constraints as manual movement.
  const landing=f=>({x:stair.mid,z:f?.88:11.12,floor:f});
  // Route around the padded corners directly. Some gaps beside chairs are
  // narrower than a uniform navigation grid but can still be entered on foot.
  const turns=barriers.map((row,floor)=>row.flatMap(([l,t,r,b])=>
    [[l-.001,t-.001],[l-.001,b+.001],[r+.001,t-.001],[r+.001,b+.001]]
      .filter(([x,z])=>clear(floor,x,z)).map(([x,z])=>({x,z,floor}))));
  function direct(a,b){
    const dx=b.x-a.x,dz=b.z-a.z;
    for(const [l,t,r,d] of barriers[a.floor]){
      if(Math.max(a.x,b.x)<=l||Math.min(a.x,b.x)>=r||Math.max(a.z,b.z)<=t||Math.min(a.z,b.z)>=d)continue;
      if(Math.abs((l+r-2*a.x)*dz-(t+d-2*a.z)*dx)<(r-l)*Math.abs(dz)+(d-t)*Math.abs(dx))return false;
    }
    return true;
  }
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  function segment(from,to){
    const open=new Map([[from,0]]),cost=new Map([[from,0]]),prev=new Map();
    while(open.size){
      let p,low=Infinity;
      for(const [q,score] of open)if(score<low){low=score;p=q}
      if(direct(p,to)){
        const path=[to];
        for(let q=p;q!==from;q=prev.get(q))path.push(q);
        return path.reverse();
      }
      open.delete(p);
      for(const q of turns[from.floor]){
        const d=cost.get(p)+distance(p,q);
        if(d>=(cost.get(q)??Infinity)||!direct(p,q))continue;
        cost.set(q,d);prev.set(q,p);
        open.set(q,d+distance(q,to));
      }
    }
    return [];
  }
  function pathTo(p,target){
    const path=[];
    if(stairs&&(inSteps(p.x,p.z)||!clear(p.floor,p.x,p.z))){
      const end=landing(inSteps(p.x,p.z)?target.floor:p.floor);
      path.push(end);p=end;
    }
    if(p.floor!==target.floor){
      if(!stairs)return [];
      const start=landing(p.floor),end=landing(target.floor);
      const approach=segment(p,start);
      if(!approach.length)return [];
      path.push(...approach,end);p=end;
    }
    return path.concat(segment(p,target));
  }
  return {height,move,clear,pathTo,inSteps};
}
