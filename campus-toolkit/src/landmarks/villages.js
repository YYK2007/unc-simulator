// Residence courtyards. The indicated OSM edge faces the main approach.
// Geometry, reference dates and uncertain entrances are listed in research/Villages.md.
import * as T from 'three';
import {site,silver,white,glass,stone,iron,blue} from './athleticsKit.js';

const pi=Math.PI, half=pi/2, ivory='#eee4cf', red='#a05745', roof='#616776';
const slate='#485262', dark='#262c31', copper='#68584d', ochre='#b36946';

function court(ctx,edge){
  const p=ctx.building.rings[0],[a,b]=p[edge],[c,d]=p[(edge+1)%p.length];
  return site(ctx,(a+c)/2,(b+d)/2,Math.atan2(d-b,a-c));
}

// Hipped roofs and the flat window details only need their outer surfaces.
function hip(f,x,y,z,w,d,rise,color=roof){
  const a=w/2,b=d/2,t=Math.max(0,a-b*.84);
  const l=[-a,0,b],r=[a,0,b],u=[a,0,-b],v=[-a,0,-b],s=[-t,rise,0],e=[t,rise,0];
  const points=[l,r,e,l,e,s,r,u,e,u,v,s,u,s,e,v,l,s];
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  g.computeVertexNormals();
  f.add(g,x,y,z,color);
  f.box(x,y-.13,z,w,.27,d,ivory);
}

function strip(f,x,y,z,w,h,col,a=0){
  f.add(new T.PlaneGeometry(w,h).rotateZ(a),x,y,z,col);
}

function sash(f,x,y,z,w=1.38,h=1.87,trim=ivory){
  strip(f,x,y,z+.038,w+.2,h+.2,trim);
  strip(f,x,y,z+.059,w,h,glass);
  strip(f,x,y,z+.082,w,.08,trim);
  if(w>1.2)strip(f,x,y,z+.084,.08,h,trim);
}

function gable(f,x,y,z,w,h,color=red){
  const tri=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,h)]);
  f.add(new T.ExtrudeGeometry(tri,{depth:.65,bevelEnabled:false}),x,y,z-.65,color);
  f.box(x,y,z,w+.33,.33,.37,ivory);
  for(const s of [-1,1])f.add(new T.BoxGeometry(Math.hypot(w/2,h)+.24,.27,.44)
    .rotateZ(-s*Math.atan2(2*h,w)),x+s*w/4,y+h/2,z,ivory);
}

function fan(f,x,y,z,r,full=false){
  const arc=full?2*pi:pi;
  f.add(new T.CircleGeometry(r,16,0,arc),x,y,z,dark);
  f.add(new T.RingGeometry(r-.09,r+.05,16,1,0,arc),x,y,z+.017,ivory);
  for(let i=0;i<5;i++){
    const a=i*pi/4;
    strip(f,x+Math.cos(a)*r/2,y+Math.sin(a)*r/2,z+.032,r,.046,ivory,a);
  }
}

function canopy(f,x,y,z,name,w){
  f.doors(x,y,z,2,ivory);
  f.box(x,y+3.21,z+.96,w,.52,2.22,slate);
  f.sign(name,x,y+3.2,z+2.09,w-.13,.46,white);
  for(const s of [-1,1])f.box(x+s*(w/2-.24),y+1.31,z+1.73,.22,3.41,.22,ivory);
}

