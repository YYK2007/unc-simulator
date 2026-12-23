import { bellTower,bellTowerWalk,wallaceWalk,onWallace } from './landmarks/decks.js';
import { court,courtyardWalk } from './landmarks/courtyard.js';
import { governmentDeck } from './landmarks/governmentDeck.js';
import { medicalPorch,dentalWalk } from './landmarks/dentalBridge.js';
import { medicalBridge } from './landmarks/hospitalBridge.js';
import { genomePlaza } from './landmarks/genomePlaza.js';
import { stadiumFrame,westConcourse } from './landmarks/sports.js';
import { lawWalk,lawPorch } from './landmarks/southCampus.js';
import { caudill,passageY,kenanRamp } from './landmarks/sciences.js';
import { cemeteryBarriers } from './landmarks/cemetery.js';
import { downtownWalks,franklin } from './downtownRoad.js';
import { polkRamps,deySteps } from './landmarks/polk.js';
import { polkBarriers } from './landmarks/polkTerrace.js';
import { Grid, toPts } from './geom.js';
import {roadEdges} from './roadEdges.js';
import { edge,frame,sitework } from './sitework.js';
import { ramsHead } from './ramsHead.js';
import { moreheadWalks,westPortico,dial,readers } from './moreheadGrounds.js';

// These have their own treads and/or decks, including the approaches into the Pit.
const tailored=new Set([141319693,276920424,274659683,96061325,163501137,163501138,303814637,584490395,
  46470077,46470086,636369784,659132403,659132406,712665704,514638255,46470090,
  189480705,189480702,37707164,189480704,
  163350863,709251346,709251347,709251348,709251349,709251350,709251351,
  316207476,640654068,640654069,640654070,
  163350866,106487036,106487035,106486985,690831487,741037712,
  // These map lines coincide with detailed building entrance geometry.
  45341845,712665705,712665706,44271412,712665703,712665701,401794072,
  401794073,401794074,44271358,625314488,42840316,1148931829,722635536,
  722635535,722635532,163360888,46481855,46481860,44271381,44271327,
  44273469,45341852,45341853,44946447,44946252,44946251,45184835,
  45184865,45208459,45184843,44946449,45208455,45208456,303665263,
  45214405,45184833,45184846,276505618,45343837,45341850]);
const iron='#333639',cap='#cfc3af',brick='#9a5441';
const davie=frame(-624.7,644.45,.448391323);
const wilson=frame(-669.7,966,Math.atan2(8,17.8));
const davis=frame(-485.55,833.65,.442);

// The 39-step walk between Kenan and Caudill ends in a covered passage.
// The DEM averages the hillside under the building into this raised walk.
function caudillWalk({surface,beam,rail,barrier,land},lines){
  const P=caudill.world,y=passageY;
  function strip(a,b,w,lo,hi,n=0){
    const {at}=edge(a,b);
    surface(a,b,w,lo,hi,{n});
    const depth=Math.max(.42,lo-land(...a),hi-land(...b))+.33;
    beam(a,b,lo-depth/2-.014,hi-depth/2-.014,w,depth,brick);
    for(const side of [-1,1])rail(at(0,side*(w/2-.1)),at(1,side*(w/2-.1)),lo,hi);
  }
  const runs=[189480705,189480702,37707164,189480704].map(id=>lines.find(l=>l.id===id));
  let prev,low=land(...runs[0].p)+.02;
  const rise=(y-.318-low)/39;
  for(const l of runs){
    const [a,b]=toPts(l.p),top=low+rise*l.n;
    if(prev)strip(prev,a,2.58,low,low);
    strip(a,b,2.58,low,top,l.n);
    low=top;prev=b;
  }
  strip(prev,P(.34,3.03),2.58,low,low);
  surface(P(.34,3.7),P(.34,2.93),5.98,low,low);
  surface(P(.34,2.94),P(.34,2.16),5.98,low,y,{n:2});
  beam(P(.34,4.04),P(.34,2.16),low-2,low-2,5.98,3.97,brick);
  surface(P(.34,2.17),P(.34,-10),6.04,y,y);
  beam(P(.34,2.17),P(.34,-10),y-1.93,y-1.93,6.04,3.83,brick);
  const next=P(.34,-15.2),h=land(...next)+.02;
  surface(P(.34,-10),next,6.04,y,h);
  beam(P(.34,-10),next,y-.67,h-.67,6.04,1.3,brick);
  for(const s of [-1,1]){
    const p=P(.34+s*1.48,0);
    barrier(p,p,y,y,1.11,.22);
    rail(P(.34+s*2.9,3.75),P(.34+s*2.9,2.16),low,y);
    rail(P(.34+s*2.9,2.16),P(.34+s*2.9,0),y,y);
  }
}

