// South medical research cluster. Field references in research/ResearchBuildings.md.
// [name, roof height relative to mapped terrain, primary edge, exterior courses]
import {terrace} from './dentalBridge.js';
const halls={
  w44344463:['Medical Biomolecular Research Building',23.5,49,6],
  w44344526:['Lineberger Cancer Center',14.65,43,4],
  w44345021:['Bioinformatics Building',19.5,5,5],
  w95494611:['Genetic Medicine Building',29.1,7,7],
  w137627880:['Houpt Physician Office Building',16.5,3,5],
  w526344951:['Thurston-Bowles',27.6,12,7],
  w677550715:['Burnett-Womack',36.4,13,9],
  w44343529:['Baity Environmental Research Laboratory',12.1,6,3],
  w44346133:['William B. Aycock Family Medicine Building',7.04,6,1],
  w84244323:['ITS Manning',16.2,3,4],
};
export const researchLandmarks=Object.fromEntries(Object.keys(halls).map(id=>[id,build]));

const cream='#fff5df',stone='#d7c8b4',brick='#aa5742',light='#efeadb',slate='#4c5358';
const glass='#405a70',steel='#83929b',silver='#bdc5c6',sky='#7096ac',navy='#263e55';
function build({THREE:T,building:b,material,heightAt,mergeGeometries}){
  const [name,h,front,rows]=halls[b.id],signs=[];
  const taylor=b.id==='w44344463';
  const lineberger=b.id==='w44344526',bio=b.id==='w44345021',genetic=b.id==='w95494611';
  const houpt=b.id==='w137627880',thurston=b.id==='w526344951',burnett=b.id==='w677550715';
  // The one-level eastern part of this polygon is the outdoor terrace.
  const p=thurston?[...b.rings[0].slice(1,12),terrace.world(-24.8,-23.94),
    terrace.world(-7.43,-23.94),terrace.world(-7.43,2.19),terrace.world(-3.5,2.19)]:b.rings[0];
  const baity=b.id==='w44343529',family=b.id==='w44346133',its=b.id==='w84244323';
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

  const tint=houpt?'#997564':lineberger?'#b6735d':baity?'#af7258':brick;
  for(const [start,depth,c] of [[-9,h+9,tint],[h,.16,slate]])
    add(new T.ExtrudeGeometry(shell,{depth,bevelEnabled:false}).rotateX(-Math.PI/2),0,start,0,c);

  function doors(x,y,z,w=2.6,frame=steel){
    box(x,y+1.49,z,w,3,.15,frame);
    for(const s of [-1,1]){
      box(x+s*w*.25,y+1.55,z+.084,w*.5-.145,2.69,0,navy);
      box(x+s*w*.25,y+1.14,z+.112,w*.5-.1,.087,.057,frame);
      box(x+s*.14,y+1.17,z+.157,.05,.6,.05,silver);
    }
  }
  function hedge(x,z,w){
    const y=ground(x,z);
    for(let i=0;i<4;i++)
      add(new T.DodecahedronGeometry(),x+w*(i/4-.375),y+.41,z,i%2?'#45663c':'#385a39',w*.24,.67,.69);
  }

  // A shallow frame and panes on the front face keep large window runs cheap.
  function panel(x,y,z,w,r,n,c=glass,frame=silver){
    box(x,y,z,w+.2,r+.18,0,frame);
    box(x,y,z+.021,w,r,0,c);
    for(let k=1;k<n;k++)box(x+w*(k/n-.5),y,z+.044,.081,r,0,frame);
  }
  function lintel(x,y,z,w,d,c=navy,words=name){
    box(x,y,z,w,d,.23,c);
    label(words,x,y,z+.149,w-.28,d*1.03,c===navy?cream:navy);
  }
  function porch(x,y,w,d){
    curtain(x,y+1.89,.22,w,4.02);
    doors(x,y,.49,3.26);
    box(x,y+3.95,d/2,w+.26,.32,d,steel);
    lintel(x,y+3.83,d,w+.51,.81);
    for(const s of [-1,1])box(x+s*(w/2-.26),y+.3,d-.48,.43,6.94,.43,light);
  }
  const step=houpt?4.05:lineberger?4.38:h/rows;
  for(let i=0;i<p.length;i++){
    const w=edge(i);
    if(w<3.14)continue;
    box(0,h+.035,.092,w+.1,.28,its?.74:.46,genetic?cream:steel);
    if(taylor){
      if(i>=47&&i<=50){
        curtain(0,10.88,.163,w,19.66,2.12,'#517594');
        for(let j=0;j<5;j++)box(0,4.93+j*3.88,.193,w+.14,.42,.54,stone);
        for(const s of [-1,1]){
          add(new T.CylinderGeometry(.154,.154,15.36,10),s*w*.256,12.63,.528,cream);
          box(s*w*.251,3.87,2.46,.52,9.45,.66,brick);
          for(let j=0;j<4;j++)box(s*w*(j+.33)/8,5.39,2.63,.051,1.24,.05,steel);
        }
        box(0,4.77,1.46,w+.16,.31,2.71,stone);
        box(0,5.99,2.63,w+.16,.083,.091,silver);
        box(0,8.68,1.57,w+.28,.58,2.87,light);
        for(let j=0;j<9;j++)box(w*((j+.5)/9-.5),9.11,1.78,.106,.16,3.32,slate);
        continue;
      }
      // Repeat the courtyard's pier and window vocabulary on the other wings.
      const n=Math.max(1,Math.round(w/4.74)),pw=w/n;
      for(let j=0;j<n;j++){
        const x=pw*(j+.5)-w/2;
        box(x+pw*.46,h/2,.141,.38,h,.393,brick);
        for(let k=0;k<rows;k++){
          const y=h-2.16-k*step;
          if(y<ground(x,.52)+.89)continue;
          panel(x,y,.089,pw-1.04,2.39,3,glass,steel);
          box(x,y-1.33,.149,pw-.97,.17,0,stone);
        }
      }
      box(0,h-.15,.235,w,.37,.66,cream);
      continue;
    }
    if(baity||its){
      // Distinct campus interpretations at the two smaller mapped service sites.
      const n=Math.ceil(w/(its?5.2:3.41)),pw=w/n;
      for(let j=0;j<n;j++){
        const x=pw*(j+.5)-w/2;
        if(its){
          box(x,h/2,.055,pw-.054,h,.14,j%3===1?slate:'#8c5448');
          box(x+pw*.47,h*.49,.173,.19,h,.49,steel);
        }
        for(let k=0;k<rows;k++){
          const y=h-step*(k+.52);
          if(y<ground(x,.69)+.67)continue;
          if(its&&j%3===1){
            for(let l=0;l<7;l++)box(x,y-.93+l*.31,.231,pw*.6,.124,0,steel);
          }else{
            panel(x,y,.164,pw*.67,2.21,2,its?navy:glass,its?steel:light);
            box(x,y+.44,.22,pw*.68,.075,0,silver);
            box(x,y-1.19,.242,pw*.73,.152,.52,stone);
          }
        }
      }
      continue;
    }
    if(family){
      const base=ground(0,1);
      for(let k=0;k<3;k++){
        const y=h-2.14-k*4.17;
        if(y<base+.47)continue;
        panel(0,y,.085,w-.98,1.99,Math.ceil(w/1.55),glass,light);
        box(0,y-1.08,.129,w-.76,.145,.295,stone);
      }
      continue;
    }
    if(lineberger){
      // The four curved faces in the actual ring form the glazed rotunda.
      const round=i>=41&&i<=44;
      const count=round?1:Math.max(1,Math.round(w/3.61));
      for(let j=0;j<count;j++){
        const x=w*((j+.5)/count-.5),pw=w/count*(round?.717:.683);
        for(let k=0;k<rows;k++){
          const y=h-2.69-k*step;
          if(y<ground(x,.81)+.36)continue;
          panel(x,y,.066,pw,round?2.89:2.16,round?2:1,k%2?'#424548':'#374550','#493d37');
          box(x,y+.63,.14,pw,.069,0,slate);
          box(x,y-(round?1.55:1.21),.125,pw+.19,.112,.26,'#956653');
        }
        if(!round)box(x+w/count*.45,h*.45,.056,.074,h*1.09,.13,stone);
      }
      continue;
    }
    if(houpt||bio){
      const n=Math.max(1,Math.round(w/(bio?4.04:4.67))),pw=w/n;
      for(let j=0;j<n;j++){
        const x=pw*(j+.5)-w/2;
        if(houpt&&j%4===1){
          curtain(x,h*.48,.15,pw*.92,h+.36,1.53,glass);
          continue;
        }
        for(let k=0;k<rows;k++){
          const y=h-step*(k+.55);
          if(y<ground(x,.64)+.7)continue;
          const span=pw*(bio?.59:.72);
          panel(x,y,.132,span,bio?2.68:2.36,bio?2:3,k%2?glass:sky,slate);
          box(x,y+.61,.203,span,.084,0,silver);
          box(x,y-1.44,.243,span+.27,.182,0,stone);
        }
      }
      if(bio)for(let k=0;k<rows;k+=2)box(0,h-.22-step*k,.14,w,.24,.37,cream);
      continue;
    }
    if(genetic){
      const count=Math.max(1,Math.round(w/4.36));
      for(let j=0;j<count;j++){
        const x=w*((j+.5)/count-.5);
        if(i===front&&Math.abs(x)<4.8)continue;
        for(let k=0;k<rows;k++){
          const y=h-2.46-k*step;
          if(y<ground(x,1)+.83||i===front&&y<7.09)continue;
          panel(x,y,.089,w/count-.91,2.98,2,glass,slate);
          box(x,y+.82,.156,w/count-.89,.062,0,steel);
        }
        const pier=j%2?.581:.937;
        box(x+w/count*.5,h*.61,.27,pier,h*.734,.76,'#9e503c');
      }
      continue;
    }
    // Both clinical wing designs use Burnett-Womack's palette of brick above pale supports.
    if(thurston||burnett){
      const lower=4.41;
      box(0,lower/2-2.08,.032,w,lower+4.16,.167,stone);
      const count=Math.max(1,Math.round(w/(thurston?5.7:8.42)));
      for(let j=0;j<count;j++){
        const x=w*((j+.5)/count-.5),pw=w/count;
        for(let k=0;k<rows-1;k++){
          const y=h-2.11-step*k;
          panel(x,y,.119,pw-1.28,2.41,Math.min(6,Math.ceil(pw/1.87)),glass,steel);
          box(x,y-1.26,.193,pw-.57,.21,thurston?0:.39,stone);
          box(x,y+.44,.203,pw-1.19,.068,0,silver);
        }
        box(x+pw*.5,(h+lower)/2,.163,.63,h-lower,.506,tint);
      }
      if(i!==front)panel(0,lower-1.76,.171,w-.88,2.76,Math.ceil(w/1.87),glass);
    }
  }

  const width=edge(front),y=ground(0,.84);
  if(taylor){
    doors(0,y+.237,.52,2.13,silver);
    lintel(0,y+3.93,.776,4.18,.68,light,'MBRB');
    edge(6);
    porch(0,ground(0,1),8.42,2.65);
    // UNC's health sciences map splits this single OSM building into three wings.
    edge(4);
    lintel(0,ground(0,1)+4.42,.46,12.61,.961,light,'Isaac M. Taylor Hall');
    edge(23);
    lintel(0,ground(0,1)+4.42,.46,12.28,.961,light,'Neurosciences Research Building');
  }else if(lineberger){
    add(new T.CylinderGeometry(6.19,8.34,.89,14),0,h+.56,-8.92,slate);
    add(new T.CylinderGeometry(8.34,8.34,.39,14),0,h+.19,-8.92,steel);
    edge(45);
    const doorY=ground(-1,1);
    for(let j=-1;j<=1;j++){
      box(3.12*j,doorY+3.19,.146,2.41,6.69,.204,'#443d39');
      for(let k=0;k<3;k++)box(3.12*j,doorY+1.69+k*.28,.31,2.44,.05,.082,steel);
    }
    doors(-3.12,doorY,.42,2.21,slate);
    lintel(0,doorY+6.85,.48,10.15,.871,'#c58b72');
    for(const [i,x] of [[2,2],[18,1]]){
      edge(i);doors(x,ground(x,.71),.316,2.74,slate);
    }
  }else if(bio){
    for(const [i,x] of [[5,1],[11,-1]]){
      edge(i);
      const foyer=ground(x,.8);
      porch(x,foyer,7.5,2.29);
      box(x,foyer+4.58,1.04,8.07,.41,2.71,light);
    }
  }else if(genetic){
    const canopyY=7.16;
    box(0,3.02,.23,width-4,8.23,.51,'#533b35');
    curtain(0,16.71,.41,8.95,19.64,1.93);
    for(const s of [-1,1]){
      const x=s*(width/2-4.61);
      box(x,15.36,.873,8.54,32.01,2.54,brick);
      for(let k=0;k<6;k++){
        const cy=h-1.57-k*4.14;
        panel(x,cy,2.17,6.48,3.05,4,navy,steel);
        box(x,cy-1.77,2.12,8.78,.366,.57,light);
      }
      box(x,31.28,1.22,9.15,.49,3.67,light);
      for(let k=0;k<5;k++)panel(s*(6.31+4.13*k),4.07,.528,3.11,3.92,2,glass,slate);
      for(const dx of [1.69,4.59])box(dx*s,17.82,.711,.46,21.59,.85,light);
      doors(2.16*s,y,.703,3.12,light);
    }
    for(let j=-5;j<=5;j++){
      const x=j*4.54;
      box(x,2.31,3.26,.81,9.88,.969,light);
      box(x,1.26,3.26,.99,3.89,1.081,brick);
    }
    box(0,canopyY,1.9,width-1.94,.71,4.17,light);
    box(0,canopyY+.536,1.91,width-1.66,.28,4.19,stone);
    lintel(0,canopyY,4.04,16.23,.912,light);
    box(0,h+1.94,-31,47,3.71,41,steel);
    box(0,h+3.97,-31,47.45,.31,41.46,light);
  }else if(houpt){
    porch(0,y,13.48,3.52);
    for(const s of [-1,1]){
      panel(17.58*s,y+1.82,.228,17.64,3.96,8,navy,steel);
      box(6.59*s,y+10.71,.337,.612,21.63,.78,stone);
    }
    edge(7);porch(0,ground(0,.96),10.31,2.21);
  }else if(thurston){
    // Mapped north doors sit on both projecting wings and in the center court.
    for(const i of [8,11]){
      edge(i);
      const fy=ground(0,1.13);
      porch(0,fy,8.36,2.11);
      for(const s of [-1,1])box(3.41*s,fy+2.31,1.26,.48,4.82,.62,stone);
    }
    edge(12);
    const y=27.42-b.base;
    doors(5.63,y,.41,3.63,slate);
    lintel(5.63,y+3.57,.27,7.05,.81,light,'THURSTON-BOWLES');
    edge(14);
    doors(3.21,y,.49,3.06,slate);
    for(let i=-2;i<=2;i++){
      const x=i*7.28;
      if(i!==0)curtain(x,y+1.71,.22,4.9,2.65);
      box(x,y+3.5,.46,7.31,.24,.97,light);
    }
  }else if(burnett){
    for(const i of [13,33]){
      const w=edge(i),fy=ground(0,1.26);
      curtain(0,fy+2.13,.268,w-.12,4.52,1.42);
      for(const s of [-1,1]){
        doors(s*3.64,fy,.551);
        box(s*.424,fy+1.81,.796,.711,5.29,1.55,stone);
        box(s*6.96,fy+1.81,.796,.82,5.29,1.55,stone);
      }
      box(0,fy+4.55,1.01,w+.24,.57,2.47,light);
    }
    edge(front);
    const signY=ground(6,3.25);
    for(const s of [-1,1])box(6+s*1.89,signY+.95,3.26,.13,2.58,.15,slate);
    box(6,signY+1.42,3.25,3.77,1.44,.19,'#262e37');
    box(6,signY+1.94,3.38,3.44,.029,.03,'#8fc2d9');
    label('BURNETT-WOMACK',6,signY+1.64,3.39,3.31,.34);
    label('School of Medicine',6,signY+1.07,3.39,2.91,.275);
    hedge(5.61,2.34,5.01);
  }else if(baity){
    porch(0,y,4.81,1.7);
    for(const s of [-1,1]){
      const x=s*4.43;
      box(x,y+.5,.73,2.55,1.09,1.45,stone);
      hedge(x,1.14,2.36);
    }
  }else if(family){
    hip(0,-8.14,34,17.91,3.76);
    hip(40,-26.58,37.77,26.27,4.35);
    hip(42,12.71,38.64,28.99,4.9);
    edge(14);hip(0,-11.11,30.81,25.38,4.31);edge(front);
    curtain(0,y+1.86,.221,9.17,3.84,1.29);
    doors(0,y,.477,3.44,silver);
    for(const z of [1.02,5.96])for(const s of [-1,1])
      add(new T.CylinderGeometry(.397,.429,5.23,12),s*4.51,y+1.58,z,light);
    const gable=new T.Shape(),r=3.68;
    gable.moveTo(-5.34,0);gable.lineTo(-r,0);
    for(let i=1;i<=12;i++)gable.lineTo(-r*Math.cos(i*Math.PI/12),r*.72*Math.sin(i*Math.PI/12));
    gable.lineTo(5.34,0);gable.lineTo(0,5.11);gable.closePath();
    add(new T.ExtrudeGeometry(gable,{depth:7,bevelEnabled:false}),0,y+4,-.39,brick);
    for(const s of [-1,1])
      add(new T.BoxGeometry(7.67,.24,7.62).rotateZ(-s*.764),s*2.69,y+6.57,3.08,slate);
    add(new T.RingGeometry(r,r+.22,12,1,0,Math.PI),0,y+4,6.66,'#834330',1,.72);
    lintel(0,y+4.09,6.78,7.37,.69,light);
    for(const s of [-1,1])hedge(s*9.07,1.55,6.49);
  }else if(its){
    edge(1);
    const x=-23;
    porch(x,ground(x,1),4.44,2.16);
    edge(front);
    curtain(0,7.47,.53,7.66,15.55,1.74);
    box(0,4.46,.97,9.12,1.49,.48,slate);
    label(name,0,4.48,1.25,8.16,.94);
    for(const s of [-1,1])box(s*4.17,7.62,.497,.39,16.48,1.08,stone);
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