// The Kenan quad has three related six-column porches. Kenan alone has
// an open lattice railing above its porch. Spencer wraps around two courts.
function quad(ctx,edge,name,width,depth){
  const f=court(ctx,edge),{box,face,add,sign,finish}=f;
  const kenan=name==='KENAN',spencer=name==='SPENCER';
  const front=spencer?0:-3.67,center=spencer?-5.62:0;
  const back=front-depth,mid=front-depth/2;
  box(center,3.79,mid,width,15.06,depth,red);
  hip(f,center,11.32,mid,width+.82,depth+.81,3.64);
  function bays(side,w,n,skip){
    for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*w;
      for(let j=0;j<3;j++){
        if(!j&&skip&&Math.abs(x)<9.04)continue;
        const y=2.26+j*3.55;
        sash(side,x,y,0);
        if(j||spencer){
          for(const s of [-1,1])side.box(x+s*.94,y,.05,.39,1.94,.13,dark);
          strip(side,x,y-.82,.09,1.29,.19,stone);
        }
      }
    }
    side.box(0,7.64,.05,w,.14,.19,stone);
  }
  bays(face(center,front),width,spencer?15:kenan?19:17,true);
  bays(face(center,back,pi),width,spencer?15:kenan?19:17,false);
  for(const s of [-1,1])bays(face(center+s*width/2,mid,s*half),depth,4,false);
  for(const x of [-11.47,11.47]){
    box(x,12.41,mid,1.19,6.41,1.41,red);
    box(x,15.6,mid,1.34,.29,1.56,stone);
  }
  for(const x of [-7.6,0,7.6]){
    const z=front-depth*.24;
    box(x,12.32,z-1.31,1.75,2.22,2.87,white);
    sash(f,x,12.53,z+.15,1.25,1.49);
    fan(f,x,13.32,z+.23,.69);
    if(!kenan)for(let j=0;j<6;j++)strip(f,x,12.06+j*.2,z+.26,1.17,.077,stone);
  }
  if(spencer){
    for(const x of [-26.14,-11.47]){
      const end=face(x,-11.87,pi);
      end.box(0,3.74,10.83,10.91,15.04,21.9,red);
      hip(face(x,-22.79,half),0,11.28,0,22.58,11.54,3.91);
      bays(face(x,-33.65,pi),10.9,3,false);
      gable(face(x,-33.65,pi),0,11.29,.05,11.19,3.96);
      fan(face(x,-33.65,pi),0,12.57,.13,.87,true);
    }
    box(-18.82,3.69,-16.77,9.71,14.84,9.55,red);
    box(14.46,3.74,-16.16,11.91,15.01,8.54,red);
    bays(face(14.46,-20.43,pi),11.9,3,false);
    gable(f,14.11,11.35,.07,12.3,4.47);
    fan(f,14.11,12.85,.19,.94,true);
    canopy(f,center,.08,0,'SPENCER',5.59);
    canopy(face(14.46,-20.43,pi),0,.29,0,'SPENCER',4.22);
    return finish();
  }
  const porchY=kenan?.74:.48;
  box(0,porchY-1.26,-1.78,20.18,2.57,4.08,red);
  for(let j=0;j<4;j++)box(0,porchY-.35-j*.14,.4+j*.32,5.47,.46,.38,'#954d38');
  for(let j=-2;j<=2;j++){
    const x=j*3.42;
    if(!j)f.doors(0,porchY,front,2,ivory);
    else{
      sash(f,x,porchY+1.53,front,1.52,2.95);
      for(let k=0;k<6;k++)strip(f,x,porchY+.45+.42*k,front+.1,1.57,.052,white);
    }
    fan(f,x,porchY+3.03,front+.3,j?.84:1.13);
  }
  for(let j=-2.5;j<=2.5;j++){
    const x=j*3.42;
    add(new T.CylinderGeometry(.236,.296,6.76,12),x,porchY+3.35,-.38,white);
    for(const y of [porchY+.06,porchY+6.57])box(x,y,-.38,.81,.29,.81,ivory);
  }
  box(0,porchY+6.86,-1.76,20.63,.61,4.41,ivory);
  box(0,porchY+7.26,-1.76,20.94,.22,4.64,slate);
  sign(name+' HALL',0,porchY+6.83,.47,7.24,.46,iron);
  if(kenan){
    box(0,9,.14,20.24,.094,.13,white);
    for(let i=-6;i<=6;i++){
      box(i*1.63,8.53,.14,.11,1.06,.11,ivory);
      if(i<6)for(const s of [-1,1])strip(f,(i+.5)*1.63,8.53,.14,1.83,.089,white,s*.47);
    }
  }
  return finish();
}