// At B the map labels the whole 38 m approach as stairs. The county profile
// stays level for 14 m, then climbs in three flights. At D there is a shorter
// level run before the climb. Distances are measured from the low end.
function smithWalks({land,post,beam,barrier,rail,surface},lines){
  for(const [id,w,flights] of [
    [106487036,3.08,[[13.55,19.86,-8.41,15],[21.54,27.27,-6.12,14],[28.69,35.14,-3.72,15]]],
    [106487035,5.42,[[0,6.66,-11.74,16]]],
    [106486985,8.54,[[5.1,8.58,-12.47,9],[9.66,12.88,-11.12,9]]],
  ]){
    const [a,b]=toPts(lines.find(l=>l.id===id).p),{at,length}=edge(a,b);
    let y=land(...a)+.02,last=0;
    const pt=(d,u=0)=>at(d/length,u);
    function strip(d,top,n){
      if(d-last<.04)return;
      const p=pt(last),q=pt(d);
      surface(p,q,w,y,top,{n,concrete:true});
      beam(p,q,y-.404,top-.404,w,.79,'#b6ad9a');
      if(n||d-last<3)for(const u of w>5?[.1-w/2,0,w/2-.1]:[.1-w/2,w/2-.1]){
        rail(pt(last,u),pt(d,u),y+.05,top+.05);
      }
      last=d;y=top;
    }
    for(const [start,end,level,n] of flights){
      strip(start,Math.max(y,land(...pt(start))+.06),0);
      strip(end,level,n);
    }
    strip(length,land(...b)+.02,0);
  }
  // Long benches on the lip of the wooded hillside at B.
  const P=frame(-166.3,2064.2,3.8705).world;
  for(const u of [1,8]){
    const a=P(u-2.78,17.07),b=P(u+2.78,17.07),y=land(...a),h=land(...b);
    for(const p of [a,b])post(p,land(...p)-.18,.65,.42,'#82796e','square');
    beam(a,b,y+.47,h+.47,.68,.18,'#d5c8b6');
    barrier(a,b,y,h,.55,.65);
  }
}

