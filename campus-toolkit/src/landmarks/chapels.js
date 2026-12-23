// East Franklin, Rosemary, Pittsboro and the Battle Park exterior.
// The photographic and historic-district sources are listed in research/Chapels.md.
const sites={
  w44341855:['Second Baptist Church',7.4,4],
  w44343436:['First Baptist Church',7.61,2],
  r324638:['University Presbyterian Church',9.22,28],
  w44340878:['Holy Trinity Lutheran Church',7.51,11],
  w44341041:['Lutheran Campus Ministry',6.88,15],
  w44341777:['Newman',4.57,2],
  w44341654:['Newman Activity Center',6.97,0],
  w44342804:['Gimghoul Castle',7.56,1],
};
export const chapelLandmarks=Object.fromEntries(Object.keys(sites).map(id=>[id,build]));

const cream='#fff7e3',stone='#d4c3ac',brick='#a2523e',light='#eee9de',slate='#505059';
const glass='#415462',steel='#899095',silver='#bdc5c6',blue='#283b51',copper='#6d907f';
function build({THREE:T,building:b,material,heightAt,mergeGeometries,flight}){
  const [name,h,front]=sites[b.id],p=b.rings[0],signs=[];
  const first=b.id==='w44343436',second=b.id==='w44341855';
  const upc=b.id==='r324638',trinity=b.id==='w44340878',ministry=b.id==='w44341041';
  const newman=b.id==='w44341777',activity=b.id==='w44341654',castle=b.id==='w44342804';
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
  function hip(x,z,w,d,rise){
    const a=w/2,l=d/2,r=a-l;
    const q=[[-a,0,l],[a,0,l],[a,0,-l],[-a,0,-l],[-r,rise,0],[r,rise,0]];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4].flatMap(k=>q[k]),3));
    g.computeVertexNormals();add(g,x,h+.135,z,slate);
  }
  // Remove the portico from the opaque part of the sanctuary, keeping the
  // map's door setback and open space behind its columns.
  const shape=ring=>ring.map(([x,z])=>new T.Vector2(x,-z));
  const shell=new T.Shape(shape(upc?p.filter((_,i)=>i!==28&&i!==29&&i<32):p));
  for(const hole of b.rings.slice(1))shell.holes.push(new T.Path(shape(hole)));
  const tint=castle?'#776c57':activity?'#574235':newman?'#87634d':second?'#cfc4ad':brick;
  for(const [start,depth,c] of [[-6,h+6,tint],[h,.15,castle?tint:slate]])
    add(new T.ExtrudeGeometry(shell,{depth,bevelEnabled:false}).rotateX(-Math.PI/2),0,start,0,c);
  function hedge(x,z,w){
    const y=ground(x,z);
    for(let i=0;i<4;i++)
      add(new T.DodecahedronGeometry(),x+w*(i/4-.375),y+.41,z,i%2?'#45663c':'#385a39',w*.24,.67,.69);
  }


  function roof(x,y,z,w,d,r,c=brick,trim=cream,top=slate){
    // Runs from z to z-d with the near gable facing the viewer.
    const outline=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,r)]);
    add(new T.ExtrudeGeometry(outline,{depth:d,bevelEnabled:false}),x,y,z-d,c);
    for(const s of [-1,1]){
      const run=Math.hypot(w/2,r),angle=-s*Math.atan2(r,w/2);
      add(new T.BoxGeometry(run+.32,.194,d+.23).rotateZ(angle),x+s*w*.25,y+r*.5,z-d/2,top);
      add(new T.BoxGeometry(run+.43,.262,.247).rotateZ(angle),x+s*w*.25,y+r*.5,z+.16,trim);
    }
    if(trim!==stone)box(x,y,z+.065,w+.35,.28,.37,trim);
  }
  function arch(x,y,z,w,r,col,pointed=false){
    if(!pointed){
      add(new T.CircleGeometry(w/2,12,0,Math.PI),x,y,z,col,1,2*r/w);
      return;
    }
    const g=new T.Shape();
    g.moveTo(-w/2,0);g.quadraticCurveTo(-w*.43,r*.61,0,r);
    g.quadraticCurveTo(w*.43,r*.61,w/2,0);g.closePath();
    add(new T.ShapeGeometry(g,5),x,y,z,col);
  }
  function window(x,y,z,w,r,style='square',frame=cream,panes=3){
    const pointed=style==='gothic',top=style==='square'?0:pointed?w*.78:w*.51;
    const upright=r-top,cy=y+upright/2;
    box(x,cy,z+.054,w+.25,upright+.12,0,frame);
    box(x,cy,z+.082,w,upright,0,pointed?'#243039':glass);
    if(top){
      arch(x,y+upright,z+.057,w+.25,top+.16,frame,pointed);
      arch(x,y+upright,z+.086,w,top,pointed?blue:glass,pointed);
      box(x,y+upright+top*.38,z+.104,.06,top*.78,0,frame);
      for(const s of [-1,1])add(new T.BoxGeometry(.041,top*.72,.023).rotateZ(-s*.54),x+s*top*.18,y+upright+top*.31,z+.11,frame);
    }
    for(let i=1;i<panes;i++)box(x+w*(i/panes-.5),cy,z+.111,.042,upright,0,frame);
    for(let i=.48;i<upright;i+=.52)box(x,y+i,z+.121,w,.044,0,frame);
    box(x,y-.087,z+.094,w+.28,.16,.29,stone);
  }
  function doors(x,y,z,w,r,color){
    box(x,y+r/2,z,w+.29,r+.22,.184,stone);
    for(const s of [-1,1]){
      const dx=x+s*w*.248;
      box(dx,y+r/2,z+.122,w*.48,r,.098,color);
      for(let i=0;i<3;i++)box(dx,y+r*(i+.5)/3,z+.194,w*.383,r*.265,.077,color);
      box(x+s*.116,y+1.14,z+.251,.07,.31,.078,slate);
    }
  }
  function steps(y,w,n,z=0,tint=stone){
    y=ground(0,z+n*.435);
    flight([cx+z*v,cz+z*u],Math.atan2(v,u),w,b.base+y+.15*n,n,.15,.435);
    for(let i=0;i<n;i++)box(0,y-.79+.15*i,z+(n-i)*.435-.213,w,1.88,.438,tint);
    return y+.15*n;
  }
  function plate(x,y,z,w,r,c=blue,fg=cream,text=name){
    box(x,y,z,w,r,.105,c);
    label(text,x,y,z+.073,w-.14,r*.97,fg);
  }
  function cross(x,y,z,r,c){
    box(x,y,z,r*.13,r,r*.13,c);
    box(x,y+r*.185,z,r*.69,r*.12,r*.139,c);
  }
  function belt(x,y,z,w,r,d,material){
    box(x,y,z,w,r,d,material);
    for(let i=0;i<w-.3;i+=.368)box(x-w/2+i+.184,y-r*.68,z+d*.47,.169,.189,.21,material);
  }
  function steeple(x,y,z,spire,color){
    box(x,y+.67,z,4.35,1.65,4.35,brick);
    box(x,y+1.54,z,4.71,.32,4.71,cream);
    box(x,y+3.35,z,3.57,3.58,3.57,light);
    for(const s of [-1,1]){
      box(x,y+3.31,z+s*1.792,1.48,2.28,.071,slate);
      box(x+s*1.792,y+3.31,z,.071,2.28,1.48,slate);
      for(let i=0;i<8;i++){
        box(x,y+2.24+i*.279,z+s*1.87,1.48,.119,.115,silver);
        box(x+s*1.87,y+2.24+i*.279,z,.115,.119,1.48,silver);
      }
    }
    arch(x,y+4.38,z+1.88,1.49,.52,slate);
    box(x,y+5.3,z,4.12,.39,4.12,cream);
    add(new T.CylinderGeometry(1.69,1.74,2.94,8),x,y+6.81,z,light);
    for(let j=0;j<8;j++){
      const a=(j+.5)*Math.PI/4;
      add(new T.BoxGeometry(.586,1.52,.078).rotateY(a),x+1.594*Math.sin(a),y+6.74,z+1.594*Math.cos(a),glass);
    }
    add(new T.CylinderGeometry(1.99,1.99,.28,8),x,y+8.33,z,cream);
    add(new T.ConeGeometry(1.76,spire,8),x,y+8.42+spire/2,z,color);
    box(x,y+8.54+spire,z,.086,1.17,.086,steel);
  }
  const w=edge(front),y=ground(0,.47);

  function portico(x,y,z,w,high,depth){
    const r=w*.032;
    for(const k of [-1,-.34,.34,1]){
      const dx=x+w*k*.422;
      add(new T.CylinderGeometry(r*.806,r,high,12),dx,y+high/2,z,cream);
      for(const dy of [.121,high-.162]){
        box(dx,y+dy,z,r*2.61,.271,r*2.61,light);
        add(new T.CylinderGeometry(r*1.21,r*1.21,.157,12),dx,y+(dy<1?.311:high-.338),z,cream);
      }
    }
    belt(x,y+high+.334,z-depth/2+.332,w,.681,depth+.69,cream);
    roof(x,y+high+.718,z+.74,w,depth+1.07,w*.228,light,cream);
    add(new T.CircleGeometry(.557,16),x,y+high+1.484,z+.831,steel,1,.807);
    add(new T.RingGeometry(.489,.681,16),x,y+high+1.484,z+.864,cream,1,.807);
  }
  if(upc){
    const top=12.58,landing=steps(y,12.38,4,.644);
    box(0,landing-2.45,-2.45,12.16,4.89,6.22,stone);
    box(0,top/2,-22.39,14.27,top,33.69,brick);
    roof(0,top,-5.42,14.44,34.88,3.66);
    portico(0,landing,.05,12.52,top-landing-.73,5.87);
    // The short entrance wall in the map is angled slightly behind the porch.
    box(0,6.91,-5.45,10.89,11.34,.64,brick);
    doors(0,landing,-4.93,2.82,3.57,light);
    for(const s of [-1,1]){
      box(1.72*s,landing+1.9,-4.87,.52,3.92,.57,cream);
      add(new T.BoxGeometry(1.55,.23,.61).rotateZ(-s*.45),s*1.32,landing+4.36,-4.88,cream);
    }
    belt(0,landing+3.94,-4.91,4.62,.319,.74,cream);
    window(0,landing+4.93,-5,1.82,2.9);
    box(0,16.16,-9.72,4.33,2.04,4.33,brick);
    steeple(0,17.02,-9.72,10.99,cream);
    for(let j=0;j<4;j++){
      const r=1.76*(1-(j+1)*.127);
      add(new T.CylinderGeometry(r+.061,r+.123,.169,8),0,25.52+(j+1)*1.4,-9.72,silver);
    }
    // Franklin Street arcade alongside the lawn. Both faces have recessed arches.
    roof(-16.39,5.337,18.19,9.22,23.94,2.02);
    box(-16.39,5.13,6.48,9.25,.42,23.56,brick);
    for(const s of [-1,1]){
      const x=-16.39+s*4.22;
      for(let j=0;j<=6;j++)box(x,1.22,17.86-j*3.8,.783,7.63,.689,brick);
      for(let j=0;j<6;j++){
        const archRing=new T.RingGeometry(1.55,1.84,12,1,0,Math.PI);
        add(archRing.rotateY(s*Math.PI/2),x+s*.416,3.91,15.96-j*3.8,brick,1,.761,1);
        box(x,5.01,15.96-j*3.8,.81,.291,3.22,brick);
      }
    }
    edge(21);
    for(let j=0;j<5;j++)window(w*.46*(j-2),2.32,.31,2.29,7.53,'round',cream,4);
    belt(0,11.86,.36,25.4,.62,.47,cream);
    for(const i of [1,2,5,7,8,9,10,12,14,15,16,18,20,23]){
      const span=edge(i),n=Math.max(1,Math.round(span/3.91));
      for(let j=0;j<n;j++)for(const wy of [1.62,5.23])window(span*((j+.5)/n-.5),wy,0,1.35,2.41);
      box(0,h-.26,.074,span,.391,.5,cream);
    }
    edge(2);roof(4,h,.021,27.72,22.34,3.16);
    edge(10);hip(4,-8.96,48.5,18.4,3.76);
    box(-1,4.14,.254,6.44,10.21,.583,glass);
    for(let i=-2;i<=2;i++)box(-1+i*1.54,4.32,.615,.136,9.81,.161,light);
    doors(-1,ground(-1,.96),.656,2.72,2.97,cream);
    plate(-1,3.02,.76,6.39,.763,stone,blue);
    edge(front);plate(6.81,ground(6.81,2)+1.24,2.14,4.33,.726);
    for(const x of [4.89,8.73])box(x,ground(6.81,2)+.52,2.14,.092,1.18,.094,slate);
  }else if(trinity||ministry){
    const level=steps(y,w*.543,ministry?7:2,0,ministry?brick:stone);
    roof(0,h,.166,w+.18,ministry?23.55:10.16,trinity?2.77:3.92,tint,stone);
    const dh=trinity?3.19:2.87;
    window(0,level,.147,2.57,dh+(ministry?1.46:2.28),'gothic',stone,4);
    doors(0,level,.376,2.54,dh,ministry?'#694634':'#a52e29');
    for(const s of [-1,1]){
      const dx=s*w*.342;
      window(dx,level+1.08,0,.61,3.54,'square',stone,1);
      box(s*(w*.5-.17),h*.485,.157,.44,h,.515,brick);
    }
    if(ministry){
      for(const s of [-1,1]){
        for(const j of [0,1,2])box(s*.85,level+.33+j*.72,.61,.8,.082,.055,slate);
        add(new T.PlaneGeometry(.46,.46).rotateZ(Math.PI/4),s*.644,level+2.26,.618,glass);
        for(let j=0;j<6;j++)add(new T.PlaneGeometry(.344,.344).rotateZ(Math.PI/4),s*w*.342,level+1.38+j*.533,.159,blue);
        const rail=new T.BoxGeometry(.074,.074,3.19).rotateX(.332);
        add(rail,s*2.07,y+1.53,1.54,slate);
        for(let j=0;j<7;j++)box(2.07*s,y+.52+.15*j,2.84-j*.435,.073,1.12,.071,slate);
      }
      window(0,h+.39,.184,.63,1.38,'gothic',stone,1);
      cross(0,h+.96,.39,.69,cream);
      roof(0,h,-21.76,9.51,17.66,3.39);
      steeple(0,h+1.31,-20.36,6.01,copper);
      plate(0,level+3.18,.659,3.16,.39,stone,blue);
      for(let i=-3;i<=3;i++)add(new T.PlaneGeometry(.19,.19).rotateZ(Math.PI/4),i*.29,level+3.64-.15*Math.abs(i),.34,i%2?'#c29540':'#6aa198');
      edge(16);
      for(let j=0;j<6;j++){
        const x=(j-2.5)*3.09;
        for(const s of [-1,1])window(x+s*.547,2.26,0,.713,3.93,'gothic',stone,2);
        box(x-1.499,2.86,.271,.468,7.04,.714,brick);
        box(x-1.499,6.43,.298,.551,.214,.784,stone);
      }
      for(const i of [4,5,6,8,9]){
        const span=edge(i),n=Math.floor(span/3.55);
        if(i===5)hip(0,-7.44,21.65,15.68,3.33);
        for(let j=0;j<n;j++)for(const wy of [.744,3.879])window(span*((j+.5)/n-.5),wy,0,1.74,1.972);
      }
    }else{
      const towerZ=-27.26;
      roof(-.21,h+.107,-9.89,14.64,42.91,5.46);
      roof(-.24,h,-53.01,15.88,20.41,3.47);
      box(0,h+4.83,towerZ,5.31,5.04,5.31,stone);
      box(0,h+8.76,towerZ,4.73,3.85,4.73,brick);
      for(const s of [-1,1])for(const j of [-1,0,1]){
        box(1.266*j,h+8.91,towerZ+s*2.4,.911,2.81,.132,blue);
        box(s*2.4,h+8.91,towerZ+1.266*j,.132,2.81,.911,blue);
      }
      box(0,h+10.62,towerZ,5.13,.28,5.13,stone);
      add(new T.ConeGeometry(3.77,7.66,4).rotateY(Math.PI/4),0,h+14.56,towerZ,'#735b4a');
      cross(0,h+18.61,towerZ,.79,slate);
      plate(0,level+3.36,.588,3.62,.48,stone,blue);
      for(const i of [0,10]){
        const span=edge(i);
        for(let j=0;j<4;j++)window(span*((j+.5)/4-.5),1.79,0,1.47,4.71,'gothic',slate,3);
      }
      for(const i of [2,8]){
        const span=edge(i),x=i===2?14.38:-4.24;
        roof(x,h,.246,11.64,7.76,4.79);
        window(x,2.9,.298,4.55,8.64,'gothic',slate,5);
        doors(x,ground(x,.53),.177,2.42,2.65,cream);
        for(let j=1.97-span/2;j<span/2-.42;j+=3.88)if(Math.abs(j-x)>5.99)
          window(j,1.65,.037,1.98,4.97,'square',stone,3);
      }
    }
  }else if(second){
    // A game interpretation of the narrow church plot, based on its mapped dimensions.
    const level=steps(y,w*.63,3);
    roof(0,h,.16,w+.25,23.46,3.95,tint,cream);
    for(let i=0;i<30;i++)box(0,h-i*.24,.055,w,.021,0,'#a79b86');
    doors(0,level,.25,2.69,3.13,blue);
    window(0,level+3.57,.149,2.27,1.73,'round',cream,5);
    cross(0,h+1.37,.336,1.85,cream);
    for(const s of [-1,1]){
      box(s*w*.45,h/2,.13,.35,h,.37,cream);
      box(s*1.74,level+1.89,.23,.32,3.74,.36,cream);
      box(s*2.32,level+2.45,.246,.34,.73,.24,'#cea16c');
    }
    plate(0,level+3.34,.553,4.54,.499,blue);
    for(const i of [3,7]){
      const span=edge(i);
      for(let j=0;j<4;j++)window(span*((j+.5)/4-.5),1.65,.05,1.69,3.6,'round',cream,3);
    }
  }else if(first){
    for(const i of [2,10]){
      const span=edge(i),fy=ground(0,2.65),level=steps(fy,span,5,2.42);
      const high=i===10?7.74:6.46;
      box(0,level-1.23,1.22,span,2.46,2.49,stone);
      box(0,high/2,.052,span,high+3.04,.214,brick);
      portico(0,level,1.87,span+.43,high,2.01);
      roof(0,level+high+.54,-.18,span+.4,28.79,2.53,brick);
      doors(0,level,.283,2.23,3.02,light);
      box(0,level+3.27,.531,3.13,.38,.55,cream);
      for(const s of [-1,1]){
        window(s*span*.31,level+1.25,.24,1.49,2.98,'square',slate,2);
        add(new T.BoxGeometry(1.38,.22,.47).rotateZ(-s*.4),s*.84,level+3.67,.555,cream);
        box(s*1.29,level+1.59,.527,.23,3.17,.31,light);
        box(s*span*.309,level+.93,2.55,span*.35,.064,.068,slate);
        for(const k of [.14,.315,.48])box(s*span*k,level+.49,2.55,.06,.97,.06,slate);
      }
      add(new T.CircleGeometry(.22,12),0,level+3.93,.643,cream);
      add(new T.BoxGeometry(.081,.092,2.32).rotateX(.335),0,fy+1.43,3.5,slate);
      for(let j=0;j<3;j++)box(0,fy+.58+j*.31,4.39-j*.91,.079,1.06,.083,slate);
      if(i===2)plate(0,level+high+.362,2.683,7.07,.54,cream,blue);
    }
    for(const i of [13,16,17]){
      const span=edge(i),n=Math.floor(span/3.74);
      for(let j=0;j<n;j++)window(span*((j+.5)/n-.5),1.83,.037,2.23,4.71,'round',stone,3);
    }
  }

  if(newman){
    for(let i=0;i<p.length;i++){
      const span=edge(i);
      box(0,h-.18,.089,span+.18,.54,.379,light);
      if(span>18)for(let j=1;j<span;j+=6.34)box(j-span*.5,2.18,.166,.148,4.62,.161,steel);
    }
    edge(front);
    box(-.26,2.31,.185,6.48,4.71,.41,'#4f4036');
    doors(-.26,y,.497,3.24,3.23,'#5e4134');
    box(-.26,4.36,.426,6.44,1.06,.098,'#678181');
    roof(-.26,4.91,.574,6.54,6.21,1.29,glass,light,silver);
    cross(-.26,4.74,.976,3.36,'#af2632');
    label('NEWMAN',6.32,3.15,.211,3.35,.416);
    label('The Catholic Student Center Parish',6.21,2.61,.208,5.13,.391);
    for(const s of [-1,1])hedge(s*6.39,1.23,4.38);
    const siteY=ground(7.41,5.79);
    box(7.41,siteY+.64,5.76,3.96,1.71,.52,stone);
    plate(7.41,siteY+1.11,6.12,3.21,1.21,'#532f36',cream,'NEWMAN');
    box(0,h+.572,-11.44,8.7,1.17,7.87,slate);
    box(0,h+.967,-11.44,7.69,1.22,6.97,glass);
    hip(0,-11.44,10.2,9.44,2.44);
  }else if(activity){
    for(let i=0;i<4;i++){
      const span=edge(i);
      box(0,h-.61,.131,span,1.18,.332,copper);
      box(0,h+.052,.143,span+.51,.176,.57,slate);
      box(0,h-1.56,.154,span,.752,.199,blue);
      box(0,3.78,.13,span,2.41,.482,light);
      for(let j=.4;j<span;j+=3.27){
        const x=j-span/2;
        box(x,3.85,.382,.111,2.42,.147,stone);
        box(x,6.42,.39,.048,1.22,.066,'#566c60');
        box(x,1.03,.17,.33,3.04,.36,tint);
      }
    }
    edge(front);
    for(const x of [4.02,6.68,9.34])doors(x,y-.26,.366,2.35,2.82,slate);
    box(6.71,3.93,.59,3.87,1.37,.105,'#53343a');
    label('Newman',6.71,4.14,.696,3.11,.556);
    label('Activity Center',6.71,3.47,.697,3.41,.283);
    for(const x of [-7.6,-3.3,11.92])hedge(x,1.64,3.8);
    for(const s of [-1,1]){
      const x=6.33+s*2.65;
      box(x,y+.79,2.87,.061,.067,4.72,silver);
      for(let j=0;j<3;j++)box(x,y+.36,.53+j*2.33,.064,.856,.063,silver);
    }
  }else if(castle){
    const rock=['#938574','#9c907a','#6f6256','#7b7566','#918169','#a49980'];
    let seed=613;
    function random(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    function wall(w,h,z){
      // Individual staggered faces give the rubble masonry varied courses.
      const piece=plane.clone();
      for(let y=.09;y<h;y+=.39){
        for(let left=-w/2;left<w/2-.21;){
          const right=Math.min(w/2,left+.41+random()*.73);
          for(let k=0;k<4;k++){
            const x=k%2?right-.077*random():left+.071*random();
            const dy=(k<2?1:-1)*(.132+.104*random());
            piece.attributes.position.setXYZ(k,x,y+dy,z+.023+random()*.018);
          }
          add(piece,0,0,0,rock[Math.floor(random()*6)]);
          left=right;
        }
      }
    }
    function crenels(w){
      const n=Math.max(1,Math.round(w/1.86));
      for(let i=0;i<n;i++)box((i+.5-n*.5)*w/n,h+.61,-.22,.97,1.08,.69,'#756954');
    }
    for(let i=0;i<p.length;i++){
      const span=edge(i);
      wall(span,h,0);
      crenels(span);
      if([1,12].includes(i)){
        const n=6;
        for(let j=0;j<n;j++){
          const x=span*((j+.5)/n-.5);
          if(i===12&&j%2===1)doors(x,ground(x,1.29),.164,1.75,3.01,'#48372a');
          else{
            window(x,1.99,.109,1.41,3.41,'square','#423c30',4);
            for(const s of [-1,1])box(x+s*.918,3.76,.181,.326,4.02,.397,'#8e8168');
            box(x,5.69,.177,2.28,.378,.369,'#8e8168');
          }
        }
      }else if(i===0){
        box(0,4.36,.287,2.64,12.21,.779,'#765142');
        box(0,10.52,.288,2.92,.46,.91,'#614f45');
      }else if([4,8,11].includes(i)){
        for(const x of [-1.59,1.59])window(x,2.12,.047,.86,2.1,'square',slate,2);
      }
    }
    edge(front);
    // The main round tower and its smaller stair tower share an attached side.
    function tower(x,z,r,high,cone){
      const sides=16;
      add(new T.CylinderGeometry(r,r,high+3,sides),x,(high-3)/2,z,tint);
      const X=cx,Z=cz,U=u,V=v;
      for(let i=0;i<sides;i++){
        const a=(i+.5)*Math.PI*2/sides,normal=Math.atan2(V,U)+a;
        u=Math.cos(normal);v=Math.sin(normal);
        const radial=r*Math.cos(Math.PI/sides);
        cx=X+U*x+V*z+v*radial;cz=Z-V*x+U*z+u*radial;
        const span=2*r*Math.sin(Math.PI/sides);
        wall(span,high,0);
        if(!cone&&i%2===0)box(0,high+.52,-.25,1,1.22,.709,tint);
        if(!cone&&[0,12,13,15].includes(i)){
          box(0,8.96,.061,1.06,5.12,0,'#171d25');
          for(let k=0;k<7;k++)for(const s of [-1,1])
            add(new T.BoxGeometry(.032,1.19,.045).rotateZ(s*1.03),0,6.89+k*.675,.127,'#675e52');
        }
        if(cone&&i%4===0)for(const wy of [4.11,7.34,10.69])box(0,wy,.085,.39,1.13,0,'#252925');
      }
      cx=X;cz=Z;u=U;v=V;
      if(cone)add(new T.ConeGeometry(r+.15,3.2,sides),x,high+1.57,z,copper);
    }
    tower(-12.59,-.84,4.15,14.78,false);
    tower(-8.42,1.27,1.98,12.77,true);
    const x=-13.47;
    for(const dx of [-2.14,2.14]){
      box(x+dx,1.55,11.69,.99,5.61,3.45,tint);
      box(x+dx,3.94,11.69,1.17,.32,3.64,'#938877');
    }
    box(x,4.88,11.57,5.46,1.51,3.78,tint);
    roof(x,5.61,13.44,5.67,4.13,1.23,tint,'#716754','#73654f');
    add(new T.RingGeometry(1.67,2.08,12,1,0,Math.PI),x,3.04,13.56,tint,1,.76);
    doors(x,ground(x,10.88),10.69,2.73,3.07,'#48372a');
  }
  const geo=new T.BufferGeometry(),group=new T.Group();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.setIndex(idx);group.add(new T.Mesh(geo,material));
  group.position.y=b.base;
  if(!signs.length)return group;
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
  return group;
}
