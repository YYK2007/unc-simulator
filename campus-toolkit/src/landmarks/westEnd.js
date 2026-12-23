// Street elevations on Rosemary and West Franklin. Photo notes and approximations in research/WestEnd.md.
// Slab height above the footprint datum and street-facing edge.
const sites={
  w276668782:[16.26,8],
  w141319684:[7.02,5],
  w318093772:[24.7,3],
  w585545875:[15.7,0],
  w152715819:[5.15,4],
  w1392451169:[4.12,3],
  w44342241:[14.65,9],
};
export const westEndLandmarks=Object.fromEntries(Object.keys(sites).map(id=>[id,build]));

const cream='#fff5df',stone='#d7c8b4',brick='#aa5742',light='#efeadb',slate='#4c5358';
const glass='#405a70',steel='#83929b',silver='#bdc5c6',sky='#7096ac',navy='#263e55';
function build({THREE:T,building:b,material,heightAt,mergeGeometries}){
  const [h,front]=sites[b.id],p=b.rings[0],signs=[];
  const west=b.id==='w276668782',graduate=b.id==='w141319684',lofts=b.id==='w318093772';
  const ac=b.id==='w585545875',green=b.id==='w152715819';
  const edition=b.id==='w1392451169',warehouse=b.id==='w44342241';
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
  // Bake all parts into a single draw per site.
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

  function mass(ring,bottom,top,tint){
    cx=cz=v=0;u=1;
    const outline=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
    for(const [y,depth,c] of [[bottom,top-bottom,tint],[top,.12,slate]])
      add(new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false}).rotateX(-Math.PI/2),0,y,0,c);
  }
  function doors(x,y,z,w=2.6,frame=steel){
    box(x,y+1.49,z,w,3,.15,frame);
    for(const s of [-1,1]){
      box(x+s*w*.25,y+1.55,z+.084,w*.5-.145,2.69,0,navy);
      box(x+s*w*.25,y+1.14,z+.112,w*.5-.1,.087,.057,frame);
      box(x+s*.14,y+1.17,z+.157,.05,.6,.05,silver);
    }
  }
  // A shallow frame and panes on the front face keep large window runs cheap.
  function panel(x,y,z,w,r,n,c=glass,frame=silver){
    box(x,y,z,w+.2,r+.18,0,frame);
    box(x,y,z+.021,w,r,0,c);
    for(let k=1;k<n;k++)box(x+w*(k/n-.5),y,z+.044,.081,r,0,frame);
  }
  function lintel(words,x,y,z,w,d,c=navy){
    box(x,y,z,w,d,.23,c);
    label(words,x,y,z+.149,w-.28,d*1.03,c===navy?cream:navy);
  }

  function balcony(x,y,z,w){
    box(x,y,z+.68,w,.2,1.38,stone);
    for(const q of [.3,1.08])box(x,y+q,z+1.35,w,.07,0,slate);
    for(const s of [-1,1]){
      box(x+s*(w/2-.06),y+.56,z+1.35,.083,1.08,0,slate);
      box(x+s*(w/2-.06),y+1.08,z+.67,.083,.08,1.38,slate);
      add(new T.PlaneGeometry(w,.057).rotateZ(s*Math.atan(.78/w)),x,y+.69,z+1.36,slate);
    }
  }
  function storefront(x,w,frame=steel){
    const y=ground(x,1);
    box(x,y+1.73,.19,w,3.6,0,frame);
    for(const s of [-1,1])panel(x+s*w*.25,y+1.81,.21,w/2-.23,3.17,2,glass,frame);
    box(x,y+2.79,.27,w,.09,0,frame);
    box(x,y+.087,.205,w,.21,.44,stone);
    return y;
  }
  function round(x,y,z,r,c){
    add(new T.CircleGeometry(r,20),x,y,z,c);
  }
  mass(p,-7,h,ac?light:lofts?'#b1b19d':green?stone:warehouse?'#ba6245':brick);
  for(let i=0;i<p.length;i++){
    const w=edge(i);
    if(w<2)continue;
    box(0,h+.07,.085,w+.14,.3,.47,lofts||ac?slate:light);
    if(west){
      const n=Math.max(1,Math.round(w/5.35)),s=w/n;
      box(0,h-.4,.13,w,.3,.44,stone);
      box(0,4.85,.13,w,.35,.57,cream);
      for(let j=0;j<n;j++){
        const x=s*(j+.5)-w/2;
        box(x-s/2+.26,10.37,.13,.54,11.18,.41,brick);
        for(let k=0;k<3;k++){
          const y=6.86+3.53*k;
          panel(x,y,.08,s*.69,2.29,3,k===2?sky:glass);
          box(x,y+.43,.13,s*.7,.067,0,silver);
          box(x,y-1.21,.14,s*.76,.176,0,cream);
          if(i===9||i===18||i===13||i===8&&j%4===1)balcony(x,y-1.44,.16,s*.79);
        }
        // Spicy 9 already has an awning, glass, door and lettering in downtown.js.
        if(i===8&&x+s/2>16.82)continue;
        const y=storefront(x,s-.35);
        if(j%3===1)doors(x,y,.31,1.94);
        box(x,y+3.52,.77,s-.21,.2,1.58,slate);
        box(x-s/2+.03,1.36,.27,.46,6.69,.66,stone);
      }
    }else if(graduate){
      const n=Math.max(1,Math.round(w/4.18)),s=w/n;
      box(0,h-.39,.14,w,.47,.52,stone);
      for(let j=0;j<n;j++){
        const x=s*(j+.5)-w/2,y=ground(x,1);
        box(x,2.06,.055,s-.2,8,.17,stone);
        round(x,3.38,.152,s*.4,cream);
        round(x,3.38,.164,s*.355,navy);
        panel(x,(3.4+y)/2,.19,s*.71,3.4-y,3,glass,slate);
        box(x,2.77,.238,s*.71,.14,0,slate);
        if(i===front){
          box(x,2.95,.76,s*.83,.37,1.41,navy);
          box(x,3.21,.48,s*.83,.27,.98,navy);
        }
      }
    }else if(lofts){
      const n=Math.round(w/4.53),s=w/n;
      box(0,2.46,.08,w,10,.17,'#a2866c');
      const rust='#b5402d';
      for(let j=0;j<n;j++){
        const x=s*(j+.5)-w/2;
        const y=storefront(x,s-.4,rust);
        for(const side of [-1,1])panel(x+side*.71,5.37,.19,.95,2.1,1,navy,rust);
        if(i===front){
          if(j%3===1)doors(x,y,.34,2,rust);
          box(x,y+3.5,.78,s-.2,.25,1.69,slate);
        }
        const white=j%6<2||j===n-1,z=white?.87:.2;
        box(x,16.1,z/2,s-.025,17.7,z,white?'#faf9ee':'#a6a28a');
        for(let k=0;k<5;k++){
          const yy=9.12+3.37*k;
          panel(x,yy,z+.016,s*(white?.8:.58),1.99,3,k%2?glass:navy,slate);
          box(x,yy-.64,z+.06,s*.82,.065,0,steel);
          if(white)box(x,yy-1.49,z+.04,s,.29,.11,slate);
        }
      }
    }else if(ac){
      const n=Math.round(w/3.66),s=w/n;
      for(let j=0;j<n;j++){
        const x=s*(j+.5)-w/2,gray=j%7<3,z=gray?.2:.62;
        box(x,10.3,z/2,s-.025,10.78,z,gray?slate:light);
        for(let k=0;k<3;k++){
          const y=6.83+k*3.53;
          panel(x,y,z+.033,s*.68,2.28,2,k===0?glass:sky,light);
          box(x+s*.17,y-.56,z+.085,s*.33,.09,0,light);
          box(x-s*.403,y,z+.057,.16,2.51,0,gray?steel:slate);
        }
        storefront(x,s-.1);
        box(x,4.35,.34,s,1.29,.7,'#89624c');
        for(let k=0;k<6;k++)box(x,3.82+k*.208,.74,s,.115,.097,'#be9567');
      }
    }else if(warehouse){
      const n=Math.max(1,Math.round(w/4.2)),s=w/n;
      box(0,h-.21,.16,w,.37,.46,'#883f2d');
      for(let j=0;j<n;j++){
        const x=s*(j+.5)-w/2;
        for(let k=0;k<4;k++){
          const y=1.76+k*3.55;
          if(k===3&&(j===0||j===n-1)){
            round(x,y,.081,.97,stone);round(x,y,.099,.8,navy);
            box(x,y,.134,.073,1.67,0,slate);
            box(x,y,.134,1.67,.073,0,slate);
            box(x,h+.37,-.27,s,.75,.95,brick);
          }else for(const side of [-1,1]){
            panel(x+side*s*.167,y,.081,s*.25,2,1,glass,slate);
            box(x+side*s*.167,y,.12,s*.25,.09,0,slate);
          }
        }
      }
    }
  }

  function block(x,z,w,d){
    edge(front);
    return [[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>{
      const X=x+a*w/2,Z=z+b*d/2;
      return [cx+X*u+Z*v,cz+Z*u-X*v];
    });
  }
  function upper(ring,rows,step,tint){
    const top=h+step*rows;
    mass(ring,h,top,tint);
    for(let i=0;i<ring.length;i++){
      const w=edge(i,ring),n=Math.max(1,Math.round(w/(green?4.86:4.17))),s=w/n;
      box(0,top,.165,w+.21,.38,.56,cream);
      for(let j=0;j<n;j++){
        const x=s*(j+.5)-w/2;
        const end=j===0||j===n-1;
        const shade=edition?[light,'#c6cbc7',light,'#273958'][Math.floor(j/2)%4]:green&&j%4===1?slate:tint;
        const out=edition?(j%4<2?.73:.12):green&&(end||j%4===1)?.49:.09;
        box(x,(h+top)/2,out/2,s-.025,top-h,out,shade);
        if(west)box(x-s/2+.1,(h+top)/2,out+.23,.33,top-h,0,cream);
        for(let k=0;k<rows;k++){
          const y=h+step*(k+.47),z=out+.047;
          const span=s*(green?.93:edition?.72:.65);
          if(graduate&&k===rows-1){
            round(x,y+.47,z-.027,span*.57,cream);
            round(x,y+.47,z-.021,span*.495,glass);
          }
          panel(x,y,z,span,step*(green?.82:.56),3,green?'#5f96a7':k%2?sky:glass,edition||green?slate:cream);
          box(x,y-.45,z+.057,span,.075,0,green?slate:light);
          if((green||west)&&end&&w>9)balcony(x,y-step*.43,z,s*.89);
        }
      }
    }
  }

  edge(front);
  const y=ground(0,1);
  if(west){
    upper(block(-24,-66,36,32),4,3.52,stone);
    upper(block(14,-46,21,68),4,3.52,stone);
    edge(front);
    lintel('140 WEST FRANKLIN',-8,ground(-8,1)+3.91,1.64,5.21,.67);
    // Original plaza seating around a shallow reflecting pool.
    const base=ground(-36,-15);
    box(-36,base-.16,-15,10.72,.59,5.15,stone);
    box(-36,base+.23,-15,9.84,.222,4.29,'#739ca2');
    for(const s of [-1,1]){
      box(-36,base+.245,-15+s*2.21,10.31,.398,.49,slate);
      box(-36+s*4.99,base+.245,-15,.5,.398,4.26,slate);
      for(let k=0;k<4;k++)box(-36,base+.466,-15+s*2.21+(k-1.5)*.117,9.81,.053,.101,'#996746');
    }
    for(let i=-3;i<=3;i++){
      const rise=.82+.51*Math.cos(i*1.63);
      add(new T.CylinderGeometry(.018,.072,rise,7),-36+i*1.21,base+.34+rise/2,-15,'#b5dbde');
      for(let k=1;k<4;k++)add(new T.RingGeometry(k*.114,k*.114+.022,18).rotateX(-Math.PI/2),-36+i*1.21,base+.346,-15,'#d5e9df');
    }
  }else if(graduate){
    upper(block(0,-21.82,41,34),2,4.4,brick);
    edge(front);
    box(0,h-.27,.4,10.1,1.44,.72,light);
    label('GRADUATE',0,h-.29,.78,7.4,.96,navy);
    curtain(0,y+1.98,.61,6.58,4.23);
    doors(0,y,.93,3.15);
    box(0,y+3.66,1.91,7.51,.56,4,navy);
    label('CHAPEL HILL',0,y+3.65,3.93,3,.44);
    for(const s of [-1,1]){
      box(s*3.28,y+1.7,3.39,.26,3.72,.26,navy);
      box(s*3.77,y+2.6,1.78,.55,1.6,.56,'#ebc07b');
      box(s*3.77,y+2.6,1.97,.39,1.18,.27,cream);
    }
  }else if(lofts){
    const q=ground(-2.33,1);
    doors(-2.33,q,.52,2.24,'#b5402d');
    lintel('SHORTBREAD LOFTS',-2.33,q+3.69,1.75,7.8,.79);
  }else if(ac){
    curtain(0,y+1.75,.44,7.66,3.6,1.35);
    doors(0,y,.75,3.6);
    box(0,y+3.73,1.93,9.5,.31,4.04,slate);
    label('AC HOTEL  CHAPEL HILL',-13.84,4.56,1.26,9.28,.76);
    for(const s of [-1,1]){
      box(s*4.34,y+1.71,3.48,.28,3.8,.32,slate);
      box(s*13.85,y+1.97,.58,6.29,4.51,1.06,stone);
      for(let j=0;j<9;j++)box(s*13.85,y+.24+j*.411,1.13,6.3,.04,0,'#a58d73');
    }
  }else if(green){
    // Shared low lobby and connector, with two independent angled slabs either side.
    const mid=p[6].map((x,i)=>x*.34+p[7][i]*.66);
    upper([p[3],p[4],p[5],p[6],mid],9,3.32,'#d7b67d');
    upper([p[0],p[1],p[2],p[7],p[8],p[9],p[10]],6,3.32,'#caa874');
    for(const i of [0,1,2,3,4,5,6,9]){
      const w=edge(i),n=Math.ceil(w/5.5);
      for(let j=0;j<n;j++)storefront(w*((j+.5)/n-.5),w/n-.2,slate);
      box(0,3.7,.97,w,.31,2.04,slate);
      for(let j=0;j<3;j++)box(0,3.95+j*.21,.88,w,.083,1.77,'#926747');
    }
    edge(2);
    doors(0,ground(0,1),.42,3.28,slate);
    lintel('601',0,3.59,2.08,1.9,.91);
    edge(front);
    box(-4,y+1.84,.41,8.49,4.34,.93,stone);
    for(let j=0;j<26;j++)box(-4,y+.13+j*.14,.9,8.48,.035,0,'#a98f78');
    label('GREENBRIDGE',-4,y+2.61,.92,7.1,.95,'#215435');
  }else if(edition){
    // The parcel polygon also encloses the lower rear service area.
    for(let j=0;j<5;j++)upper(block(-26.57+j*13.15,-27,12.79,53.58),3,3.68,light);
    edge(front);
    for(let j=-5;j<=5;j++){
      const x=j*6;
      if(j===-4){
        box(x,1.28,.13,8.54,5.79,.27,slate);
        box(x,1.13,.32,7.74,5.44,0,'#1b2025');
        for(const s of [-1,1])box(x+3.38*s,.63,.69,.16,2.89,.16,'#eca84f');
      }else if(j!==-3)storefront(x,5.39,slate);
    }
    const q=ground(-12,1);
    box(-11.46,4.49,.51,8.62,10.54,1.36,'#2c4065');
    curtain(-12,q+4.44,1.29,5.35,8.6,1.35,'#45788c');
    doors(-12,q+.67,1.61,3.44);
    for(let k=0;k<4;k++)box(-12,q-.33+k*.17,2.95-k*.36,5.81,.96,.88,stone);
    for(const s of [-1,1]){
      box(-12+s*2.82,q+.91,2.58,.09,1.36,.09,slate);
      add(new T.BoxGeometry(.08,.09,2.2).rotateX(.39),-12+s*2.82,q+1.37,2.49,slate);
    }
    box(-16.67,7.65,.84,3.65,15.59,1.85,slate);
    for(const [k,t] of ['THE','EDITION','ON','ROSEMARY'].entries())label(t,-16.67,10.8-k*1.28,1.79,[1.8,3.24,1.35,3.42][k],1);
  }else if(warehouse){
    for(const i of [5,9,11]){
      const w=edge(i),q=ground(0,1);
      box(0,q-.09,.96,w,.91,2.05,stone);
      box(0,3.49,1.19,w,.29,2.53,slate);
      for(let j=-3;j<=3;j++)if(i!==9||j)box(j*w*.151,q+1.76,1.87,.126,3.77,.126,i===5?light:slate);
      if(i!==9){
        box(0,q+1.23,1.94,w,.081,.08,slate);
        for(let j=-15;j<=15;j++)box(j*w/31,q+.8,1.94,.057,.94,.064,slate);
      }
    }
    edge(front);
    doors(0,y,.49);
    const q=ground(-4.9,2.67);
    box(-6.32,q+.94,2.67,.68,2.01,.59,brick);
    box(-6.32,q+1.99,2.67,.84,.14,.73,stone);
    box(-4.64,q+1.35,2.66,2.78,.92,.12,light);
    const mauve='#965885';
    add(new T.CylinderGeometry(.081,.081,3,10).rotateZ(Math.PI/2),-4.64,q+1.96,2.67,mauve);
    add(new T.CylinderGeometry(.081,.081,1.96,10),-3.16,q+.98,2.67,mauve);
    label('The Warehouse',-4.64,q+1.43,2.75,2.58,.47,navy);
    label('316 West Rosemary Street',-4.64,q+1.08,2.75,2.26,.26,navy);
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
