import {rosenau} from './dentalBridge.js';
// OSM campus shells and photographed street elevations. See research/Medical.md.
// Shared hospital wings use a single local frame. The smaller campus buildings
// use facade edges in the clockwise outer rings, followed by entry offsets.
const halls={
  r324643:['Hospitals',8.36],
  w1308022842:['North Carolina Surgical Hospital',27.4,8,0],
  w135165249:['N.C. Basnight Cancer Hospital',20.1,7,17.4],
  w317062960:['Valet Parking',4.01,2,0],
  r19034367:['Old Clinic',16.3,21,0],
  w44051358:['Bondurant Hall',17.9,6,0],
  w44051370:['MacNider Hall',17.8,10,0],
  w44343192:['Health Sciences Library',20.8,5,0],
  w1379890284:['Roper Hall',27.5,10,0],
  r324642:['Rosenau Hall',14.8,8,0],
  w182050212:['McGavran-Greenberg',16.4,15,-26.25],
  w182050211:['Michael Hooker Research Center',18.3,1,0],
  w44344377:['Mary Ellen Jones',39.4,13,0],
  w163322568:['Marsico Hall',33.91,12,-21],
};
export const medicalLandmarks=Object.fromEntries(Object.keys(halls).map(id=>[id,build]));

const cream='#fff5e2',stone='#d5c3ad',brick='#a85540',light='#e8e5dc',slate='#505359';
const glass='#40596e',steel='#8898a2',silver='#bec6c7',sky='#7096ac',navy='#263e55';
function build({THREE:T,building:b,material,heightAt,mergeGeometries}){
  const [name,h,front,offset]=halls[b.id],p=b.rings[0],signs=[];
  const surgical=b.id==='w1308022842',cancer=b.id==='w135165249';
  const modern=['Roper Hall','Mary Ellen Jones','Marsico Hall'].includes(name);
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),color=new T.Color();
  const pos=[],norm=[],col=[],idx=[];
  let cx=0,cz=0,u=1,v=0;
  function edge(i,ring=p){
    const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length],length=Math.hypot(x-a,z-b);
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
  function pane(x,y,z,w,r,c=glass){
    box(x,y,z+.054,w+.23,r+.19,0,cream);
    box(x,y,z+.09,w,r,0,c);
    box(x,y,z+.115,.053,r,0,silver);
    box(x,y+r*.16,z+.122,w,.056,0,silver);
  }
  function shrubs(x,y,z,n){
    const leaf=new T.DodecahedronGeometry(1);
    for(let j=0;j<n;j++){
      const dx=x+Math.sin(j*1.3)*.15,level=y+.143*Math.cos(j*1.1);
      add(leaf,dx,level,z+j*.75,j%2?'#597046':'#485933',.57,.51,.637);
      add(leaf,dx+.25,level+.22,z+j*.75+.21,'#738347',.26,.313,.394);
    }
  }
  function entrance(x,z,title,width=15,depth=3.8,y=ground(x,z+1)+.071){
    curtain(x,y+2.47,z+.13,width,5.09);
    for(const s of [-1,1]){
      const dx=x+s*1.21;
      box(dx,y+1.65,z+.38,2.36,3.37,.19,steel);
      for(const k of [-1,1]){
        box(dx+k*.562,y+1.589,z+.489,1.023,2.91,0,'#2c424c');
        box(dx+k*.562,y+1.171,z+.53,1.039,.084,.053,silver);
      }
      if(name==='Hospitals'){
        box(x+s*(width/2-.753),y+2.91,z+depth-1.21,.72,5.97,.977,steel);
      }else add(new T.CylinderGeometry(.241,.256,5.02,10),x+s*(width/2-.65),y+2.48,z+depth-.598,silver);
    }
    box(x,y+5.1,z+depth/2,width+.5,.399,depth,steel);
    for(let j=1;j<width-1;j+=2.71)box(x+j-width/2,y+4.85,z+depth/2,.135,.116,depth,'#dbe7ea');
    const historic=name==='Old Clinic'||name==='Bondurant Hall'||name==='MacNider Hall';
    const compact=historic||name==='Roper Hall'||name==='Michael Hooker Research Center';
    box(x,y+4.66,z+depth,width+.43,compact?.63:1.22,.34,historic?stone:slate);
    label(title,x,y+4.66,z+depth+.197,Math.min(width-.54,.511*title.length),compact?.42:.956,historic?navy:'#ffffff');
    if(name==='Hospitals'&&depth>8){
      box(x,y+6.81,z+depth*.46,width+.81,.273,depth,sky);
      box(x,y+6.88,z+depth-.23,width+1.04,.836,.471,steel);
      for(const s of [-1,1]){
        box(x+s*(width/2-.753),y+5.89,z+depth-1.21,.439,1.86,.467,steel);
        box(x+s*(width/2+.086),y+6.42,z+depth*.473,.27,.537,depth,steel);
        const dx=x+s*(width/2-1.51);
        box(dx,y+.02,z+3.79,1.42,.471,5.57,stone);
        shrubs(dx,y+.351,z+1.37,7);
      }
      if(title.includes('Children')){
        for(let j=-7;j<=7;j++){
          const a=j*.082;
          add(new T.BoxGeometry(1.41,.163,depth+.27).rotateZ(-a),
            x+16.1*Math.sin(a),y+16.1*Math.cos(a)-6.37,z+depth*.485,sky);
          const rise=16.1*Math.cos(a)-13.28;
          box(x+16.1*Math.sin(a),y+6.91+rise/2,z+depth-.207,.094,rise,.159,silver);
        }
      }
    }
    box(x,y-2.54,z+1.32,width,5.08,2.74,stone);
  }
  function hip(x,z,w,d,rise){
    const a=w/2,l=d/2,r=a-l;
    const q=[[-a,0,l],[a,0,l],[a,0,-l],[-a,0,-l],[-r,rise,0],[r,rise,0]];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4].flatMap(k=>q[k]),3));
    g.computeVertexNormals();add(g,x,h+.135,z,slate);
  }

  // The hospital and Rosenau have real open courtyards.
  const shape=ring=>ring.map(([x,z])=>new T.Vector2(x,-z));
  const shell=new T.Shape(shape(p));
  for(const hole of b.rings.slice(1))shell.holes.push(new T.Path(shape(hole)));
  const tint=surgical||modern?light:cancer||name==='Hospitals'?stone:brick;
  const lower=b.id==='r324642'?4.49:-7;
  if(lower>0){
    const R=rosenau.world,hole=b.rings[2];
    const path=[...p.slice(0,3),R(-17,2.09),R(-3.05,2.09),
      hole[3],hole[0],hole[1],hole[2],R(-2.86,-2.07),R(-16.96,-2.07),...p.slice(3)];
    const wing=new T.Shape(shape(path));
    wing.holes.push(new T.Path(shape(b.rings[1])));
    add(new T.ExtrudeGeometry(wing,{depth:lower+7,bevelEnabled:false}).rotateX(-Math.PI/2),0,-7,0,tint);
    cx=-1030.1;cz=1359.7;u=Math.cos(-.365);v=Math.sin(-.365);
    box(-10,lower,-.01,14.3,.21,4.17,light);
    for(const x of [-5,-10,-15])box(x,lower-.16,0,1.32,.14,.35,cream);
    cx=cz=v=0;u=1;
  }
  for(const [start,depth,c] of [[lower,h-lower,tint],[h,.162,slate]])
    add(new T.ExtrudeGeometry(shell,{depth,bevelEnabled:false}).rotateX(-Math.PI/2),0,start,0,c);

  function hospitals(){
    // This single relation includes Memorial and three newer clinical wings.
    function frame(side=0){
      cx=-700;cz=1565;
      const a=-.379+side*Math.PI/2;u=Math.cos(a);v=Math.sin(a);
    }
    function tower(x,z,w,d,top,base,n,material=stone){
      frame();
      box(x,(top+base)/2,z,w,top-base,d,material);
      box(x,top,z,w+.21,.27,d+.21,light);
      box(x,top+.62,z,w*.71,1.36,d*.61,steel);
      for(let side=0;side<4;side++){
        frame(side);
        const width=side%2?d:w,span=side%2?w:d;
        const X=[x,-z,-x,z][side],Z=[z,x,-z,-x][side]+span/2;
        const count=Math.max(2,Math.floor(width/4.51)),stride=width/count;
        for(let row=0;row<n;row++){
          const y=base+(row+.5)*(top-base)/n;
          box(X,y-1.49,Z+.033,width,.051,0,'#b29f8e');
          for(let j=0;j<count;j++){
            const a=X+stride*(j+.5-count/2);
            box(a,y,Z+.056,stride*.652,1.91,0,side%2?glass:sky);
            box(a,y,Z+.081,.071,1.91,0,silver);
          }
        }
      }
      frame();
    }
    tower(-81,-110,81,32,28.32,8.38,5,brick);
    tower(-103,-56,56,68,40.6,8.43,8);
    tower(-67,-48,27,59,27.5,8.51,5,stone);
    tower(-28,-69,47,76,30.63,8.35,5);
    tower(54,-62,38,42,28.79,8.32,5);
    tower(82,-60,31,62,35.69,8.4,7);
    // Memorial's punched concrete grid and narrow strip of upper glazing.
    for(let j=0;j<15;j++){
      const x=-129+j*3.56;
      for(let r=0;r<8;r++){
        const y=10.53+3.68*r;
        box(x,y,-21.854,3.15,3.38,0,(Math.floor(j/2)+r)%3?sky:'#c6b5a0');
        box(x,y-1.71,-21.71,3.55,.24,.43,cream);
      }
      box(x-1.746,24.61,-21.65,.226,31.11,.643,cream);
      box(x,39,-21.73,3.31,2.71,.17,glass);
    }
    edge(61);
    entrance(-3.03,0,'North Carolina Memorial Hospital',19.83,9.1);

    // The two pale wings have glazed spines and separate curved crowns.
    tower(-22,-30,45,30,36.58,8.24,7);
    tower(23,-33,37,26,32.82,8.19,6);
    tower(30,-18,17.62,25.92,37.9,8.14,7);
    for(const [x,z,w,roof] of [[-22,-14.88,10.88,36.62],[30,-4.91,6.06,38.13]]){
      curtain(x,(roof+10)/2,z,w,roof-6,2,glass);
      const cap=new T.CylinderGeometry(w*.72,w*.72,16,16,1,false,-.842,1.684).rotateX(-Math.PI/2);
      add(cap,x,roof-w*.45,z-7.88,sky);
      for(const s of [-1,1])box(x+s*w/2,roof/2+4,z+.37,.42,roof-7,.663,cream);
    }
    for(const i of [56,57,58,59]){
      const w=edge(i);
      curtain(0,4.36,.115,w,8.14,2.12,sky);
      box(0,8.52,.57,w+.69,.446,2.33,silver);
    }
    edge(61);
    entrance(18.7,0,"North Carolina Children’s Hospital",19.86,10.22);
    edge(50);
    entrance(0,0,"North Carolina Women’s Hospital",16.53,4.97);
    for(const s of [-1,1])box(s*4.9,3.161,3.74,.919,7.477,1.51,stone);
    edge(44);
    entrance(0,0,'N.C. Neurosciences Hospital',10.54,5.02);
  }
  function operatingWing(){
    for(const i of [8,10,11]){
      const length=edge(i),front=i===8;
      const base=ground(0,.1);
      box(0,2.77,.19,length,10.31,.572,'#7e6555');
      curtain(0,7.51,.417,length-.19,4.47,1.54,glass);
      for(let k=0;k<9;k++)box(0,10.21+k*2.01,.302,length,.062,0,'#b4b4b3');
      curtain(0,13.86,.36,length-8.43,3.78,1.16,sky);
      box(0,21.27,.31,length-8.43,3.94,.17,slate);
      box(0,h,.43,length+.44,.76,1.22,light);
      if(front){
        curtain(-length/2+6.14,17.94,.65,12.92,35.11,1.31);
        curtain(2,2.51,.411,length-15.3,5.36,2.14,'#556874');
        entrance(2,.52,name,38.18,7.3,base+.21);
        for(let j=-6;j<=6;j++)box(2+j*2.85,base+5.014,4.17,2.714,.08,7.28,'#a9d4d9');
      }else if(i===10){
        box(-14,24.95,.38,12.42,2.8,.52,light);
        label('SURGERY',-14,24.95,.681,11,2.38,navy);
      }
      for(let j=0;j<2;j++){
        curtain(0,h+2.62+j*4.26,.051,length-.71,3.72,1.52,glass);
        box(0,h+4.737+j*4.26,.068,length,.761,.232,light);
      }
      for(let j=1;j<length;j+=1.46)box(j-length/2,h+4.81,.451,.607,8.97,.465,light);
      box(0,h+9.52,.28,length+.65,.64,2.01,light);
    }
    edge(8);
    box(0,h+4.76,-26.66,90.52,9.51,53.28,slate);
    box(0,h+9.81,-26.82,92.78,.548,55.92,silver);
    box(24,h+11.31,-26,37.41,2.87,17.96,steel);
    edge(7);
    curtain(0,15,.51,11.12,28.46,1.28);
    for(let j=0;j<5;j++)box(0,7+j*4.24,.811,11.22,.561,.334,silver);
  }
  function cancerWing(){
    for(let i=0;i<p.length;i++){
      const w=edge(i);if(w<9||i===17)continue;
      const n=Math.floor(w/6.8);
      for(let row=0;row<4;row++){
        const y=4.26*row+3.92;
        curtain(0,y,.082,w-3.34,2.91,2.24,sky);
        for(let j=0;j<=n;j++)box(w*(j/n-.5)*.939,y,.201,.212,3.15,.36,cream);
      }
      box(0,h-1.81,.071,w,3.54,.344,slate);
      box(0,h,.291,w+.32,.33,.87,light);
      if(i===16||i===7||i===5){
        box(0,h+2.11,-7.53,w-.12,4.21,14.33,steel);
        for(let j=0;j<6;j++)box(0,h+.48+j*.681,-.34,w-.12,.089,.12,silver);
        curtain(-w*.4,7.82,.34,3.06,22.7,1.4,'#649697');
      }
    }
    edge(5);
    curtain(0,5.91,.51,24.46,21.48,2.4);
    edge(16);
    entrance(-10,.56,name,18.37,7.1);
    edge(front);
    entrance(offset-4,.6,name,17.62,8.24);
  }

  function school(){
    const old=name==='Old Clinic',classic=old||name==='MacNider Hall'||name==='Bondurant Hall';
    const library=name==='Health Sciences Library',research=name==='Michael Hooker Research Center';
    const publicHealth=name==='McGavran-Greenberg',marsico=name==='Marsico Hall',jones=name==='Mary Ellen Jones';
    const rows=library?5:old||publicHealth?4:3,step=h/rows;
    for(let i=0;i<p.length;i++){
      const w=edge(i);
      if(w<4.4)continue;
      box(0,h-.056,.096,w+.13,.316,.56,classic?stone:steel);
      if(modern){
        const tinted=jones?'#2d4d66':marsico?'#5c7485':glass;
        curtain(0,h*.506,.14,w-1,h-1.4,1.85,tinted);
        if(jones){
          box(0,2.36,.354,w,4.73,.717,stone);
          for(let j=0;j<10;j++)box(0,5.11+j*3.65,.349,w,.67,.24,'#314959');
          for(const x of [-w/2+.55,w/2-.55])box(x,h/2,.277,1.4,h,.77,stone);
        }else if(marsico){
          for(let j=0;j<7;j++)for(let k=0;k<3;k++)
            box(0,6.72+4.12*j+.394*k,.579,w,.18,.49,silver);
        }else{
          for(let j=0;j<4;j++)box(0,10.1+4.81*j,.322,w,1.6,.604,'#984f43');
          box(0,27.19,.11,w+.351,.629,1.43,light);
          for(let x=-w/2;x<w/2-.28;x+=12.44)box(x,h/2,.642,2.61,h,1.38,stone);
        }
        continue;
      }
      if(classic)box(0,1.771,.057,w,4.36,.217,stone);
      for(let row=0;row<rows;row++){
        if(lower>0&&i===2&&!row)continue;
        const y=step*(row+.495);
        if(library||classic)box(0,y-step/2+.177,.111,w,library?1.2:.253,.244,stone);
        if(library){
          if(w>14){
            curtain(0,y,.211,w*.43,2.43,3.7);
            for(const s of [-1,1])pane(s*(w*.215+1.52),y,.19,1.03,2.42);
          }
          continue;
        }
        if(publicHealth){
          // Gang the windows in threes as in the public health archive.
          const groups=Math.max(1,Math.round(w/7.8)),pitch=w/groups;
          for(let j=0;j<groups;j++){
            const x=(j+.5)*pitch-w/2;
            if(row<2&&i===front&&Math.abs(x-offset)<8)continue;
            const width=(pitch-1.53)/3;
            for(const side of [-1,0,1])pane(x+side*width,y,.12,width-.12,1.94);
            box(x,y-1.11,.17,pitch-1.22,.14,.43,stone);
          }
          continue;
        }
        const count=Math.max(1,Math.floor(w/3.34));
        for(let j=0;j<count;j++){
          const x=w*((j+.5)/count-.5);
          if(i===front&&Math.abs(x-offset)<4.67)continue;
          pane(x,y,.158,1.47,classic?2.55:3.17);
          if(classic){
            box(x,y-.565,.301,1.45,.053,0,cream);
            box(x,y-1.393,.187,1.79,.161,.343,stone);
          }
        }
      }
    }
    if(lower>0){
      // The passage opens into the north court. Face the sash rows inward
      // along the two returns, leaving the opening and its lintel clear.
      for(const hole of b.rings.slice(1))for(let i=0;i<hole.length;i++){
        const w=edge(i,hole),n=Math.round(w/3.12),bay=w/n;
        box(0,h-.06,.12,w,.31,.48,stone);
        for(let k=0;k<3;k++){
          const y=2.29+k*4.77;
          for(let j=0;j<n;j++){
            const x=(j+.5)*bay-w/2;
            if(hole===b.rings[2]&&k===0&&i===2&&x< -4)continue;
            pane(x,y,.11,bay*.58,2.65);
            box(x,y-1.41,.14,bay*.67,.15,.38,stone);
          }
        }
      }
      edge(2);
      box(2.98,4.71,.286,5.64,.34,.66,stone);
      box(2.98,5.39,.26,4.54,.83,.24,navy);
      label('ROSENAU HALL',2.98,5.39,.39,4.16,.45);
    }
    const w=edge(front),y=ground(offset,1.35)+.21;
    if(classic){
      if(old)hip(-14,-13.2,84.6,26.04,4.02);
      else{
        const bond=name==='Bondurant Hall';
        hip(bond?-1.68:-5,-12.9,65.14,bond?23.74:15.99,3.84);
        edge(bond?1:5);
        hip(0,-6.69,bond?48.1:37.97,13.29,3.2);
        edge(front);
      }
      box(0,(h-3)/2,.103,9.74,h+3,.627,brick);
      box(0,3.62,.601,9.87,7.48,.484,stone);
      for(let j=0;j<3;j++)pane((j-1)*2.46,h-3,.739,1.61,2.51);
      if(!old)for(let j=0;j<3;j++)pane((j-1)*2.46,9.888,.739,1.61,2.63);
      const pediment=new T.Shape([new T.Vector2(-5,0),new T.Vector2(5,0),new T.Vector2(0,3.4)]);
      add(new T.ExtrudeGeometry(pediment,{depth:7.44,bevelEnabled:false}),0,h,-6.47,brick);
      box(0,h,.63,10.34,.308,1.12,cream);
      for(const s of [-1,1])add(new T.BoxGeometry(6.43,.317,7.66).rotateZ(-s*.594),s*2.54,h+1.771,-2.718,stone);
      add(new T.CircleGeometry(.84,16),0,h+1.35,1.007,glass);
      add(new T.RingGeometry(.634,.868,16),0,h+1.35,1.031,cream);
      entrance(0,.81,name,5.59,1.42,y);
      add(new T.RingGeometry(0,2.495,12,1,0,Math.PI),0,y+5.259,.862,glass);
      for(let j=-2;j<=2;j++){
        const r=Math.sqrt(6.16-j*j*.64);
        box(j*.8,y+5.26+r/2,.941,.055,r,0,silver);
      }
    }else if(research||name==='Rosenau Hall'){
      curtain(0,7.28,.43,6.5,15.29,2.2,glass);
      for(const s of [-1,1])box(s*3.38,7.67,.67,.48,15.43,.69,slate);
      entrance(0,.921,name,6.44,1.04,y);
      const left=research?-8.56:-6.53;
      box(left,7.29,.11,9.15,15.35,.81,brick);
      label('Gillings School of',left,9.48,.573,7.48,.866);
      label('Global Public Health',left,8.37,.573,8.41,.79);
    }else if(publicHealth){
      // OSM entrance 563523683 and footway 1163302051 meet on the west
      // elevation. Keep the approach level with the walk at the doors.
      entrance(offset,.24,name,9.3,1.56,ground(offset,.95)+.055);
      curtain(offset,y+6.68,.17,9.45,2.43,1.54);
      for(const s of [-1,1]){
        const x=offset+s*5.36,base=ground(x,1.62);
        box(x,base+.08,1.62,.82,.76,2.4,stone);
        shrubs(x,base+.5,.85,3);
      }
    }else{
      const width=library?12.44:jones?12.98:16.3;
      if(name==='Roper Hall'){
        curtain(0,y+4.47,1.53,w,9.28,2.02,glass);
        box(0,y+9.43,2.03,w+1.76,1.06,6.92,'#8b4637');
        for(const s of [-1,1])add(new T.CylinderGeometry(.53,.52,9.36,12),s*8.43,y+4.56,4.23,stone);
      }
      entrance(offset,modern?1.91:.479,name,width,library?2.56:4.35,y);
    }
  }
  if(name==='Hospitals')hospitals();
  else if(surgical)operatingWing();
  else if(cancer)cancerWing();
  else if(name==='Valet Parking'){
    // Low pavilion on the drop-off island opposite the Children's entrance.
    for(const i of [2,3,4,5]){
      const width=edge(i);
      box(0,3.97,.121,width+.76,.486,.967,light);
      curtain(0,2.04,.062,width-1.32,2.97,2.51);
    }
    edge(2);
    box(0,3.49,.458,7.64,.864,.63,navy);
    label(name,0,3.49,.805,6.39,.687);
  }
  else school();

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
