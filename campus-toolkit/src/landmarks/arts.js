// See research/Arts.md. Frontage indices refer to the current OSM outer rings.
// Each elevation uses a local origin at the edge midpoint, facing +Z.
const brick='#ad624d', buff='#c7956e', light='#fff5e1', stone='#dfceba', gray='#948879';
const iron='#2c3034', slate='#545357', glass='#365465', wood='#553327';
const plans={
  w36573629:[12.45,'#b78768',memorial],
  w44342484:[9.43,brick,ackland],
  w44342546:[15.81,'#bb7557',hanes],
  w44342379:[11.93,buff,hill],
  w130524462:[12.18,'#dfab80',kenan],
  w44342713:[12.72,buff,gillings],
  w44343900:[9.13,brick,inn],
};

function arts({THREE:T,building:b,paint,mergeGeometries,material,heightAt,flight}){
  const [h,color,details]=plans[b.id], ring=b.rings[0];
  const parts=[], labels=[], result=new T.Group();
  let yaw=0,X=0,Z=0;
  function edge(i,j){
    const a=ring[i], end=ring[j];
    yaw=Math.atan2(a[1]-end[1],end[0]-a[0]);
    X=(a[0]+end[0])/2;Z=(a[1]+end[1])/2;
    return Math.hypot(end[0]-a[0],end[1]-a[1]);
  }
  function place(g,x,y,z){
    return g.translate(x,y,z).rotateY(yaw).translate(X,b.base,Z);
  }
  function add(g,x,y,z,tint){
    const geo=g.index?g.toNonIndexed():g;
    parts.push(paint(place(geo.deleteAttribute('uv'),x,y,z),tint));
  }
  function box(x,y,z,w,a,d,col,tilt=0){
    const g=d?new T.BoxGeometry(w,a,d):new T.PlaneGeometry(w,a);
    add(g.rotateZ(tilt),x,y,z,col);
  }
  function drum(x,y,z,r,t,a,col){
    add(new T.CylinderGeometry(t,r,a,12),x,y,z,col);
  }
  function wall(points,y,a,tint){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    add(new T.ExtrudeGeometry(shape,{depth:a,bevelEnabled:false}).rotateX(-Math.PI/2),0,y,0,tint);
  }
  const footprint=b.id==='w36573629'?ring.filter((_,i)=>i!==2&&i!==3):ring;
  wall(footprint,-4,h+4,color);
  wall(footprint,h,.22,slate);
  function sash(x,y,z,w,a,cols=3,rows=4,trim=light){
    box(x,y,z+.05,w+.18,a+.18,.13,trim);
    box(x,y,z+.15,w,a,0,glass);
    for(let i=1;i<cols;i++)box(x+w*(i/cols-.5),y,z+.175,.045,a,0,trim);
    for(let i=1;i<rows;i++)box(x,y+a*(i/rows-.5),z+.177,w,.051,0,trim);
    box(x,y-a/2-.104,z+.14,w+.31,.14,.3,stone);
  }
  function door(x,y,z,w=2,col=wood){
    box(x,y+1.69,z+.08,w+.34,3.48,.21,stone);
    sash(x,y+3.07,z+.18,w,.58,4,1,col);
    for(const side of [-1,1]){
      box(x+side*w*.25,y+1.36,z+.23,w*.49,2.69,.16,col);
      box(x+side*w*.25,y+1.67,z+.33,w*.35,1.81,0,glass);
      box(x+side*.12,y+1.22,z+.38,.055,.52,.084,iron);
    }
  }
  function stair(x,y,z,w,d){
    const base=t=>heightAt(X+x*Math.cos(yaw)+t*Math.sin(yaw),Z-x*Math.sin(yaw)+t*Math.cos(yaw))-b.base;
    let count=b.id==='w36573629'?3:Math.max(2,Math.ceil((y-base(z+d+1.1))/.17));
    while(y-base(z+d+count*.3)>.196*count)count++;
    const rise=Math.max(.03,(y-base(z+d+count*.3))/count);
    const lip=[X+x*Math.cos(yaw)+(z+d)*Math.sin(yaw),Z-x*Math.sin(yaw)+(z+d)*Math.cos(yaw)];
    const rails=w>12?4:2;
    flight(lip,yaw,w,b.base+y,count,rise,.3,d,Array.from({length:rails},(_,k)=>(w-.62)*(k/(rails-1)-.5)));
    box(x,y-1.8,z+d/2,w,3.6,d,stone);
    for(let i=0;i<count;i++)box(x,y-1.75-i*rise,z+d+.15+.3*i,w,3.5,.3,i%2?stone:'#ccbdac');
    for(let k=0;k<(w>12?4:2);k++){
      const dx=x+(w-.62)*(k/(w>12?3:1)-.5);
      for(let j=0;j<=count;j+=2)box(dx,y+.42-j*rise,z+d+.3*j,.048,1.08,.046,iron);
      const rail=new T.BoxGeometry(.064,.067,count*Math.hypot(.3,rise)).rotateX(Math.atan2(rise,.3));
      add(rail,dx,y+.94-count*rise/2,z+d+.15*count,iron);
    }
  }
  // A single, locally drawn lettering and poster texture per venue.
  function label(x,y,z,w,a,title,back,ink=light){
    const index=labels.length, plane=new T.PlaneGeometry(w,a);
    const uv=plane.attributes.uv;
    for(let j=0;j<4;j++)uv.setXY(j,(index%4+.01+uv.getX(j)*.98)/4,1-(Math.floor(index/4)+.99-uv.getY(j)*.98)/2);
    labels.push({title,back,ink,plane:place(plane,x,y,z)});
  }
  // Bands and upper-level windows on the long secondary walls, following
  // every change of direction rather than bridging courts and entrances.
  for(let i=0;i<ring.length;i++){
    const len=edge((i+1)%ring.length,i);
    if(len<3.7) continue;
    box(0,h-.15,.11,len,.29,.32,stone);
    box(0,.09,.066,len,.79,.17,gray);
    if(b.id==='w36573629' && (i<10||i>=29) || b.id==='w44342484' && i===0 ||
       b.id==='w44342546' && i===15 || b.id==='w44342379' && [16,18,20].includes(i) ||
       b.id==='w44343900' && i===47 || b.id==='w44342713' && i>=12&&i<=22 ||
       b.id==='w130524462' && i>=9) continue;
    if(b.id==='w44342484' || b.id==='w36573629' && i>=14 && i<=21) continue;
    const count=Math.floor(len/(b.id==='w44343900'?5:4));
    for(let j=0;j<count;j++){
      const x=len*((j+.5)/count-.5);
      if(b.id==='w44342546'){
        sash(x,11.67,0,2.32,4.93,2,3);
        continue;
      }
      if(b.id==='w130524462'){
        sash(x,3.1,0,1.59,2.83,2,2);
        sash(x,8.43,0,2.18,4.28,3,4);
        continue;
      }
      for(const y of [2.37,h-2.33]){
        sash(x,y,0,1.16,1.98);
        if(b.id==='w44343900') for(const k of [-1,1]) box(x+k*.91,y,.105,.45,2.13,.064,iron);
      }
    }
  }
  const ground=z=>heightAt(X+z*Math.sin(yaw),Z+z*Math.cos(yaw))-b.base;
  details({T,ring,h,edge,add,box,drum,sash,door,stair,label,ground});
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const g=canvas.getContext('2d');
  labels.forEach(({title,back,ink},i)=>{
    g.setTransform(.5,0,0,.5,i%4*256,Math.floor(i/4)*256);
    if(back){
      g.fillStyle=back;g.fillRect(0,0,512,512);
      g.fillStyle='#ffffff35';g.beginPath();g.arc(351,121,114,0,Math.PI*2);g.fill();
      g.fillStyle='#10163842';g.fillRect(0,377,512,135);
    }
    const lines=title.split('|');
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=ink;
    g.font=back?'bold 108px Arial':'bold '+Math.floor(404/lines.length)+'px Georgia';
    lines.forEach((line,j)=>g.fillText(line,256,256+((j+.5)/lines.length-.5)*(back?329:450),480));
  });
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  result.add(new T.Mesh(mergeGeometries(parts),material));
  result.add(new T.Mesh(mergeGeometries(labels.map(l=>l.plane)),new T.MeshBasicMaterial({map,alphaTest:.46})));
  return result;
}

