// Individual South Columbia and dental elevations, see research/Health.md.
// Entries specify eave height above terrain datum, principal ring edge and floors.
import {dental as dentalFrame} from './dentalBridge.js';
const halls={
  w30718557:['FedEx Global Education Center',16,3,4],
  w44051214:['School of Nursing',28,10,7],
  w44341669:['ROTC',6.95,2,1],
  w44341750:['Whitehead Hall',11.84,10,3],
  w44342522:['Tate-Turner-Kuralt Building',16.9,9,4],
  w44343065:['Abernethy Hall',8.65,10,2],
  w44959632:['Banks D. Kerr Hall',16.1,10,4],
  w44963127:['Beard Hall',14.3,17,3],
  r19003078:['Koury Oral Health Sciences Building',20.5,19,5],
  r19003079:['Atrium',19,9,5],
  r19003080:['Brauer Hall',19.1,11,5],
  r19003081:['First Dental Building',15.5,1,4],
  r19003082:['Tarrson Hall',21.95,2,5],
};
export const healthLandmarks=Object.fromEntries(Object.keys(halls).map(id=>[id,build]));

const cream='#fff6e1',stone='#d9c8af',brick='#a5503e',light='#eee8d9',slate='#4f525b';
const glass='#40596e',steel='#839098',silver='#bec6c7',sky='#7096ac',navy='#263e55';
function build({THREE:T,building:b,material,heightAt,mergeGeometries,flight}){
  const [name,h,front,floors]=halls[b.id],p=b.rings[0],signs=[];
  const white=b.id==='w44341750',beard=b.id==='w44963127',abernethy=b.id==='w44343065';
  const rotc=b.id==='w44341669',tate=b.id==='w44342522',kerr=b.id==='w44959632';
  const global=b.id==='w30718557',nursing=b.id==='w44051214';
  const koury=b.id==='r19003078',atrium=b.id==='r19003079',brauer=b.id==='r19003080';
  const dental=b.id==='r19003081',tarrson=b.id==='r19003082';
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

  function label(text,x,y,z,width,height,col='#ffffff'){
    const g=new T.PlaneGeometry(width,height).rotateY(Math.atan2(v,u));
    g.translate(cx+x*u+z*v,y,cz+z*u-x*v);
    signs.push({text,g,col});
  }
  function curtain(x,y,z,w,r,step=1.73,c=glass){
    box(x,y,z,w,r,.14,c);
    const n=Math.ceil(w/step);
    for(let j=0;j<=n;j++)box(x+w*(j/n-.5),y,z+.149,.085,r,.18,silver);
    for(let j=.12;j<r;j+=3.87)box(x,y-r/2+j,z+.153,w,.173,.189,silver);
  }
  function hip(x,z,w,d,rise){
    const a=w/2,l=d/2,r=a-l;
    const q=[[-a,0,l],[a,0,l],[a,0,-l],[-a,0,-l],[-r,rise,0],[r,rise,0]];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4].flatMap(k=>q[k]),3));
    g.computeVertexNormals();add(g,x,h+.135,z,slate);
  }


  const shape=ring=>ring.map(([x,z])=>new T.Vector2(x,-z));
  const shell=new T.Shape(shape(p));
  for(const hole of b.rings.slice(1))shell.holes.push(new T.Path(shape(hole)));
  const tint=abernethy?'#dcd4bf':atrium?glass:tarrson?stone:white?'#964832':brick;
  const soffit=koury?30.16-b.base:-6;
  if(koury){
    // Recess the lower storey behind the seven bays of the western arcade.
    const lower=p.slice();
    lower.splice(19,2,dentalFrame.world(2.47,-.4),dentalFrame.world(2.47,-48.7));
    add(new T.ExtrudeGeometry(new T.Shape(shape(lower)),{depth:soffit+6,bevelEnabled:false})
      .rotateX(-Math.PI/2),0,-6,0,tint);
  }
  for(const [start,depth,c] of [[soffit,h-soffit,tint],[h,.162,atrium?sky:slate]])
    add(new T.ExtrudeGeometry(shell,{depth,bevelEnabled:false}).rotateX(-Math.PI/2),0,start,0,c);

  function sash(x,y,z,w,r,classic){
    box(x,y,z+.05,w+.23,r+.22,0,classic?light:stone);
    box(x,y,z+.08,w,r,0,Math.sin(x*8+y)>.47?'#51667a':'#34485a');
    box(x,y,z+.107,w,.074,0,light);
    if(classic){
      for(const dx of [-1,1]){
        box(x+dx*w/6,y,z+.123,.036,r,0,cream);
        box(x,y+dx*r/4,z+.126,w,.04,0,cream);
      }
    }else box(x,y,z+.121,.056,r,0,silver);
    box(x,y-r/2-.09,z+.115,w+.38,.14,.24,stone);
  }
  function doors(x,y,z,w=2.6,frame=steel){
    box(x,y+1.49,z,w,3,.15,frame);
    for(const s of [-1,1]){
      box(x+s*w*.25,y+1.55,z+.084,w*.5-.145,2.69,0,navy);
      box(x+s*w*.25,y+1.14,z+.112,w*.5-.1,.087,.057,frame);
      box(x+s*.14,y+1.17,z+.157,.05,.6,.05,silver);
    }
  }
  function steps(x,y,width,num,landing=0){
    y=ground(x,landing+num*.44);
    flight([cx+x*u+landing*v,cz-x*v+landing*u],Math.atan2(v,u),width,b.base+y+.155*num,num,.155,.44,landing);
    for(let i=0;i<num;i++)box(x,y-.695+i*.155,landing+(num-i)*.44-.22,width,1.7,.442,stone);
    if(landing)box(x,y+.155*num-1,landing/2,width,2,landing,stone);
    return y+.155*num;
  }
  function column(x,y,z,r,height){
    add(new T.CylinderGeometry(r*.89,r,height,10),x,y+height/2,z,cream);
    for(const dy of [.12,height-.12])box(x,y+dy,z,r*2.5,.24,r*2.5,light);
  }
  function pediment(y,z,w,r,c){
    const g=new T.Shape();
    g.moveTo(-w/2,0);g.lineTo(w/2,0);g.lineTo(0,r);g.closePath();
    add(new T.ExtrudeGeometry(g,{depth:.37,bevelEnabled:false}),0,y,z-.37,c);
    box(0,y,z-.16,w+.3,.22,.57,cream);
    for(const s of [-1,1]){
      const strip=new T.BoxGeometry(Math.hypot(w/2,r)+.33,.22,.55);
      add(strip.rotateZ(-s*Math.atan2(r,w/2)),s*w/4,y+r/2,z-.16,cream);
    }
  }
  function cupola(x,z,y,w){
    box(x,y,z,w,.8,w,cream);
    add(new T.CylinderGeometry(w*.41,w*.41,2.13,8),x,y+1.4,z,navy);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      box(x+w*.41*Math.cos(a),y+1.39,z+w*.41*Math.sin(a),.16,2.1,.16,cream);
    }
    add(new T.CylinderGeometry(w*.56,w*.56,.26,8),x,y+2.48,z,light);
    add(new T.ConeGeometry(w*.56,w*.72,8),x,y+2.59+w*.36,z,slate);
    box(x,y+3.1+w*.72,z,.082,1.3,.082,steel);
  }
  const classical=rotc||white||abernethy||beard;
  for(let i=0;i<p.length;i++){
    const w=edge(i);
    // Skip party walls between connected clinical wings.
    if(w<3.9||atrium||(koury&&[9,11,12,13].includes(i))||
       (brauer&&![2,11].includes(i))||(dental&&[0,8].includes(i))||(tarrson&&i>3))continue;
    box(0,h-.15,.08,w+.14,.38,.52,light);
    if(classical)box(0,h-.41,.04,w,.17,.35,stone);
    if(global&&[2,3].includes(i)||nursing&&i===front||koury&&[16,18,19,20].includes(i))continue;
    if(tarrson||brauer){
      // Extend the dental complex's masonry and glazing module around
      // Tarrson, including the brick panels below the windows.
      const n=Math.round(w/2.12),pitch=w/n;
      box(0,-1.8,.021,w,7.6,.083,'#aeaaa1');
      curtain(0,2.26,.152,w-.51,4.55,1.21);
      for(let j=0;j<=n;j+=4)box((j-n/2)*pitch,1.4,.32,.58,6.8,.62,stone);
      for(let j=0;j<=n;j++)box((j-n/2)*pitch,(h+4.5)/2,.211,.216,h-4.55,tarrson?.24:.51,stone);
      for(let k=0;k<4;k++){
        const y=4.6+(k+.5)*(h-4.6)/4;
        box(0,y,.084,w,3.6,.089,brick);
        box(0,y-1.81,.178,w,.16,.36,cream);
        for(let j=0;j<n;j++){
          const x=(j+.5-n/2)*pitch;
          box(x,y,.14,pitch-.23,2.02,0,tarrson?'#46686c':(j+k)%4===0?'#53738a':'#365369');
          box(x,y+(tarrson?.47:-.33),.16,pitch-.21,.05,0,silver);
        }
      }
      continue;
    }
    const tateFront=tate&&[1,3,5,9,13,15,17].includes(i);
    if(tate||nursing||koury){
      const high=tate?8.35:4.13;
      box(0,high/2-2,.014,w,high+4,.072,stone);
      box(0,high,.114,w,.29,.32,light);
    }
    if(tateFront&&i!==9&&i!==3&&i!==15)box(0,h/2,.02,w,h,.088,stone);
    if((rotc||tate||dental)&&i===front)continue;
    const n=rotc&&[0,4].includes(i)?3:
      Math.max(1,Math.round(w/(classical?3.46:nursing?3.31:3.07)));
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5);
      if(i===front&&kerr&&Math.abs(x)<6.1)continue;
      if(nursing&&j%2===0)box(x-w/n*.42,h*.48,.132,.39,h*.97,.49,stone);
      for(let k=0;k<floors;k++){
        const y=rotc?4.32:h-(k+.56)*h/floors;
        if(y<ground(x,.52)+.79)continue;
        if(i===front&&(white&&Math.abs(x)<2&&k===2||abernethy&&k===1||beard&&(k===2||Math.abs(x)<5.5)))continue;
        if(white&&i===18&&k===2&&Math.abs(x-4)<1.6)continue;
        const width=classical?rotc?1.93:1.21:koury?1.82:1.97;
        sash(x,y,.04,width,rotc?3.31:classical?2.13:nursing?1.63:2.12,classical);
      }
    }
  }
  const width=edge(front),y=ground(0,1.4);
  if(white){
    for(const z of [-4.47,-48.2])hip(0,z,18.8,9.69,2.59);
    const door=-.2,level=steps(door,ground(door,1.4),4.02,3,1.25);
    doors(door,level,.12,2.32,light);
    for(const s of [-1,1]){
      box(door+s*1.49,level+1.52,.81,.31,3.05,.34,cream);
      for(const dy of [.14,2.91])box(door+s*1.49,level+dy,.81,.43,.24,.46,light);
    }
    box(door,level+3.27,.66,3.94,.49,1.42,cream);
    box(door,level+3.59,.64,4.17,.16,1.68,slate);
    label(name,door,level+3.27,1.39,3.48,.51,navy);
    edge(5);hip(0,-7.08,38,13.85,2.62);
    edge(18);doors(4.21,ground(4.21,.48),.219,2.58,light);
  }else if(rotc||abernethy||beard){
    if(rotc){
      hip(.18,-12.32,40.5,20.13,4.77);
      cupola(0,-9,h+4.02,1.94);
      for(const s of [-1,1])box(s*12.49,h+2.7,-11,.99,6.48,1.59,brick);
    }else if(abernethy){
      hip(2.6,-9.61,42,14.39,3.51);
      edge(21);hip(0,-4.25,18.2,9.58,2.16);
      edge(31);hip(0,-6.76,17.21,14.24,3.12);edge(front);
    }else{
      hip(0,-14.13,75.49,26.6,5.11);
      hip(-54.26,-17,36.7,23.1,4.37);
      cupola(0,-9.22,h+4.94,3.05);
    }
    const depth=beard?2.81:rotc?2.05:1.32;
    const span=beard?9.91:rotc?11.35:5.38,level=steps(0,y,span,beard?6:3,depth);
    const top=rotc?h:level+(beard?4.38:3.63);
    for(const k of [-1,-.33,.33,1])column(k*(span/2-.54),level,depth-.358,rotc?.26:.214,top-level-.26);
    box(0,top-.3,depth/2,span,.64,depth+.27,cream);
    if(rotc||beard){
      pediment(h,.46,rotc?span:width,rotc?2.7:3.24,rotc?light:brick);
      if(rotc)box(0,h+.13,depth/2,span,.26,depth,light);
      if(beard){
        add(new T.CircleGeometry(.84,20),0,h+1.22,.49,cream);
        add(new T.CircleGeometry(.679,20),0,h+1.22,.52,navy);
        for(const s of [-1,1]){
          box(s*8.74,7,.22,.42,14,.47,light);
          for(let j=0;j<5;j++)box(s*6.99,.56+j*.9,.18,3.47,.84,.28,stone);
        }
        for(const x of [-4.17,0,4.17]){
          for(const wy of [7.23,11.77])sash(x,wy,.085,1.48,2.43,true);
          box(x,8.77,.166,2.41,.25,.48,light);
        }
        box(0,4.86,.28,width,.18,.41,light);
      }
    }
    for(const j of rotc||beard?[-1,0,1]:[0]){
      const x=j*span*.303;
      doors(x,level,.22,rotc?2.18:1.91,cream);
      if(rotc){
        add(new T.CircleGeometry(.636,18),x,level+3.78,.156,cream);
        add(new T.CircleGeometry(.485,18),x,level+3.78,.19,navy);
        for(const k of [-1,0,1])box(x,level+3.78+k*.19,.233,.85,.056,.08,light);
      }
    }
    label(name,0,top-.34,depth+.268,Math.min(4.25,name.length*.45),.57,navy);
    if(rotc)pediment(top,depth+.12,span,2.7,light);
  }else if(kerr){
    hip(0,-9.12,56.78,19.45,3.36);
    hip(43,-12.12,22.1,18.55,3.94);
    box(0,h*.5,.31,12.62,h,.76,brick);
    for(let j=-1;j<=1;j++){
      const x=j*3.64;
      curtain(x,11.07,.826,3.08,4.57,1.11);
      for(let k=0;k<4;k++)box(x,9.67+k*.91,.98,3.1,.065,.14,cream);
      curtain(x,y+3.54,.826,3.08,1.02,1.09);
      doors(x,y,.907,2.8,silver);
    }
    for(const j of [-1.5,-.5,.5,1.5])box(j*3.64,8.3,1.09,.58,16.51,.98,brick);
    box(0,15.42,1.28,12.52,1.36,.78,stone);
    pediment(h,1.65,12.98,2.64,light);
    label(name,0,15.43,1.71,9.59,1.12,navy);
  }else if(tate){
    curtain(0,8.32,.13,width-.44,16.48,1.25,navy);
    for(const j of [-1,0,1])doors(j*3.45,y,.288,2.84);
    for(const j of [-1.5,-.5,.5,1.5])box(j*3.53,6.39,3.26,.69,13.1,.83,light);
    box(0,13.22,1.9,12.62,1.49,4.14,stone);
    box(0,14.02,1.9,12.98,.25,4.41,cream);
    box(0,4.11,1.88,11.99,.34,3.74,stone);
    label(name,0,13.18,4.005,11.16,1.3,navy);
  }else if(global){
    curtain(8.94,8.12,.119,18.15,15.7,1.83,glass);
    box(-9.59,9.58,.313,13.94,12.64,.54,'#3c3e42');
    for(let k=0;k<11;k++){
      const beam=new T.BoxGeometry(.069,12.62,.08).rotateZ((k%2?1:-1)*.062);
      add(beam,-15.84+k*1.259,9.6,.66,silver);
    }
    curtain(-8,1.63,.145,20.4,3.92,2.22);
    box(0,4.14,1.38,width,.42,2.96,slate);
    for(let k=-15;k<17;k+=5.66)column(k,-.49,2.19,.34,4.42);
    doors(11,ground(11,.92),.42,3.6);
    box(10,4.13,2.89,14.67,1.01,.219,navy);
    label(name,10,4.13,3.021,14.01,1.15);
    edge(2);curtain(0,8,.11,8.97,15.85,1.79,glass);
    doors(1.95,ground(1.95,.51),.398);
    box(0,4.14,1.13,9.6,.42,2.74,slate);
    column(-3.36,-.07,1.62,.32,4.03);
  }else if(nursing){
    curtain(0,y+10.31,.19,18.24,21.24,2,sky);
    for(const s of [-1,1]){
      box(s*9.49,h/2,.56,1.89,h,1.56,brick);
      box(s*6.41,y+8.43,.49,.39,16.83,.82,cream);
      doors(s*1.71,y,.38,3.29);
      box(s*8,y+3.89,1.41,.97,4.14,.13,'#5394bb');
    }
    box(0,h-1.59,.77,21.53,2.99,2.44,light);
    box(0,y+4.56,1.87,14.41,.396,3.94,slate);
    box(0,y+6.55,.52,12.75,1.78,.3,glass);
    label(name,0,y+6.57,.704,11.54,1.51);
  }
  if(koury){
    hip(0,-12.49,49.44,26.83,3.74);
    hip(-59.67,-29.54,44.11,27.68,3.78);
    const pitch=(width-2.84)/7;
    const floor=26.61-b.base;
    box(0,soffit,-2.31,width,.23,6.02,stone);
    box(0,soffit+.37,.11,width-2.84,.71,.28,'#604640');
    for(let j=-3;j<=3;j++){
      const x=pitch*j;
      if(j)curtain(x,floor+1.71,-5.24,pitch-1.17,2.55,1.17,'#385464');
      box(x,soffit-.21,-2.47,.35,.14,1.18,cream);
      curtain(x,6.31,.39,pitch-1.47,3.32,1.36,'#637c86');
      box(x,4.47,.53,pitch-1.4,.41,.79,light);
      for(const wy of [10.31,14.33,18.32])sash(x,wy,.04,1.97,2.23,false);
    }
    for(let j=-3.5;j<=3.5;j++){
      box(j*pitch,2.33,.47,1.32,11.77,1.21,brick);
      box(j*pitch,7.96,.49,1.36,.31,1.23,stone);
    }
    doors(0,floor,-5.15,3.32);
    box(0,soffit+.38,1.11,12.51,.84,.57,navy);
    label(name,0,soffit+.38,1.414,12.11,.92);
    for(const s of [-1,1]){
      box(s*13,h+2.69,-11,3.47,5.69,1.63,'#784437');
      box(s*13,h+5.61,-11,3.67,.33,1.81,steel);
    }
    edge(16);pediment(h,.38,16.41,3.6,brick);
    for(const s of [-1,1])box(s*5.06,9.78,.63,1.34,20.28,1.26,brick);
    for(let j=0;j<5;j++){
      const wy=1.8+j*3.86;
      curtain(0,wy,.56,8.78,3.18,1.61,sky);
      box(0,wy+1.71,.68,8.79,.5,.92,stone);
      for(const s of [-1,1])sash(s*6.84,wy,.04,1.47,2.29,false);
    }
  }else if(atrium){
    curtain(0,h*.47,.136,width,h*1.13,1.36,sky);
    doors(0,y,.377,3.3);
    box(0,y+3.57,.49,width,.82,.92,navy);
    label(name,0,y+3.55,.994,3.42,.72);
    for(let i=0;i<=25;i++)box(0,h+.32,-2*i,4.65,.27,.15,light);
    for(let i=-1;i<=1;i++)box(i*1.97,h+.31,-25,.118,.27,50,light);
    for(let i=0;i<23;i++)box(i*2,h+.29,-56.51,.16,.24,10.1,light);
    for(let i=0;i<=4;i++)box(22,h+.29,-51.66-i*2.42,44,.27,.148,light);
  }else if(brauer||dental){
    if(dental){
      hip(-11.96,-8.47,50.33,17.59,3.34);
      edge(4);hip(0,-6.92,31,14.31,2.85);edge(front);
      for(const s of [-1,1])for(let j=0;j<2;j++)for(let k=0;k<4;k++)
        sash(s*(7.51+j*3.24),2.19+k*3.76,.042,1.58,2.13,true);
    }
    const level=steps(0,y,10.25,3);
    curtain(0,level+3.72,.52,9.46,7.82,1.51);
    for(const s of [-1,1]){
      box(s*4.93,level+3.52,.63,.65,8.32,1.31,light);
      doors(s*1.41,level,.788);
    }
    box(0,level+4.06,1.04,10.61,1.04,2.32,light);
    box(0,level+7.85,.67,10.52,.57,1.41,light);
    label(name,0,level+4.07,2.237,8.47,.91,navy);
    if(dental){
      curtain(0,11.81,.38,9.36,6.59,1.51);
      box(0,h-.66,.64,10.63,1.12,1.37,stone);
      label('School of Dentistry',0,h-.65,1.35,9.1,.99,navy);
    }
  }else if(tarrson){
    box(0,4.41,.52,width,.35,1.24,cream);
    box(0,3.93,.55,9.7,.92,1.09,slate);
    label(name,0,3.94,1.13,8.23,.89);
  }

  const geo=new T.BufferGeometry(),group=new T.Group();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.setIndex(idx);group.add(new T.Mesh(geo,material));
  // A small local atlas of plain text, one blended cutout draw for each site.
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=128*signs.length;
  const ctx=canvas.getContext('2d');
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const [i,{text,g,col}] of signs.entries()){
    const uv=g.attributes.uv;
    for(let j=0;j<4;j++)uv.setY(j,1-(i+1-uv.getY(j))/signs.length);
    ctx.font='bold '+Math.min(109,Math.floor(1740/text.length))+'px Arial';
    ctx.fillStyle=col;ctx.fillText(text,512,i*128+64,998);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  group.add(new T.Mesh(mergeGeometries(signs.map(s=>s.g)),new T.MeshBasicMaterial({map,alphaTest:.39})));
  group.position.y=b.base;
  return group;
}