function entrances(site){
  const {land,surface,barrier}=site;
  const D=davis.world;
  for(let i=0;i<7;i++){
    const x=-47.72+15.74*i;
    const a=D(x-5.53,37.42),b=D(x+5.53,37.42);
    for(const p of [a,b])barrier(p,p,land(...p),land(...p),8,1.1);
    barrier(a,b,16.1,16.1,.5,.33);
    barrier(D(x-5.76,32.57),D(x+5.76,32.57),15,15,9,.39);
  }
  for(const v of [-3.8,12.8])barrier(D(-55.3,v),D(-47.9,v),15.72,15.72,1.92,1.45);
  // The sidewalk at Davie climbs across the bottom of the stairs. Far left
  // there is only one riser, on the east end all five are exposed.
  const polk=frame(-775.4,736.15,.424832163);
  for(const [x,z,u,v] of polkBarriers)barrier([x,z],[u,v],land(x,z),land(u,v),1,.15);
  for(const d of [-10.3,10.9]){
    const p=polk.world(d,35.32);barrier(p,p,21.74,21.74,5,.19);
  }
  const P=davie.world,level=land(...P(13,2.9))+.67;
  surface(P(7.31,2.07),P(7.31,.32),12.016,level-.63,level,{n:5,draw:false});
  surface(P(7.31,.33),P(7.31,-2.12),12.016,level,level,{draw:false});
  barrier(P(1.3,-1.66),P(13.32,-1.66),level,level,4,.22);
  surface(P(1.3,2.92),P(13.32,2.92),2.35,level-.11,level-.63);
  for(const [a,b] of [[-9.448,1.19],[13.34,32.09]])barrier(P(a,.47),P(b,.47),level-.8,level-.8,1.48,.42);
  const A=frame(-766,585.7,-1.145).world;
  const landing=land(...A(0,17.4))+1.74;
  surface(A(0,17.62),A(0,14.648),7.95,landing-1.8655,landing-.1255,{n:10,draw:false});
  surface(A(0,14.648),A(0,12.4),7.95,landing,landing,{draw:false});
  // The concrete ramp at Kenan Labs curves from South Road to a recessed entrance.
  const K=frame(-791,1068.25,.435682).world;
  const ramp=(t,side=0)=>K(kenanRamp.x(t)+side,t);
  for(let i=0;i<12;i++){
    const a=kenanRamp.y(i),b=kenanRamp.y(i+1);
    site.rampPanel(ramp(i,-1.68),ramp(i,1.68),ramp(i+1,1.68),ramp(i+1,-1.68),a,b,false);
    for(const d of [-1.76,1.76])barrier(ramp(i,d),ramp(i+1,d),a-1.48,b-1.48,2.52,.22);
  }
  const F=frame(-217.3,553.2,.2054).world;
  // Forest Theatre. Follow the sand and curved lip, then the stone aisle.
  const stage=land(...F(0,0))+.156;
  for(let i=-3;i<=3;i++){
    const a=i*.421,x=9.54*Math.sin(a),z=-2.68-10.45*Math.cos(a);
    const dx=2.2*Math.cos(a),dz=2.2*Math.sin(a);
    barrier(F(x-dx,z-dz),F(x+dx,z+dz),stage,stage,3.4,.54);
  }
  for(let x=-8.8;x<8.8;x+=.4){
    const d=10.65*Math.sqrt(1-((x+.2)/8.92)**2);
    surface(F(x+.2,-2.34-d),F(x+.2,d-2.34),.407,stage,stage,{draw:false});
    if(Math.abs(x+.2)>7.7)continue;
    const edge=8.035-.0095*(x+.2)**2;
    surface(F(x+.2,edge-.45),F(x+.2,edge),.407,stage,stage,{draw:false});
    surface(F(x+.2,edge),F(x+.2,edge+1.35),.407,stage-.149,stage+.298,{n:3,draw:false});
  }
  for(const [start,end,count] of [[9.38,11.38,5],[11.38,35.93,45],[39.8,43,6]]){
    const run=(end-start)/count;
    for(let i=0;i<count;i++){
      const v=start+i*run,y=land(...F(0,v+run))+.03;
      surface(F(0,v),F(0,v+run),1.27,y,y,{draw:false});
      site.beam(F(-.635,v+run/2),F(.635,v+run/2),y-.2,y-.2,run+.005,.4,i%2?'#a69c88':'#8e887a');
    }
  }
  for(const s of [-1,1]){
    const a=F(s*2.46,37),b=F(s*12,37),tower=F(s*16.14,21.9);
    barrier(a,b,land(...a),land(...b),1,.45);
    barrier(tower,tower,land(...tower),land(...tower),5,3);
  }
  // Wilson's projected portico is open. The climb starts out on the quad.
  const Q=wilson.world,y=land(...Q(0,0));
  surface(Q(0,-5.12),Q(0,0),18,y-.22,y+2.57,{n:16,draw:false});
  surface(Q(0,0),Q(0,5.77),18.5,y+2.57,y+2.57,{draw:false});
  barrier(Q(-9,5.5),Q(9,5.5),y+2.57,y+2.57,5,.26);
  for(const i of [-1,1]){
    for(const d of [1.62,9.26])barrier(Q(i*d,-5.12),Q(i*d,0),y-.22,y+2.57,1,d>2?.6:.07);
    for(const d of [1.66,4.98,8.3]){
      const p=Q(i*d,3.52);barrier(p,p,y+2.57,y+2.57,10,1.35);
    }
  }
  const plaza=frame(-1407.26,655.89,.439535).world;
  for(const s of [-1,1]){
    for(const [a,b] of [[plaza(-5,s*2.2),plaza(5,s*2.2)],[plaza(s*5,-2.2),plaza(s*5,2.2)]]){
      barrier(a,b,land(...a),land(...b),.54,.49);
    }
  }
  for(const [x,z,angle,width] of [[-837.7,568.3,.43,3.14],[-625.7,864.5,-2.71,3.16]]){
    const f=frame(x,z,angle).world;
    barrier(f(-width*.5,0),f(width*.5,0),land(x,z),land(x,z),2,.61);
  }
  for(const [x,z] of [[-720.4,853.4],[-827.5,624.9],[-841.3,594.8]]){
    const p=[x,z],bottom=land(x,z);barrier(p,p,bottom,bottom,6,x===-720.4?1.2:2.1);
  }
}