function banners({box,drum,label},span,z,y,h,titles){
  const colors=['#234791','#a82139','#112a48','#844488','#087774'];
  for(let i=0;i<6;i++){
    const x=(i-2.5)*span;
    drum(x,y+h/2,z,.468,.39,h,light);
    drum(x,y+.22,z,.62,.46,.44,stone);
    drum(x,y+h-.18,z,.38,.62,.36,stone);
    box(x,y+h,z,1.31,.21,1.26,light);
    if(i<5) label(x+span/2,y+h-2.39,z,span-.94,3.86,titles[i],colors[i]);
  }
}

function memorial(ctx){
  const {edge,box,sash,door,stair,label}=ctx;
  edge(3,2);
  box(0,7.1,-10.69,20.43,13.45,14.48,'#b88970');
  box(0,14,-10.5,20.78,.32,15.2,stone);
  for(const k of [-1,1]) box(k*5.1,15.12,-10.48,10.54,.21,15.54,slate,-k*.21);
  for(let i=-2;i<=2;i++)sash(i*3.25,12.46,-3.42,1.63,1.91,4,4);
  for(const k of [-1,1]){
    for(let j=0;j<2;j++)for(const y of [2.99,7.35,10.98]){
      const x=k*(11.84+j*4.34);
      const z=-4.37-j*1.08;
      sash(x,y,z,1.76,y>9 ? 1.42 : 2.57);
      box(x,y+(y>9 ? .94 : 1.58),z+.17,2.18,.23,.42,stone);
    }
    sash(k*7.11,3.23,-3.42,1.62,2.85);
  }
  const landing=ctx.ground(-.6)+.08;
  for(const x of [-3.42,0,3.42])door(x,landing,-3.41,1.99);
  stair(0,landing,-3.44,17.4,5.35);
  banners(ctx,3.16,-.56,landing,9.08-landing,['CAROLINA|PERFORMING|ARTS','DANCE','ON|STAGE','LIVE|MUSIC','CHAPEL|HILL']);
  box(0,9.77,-1.56,18.12,1.25,4.09,stone);
  box(0,10.38,-1.56,18.48,.22,4.42,light);
  label(0,9.8,.53,7.26,.69,'MEMORIAL HALL',null,iron);
  for(let i=-25;i<=25;i++)box(i*.346,10.95,.17,.112,.95,.19,stone);
  for(let i=-3;i<=3;i++)box(i*2.85,10.95,.17,.5,1.08,.62,stone);
  box(0,11.5,.17,17.95,.19,.72,light);
  box(0,15.49,-38.6,29.4,6.12,20.64,'#9d644d');
  box(0,18.62,-38.6,29.89,.23,20.97,slate);
}

