import { stoneLetters } from './polk.js';
import { frame } from '../sitework.js';
import { plazaY,groundRooms } from './genomePlaza.js';

export const caudill=frame(-751.2,1028.3,.428),passageY=13.94;
// OSM way 712322875 turns 4.36 m out from the door. Center the first
// section inside the 6.4 m recess so both parapets clear the return wall.
export const kenanRamp={x:t=>1.14-.4*Math.max(0,t-4),y:t=>10.1-t/48};

// Ground-level references and estimated dimensions in research/Sciences.md.
// Each OSM ring supplies the entire shell including offsets and courtyards.
// Per-building entrance tuples are [outer edge, horizontal offset in metres].
const halls={
  w44341699:['KENAN LABS',36.27,19,kenanRamp.x(0)],
  w44342030:['COKER',17.4,3,-.05],
  w44410585:['WILSON',13.4,13,9.73],
  w44343443:['PHILLIPS',13.3,15,0],
  w44343553:['PEABODY',14.3,0,4.7],
  w128331926:['SITTERSON',16.7,4,-1],
  w157963562:['CHAPMAN',18.9,11,-1],
  w135165674:['BRIDGE',13.64],
  w128331924:['MURRAY',21.7,6,0],
  w128331934:['VENABLE',20.2,2,-7],
  w37707138:['CAUDILL',21.5,15,-4.3],
  w130764237:['GENOME SCIENCES',17.22,9,-.47],
  w44342057:['MITCHELL',12.6,7,0],
  w44342488:['FORDHAM',13.44,2,0],
};
export const scienceLandmarks=Object.fromEntries(Object.keys(halls).map(id=>[id,build]));