const winston=frame(-325.5414,901.398,-2.9141),joyner=frame(-385.3395,739.4167,-1.1285);

// Collision rings remain the original OSM footprint except at walk-in recesses.
const outdoor=frame(373.25,1266.25,2.813);
const mccoll=frame(-305.75,2060.55,1.796);
const kenanCenter=frame(-294,2034,.227);
export function porch(id,x,z){
  if(id==='w44343948'){
    const [u,v]=court.local(x,z);
    return u< -21.27&&v>27.17&&v<(u< -25.45?29.73:31.06);
  }
  if(id==='w44410585')return x> -853.75&&x< -851.76&&z>1190&&z<1197;
  if(id==='w44341392')return onWallace(x,z);
  if(id==='w130520286'){
    const [u,v]=bellTower.local(x,z);
    return u>30.34&&v> -38.4&&v< -32.43;
  }
  if(id==='w44342620'){
    const [u,v]=outdoor.local(x,z);
    return u> -8.83&&u< -6.81&&v> -16.4&&v<1;
  }
  if(id==='w44664431'){
    const [u,v]=mccoll.local(x,z);
    return u> -54&&u< -46&&v> -5.41&&v< -.47;
  }
  if(id==='w44345524'){
    const [u,v]=kenanCenter.local(x,z);
    return u>29&&u<38&&v>1.27&&v<11.8;
  }
  if(medicalPorch(id,x,z))return true;
  if(id==='r318179')return lawPorch(x,z);
  if(id==='w187098628'){
    const [u,v]=stadiumFrame.local(x,z);
    return u>-114.04&&u<-104.46&&Math.abs(v)<44;
  }
  if(id==='w303665264'){
    // Winston–Connor passage below the residential connector.
    const [u,v]=winston.local(x,z);return v<11.42&&v>7.16&&u>-23&&u<-13;
  }
  if(id==='w44410590'){
    const [u,v]=joyner.local(x,z);return u>49.17&&u<54.5&&v>-10&&v<-3.12;
  }
  if(id==='w44343213'){
    const [u,v]=davis.local(x,z);
    return v>32.5&&u>-54.5&&u<53.65;
  }
  if(id==='w37707138'){
    const [u,v]=caudill.local(x,z);
    return Math.abs(u-.34)<2.67&&v>-10.61&&v<.6;
  }
  if(id==='w44341651'){
    const [u,v]=westPortico.local(x,z);
    return Math.abs(u)<7.26&&v>.31&&v<9;
  }
  if(id==='r9599569'||id==='w130764237'||id==='w135165674'||id==='w44685576')return true;
  if(id==='w30677827'){
    const [u,v]=wilson.local(x,z);return Math.abs(u)<8.93&&v>=-.8&&v<5.25;
  }
  if(id==='w30756092'){
    const [u,v]=davie.local(x,z);return u>1.38&&u<13.24&&v>=-1.36&&v<.8;
  }
  return false;
}