// Three pedimented projections face Stadium Drive. Teague has half-round
// fanlights, while the openings at Parker and Avery are round.
function parker(ctx,edge,name){
  const f=court(ctx,edge),{box,face,finish}=f;
  const teague=name==='TEAGUE',levels=name==='PARKER'?3:4;
  const top=levels*3.55+.39,brick='#a55b50';
  box(0,(top-4)/2,-7.67,49.71,top+4,13.28,brick);
  hip(f,0,top,-7.67,55,14.22,3.17);
  function row(side,w,n,door=false){
    for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*w;
      for(let j=0;j<levels;j++){
        if(door&&!j&&Math.abs(x)<1)continue;
        const y=j*3.55+1.93;
        sash(side,x,y,.01,1.57,1.94);
        for(const k of [-1,1])strip(side,x,y+k*.45,.1,1.6,.04,ivory);
        if((i+j)%3!==1)side.box(x,y-.88,.21,1.19,.57,.56,'#a9aca8');
      }
    }
  }
  for(const x of [-30.92,0,30.92]){
    const w=x?12.68:11.06,d=x?23.42:14.71;
    box(x,(top-4.1)/2,-d/2,w,top+4.1,d,brick);
    hip(face(x,-d/2,half),0,top+.12,0,d+.51,w+.66,3.19);
    for(const s of [-1,1]){
      const side=face(x,s>0?0:-d,s>0?0:pi);
      row(side,w,3,!x&&s>0);
      gable(side,0,top+.06,.18,w+.36,3.21,brick);
      fan(side,0,top+(teague?.46:1.41),.23,teague?1.21:.71,!teague);
    }
    if(x){
      row(face(x+Math.sign(x)*w/2,-d/2,Math.sign(x)*half),d,6);
      row(face(x*.485,-1.03),19,5);
      row(face(x*.485,-14.31,pi),19,5);
    }
  }
  const level=levels===3?.72:.17;
  box(0,level+1.45,.02,2.78,3.14,.21,'#613a32');
  f.doors(0,level,.12,2,iron);
  f.sign(name,0,level+3.31,.14,5.51,.43,iron);
  for(let j=0;j<4;j++)box(0,level-.46-j*.16,.34+j*.32,3.39,.86,.36,stone);
  for(const s of [-1,1]){
    for(const z of [.37,1.38])box(s*1.53,level+.22-z*.29,z,.069,1.32,.069,iron);
    box(s*1.53,level+.59,.86,.075,.086,1.69,iron,.4);
  }
  return finish();
}

function carmichael(ctx){
  const f=court(ctx,29),{box,face,finish}=f;
  const brick='#99523e';
  box(0,4.77,-4.08,21.7,23.45,8.05,brick);
  box(-2,16.38,-5.76,7.76,3.75,6.9,brick);
  box(-2,18.35,-5.76,7.94,.27,7.21,slate);
  for(const [x,z,a,n] of [[-26.1,-2.39,0,3],[27.53,9.31,-.48,3]]){
    const side=face(x,z,a);
    side.box(0,4.67,0,43.06,23.61,9.64,brick);
    side.box(0,16.55,0,43.29,.36,9.76,slate);
    for(let j=0;j<n;j++){
      const u=(j-1)*16.12;
      side.box(u,4.66,0,9.88,23.74,22.89,brick);
      side.box(u,16.65,0,10.09,.23,23.16,slate);
      for(const s of [-1,1])for(let k=-1;k<5;k++){
        const y=1.67+k*3.26;
        side.box(u,y,s*11.44,8.64,2.04,.15,glass);
        side.box(u+6.5,y,s*4.91,3.38,2.01,.22,glass);
        for(let i=-2;i<=2;i++)side.box(u+i*1.57,y,s*11.52,.09,2.05,.12,silver);
      }
    }
  }
  for(const s of [-1,1]){
    const lobby=face(s*5.02,1.23,-s*.234);
    lobby.windows(0,8.28,0,10.21,16.42,6,ivory);
    for(let i=0;i<5;i++)lobby.box(0,i*3.27+.15,.21,10.49,.16,.12,white);
    lobby.box(0,3.72,.29,10.44,.76,.57,stone);
    lobby.sign(s<0?'T A R':'H E E L S',0,10.51,.29,9.1,1.31,blue);
  }
  box(0,1.58,.28,8.01,3.72,.54,iron);
  f.doors(0,.05,.53,6,ivory);
  box(0,3.58,.54,8.17,.84,.61,stone);
  f.sign('CARMICHAEL HALL',0,3.57,.87,7.19,.54,iron);
  return finish();
}