const cream='#fff6e6',stone='#d8c8b5',iron='#353339',slate='#55555a';
const brick='#aa5b49',glass='#365060',silver='#bbbfbd',dark='#743f36';
function build({THREE:T,building:b,heightAt,material,flight}){
  const [name,h,front,offset]=halls[b.id],p=b.rings[0];
  const bridge=name==='BRIDGE',genome=name==='GENOME SCIENCES',chapman=name==='CHAPMAN';
  const labs=chapman||['CAUDILL','MURRAY','VENABLE'].includes(name);
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),color=new T.Color();
  const pos=[],norm=[],col=[],idx=[];
  let cx=0,cz=0,u=1,v=0;
  function edge(i){
    const [x,z]=p[i],[a,b]=p[(i+1)%p.length],length=Math.hypot(x-a,z-b);
    cx=(a+x)/2;cz=(b+z)/2;
    u=(x-a)/length;v=(b-z)/length;
    return length;
  }
  const ground=(x,z)=>heightAt(cx+x*u+z*v,cz+z*u-x*v)-b.base;
  // Bake all parts into a single draw per hall.
  function add(g,x,y,z,tint,w=1,h=1,d=1){
    const {position,normal}=g.attributes,offset=pos.length/3;
    color.set(tint);
    for(let n=0;n<position.count;n++){
      const X=x+w*position.getX(n),Z=z+d*position.getZ(n);
      const nx=normal.getX(n),nz=normal.getZ(n);
      pos.push(cx+X*u+Z*v,y+h*position.getY(n),cz+Z*u-X*v);
      norm.push(nx*u+nz*v,normal.getY(n),nz*u-nx*v);
      col.push(color.r,color.g,color.b);
    }
    if(g.index)for(const i of g.index.array)idx.push(i+offset);
    else for(let i=0;i<position.count;i++)idx.push(i+offset);
  }
  function box(x,y,z,w,h,d,c){add(d?cube:plane,x,y,z,c,w,h,d);}
  function beam(x,y,z,w,h,c,r){add(new T.PlaneGeometry(w,h).rotateZ(r),x,y,z,c);}
  const letters=stoneLetters(beam,iron);
  function arc(x,y,z,r,t,c,full=false){
    add(new T.RingGeometry(r-t,r,full?16:10,1,0,Math.PI*(full?2:1)),x,y,z,c);
  }

  function sash(x,y,w,a,z=.04,trim=cream,grid=2){
    const shade=[glass,'#516975','#4b687e','#415263'][Math.round(Math.abs(3*x+y))%4];
    box(x,y,z+.042,w+.17,a+.18,0,trim);
    box(x,y,z+.082,w,a,0,shade);
    for(let i=1;i<grid;i++)box(x+w*(i/grid-.5),y,z+.12,.047,a,0,trim);
    box(x,y+a*.228,z+.12,w,.07,0,trim);
    if(grid===3)box(x,y-a*.189,z+.12,w,.043,0,trim);
    box(x,y-a/2-.135,z+.052,w+.31,.116,.27,stone);
  }
  function label(x,y,z,text,w){
    const size=Math.min(.295,(w-.17)/text.length);
    letters(text,x,y,z,size);
    if(text==='VENABLE')for(const s of [-1,1])beam(x+size*(-2.82+s*.125),y,z,size*1.03,size*.104,iron,s*1.326);
    if(text.includes('K')){
      const dx=x+size*.94*(text.indexOf('K')-(text.length-1)/2);
      box(dx-size/4,y,z,.104*size,size,0,iron);
      for(const s of [-1,1])beam(dx,y+s*size/4,z,.707*size,.104*size,iron,s*.7854);
    }
  }
  function entry(x,y,z,text=name,width=4.61,landing=true){
    const w=Math.min(width*.69,3.73);
    const start=pos.length;
    box(x,y+1.72,z,width,3.61,.48,stone);
    box(x,y+1.57,z+.255,w,3.14,.071,iron);
    for(const s of [-1,1]){
      box(x+s*w*.245,y+1.51,z+.31,w*.48,2.95,.085,silver);
      box(x+s*w*.245,y+1.53,z+.365,w*.421,2.67,0,glass);
      box(x+s*w*.245,y+1.02,z+.39,w*.44,.099,0,silver);
      box(x+s*.129,y+1.32,z+.411,.049,.604,.12,cream);
    }
    box(x,y+3.38,z+.164,width+.27,.53,.45,stone);
    label(x,y+3.38,z+.41,text,width);
    if(!landing){
      // Leave headroom for the crossing above the two lower-level doors.
      if(genome)for(let i=start+1;i<pos.length;i+=3)pos[i]=y+(pos[i]-y)*.79;
      return;
    }
    const n=Math.min(19,Math.max(1,Math.ceil((y-ground(x,z+2))/.176)));
    const lip=[cx+x*u+(z+.855)*v,cz+(z+.855)*u-x*v];
    const r=width/2-.075;
    flight(lip,Math.atan2(v,u),width+.32,b.base+y,n+1,.176,.325,z+.855,n>2?[-r,r]:[]);
    box(x,y-2.68,z+.59,width+.3,5.36,1.18,stone);
    for(let i=1;i<=n;i++)box(x,y-2.7-.176*i,z+1.01+i*.325,width+.32,5.4,.33,'#bcaea1');
    if(n>2)for(const s of [-1,1]){
      const dx=x+s*(width/2-.075);
      for(let i=0;i<=n;i+=2)box(dx,y+.49-i*.176,z+1.16+i*.325,.058,.99,.058,iron);
      add(new T.BoxGeometry(.075,.059,n*.37).rotateX(.496),dx,y+.99-n*.088,z+1.16+n*.1625,iron);
    }
  }
  function pediment(x,y,z,w,rise,c,depth){
    const shape=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,rise)]);
    add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),x,y,z-depth,c);
    for(const s of [-1,1])add(new T.BoxGeometry(Math.hypot(w/2,rise)+.36,.22,depth+.48)
      .rotateZ(-s*Math.atan2(rise,w/2)),x+s*w/4,y+rise/2+.086,z-depth/2,slate);
    box(x,y,z,w+.52,.174,.53,stone);
  }
  function arch(x,y,z,r){
    arc(x,y,z,r,r,glass);
    arc(x,y,z+.04,r+.275,.288,dark);
    for(let j=-3;j<=3;j++){
      const h=r*Math.sqrt(1-j*j/16);
      box(x+j*r/4,y+h/2,z+.076,.058,h,0,silver);
    }
    box(x,y,z+.074,2*r,.104,0,silver);
  }
  const low=bridge?4.92:-6;
  const link=name==='CAUDILL',court=passageY-b.base;
  const kenan=name==='KENAN LABS';
  const masonry=kenan?'#bab3a8':genome?'#345268':name==='MITCHELL'?'#be936e':labs?'#af6249':brick;
  function shell(points,y,depth,c){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}).rotateX(-Math.PI/2),0,y,0,c);
  }
  const wilsonHall=name==='WILSON';
  const soffit=genome?4.12:link?court+3.99:wilsonHall?heightAt(-853,1193.8)-b.base+3.42:low;
  shell(p,soffit,h-soffit,masonry);
  shell(p,h,.18,slate);
  if(wilsonHall){
    // The southwest corner projects over the concrete walk. The lower
    // facade stays on the right of the column instead of closing the tunnel.
    shell(p.slice(2,27),low,soffit-low,masonry);
    shell([p[0],[-854.21,1191.91],[-854.05,1194.89],p[27]],low,soffit-low,masonry);
    shell([p[0],p[1],p[2],p[26],p[27]],soffit-.13,.14,stone);
    box(-853,soffit-.15,1193.74,.55,.1,1.13,cream);
  }
  if(genome)shell(p,soffit-.019,.024,'#d8d4c4');
  if(link){
    // The covered walk lies INSIDE this ring between edges 0 and 12.
    shell(p.slice(1,13),low,soffit-low,masonry);
    shell([...p.slice(13),p[0]],low,soffit-low,masonry);
    edge(0);
    for(const side of [-1,1]){
      box(side*5,court-1.59,-4.86,3.86,11.17,9.74,masonry);
      box(side*3.51,court+1.94,-4.85,1.02,4.14,9.88,stone);
      box(side*5,court+.43,-4.86,3.88,.88,9.91,stone);
      box(side*5,court+3.81,-4.86,3.95,.48,9.88,stone);
      add(new T.CylinderGeometry(.094,.119,1.11,10),side*1.48,court+.545,-.02,'#757776');
      box(side*1.48,court+.925,-.02,.215,.047,.215,silver);
    }
    // Shallow segmental vault beneath the glazed upper corridor.
    const arch=new T.Shape();
    arch.moveTo(-3.03,4.1);arch.lineTo(-3.03,2.76);
    arch.quadraticCurveTo(0,3.62,3.03,2.76);arch.lineTo(3.03,4.1);
    add(new T.ExtrudeGeometry(arch,{depth:9.9,bevelEnabled:false}),0,court,-9.81,stone);
    for(const z of [-2.5,-7.36])box(0,court+3.16,z,1.02,.044,.34,cream);
  }

  if(genome){
    cx=-767.2;cz=1213.35;u=Math.cos(.0465);v=Math.sin(.0465);
    for(const [x,z,a,d] of groundRooms){
      const w=a-x,l=d-z;
      box(x+w/2,1.46,z+l/2,w,5.31,l,'#436276');
      for(const X of [x,a])for(let t=.5;t<l;t+=1.68)box(X,2,z+t,.18,4.19,.074,silver);
      for(const Z of [z,d])for(let t=.5;t<w;t+=1.68)box(x+t,2,Z,.074,4.19,.18,silver);
      box(x+w/2,3.2,z+l/2,w+.13,.106,l+.13,silver);
    }
    // Continuous roof greenhouse with a row of paired translucent ridges.
    box(18.3,h+2.08,-.5,25.6,4.2,70.1,'#86a1aa');
    for(let z=-35.55;z<=34.6;z+=1.4)
      for(const x of [5.5,31.1])box(x,h+2.08,z,.13,4.2,.061,silver);
    for(let i=0;i<14;i++)for(const side of [-1,1]){
      add(new T.BoxGeometry(25.7,.12,2.85).rotateX(side*.46),18.3,h+4.72,-33.05+i*5+side*1.25,'#b1c9ce');
    }
    for(const x of [5.64,30.7])for(let z=-32;z<=33;z+=5.7)
      box(x,4.05,z,.63,.16,.28,'#e2dac3');
    // Doors at the bottom of the recessed stair, facing the inner court.
    cx=-767.2;cz=1213.35;u=Math.cos(.0465-Math.PI/2);v=Math.sin(.0465-Math.PI/2);
    entry(9.65,-3.3,4.77,'LECTURE HALLS',4.28,false);
  }
  function curtain(w,i){
    const n=Math.ceil(w/1.6),tall=h-soffit,mid=h-tall/2;
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5);
      box(x,mid,.048,w/n-.04,tall,0,['#415e6f','#62809a','#4a697e','#597084'][j%4]);
      box(x+w/n/2,mid,.13,.075,tall,.26,silver);
      if(i===11)box(x,mid,.52,.074,tall-.46,.91,'#9e9b8e');
    }
    for(let j=0;j<=3;j++){
      box(0,soffit+j*tall/3,.15,w,.36,.35,'#9ba6a9');
      if(j<3)box(0,soffit+j*tall/3+3.3,.231,w,.067,0,silver);
    }
    box(0,h,.23,w+.47,.54,1.56,cream);
    box(0,soffit,-.62,w,.26,2.22,'#d4cfc3');
    if(i===front){
      box(0,-1.95,.1,w,3,.27,glass);
      entry(offset,-3.3,.48,name,6.3,false);
    }
  }

  function towers(w,i){
    if(w<1)return;
    // Use the deep setbacks of the mapped concrete shell to alternate
    // service cores and glazed laboratories.
    const step=(h-.78)/10;
    box(0,h-.33,.11,w+.18,.66,.43,'#ddd8cb');
    if(i===front){
      const y=10.1-b.base;
      box(0,y+3.67,.11,w-.38,7.74,.24,'#495868');
      for(let j=-1;j<=1;j++)box(j*1.55,y+5.69,.28,.094,3.86,.13,silver);
      box(0,y+7.57,.32,w,.41,.74,stone);
      entry(offset,y,.27,name,3.76,false);
      box(0,y+4.01,.94,w,.29,1.96,slate);
      ramp();
    }else if(w>5.7){
      const n=Math.ceil(w/5.2),pitch=w/n;
      for(let j=0;j<10;j++) {
        const y=step*(j+.52);
        box(0,y+step*.49,.092,w,.12,.21,'#9e9b94');
        if(i%3!==0&&w<8)continue;
        for(let k=0;k<n;k++) {
          const x=(k+.5)*pitch-w/2;
          box(x,y,.08,pitch-.53,2.04,0,glass);
          box(x,y,.127,.09,2.04,.12,iron);
          box(x,y-1.01,.21,pitch-.38,.16,.43,stone);
        }
      }
      for(let k=1;k<n;k++)box(k*pitch-w/2,h/2,.154,.29,h-.71,.39,'#cccbc4');
    }
  }
  function ramp(){
    const x=kenanRamp.x,y=t=>kenanRamp.y(t)-b.base;
    for(let j=0;j<12;j++){
      const t=j+.5,m=x(t),slope=x(j+1)-x(j);
      // Skew each metre of deck to keep both parapets on the same curve.
      function strip(dx,dy,width,height,c){
        const g=new T.BoxGeometry(width,height,1.005);
        g.applyMatrix4(new T.Matrix4().makeShear(0,0,0,0,slope,y(j+1)-y(j)));
        add(g,m+dx,y(t)+dy,t,c);
      }
      strip(0,-1.41,3.66,2.82,stone);
      for(const s of [-1,1]){
        strip(s*1.76,.36,.24,.747,'#bdb4a6');
        strip(s*1.76,1.03,.072,.068,silver);
        box(x(j)+s*1.76,y(j)+.88,j,.057,.31,.063,silver);
        if(j===11)box(x(12)+s*1.76,y(12)+.88,12,.057,.31,.063,silver);
      }
    }
  }
  function laboratory(w,i){
    if(link&&(i===0||i===12)){
      box(0,court+4.37,.044,w,.76,.26,stone);
      box(0,court+4.56,.171,10.14,.815,.26,'#c5b39c');
      label(0,court+4.56,.31,'W LOWRY AND SUSAN S CAUDILL LABORATORIES',9.67);
      const cols=7;
      for(let r=0;r<3;r++){
        const y=court+5.01+r*3.94;
        box(0,y+1.82,.021,w,3.72,.12,'#566970');
        for(let k=0;k<=cols*3;k++){
          const x=w*(k/(cols*3)-.5);
          box(x,y+1.82,.15,k%3?.039:.178,3.72,.147,stone);
        }
        for(let k=0;k<4;k++)box(0,y+1.19*k,.159,w,.047,.071,silver);
        box(0,y+3.78,.082,w,.32,.38,stone);
      }
      box(0,h-.59,.063,w,1.08,.28,slate);
      box(0,h,.3,w+.89,.35,1.72,slate);
      return;
    }
    const count=Math.max(1,Math.round(w/3.66));
    const floor=chapman?4.31:4.22;
    const archway=i===front&&name!=='CAUDILL'&&name!=='VENABLE';
    const level=archway&&name==='MURRAY'?4.05:ground(offset,1.14)+.24;
    box(0,1.68,.055,w,4.04,.21,stone);
    box(0,3.83,.127,w,.26,.39,cream);
    box(0,h-1.12,.122,w,2.22,.303,'#454750');
    for(let j=0;j<6;j++)box(0,h-.37-j*.28,.302,w,.044,0,'#7c7a75');
    box(0,h,.28,w+.87,.35,1.79,slate);
    const rows=chapman?4:5;
    for(let j=0;j<count;j++){
      const x=((j+.5)/count-.5)*w,space=w/count;
      const gap=i===front&&Math.abs(x-offset)<4.11;
      if(space>2.18)for(let k=0;k<rows;k++){
        const y=1.89+k*floor;
        if(gap&&y<level+(archway?8:4))continue;
        const width=Math.min(space-.88,2.16);
        sash(x,y,width,2.63,.202,stone,2);
        box(x,y+1.526,.205,width+.34,.162,.33,stone);
      }
      const dx=x+space/2;
      if(j%2===0&&j<count-1&&(!gap||Math.abs(dx-offset)>4.11)){
        box(dx,h/2+1,.09,.65,h-2,.59,masonry);
        box(dx,h-.98,.43,.31,1.77,.66,stone);
      }
    }
    if(w>25){
      box(-w*.387,h+.966,-1.3,1.78,4.76,2.1,masonry);
      box(-w*.387,h+3.41,-1.3,2,.21,2.24,slate);
    }
    if(i!==front)return;
    if(archway){
      const top=level+4.22;
      box(offset,level+2,.4,6.12,4.43,.17,glass);
      arch(offset,top,.51,3.05);
      if(name==='MURRAY'){
        box(offset,level-.12,1.1,7.02,.31,2.3,stone);
        box(offset,level+.94,2.19,7.03,.067,.069,iron);
        for(let dx=-3.47;dx<3.47;dx+=.432)box(offset+dx,level+.45,2.2,.04,.99,.044,iron);
        box(offset,level+3.45,.7,5.85,.49,.36,cream);
        label(offset,level+3.45,.92,name,5.7);
        entry(offset,ground(offset,2)+.18,.36);
        return;
      }
    }
    entry(offset,level,.52);
  }
  function phillips(w,i){
    const n=Math.max(1,Math.round(w/5.23));
    box(0,h-.63,.061,w,.29,.32,stone);
    box(0,3.68,.061,w,.26,.31,stone);
    for(let t=.5;t<w-.2;t+=2.54)box(t-w/2,h+.46,-.19,1.38,.99,.54,brick);
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5),width=Math.min(3.89,w/n-1.02);
      if(width<1)continue;
      if(i!==front)sash(x,2.27,width*.77,1.69,.14,stone,3);
      box(x,7.91,.057,width+.46,8.16,.23,stone);
      for(const y of [5.71,10.09]){
        sash(x,y,width,2.89,.204,cream,4);
        for(const s of [-1,1])box(x+s*(width/2+.19),y,.317,.168,3.34,.245,cream);
      }
      for(let m=0;m<6;m++)box(x+width*(m-2.5)/6,7.91,.273,.154,.84,0,'#b6a692');
    }
    if(i===front){
      const y=ground(0,2)+.44;
      box(0,4.21,.48,7.11,6.42,1.3,stone);
      for(const s of [-1,1]){
        box(s*3.51,6.82,.31,.701,11.47,.91,cream);
        box(s*3.01,3.88,1.1,.81,5.93,1.19,stone);
      }
      entry(0,y,1.21,name,5.06);
      pediment(0,y+3.98,1.87,5.87,1.19,cream,1.18);
      box(0,10.82,.647,5.38,7.44,.99,brick);
      sash(0,10.22,4.23,4.21,1.23,cream,5);
      box(0,14.31,.52,5.75,.35,1.42,stone);
    }
  }

  function academic(w,i){
    const sitter=name==='SITTERSON',brooks=sitter&&[0,10,11].includes(i);
    const peabody=name==='PEABODY',wilson=name==='WILSON',coker=name==='COKER';
    const rows=sitter||coker?4:3,step=h/rows;
    const count=Math.max(1,Math.round(w/(wilson||peabody?3.1:3.81))),pitch=w/count;
    box(0,h-.113,.068,w+.268,.357,.692,brooks?slate:cream);
    box(0,.319,.061,w,.48,.245,stone);
    if(sitter||peabody||wilson){
      for(let r=1;r<(sitter?4:2);r++)box(0,step*r,.08,w,.287,.184,stone);
    }
    if(sitter&&[0,4,6,10].includes(i)){
      pediment(0,h,.11,w,2.89,brick,5.76);
      for(const s of [-1,1])box(s*.91,h+1.22,.147,1.08,1.16,0,stone);
    }
    if(brooks&&w>21){
      box(0,h,.17,w+.88,.324,1.73,slate);
      box(0,1.617,.16,w-3.55,3.679,.41,'#302c2d');
      for(let j=0;j<8;j++)box(w*.106*(j-3.5),1.75,.379,.85,4.07,.81,brick);
      box(0,3.93,.45,5.32,.491,.54,stone);
      label(0,3.93,.743,'BROOKS',5);
    }
    const special=wilson&&i===front;
    for(let j=0;j<count;j++){
      const x=(j+.5-count/2)*pitch;
      const gap=i===front&&Math.abs(x-offset)<(coker?4:3.17);
      for(let r=0;r<rows;r++){
        if(!r&&(gap||brooks&&w>21))continue;
        if(gap&&r===1&&name==='MITCHELL')continue;
        const y=(r+.53)*step;
        if(w<2.6)continue;
        sash(x,y,Math.min(pitch-1,wilson||peabody?1.31:1.59),sitter&&!brooks?1.37:2.07,
          .1,sitter&&!brooks?silver:cream,wilson||peabody?3:2);
      }
    }
    if(i!==front)return;
    const y=ground(offset,2)+.419;
    if(special){
      entry(offset,y,.12,'WILSON HALL',4.29);
      for(const s of [-1,1]) {
        const dx=offset+s*2.16;
        box(dx,y+1.71,.62,.38,3.51,.44,cream);
        for(const v of [.14,3.31])box(dx,y+v,.62,.52,.26,.55,stone);
      }
      box(offset,y+3.76,.44,5.15,.21,1.24,cream);
      pediment(offset,y+3.92,.94,4.78,.83,brick,1.21);
    }else if(peabody){
      entry(offset,y,.18);
      for(let k=-3;k<=3;k++){
        if(k===0)continue;
        const a=k*.471,x=offset+5.15*Math.sin(a),z=5.15*Math.cos(a);
        for(const [base,r,ht] of [[0,.42,.28],[.28,.301,4.12],[4.4,.439,.29]])
          add(new T.CylinderGeometry(r*.946,r,ht,12),x,y+base+ht/2,z,stone);
      }
      add(new T.CylinderGeometry(5.78,5.78,.692,24),offset,y+4.923,0,stone);
      add(new T.ConeGeometry(5.976,1.482,24),offset,y+5.996,0,slate);
      add(new T.CylinderGeometry(5.9,6.14,2.48,24),offset,y-1.247,0,'#b9ac9e');
    }else if(coker){
      entry(offset,y,.24,'COKER HALL',5.46);
      box(0,y+3.81,1.06,7.52,.34,2.47,slate);
      for(const side of [-1,1]) {
        const x=side*3.28;
        box(x,y+1.77,.15,1.17,3.61,.18,glass);
        for(const dy of [1.17,2.59])box(x,y+dy,.261,1.23,.088,.12,silver);
        box(x,y+1.79,1.78,.158,3.81,.17,iron);
      }
    }else{
      entry(offset,y,.138);
      if(name==='MITCHELL'){
        box(0,y+3.95,1.04,7.54,.48,3.13,stone);
        for(const s of [-1,1])box(s*3.29,y+1.79,2.15,.349,4.11,.38,stone);
      }
      if(name==='FORDHAM'){
        box(-4.43,y+2,.251,4.19,5.04,.739,'#b78369');
        label(-4.43,y+2.44,.651,'FORDHAM HALL',4.1);
      }
    }
  }
  // South Road aerial shows the shallow slopes behind the pale cornices.
  function hip(i,x,z,width,depth,rise){
    edge(i);
    const w=width/2,d=depth/2,r=w-d;
    const corners=[[-w,0,d],[w,0,d],[w,0,-d],[-w,0,-d],[-r,rise,0],[r,rise,0]];
    const g=new T.BufferGeometry();
    const vertices=[0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4].flatMap(k=>corners[k]);
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.computeVertexNormals();
    add(g,x,h+.173,z,slate);
  }
  if(name==='WILSON'){
    hip(13,4.8,-7.65,46,17.6,3.46);
    pediment(4.8,h+.22,1.12,19.78,3.09,brick,8.17);
  }
  if(name==='COKER'){
    hip(3,0,-7.71,62.7,18.42,3.2);
    hip(0,0,-8.34,47.07,17.55,3.15);
  }
  if(name==='MITCHELL'){
    hip(14,8.34,-8.12,42.15,17.42,3.33);
    hip(7,-7.19,-8.57,44.85,18.02,3.35);
  }
  for(let i=0;i<p.length;i++){
    const w=edge(i);
    if(wilsonHall&&(i<=1||i>=26))continue;
    if(kenan)towers(w,i);
    else if(bridge){
      if(w<6)continue;
      box(0,5,.11,w,.84,.39,stone);
      sash(0,9.23,3.41,6.29,.06,silver,3);
      box(0,9.13,.29,3.64,.25,.23,stone);
      for(const s of [-1,1]){
        box(s*(w/2-.44),2.32,0,.81,5.21,.49,stone);
        add(new T.BoxGeometry(w/2-.67,.59,.51).rotateZ(-s*.149),s*(w/4-.42),4.47,.03,stone);
      }
    }else if(w>=2.55){
      if(genome)curtain(w,i);
      else if(labs)laboratory(w,i);
      else if(name==='PHILLIPS')phillips(w,i);
      else academic(w,i);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.setIndex(idx);
  const mesh=new T.Mesh(geo,material);
  mesh.position.y=genome?plazaY:b.base;
  return mesh;
}