// Adjacent stair segments share a single landing. Trim both flights at
// corners so neither the last riser nor a handrail cuts across the turn.
function stairs(site,{details,paths}){
  const {land,beam,surface,rail}=site;
  const nodes=new Map(),runs=[];
  function landing(p){
    const k=p.join(',');
    if(!nodes.has(k))nodes.set(k,{p,y:land(...p)+.02,links:0,radius:Infinity});
    return nodes.get(k);
  }
  for(const l of details.lines){
    if(l.k!=='steps'||tailored.has(l.id))continue;
    const pts=toPts(l.p),w=Math.min(15,l.w||2.4);
    // The north branch beside the east lot descends to a common landing.
    if(l.incline==='down'||(l.incline!=='up'&&land(...pts.at(-1))<land(...pts[0])))pts.reverse();
    const lengths=pts.slice(1).map((b,i)=>edge(pts[i],b).length);
    const total=lengths.reduce((s,d)=>s+d,0);
    let d=0,count=0;
    for(let i=0;i<lengths.length;i++){
      const len=lengths[i];
      if(len<.24)continue;
      const a=landing(pts[i]),b=landing(pts[i+1]);
      for(const q of [a,b]){q.links++;q.radius=Math.min(q.radius,w/2,len*.38)}
      d+=len;
      const n=l.n?Math.max(1,Math.round(l.n*d/total)-count):0;
      count+=n;
      runs.push({a,b,w,len,n,l});
    }
  }
  // Many pairs of flights have a short separate footway between them.
  // Join them at a single level instead of adding overlapping exit ramps.
  const links=[];
  for(const {p,k,w} of paths){
    if(k!=='path'||p.length!==4||Math.hypot(p[0]-p[2],p[1]-p[3])>4)continue;
    const a=nodes.get(p.slice(0,2).join(',')),b=nodes.get(p.slice(2).join(','));
    if(!a||!b)continue;
    a.deck=b.deck=true;
    links.push({a,b,w});
  }
  for(let i=0;i<4;i++){
    for(const {a,b,n,len} of runs){
      const rise=n?Math.min(1.66,n*.094):Math.min(.31,len*.09);
      b.y=Math.max(b.y,a.y+rise);
    }
    for(const {a,b} of links)if(Math.abs(a.y-b.y)<.55)a.y=b.y=Math.max(a.y,b.y);
  }
  for(const {a,b,w} of links){
    surface(a.p,b.p,w,a.y,b.y);
    beam(a.p,b.p,a.y-.404,b.y-.404,w,.78,'#aea395');
  }
  for(const {a,b,w,len,n,l} of runs){
    const {at}=edge(a.p,b.p);
    const t=a.links>1?a.radius/len:0,end=b.links>1?1-b.radius/len:1;
    const low=at(t),high=at(end),y0=a.y,y1=b.y;
    const count=n||Math.max(2,Math.round(Math.max((y1-y0)/.166,Math.min(len*(end-t)/.39,16))));
    const color=l.material==='brick'?brick:'#aea395';
    for(const [u,v,y] of [[0,t,y0],[end,1,y1]])if(u!==v){
      surface(at(u),at(v),w,y,y);beam(at(u),at(v),y-.395,y-.395,w,.765,color);
    }
    surface(low,high,w,y0,y1,{n:count,concrete:l.material==='concrete'});
    beam(low,high,y0-.38,y1-.38,w,.75,color);
    if(!b.deck&&b.links===1&&y1-land(...b.p)>.15){
      const tail=at(1+Math.min(5,(y1-land(...b.p))*3.7)/len);
      surface(high,tail,w,y1,land(...tail)+.015);
      beam(high,tail,y1-.399,land(...tail)-.385,w,.78,color);
    }
    if(l.rail)for(const s of [-1,1]){
      const offset=s*(w/2-.123);
      rail(at(t,offset),at(end,offset),y0+.048,y1+.048);
    }
  }
}
function bridge(site,l,pts){
  if(l.id===135165250||l.id===1308022843)return medicalBridge(site,l,pts);
  const {surface,beam,rail,post,land}=site;
  // One mapped walkway is a closed boundary, not a centreline.
  if(l.id===1445302730)pts=[[-943.15,1038.65],[-965.15,1004.55]];
  const span=pts.slice(1).map((b,i)=>edge(pts[i],b));
  const total=span.reduce((n,s)=>n+s.length,0),w=l.id===1445302730?2.04:l.w||2.45;
  const y0=land(...pts[0])+.045,y1=land(...pts.at(-1))+.045;
  let walked=0,prev=y0;
  for(const [i,{length,at}] of span.entries()){
    if(length<.02)continue;
    walked+=length;
    const next=Math.max(land(...pts[i+1])+.045,y0+(y1-y0)*walked/total);
    surface(pts[i],pts[i+1],w,prev,next,{bridge:true});
    beam(pts[i],pts[i+1],prev-.166,next-.166,w,.311,l.material==='wood'?'#775237':'#8f8780');
    if(l.rail!==false)for(const s of [-1,1])rail(at(0,s*(w/2-.07)),at(1,s*(w/2-.07)),prev,next,true);
    for(let j=7;j<length-2;j+=10){
      const p=at(j/length),y=land(...p),top=prev+(next-prev)*j/length-.15;
      if(top>y+.1)post(p,y-.2,top-y+.2,.45,'#868684','square');
    }
    prev=next;
  }
}