// Long apartment wings change direction around a court. Every block uses its
// own façade axes so the mullions, end walls and roof all follow the same plan.
function wing(f,x,z,a,w,d,y,h,color,draw){
  const local=f.face(x,z,a);
  local.box(0,(y+h)/2,0,w,h-y,d,color);
  for(let j=0;j<4;j++){
    const yaw=a+j*half,r=(j%2?w:d)/2;
    draw(f.face(x+r*Math.sin(yaw),z+r*Math.cos(yaw),yaw),j%2?d:w,j);
  }
  return local;
}

function ram(ctx,edge,num,w,x){
  const f=court(ctx,edge),{box,face,finish}=f;
  const levels=num===2?4:5,top=3.31*levels+.24;
  function building(u,v,a,width,d,first){
    const h=top+(first?0:.21);
    const local=wing(f,u,v,a,width,d,-7.6,h,ochre,(side,span,j)=>{
      const n=Math.round(span/9.85),pitch=span/n;
      side.box(0,3.48,.025,span,.57,.25,stone);
      for(let k=0;k<levels;k++){
        const y=1.76+3.31*k;
        if(k>1)side.box(0,k*3.31,.035,span,.17,.2,stone);
        if(j%2&&first)continue;
        for(let i=0;i<n;i++){
          const cx=(i+.5-n/2)*pitch;
          for(const s of [-1,0,1]){
            const px=cx+s*pitch*.333;
            if(first&&j===0&&k===0&&Math.abs(px+u)<3.42)continue;
            sash(side,px,y,.02,s?1.15:2.87,1.85,stone);
            if(!s)strip(side,cx+.68,y,.112,.075,1.83,ivory);
          }
        }
      }
      if(j%2===0)for(let i=0;i<=n;i+=2)side.box((i-n/2)*pitch,7.52,.13,.14,18.12,.15,stone);
    });
    hip(local,0,h,0,width+.95,d+.91,4.07,copper);
    if(first)for(let i=-1.5;i<=1.5;i++){
      const u=i*5.32;
      local.box(u,h+1.51,d*.216,3.87,2.09,4.08,ivory);
      local.box(u,h+2.63,d*.216,4.07,.16,4.27,copper);
      local.windows(u,h+1.91,d*.216+2.04,2.71,1.34,2,ivory);
    }
  }
  building(x,-10.36,0,w,20.72,true);
  if(num===1){
    const pavilion=face(-43.88,9.21,-.16);
    pavilion.box(0,3.57,0,14.09,9.19,20.71,ochre);
    hip(pavilion,0,8.26,0,15.34,21.36,3.56,copper);
    pavilion.windows(0,5.91,10.42,10.84,3.77,7,iron);
    pavilion.doors(0,5.22,10.55,2,ivory);
  }
  if(num===4)building(53.77,13.62,-1.13,59.48,21.03,false);
  if(num===5){
    building(-22.65,11.45,-half,23.12,21.3,false);
    building(21.76,21.16,half,42.57,20.01,false);
  }
  for(const s of [-1,1]){
    box(s*3.53,top/2,.83,.8,top+.12,1.79,red);
    box(s*3.53,top-.28,.83,.86,.49,1.93,ivory);
    box(s*3.53,3.42,.83,.84,.52,1.91,stone);
  }
  box(0,top-.64,1,7.08,1.18,1.76,ivory);
  f.windows(0,1.78,.03,6.13,3.46,5,iron);
  canopy(f,0,.08,.25,num===4?'TAYLOR HALL   •   RAM VILLAGE 4':'RAM VILLAGE '+num,6.44);
  return finish();
}