function ackland({T,edge,box,add,door,stair,label}){
  edge(1,0);
  box(0,3.41,.109,4.36,5.2,.13,'#472e28');
  add(new T.CircleGeometry(2.18,16,0,Math.PI),0,6,.18,'#472e28');
  for(let i=0;i<=14;i++) {
    const theta=i*Math.PI/14;
    box(2.41*Math.cos(theta),6+2.41*Math.sin(theta),.149,.52,.51,.26,i===7?light:'#924936',theta);
  }
  for(const k of [-1,1]){
    box(k*2.31,3.54,.13,.35,5.01,.31,'#8e4935');
    box(k*2.53,6,.21,.83,.33,.44,light);
    box(k*4.57,3.55,.1,.51,2.04,.15,iron);
    box(k*5.06,3.63,.08,.16,7.25,.17,'#61382a');
  }
  box(0,3.16,.212,2.94,4.46,.13,stone);
  door(0,1.13,.31,2.05,'#ac9881');
  box(0,5.58,.41,3.44,.31,.47,light);
  label(0,5.07,.47,2.18,.38,'ACKLAND',null,wood);
  label(-11.83,6.08,.25,10.63,.84,'ACKLAND ART MUSEUM');
  box(-6.23,4.38,.57,.108,8.76,.13,iron);
  label(-7.05,4.75,.64,1.46,2.51,'ART|SHOW','#ed691e');
  for(let i=-37;i<=37;i++)box(i*.566,8.98,.166,.21,.28,.34,stone);
  stair(0,1.13,0,7.72,1.75);
}