function wall(site,l,a,b){
  const {land,beam,post,barrier}=site;
  const {length,at}=edge(a,b);
  if(length<.042)return;
  const k=l.k,kerb=k==='kerb',fence=k==='fence',hedge=k==='hedge',chain=k==='chain';
  const garden=l.id>=721700518&&l.id<=721700521;
  const w=l.w||(kerb?.2:fence||chain?.058:hedge?.54:garden?.25:.335);
  const h=Math.min(3,l.h||(kerb?.117:fence?1.31:hedge?.56:garden?.36:chain?.68:k==='retaining_wall'?.75:.51));
  const color=hedge?'#253c19':garden||l.material==='stone'?'#958674':l.material==='concrete'||kerb?'#c3bbae':brick;
  const n=Math.ceil(length/(chain?2.4:fence?2.9:4.2));
  for(let j=0;j<n;j++){
    const p=at(j/n),q=at((j+1)/n),y=land(...p),v=land(...q);
    if(fence||chain){
      post(p,y-.1,h+.2,.077,iron);
      if(j===n-1)post(q,v-.1,h+.2,.077,iron);
      if(chain){
        const mid=at((j+.5)/n),m=(y+v)*.5+h-.21;
        beam(p,mid,y+h,m,.028,.028,iron);beam(mid,q,m,v+h,.028,.028,iron);
      }else{
        for(const t of [.2,.6,1])beam(p,q,y+t*h,v+t*h,.041,.048,iron);
      }
    }else{
      beam(p,q,y+h/2-.13,v+h/2-.13,w,h+.26,color);
      if(!kerb&&!hedge)beam(p,q,y+h+.023,v+h+.023,w+.066,.081,garden?'#a49580':cap);
    }
    if(h>.3&&!hedge)barrier(p,q,y,v,h,w);
  }
}