// The five Baity Hill apartment blocks face the inner drive. Split roofs at
// the bends and aprons below the downhill windows follow the local ground.
function baity(ctx,edge,parts){
  const f=court(ctx,edge),{box,finish}=f;
  parts.forEach(([x,z,a,w,d],i)=>{
    const h=10.72+i*.17;
    const side=wing(f,x,z,a,w,d,-8.7,h,'#905040',(e,span,j)=>{
      const n=Math.max(2,Math.round(span/5.27));
      e.box(0,h-3.39,.07,span,.23,.34,stone);
      e.box(0,h-.39,.09,span,.31,.37,ivory);
      for(let k=0;k<n;k++){
        const u=span*((k+.5)/n-.5);
        if(!j&&Math.abs(x+u*Math.cos(a)+Math.sin(a)*d/2)<4.58)continue;
        for(let q=j===2?-1:0;q<3;q++){
          const y=q*3.38+1.96;
          sash(e,u,y,.03,2.21,2.14,stone);
        }
        if(k%3===1){
          e.box(u,6.84,.1,3.71,6.81,.76,'#ac6e5a');
          e.box(u,5.32,.49,3.06,2.11,.12,glass);
          e.box(u,8.69,.49,3.06,2.11,.12,glass);
          e.box(u,7.01,.49,3.27,1.19,.15,stone);
          e.box(u,7.1,.58,.12,5.48,.12,ivory);
        }
      }
    });
    hip(side,0,h,0,w+.9,d+.91,3.22,slate);
  });
  box(0,2.54,-1.49,8.16,17.38,5.05,red);
  box(0,9.41,1.13,8.21,3.93,.45,ivory);
  f.windows(0,9.21,1.37,6.19,2.4,4,ivory);
  f.windows(0,5.45,1.11,2.47,2.18,2,stone);
  hip(f,0,11.55,-1.23,9.63,6.09,1.79);
  f.windows(0,1.66,1.11,5.19,3.26,5,ivory);
  canopy(f,0,.04,1.37,'BAITY HILL',5.8);
  for(const s of [-1,1]){
    const y=f.grade(4.91*s,4.23);
    box(4.91*s,y-.61,4.23,3.86,2.34,2.24,red);
    box(4.91*s,y+.62,4.23,4,.16,2.34,stone);
    for(let i=-1;i<=1;i++)f.add(new T.DodecahedronGeometry(.84),4.91*s+i,y+1.17,4.23,i?'#426539':'#507138');
  }
  return finish();
}

// H.G. Baity House predates the apartments surrounding it. The exterior
// stair climbs along the left wing to a separate upper door.
function baityHouse(ctx){
  const f=court(ctx,2),{face,box,finish}=f;
  const brick='#a7583b',slateTile='#434851';
  for(const [x,z,w,d,h] of [[0,-3.68,10.63,7.41,7.91],[-7.1,-5.23,5.06,4.08,7.17],
    [9.06,-5.29,8.07,5.52,7.42],[15.12,-4.61,4.93,4.21,5.57],[2.43,-8.63,6.19,4.18,7.63]]){
    const side=wing(f,x,z,0,w,d,-3.34,h,brick,(e,span,j)=>{
      const n=Math.max(1,Math.round(span/3.41));
      for(let i=0;i<n;i++)for(let k=0;k<2;k++){
        if(!j&&((!x&&!k&&i===1)||(x<0&&i===1)))continue;
        sash(e,span*((i+.5)/n-.5),h-1.87-3.47*k,.03,1.32,1.79,stone);
      }
      e.box(0,h-.31,.05,span,.18,.18,'#7e3a29');
    });
    hip(side,0,h,0,w+.43,d+.41,d*.451,slateTile);
  }
  for(const [x,z,h] of [[-6.48,-4.61,10.8],[10.28,-2.68,9.69]]){
    box(x,h/2,z,.94,h,1.48,brick);
    box(x,h,z,1.15,.34,1.66,'#90422f');
  }
  box(.82,8.91,-1.72,1.81,.86,1.92,brick);
  box(.82,9.43,-1.72,2.11,.17,2.23,slateTile);
  sash(f,.82,8.95,-.73,1.24,.53,stone);
  f.doors(0,.1,.06,2,ivory);
  box(0,3.31,.25,3.35,.41,.61,stone);
  f.sign('BAITY HOUSE',0,3.3,.58,4.13,.37,iron);
  f.doors(-5.94,3.43,-3.16,1,stone);
  box(-5.99,3.25,-2.09,1.63,.43,2.22,brick);
  for(let i=0;i<16;i++){
    const x=-10.66+i*.25,y=.19+i*.207;
    box(x,y/2-.57,-2.17,.26,y+1.14,1.87,brick);
    box(x,y+.48,-1.32,.042,1,.051,iron);
  }
  f.add(new T.BoxGeometry(5.32,.094,.08).rotateZ(.69),-8.8,2.72,-1.32,iron);
  return finish();
}