function hanes({edge,box,sash,door,label}){
  edge(16,15);
  for(const y of [7.46,11.37])box(0,y,.12,35.11,y>10?.48:.2,.34,stone);
  sash(0,4.63,.18,10.15,9.13,11,8);
  for(const x of [-1.15,1.15])door(x,.02,.54,2.19,light);
  sash(13.24,10.78,.19,4.26,5.83,4,5);
  label(-9.24,9.42,.38,2.88,2.36,'HANES|ART|CENTER',null,'#f1afcc');
  box(8.99,2.22,.15,2.03,1.47,.25,iron);
  label(8.99,2.21,.31,1.86,1.27,'ART|STUDIOS','#625533');
}

function kenan({edge,box,sash,door,stair,label}){
  for(let i=9;i<=15;i++){
    const w=edge(i+1,i);
    if(i===11)continue;
    sash(0,8.17,0,w*.68,5.62,2,4);
    box(-w*.49,6.2,.08,.074,12.19,.14,gray);
  }
  edge(12,11);
  box(0,2.42,.12,4.22,4.94,.19,'#5c4433');
  for(const k of [-1,1])box(k*1.91,2.33,.24,.59,5.12,.82,'#d7a178');
  sash(0,8.07,.34,2.78,6.02,2,4);
  box(0,5.01,.39,3.13,.42,.93,stone);
  box(0,11.29,.39,3.19,.31,.95,stone);
  door(0,.62,.42,2.21);
  stair(0,.62,0,4.68,.93);
  edge(9,8);
  label(0,5.28,.24,8,.65,'KENAN MUSIC BUILDING');
}

function gillings(ctx){
  const {edge,box,sash,door,stair,label}=ctx;
  for(let i=12;i<=23;i++){
    const w=edge(i+1,i);
    if(w<4)continue;
    sash(0,11.21,0,w-.76,1.52,Math.round(w/1.15),2,iron);
    if(i<16 || i>17)for(const k of [-1,1])sash(k*w*.241,4.46,0,w*.32,6.04,3,5);
  }
  edge(18,16);
  box(0,5.13,1.13,22.89,8.79,2.84,'#9e765d');
  sash(0,4.09,2.58,20.84,6.14,16,4,light);
  for(let j=-2;j<=2;j++)door(j*4.1,.92,2.93,2.83,light);
  stair(0,.92,2.65,23.47,3.41);
  banners(ctx,4.23,5.31,.92,7.44,['LIVE|ON STAGE','DRAMA','PLAYMAKERS|REPERTORY|COMPANY','THEATRE','CHAPEL|HILL']);
  box(0,8.52,4.14,23.38,.31,4.11,light);
  box(0,8.78,4.14,24.03,.24,4.42,slate);
  label(0,9.12,2.6,13.6,.54,'JOAN H. GILLINGS CENTER FOR DRAMATIC ART');
}