// Reserve curbs for explicitly mapped sidewalks. The many footpaths through
// lawns stay flush unless the data or a reviewed entrance says otherwise.
function sidewalks(site,data,roads){
  const cuts=new Grid(10);
  const cut=(x,z)=>cuts.add([x,z],x-4,z-4,x+4,z+4);
  for(const [k,x,z] of data.details.points)if(k==='ramp')cut(x,z);
  for(const {p,cross} of [...data.paths,...roads.crossings])if(cross){cut(p[0],p[1]);cut(...p.slice(-2))}
  function rise([x,z]){
    let d=4;
    for(const [a,b] of cuts.at(x,z))d=Math.min(d,Math.hypot(x-a,z-b));
    return .018+.108*Math.max(0,Math.min(1,(d-.84)/1.53));
  }
  for(const {p,w,walk,id} of data.paths){
    if(!walk||id)continue;
    for(let j=2;j<p.length;j+=2){
      const a=p.slice(j-2,j),b=p.slice(j,j+2),{length,at}=edge(a,b);
      if(length<.08)continue;
      const steps=Math.ceil(length/1.82);
      for(let i=0;i<steps;i++){
        const [x,z]=at((i+.5)/steps);
        if(x<-2200||x>2210||z<-2700||z>2700)continue;
        const [u,v]=franklin.local(x,z);
        if(u>-838&&u<319&&Math.abs(v)<16.8)continue;
        const t=i/steps,next=(i+1)/steps;
        const clip=roads.sidewalk(at(t),at(next),w);
        if(!clip)continue;
        const {left,right,start,end}=clip,center=(left+right)/2;
        const l=at(t,center),r=at(next,center);
        const y0=Math.min(rise(l),.012+.114*start),y1=Math.min(rise(r),.012+.114*end);
        site.sidewalk(l,r,right-left,y0,y1);
        for(const offset of [left,right]){
          const c=at(t,offset),d=at(next,offset);
          site.beam(c,d,site.land(...c)+y0-.139,site.land(...d)+y1-.139,.104,.28,'#b9b2a2');
        }
      }
    }
  }
}

function furniture(site,[k,x,z]){
  if(k==='crossing'||k==='ramp'||k==='flagpole')return;
  // A mapped lamp lands in the lane in front of the Bell Tower Deck arm.
  if(k==='street_lamp'&&x===-718.3&&z===1278.6){x-=1.98;z+=4.6}
  const {post,beam,heightAt,barrier}=site;
  const p=[x,z],y=heightAt(x,z);
  if(k==='street_lamp'){
    post(p,y-.08,.22,.345,iron);post(p,y+.11,.38,.212,iron);
    post(p,y+.38,3.14,.112,iron);post(p,y+3.49,.103,.226,iron);
    post(p,y+3.57,.524,.402,'#e4d9b0','shade');
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      post([x+.147*Math.cos(a),z+.147*Math.sin(a)],y+3.55,.568,.029,iron,'square');
    }
    post(p,y+4.086,.094,.468,iron);post(p,y+4.154,.127,.171,iron);
    post(p,y+4.259,.101,.061,iron);
    barrier(p,p,y,y,3.5,.15);return;
  }
  if(k==='lift_gate'){
    const [u,v]=dial.local(x,z);
    if(readers.some(([a,b])=>Math.hypot(a-u,b-v)<.2))return;
  }
  if(k==='bollard'||k==='lift_gate'){
    post(p,y-.1,.99,.158,k==='bollard'?iron:'#c39131');post(p,y+.732,.053,.163,cap);
    barrier(p,p,y,y,.85,.17);return;
  }
  if(k==='bus_stop'){
    post(p,y-.03,2.74,.061,'#918e83');
    beam([x-.22,z],[x+.22,z],y+2.43,y+2.43,.059,.62,'#326897');
    for(const d of [2.26,2.39,2.58])beam([x-.14,z],[x+.14,z],y+d,y+d,.067,.053,'#f4ecdb');
    return;
  }
  if(k==='waste_basket'||k==='drinking_water'){
    const bin=k==='waste_basket',r=bin?.551:.23;
    post(p,y-.05,.98,r,iron);post(p,y+.9,.088,r+.064,bin?'#4b5354':'#b5b8ba');
    barrier(p,p,y,y,1,r);return;
  }
  if(k==='bench'){
    const f=frame(x,z,.443);
    for(const d of [-.19,-.06,.07,.2])beam(f.world(-.94,d),f.world(.94,d),y+.462,y+.462,.117,.069,'#865335');
    for(const h of [.67,.825])beam(f.world(-.94,-.204),f.world(.94,-.204),y+h,y+h,.056,.133,'#835131');
    for(const d of [-.78,.78])for(const u of [-.206,.2])post(f.world(d,u),y-.11,u<0?1.02:.55,.061,iron);
    barrier(f.world(-.89,0),f.world(.89,0),y,y,.58,.5);return;
  }
  if(k==='bicycle_parking'){
    const f=frame(x,z,.443);
    for(const u of [-.88,0,.88]){
      const a=f.world(u,-.34),b=f.world(u,.34);
      for(const q of [a,b])post(q,y-.07,.826,.054,iron);
      beam(a,b,y+.753,y+.753,.052,.054,iron);
    }
  }
}