function granville(ctx,edge,name,x,z,w,d){
  const f=court(ctx,edge),{box,face,finish}=f;
  const h=32.91,ground=z+d/2;
  const block=wing(f,x,z,0,w,d,-4.74,h,'#8d4237',(side,span,j)=>{
    if(j%2){
      side.box(0,14.69,.09,d-.07,36.38,.53,stone);
      side.box(d*.224,15.42,.38,3.61,34.53,.21,slate);
      for(let k=0;k<72;k++)side.box(d*.224,k*.45,.51,3.57,.11,.11,silver);
      return;
    }
    side.box(0,3.63,.11,w,.68,.21,stone);
    const n=Math.round(span/7.6);
    for(let i=0;i<=n;i++){
      const px=(i-n/2)*(span-2)/n;
      side.box(px,15.28,.12,1.79,34.79,.31,slate);
      for(let k=0;k<10;k++){
        strip(side,px,k*3.24+1.75,.31,1.56,2.29,'#6b8296');
        strip(side,px,k*3.24+2.44,.35,1.58,.11,silver);
      }
      side.box(px,16.28,.34,.16,32.79,.16,iron);
    }
  });
  block.box(0,h+.07,0,w+.45,.98,d+.44,slate);
  block.box(1,h+1.51,0,13.65,2.71,d*.65,stone);
  const core=face(0,ground);
  core.box(0,14.26,-ground/2,7.52,33.8,.96-ground,slate);
  f.windows(0,17.36,.53,6.4,26.59,5,iron);
  for(let j=1;j<=9;j++)box(0,j*3.24+.23,.74,6.61,.76,.17,slate);
  f.windows(0,1.69,.49,7.08,3.24,6,iron);
  canopy(f,0,.11,.78,'GRANVILLE   •   '+name,7.18);
  return finish();
}

function agora(ctx){
  const f=court(ctx,2),{box,face,finish}=f;
  box(7,1.12,-27.62,33.68,8.58,33.61,red);
  box(7,5.5,-27.62,33.96,.34,34.07,slate);
  box(28.97,.42,-22.17,10.89,7.84,8.13,red);
  box(0,.6,-5.52,48.63,8.42,11.04,red);
  box(0,4.92,-5.52,49.12,.42,11.49,ivory);
  for(const x of [-13.68,13.68]){
    const side=face(x,0);
    side.windows(0,2.03,.04,19.92,3.83,12,slate);
    side.box(0,3.11,.26,20,.13,.14,iron);
  }
  f.windows(0,1.89,.05,7,3.59,7,iron);
  f.doors(0,.015,.31,2,iron);
  canopy(f,0,.08,.37,'THE AGORA',7.25);
  return finish();
}

export const villagesLandmarks={
  w44341396:c=>quad(c,9,'ALDERMAN',53.6,14.2),
  w44341408:c=>quad(c,14,'KENAN',63.2,15.32),
  w44341680:c=>quad(c,3,'MCIVER',53.83,13.81),
  w44341299:c=>quad(c,20,'SPENCER',52.1,11.92),
  w44342540:c=>parker(c,5,'PARKER'),w44342277:c=>parker(c,4,'TEAGUE'),
  w44342803:c=>parker(c,5,'AVERY'),w44341973:carmichael,
  w96059134:c=>ram(c,3,1,90,-5),w96059140:c=>ram(c,2,2,52.46,0),
  w96059144:c=>ram(c,0,3,83.81,0),w96059135:c=>ram(c,5,4,76.61,6.81),
  w96059142:c=>ram(c,4,5,65.44,-.47),
  w137929293:c=>baity(c,1,[[0,-11,0,91.68,21.96]]),
  w137929294:c=>baity(c,3,[[0,-11.83,0,92.35,23.65]]),
  w137929295:c=>baity(c,5,[[-2.41,-11.83,0,42.66,23.65],[-42.63,2.59,.647,52.08,22.8]]),
  w137929296:c=>baity(c,44,[[-25.61,-1.38,.461,51.6,25.53],[19,-3,-.554,39.2,21.14]]),
  w137929297:c=>baity(c,0,[[5.3,-10.83,0,56.8,21.73],[43.4,5.96,-1.032,49.7,25.14]]),
  w44346167:baityHouse,
  w44343669:c=>granville(c,14,'SOUTH',-1.72,-9.04,64.43,14.39),
  r9360693:c=>granville(c,0,'WEST',-14.29,-7.35,65.85,14.7),
  r9360693_1:c=>granville(c,11,'EAST',12.41,-13.73,59.27,14.79),
  w44343272:agora,
};