function hill({T,edge,box,add,sash,door,stair,label,drum}){
  edge(19,18);
  box(0,6.12,-10.8,21.15,12.25,21.68,'#d5a178');
  box(0,2.23,.19,21.54,.5,.54,stone);
  for(const side of [-1,1]){
    box(side*14.65,6.11,-11.25,8.07,12.23,19.56,'#d6a780');
    box(side*14.65,2.26,-1.26,8.12,.49,.56,stone);
  }
  for(let i=-2;i<=2;i++){
    const wing=Math.abs(i)===2;
    const x=i*(wing?7.24:6.04),z=wing?-1.15:.12;
    if(i)sash(x,1.14,z,1.72,1.24);
    for(const y of [4.69,9.19]){
      if(!i&&y<6)continue;
      sash(x,y,z,3.31,3.22,5,5,'#805435');
      box(x,y+1.89,z+.09,.48,.44,.31,stone);
    }
    if(i)box(x,6.91,z+.06,3.48,.73,.27,stone);
  }
  for(let j=-1.5;j<=1.5;j++){
    const x=j*6.04;
    box(x,7.25,.197,.69,9.65,.51,stone);
    box(x,11.89,.25,.97,.42,.58,stone);
    drum(x,2.78,.23,.53,.44,.44,stone);
  }
  door(0,2.33,.28,2.59);
  for(const k of [-1,1])box(k*.99,6.46,.41,2.19,.252,.64,stone,-k*.414);
  stair(0,2.33,.21,6.18,1.3);
  box(0,12.36,-10.21,38.74,.43,21.31,stone);
  label(0,6.03,.54,3.12,.42,'HILL HALL',null,wood);
  for(let i=-34;i<=34;i++)box(i*.55,12,.24,.21,.27,.47,light);
  const hip=new T.CylinderGeometry(.78,1,3.2,4).rotateY(Math.PI/4).scale(27.51,1,15.24);
  add(hip,0,14.12,-10.21,'#a35540');
  for(const x of [-7.91,0,7.91]){
    box(x,13.62,-.37,1.93,1.34,1.76,stone);
    sash(x,13.57,.55,1.47,.72,3,2,light);
    box(x,14.35,-.38,2.21,.19,2.35,slate);
  }
}

function inn({T,edge,add,box,sash,door,drum,stair,label}){
  edge(48,47);
  box(0,6.04,-3.49,29.81,6.09,2.94,brick);
  for(let j=-4;j<=4;j++){
    const x=j*3.24;
    for(const y of [2.56,6.71]){
      if(!j&&y<3)continue;
      sash(x,y,.09,1.23,2.14);
      for(const k of [-1,1])box(x+k*.907,y,.159,.46,2.19,.11,iron);
    }
  }
  door(0,.47,.18,1.66,stone);
  stair(0,.47,0,24.55,4.02);
  for(let j=0;j<6;j++)box((j-2.5)*4.58,4.69,3.54,.38,8.46,.38,light);
  box(0,9.09,1.98,24.03,.45,4.52,light);
  box(0,9.91,3.98,23.81,.12,.16,light);
  for(let j=-12;j<=12;j++){
    box(j*.952,9.56,3.96,.084,.8,.12,light);
    if(j<12)for(const k of [-1,1])box(j*.952+.48,9.57,3.93,1.18,.043,.057,stone,k*.611);
  }
  for(const k of [-1,1]){
    add(new T.BoxGeometry(29.76,.26,7.49).rotateX(k*.51),0,10.95,-6.06+k*3.22,slate);
    box(k*14.52,10.25,-6.11,.48,2.69,11.33,brick);
    for(let j=0;j<3;j++){
      const x=k*(6.86+j*3.25);
      box(x,11.59,-7.4,1.03,5.57,1.43,brick);
      box(x,14.39,-7.4,1.14,.23,1.55,stone);
    }
  }
  for(let j=-2;j<=2;j++){
    const x=j*5.29;
    box(x,10.27,-.86,1.63,1.92,2.42,stone);
    sash(x,10.52,.36,1.08,1.34);
    for(const k of [-1,1])box(x+k*.48,11.53,-.77,1.22,.18,2.84,slate,-k*.52);
  }
  drum(0,13.47,-6.06,1.68,1.68,2.57,light);
  drum(0,14.91,-6.06,1.94,1.26,.5,gray);
  drum(0,15.68,-6.06,1.28,.38,1.19,slate);
  drum(0,16.56,-6.06,.095,.061,.78,iron);
  sash(0,13.55,-4.41,.81,1.6,3,4);
  label(0,9.09,4.27,6.87,.4,'THE CAROLINA INN',null,iron);
}

export const artsLandmarks=Object.fromEntries(Object.keys(plans).map(id=>[id,arts]));