function lenoirWalks({land,beam,barrier,post,surface,sidewalk}){
  const P=frame(-587.6,851.6,-2.7).world;
  // Shallow paved approach to the north gable. Leave each set of doors
  // clear and keep the two railings solid when approached from the side.
  for(let x=-13;x<6.9;x+=2)sidewalk(P(x,3.54),P(x+2,3.54),3.88,.067,.067);
  for(const x of [-11,-7,-3,1,5]){
    const a=P(x-2,1),b=P(x+2,1);
    surface(a,b,2.3,land(...a)+.095,land(...b)+.095,{concrete:true});
  }
  const iron='#454947';
  for(const x of [-1.806,1.806]){
    const a=P(x,.48),b=P(x,3.93),lo=land(...a)+.09,hi=land(...b)+.046;
    for(let i=0;i<=19;i++)post(P(x,.48+i*3.45/19),lo+(hi-lo)*i/19-.04,.994,i%19?.027:.067,iron,'square');
    for(const h of [.179,.956])beam(a,b,lo+h,hi+h,.059,.048,iron);
    barrier(a,b,lo,hi,.982,.069);
  }
  const S=frame(-560.8,908.6,.442).world;
  for(const x of [-1.79,1.79]){
    const a=S(x,.54),b=S(x,3.04);
    barrier(a,b,land(...a),land(...b),1,.059);
  }
  for(const [x,z,w] of [[-2.08,4,.71],[4.94,.64,.7],[9.55,.12,1.82],[17.43,.04,1.82],[23.65,.06,1.82]]){
    const a=S(x-.15,z),b=S(x+.15,z);
    barrier(a,b,land(...a),land(...b),1,w);
  }
}

export function walkways(data,field,roads=roadEdges(data.paths)){
  const site=sitework(field);
  lenoirWalks(site);
  ramsHead(site);
  downtownWalks(site,data.trees);
  courtyardWalk(site);
  moreheadWalks(site);
  caudillWalk(site,data.details.lines);
  smithWalks(site,data.details.lines);
  genomePlaza(site);
  westConcourse(site);
  lawWalk(site);
  governmentDeck(site);
  bellTowerWalk(site);
  wallaceWalk(site);
  dentalWalk(site);
  polkRamps(site);
  deySteps(site);
  sidewalks(site,data,roads);
  // The North Chiller tower bank extends beyond the plant's main footprint.
  site.barrier([-732.01,1318.76],[-676.62,1340.69],site.land(-732.01,1318.76),site.land(-676.62,1340.69),9.5,9.2);
  entrances(site);
  for(const [x,z,u,v] of cemeteryBarriers(data))
    site.barrier([x,z],[u,v],site.land(x,z),site.land(u,v),.64,.51);
  stairs(site,data);
  for(const l of data.details.lines){
    if(tailored.has(l.id)||l.k==='stream'||l.k==='steps')continue;
    const pts=toPts(l.p);
    if(l.k==='bridge'){bridge(site,l,pts);continue}
    for(let i=1;i<pts.length;i++)wall(site,l,pts[i-1],pts[i]);
  }
  for(const p of data.details.points)furniture(site,p);
  return site.finish();
}
