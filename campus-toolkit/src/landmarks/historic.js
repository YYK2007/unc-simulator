// The classical core. See research/Historic.md for elevations and assumptions.
// Two OSM vertices span the facade (left to right as seen from outside).
// A third anchors the back wall. +z points out towards the viewer.
const plans = {
  w44342593: [0,3,1,oldHall],
  w44342744: [3,2,0,oldHall],
  w30756090: [5,0,6,newHall],
  w44342829: [0,7,1,newHall],
  w44342800: [3,2,0,theatre],
  w44343093: [0,3,1,gerrard],
  w44341614: [3,2,7,graham],
  w44343180: [10,5,11,campusY],
};
const cream='#fff6e4', limestone='#deceb4', slate='#4c4b50', iron='#302d30';
const wood='#623b30', glass='#354f61', gray='#958679', brown='#49302b';
const pi=Math.PI;

function historic({THREE:T,building:b,heightAt,material,flight}) {
  const [i,j,k,draw]=plans[b.id], ring=b.rings[0], a=ring[i], end=ring[j];
  const yaw=Math.atan2(a[1]-end[1],end[0]-a[0]), s=Math.sin(yaw), c=Math.cos(yaw);
  const w=Math.hypot(end[0]-a[0],end[1]-a[1]);
  const d=(a[0]-ring[k][0])*s+(a[1]-ring[k][1])*c;
  const group=new T.Group();
  group.position.set((a[0]+end[0]-s*d)/2,b.base,(a[1]+end[1]-c*d)/2);
  group.rotation.y=yaw;
  const p=[], n=[], colors=[], indices=[], tint=new T.Color();
  const cube=new T.BoxGeometry(), plane=new T.PlaneGeometry();
  let turn=0;
  // Reuse unit geometry for the many small trim pieces, baking each face into
  // one vertex-coloured, indexed mesh. Rotations are in quarter turns.
  function face(side) { turn=side*pi/2; }
  function part(geo,x,y,z,color,sx=1,sy=1,sz=1) {
    const {position,normal}=geo.attributes, start=p.length/3;
    const u=Math.cos(turn), v=Math.sin(turn);
    tint.set(color);
    for(let i=0;i<position.count;i++){
      const X=x+position.getX(i)*sx, Z=z+position.getZ(i)*sz;
      p.push(X*u+Z*v,y+position.getY(i)*sy,Z*u-X*v);
      const Xn=normal.getX(i), Zn=normal.getZ(i);
      n.push(Xn*u+Zn*v,normal.getY(i),Zn*u-Xn*v);
      colors.push(tint.r,tint.g,tint.b);
    }
    if(geo.index) for(const index of geo.index.array) indices.push(start+index);
    else for(let i=0;i<position.count;i++) indices.push(start+i);
  }
  function box(x,y,z,width,h,depth,color){
    part(depth?cube:plane,x,y,z,color,width,h,depth);
  }
  function beam(x,y,z,width,h,depth,color,angle) {
    part(new T.BoxGeometry(width,h,depth).rotateZ(angle),x,y,z,color);
  }
  function drum(x,y,z,base,top,h,color){
    part(new T.CylinderGeometry(top,base,h,12),x,y,z,color);
  }
  function arc(x,y,z,r,t,color,start=0,length=pi){
    part(new T.TorusGeometry(r,t,4,10,length).rotateZ(start),x,y,z,color);
  }
  function block(x,z,width,depth,h,color,foot=limestone){
    box(x,h/2,z,width,h,depth,color);
    box(x,-1.16,z,width+.05,3.02,depth+.05,foot);
    box(x,.37,z,width+.16,.11,depth+.16,foot);
  }
  function roof(x,y,z,width,depth,rise,panel,edge,top=slate){
    const shape=new T.Shape([new T.Vector2(-width/2,0),new T.Vector2(width/2,0),new T.Vector2(0,rise)]);
    part(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),x,y,z-depth/2,panel);
    box(x,y,z,width+.36,.22,depth+.27,edge);
    const pitch=Math.atan2(rise,width/2);
    for(const side of [-1,1]) {
      const length=Math.hypot(width/2,rise)+.45;
      beam(x+side*width/4,y+rise/2+.14,z,length,.18,depth+.61,top,-side*pitch);
      for(const e of [-1,1]) beam(x+side*width/4,y+rise/2,z+e*(depth/2+.18),length,.24,.19,edge,-side*pitch);
    }
  }
  function sash(x,y,z,width,h,frame=cream,rows=6,sill=gray){
    const pane=['#304555','#3a5363','#526572','#485c69'][Math.floor((Math.abs(x)+y)*13)%4];
    // Surround the glazing with narrow stiles. A solid light-colored backing
    // otherwise breaks through the panes at oblique angles on mobile GPUs.
    box(x,y,z+.015,width+.17,h+.17,.075,'#50443e');
    box(x,y,z+.085,width,h,0,pane);
    for(const dx of [-1,1]){
      box(x+dx*width/2,y,z+.079,.078,h+.07,.093,frame);
      box(x,y+dx*h/2,z+.079,width,.078,.093,frame);
      box(x+dx*width/6,y,z+.119,.032,h,0,frame);
    }
    for(let m=1;m<rows;m++) box(x,y+h*(m/rows-.5),z+.12,width,m*2===rows ? .081 : .032,0,frame);
    box(x,y-h/2-.09,z+.105,width+.31,.126,.265,sill);
  }
  function door(x,y,z,width,h,leaf=wood,trim=cream){
    box(x,y+h/2,z+.066,width+.28,h+.24,.2,trim);
    box(x,y+h/2,z+.176,width,h,.059,iron);
    for(const side of [-1,1]){
      const dx=x+side*width/4;
      box(dx,y+h*.5,z+.22,width*.48,h-.04,.075,leaf);
      for(let j=0;j<3;j++) {
        box(dx,y+h*(j+.5)/3,z+.261,width*.34,h*.24,.035,brown);
        box(dx,y+h*(j+.5)/3,z+.29,width*.29,h*.205,.035,leaf);
      }
      box(x+side*.108,y+h*.43,z+.34,.058,.288,.068,'#cb9e4d');
    }
  }
  function ground(x,z){
    const u=Math.cos(yaw+turn),v=Math.sin(yaw+turn);
    return heightAt(group.position.x+x*u+z*v,group.position.z-x*v+z*u)-b.base;
  }
  function steps(x,y,z,width,landing,rails=2,stone='#b6aa96'){
    let count=Math.max(1,Math.ceil((y-ground(x,z+landing+1))/.17));
    while(y-ground(x,z+landing+count*.3)>.196*count)count++;
    const drop=Math.max(.12,y-ground(x,z+landing+count*.3))/count,rise=drop*count;
    const angle=yaw+turn,cs=Math.cos(angle),sn=Math.sin(angle);
    const lip=[group.position.x+x*cs+(z+landing)*sn,group.position.z-x*sn+(z+landing)*cs];
    flight(lip,angle,width,b.base+y,count,drop,.3,landing,Array.from({length:rails},(_,i)=>(i/(rails-1)-.5)*(width-.19)));
    box(x,y-1.45,z+landing*.5,width,2.9,landing,stone);
    for(let j=0;j<count;j++) box(x,y-1.5-drop*j,z+landing+.15+j*.3,width,3,.30,j%2?stone:gray);
    for(let m=0;m<rails;m++){
      const dx=x+(m/(rails-1)-.5)*(width-.19);
      box(dx,y+.47,z+.32,.045,.96,.045,iron);
      box(dx,y+.95,z+(landing+.3)/2,.055,.058,landing-.3,iron);
      for(let j=0;j<=count;j++) box(dx,y+.475-drop*j,z+landing+j*.3,.038,1.05,.038,iron);
      const rail=new T.BoxGeometry(.06,.064,Math.hypot(count*.30,rise)).rotateX(Math.atan2(drop,.30));
      part(rail,dx,y+.95-rise/2,z+landing+count*.15,iron);
    }
  }
  function lantern(x,y,z) {
    box(x,y,z+.14,.086,.26,.25,iron);
    drum(x,y,z+.32,.115,.15,.29,'#ffe4a6');
    drum(x,y+.199,z+.32,.207,.043,.116,iron);
    drum(x,y-.176,z+.32,.065,.125,.081,iron);
  }
  function sign(x,z,line1,line2){
    const y=ground(x,z);
    box(x-.86,y+1.52,z,.091,3.12,.09,iron);
    box(x,y+2.96,z,2.10,.064,.075,iron);
    box(x,y+2.44,z,1.57,.82,.07,'#272729');
    for(const dx of [-.55,.55]) box(x+dx,y+2.885,z,.025,.108,.03,iron);
    const sheet=document.createElement('canvas');
    sheet.width=512;sheet.height=256;
    const g=sheet.getContext('2d');
    g.fillStyle='#2e2d30';g.fillRect(0,0,512,256);
    g.fillStyle='#fff9eb';g.textAlign='center';
    g.font='bold 62px Georgia';g.fillText(line1,256,107,466);
    g.font='48px Georgia';g.fillText(line2,256,181,465);
    const map=new T.CanvasTexture(sheet);
    map.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(1.55,.807),new T.MeshBasicMaterial({map}));
    mesh.position.set(x,y+2.44,z+.043).applyAxisAngle(new T.Vector3(0,1,0),turn);
    mesh.rotation.y=turn;
    group.add(mesh);
  }
  draw({id:b.id,w,d,face,box,beam,block,drum,arc,roof,sash,door,steps,lantern,sign});
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  group.add(new T.Mesh(geometry,material));
  return group;
}

// Both residences have a two-window south gable and a deeply recessed north
// stair bay. The quad-facing doors run in opposite directions in local space.
function oldHall({id,w,d,face,box,block,roof,sash,door,steps,lantern,sign}){
  const east=id==='w44342593', north=east?-1:1, buff=east?'#d9ab86':'#cda184';
  block(0,0,w,d,12.34,buff,'#b79275');
  face(1);
  roof(0,12.38,0,d+.38,w+.54,2.85,buff,limestone,'#443f42');
  for(const side of [0,2]){
    face(side);
    for(let j=-7;j<=7;j++){
      const x=(side?-1:1)*north*j*w/15;
      const entry=side ? j===0 : east ? j===-5 || j===0 : Math.abs(j)===4;
      if(entry){
        door(x,.79,d/2,1.12,2.29);
        sash(x,3.63,d/2,1.1,.82,cream,2,cream);
        steps(x,.79,d/2,1.84,.95);
        lantern(x,4.45,d/2);
      } else sash(x,2.68,d/2,1.10,2.43);
      sash(x,6.78,d/2,1.1,2.17);
      sash(x,10.73,d/2,1.1,1.87);
    }
    for(let i=0;i<42;i++) box((i-20.5)*w/42,12.1,d/2+.18,.155,.42,.40,limestone);
    for(const x of [-w/2+.1,-7.24,7.24,w/2-.1]) box(x,6.08,d/2+.08,.105,12.18,.12,brown);
  }
  face(-north);
  for(const x of [-1.35,1.35]) for(const y of [2.68,6.78,10.73]) sash(x,y,w/2,1.1,y>9?1.87:2.3);
  face(north);
  for(const x of [-5.34,-1.94,1.94,5.34]) box(x,5.98,w/2+.24,1.68,12.0,.51,buff);
  box(0,11.87,w/2+.24,d,.8,.51,buff);
  box(0,6,w/2+.1,2.15,10.96,.12,brown);
  door(0,.68,w/2+.1,1.79,2.6,wood,brown);
  steps(0,.68,w/2+.32,2.5,.7);
  for(let j=0;j<3;j++) sash(0,4.78+j*2.71,w/2+.16,1.72,2.56,brown,6,brown);
  face(0);
  for(const x of [-w/2+1.28,-8,5,w/2-1.28]){
    for(const z of [-2.35,2.35]){
      box(x,14.84,z,.85,3.82,1.42,buff);
      box(x,16.76,z,.96,.16,1.54,slate);
    }
  }
  const cx=north*(w/2-4.6);
  box(cx,15.67,0,3.12,2.63,3.1,cream);
  for(const side of [0,2]){
    face(side);
    for(const dx of [-.65,.65]) sash((side?-cx:cx)+dx,16.19,1.55,.87,1.03,cream,3,cream);
  }
  face(0);
  box(cx,17.07,0,3.67,.24,3.62,slate);
  sign(east?2.32:-9.3,d/2+2.35,east?'OLD EAST':'OLD WEST','Residence Hall');
}

function newHall({id,w,d,face,box,block,beam,sash,door,steps,lantern,sign}){
  const east=id==='w30756090', levels=east?4:3;
  const stucco='#eadfce', trim='#d8c6b1', cornice='#57433d', h=levels*3.68+.31;
  const band=h-7.4;
  block(0,0,w,d,h,stucco,gray);
  box(0,h+.06,0,w+.5,.29,d+.5,cornice);
  block(0,0,18.88,d+1.82,h+1.46,'#efe4d4','#a49482');
  box(0,h+1.45,0,20.34,.31,d+3.21,brown);
  box(0,h+1.73,0,20.49,.25,d+3.4,slate);
  box(0,h+2.39,0,6.39,1.29,4.76,trim);
  box(0,h+3.12,0,6.97,.21,5.26,slate);
  for(const side of [0,2,1,-1]){
    face(side);
    const front=side===0 || side===2, z=front?d/2:w/2;
    const span=front?w:d;
    box(0,band,z+.16,span+.52,.23,.57,cornice);
    box(0,band+.22,z+.12,span+.35,.19,.50,trim);
    for(let i=front?-5:-1;i<=(front?5:1);i++){
      const center=front && Math.abs(i)<3;
      const x=front ? (center?i*3.59:Math.sign(i)*(10.89+(Math.abs(i)-3)*2.75)) : i*3.56;
      const depth=z+(center ? .91 : 0);
      for(let row=0;row<levels;row++){
        const y=2.24+row*3.68+(center && row>=levels-2 ? .31 : 0);
        if(!row && front && !i) continue;
        sash(x,y,depth,1.03,center && row>=levels-2?2.48:2.15,brown,6,gray);
        if(row===levels-1 && center) box(x,y+1.72,depth+.06,1.16,.38,.11,trim);
      }
    }
    for(let j=-1;j<=1;j++) sash(j*1.77,h+2.45,front?2.38:3.195,1.42,.75,wood,2,wood);
    if(!front) continue;
    const out=z+.91;
    box(0,band,out+.16,19.49,.26,.61,cornice);
    box(0,band+.21,out+.17,19.42,.19,.52,trim);
    for(let j=-2.5;j<=2.5;j++){
      const x=j*3.59;
      box(x,(band+h+.31)/2,out+.13,.57,h+.31-band,.32,stucco);
      box(x,h+.37,out+.16,.78,.25,.44,cornice);
      box(x,h+.94,out+.08,.45,1.02,.18,trim);
    }
    for(let j=-12;j<=12;j++) box(j*.777,h+1.20,out+.34,.16,.44,.66,cornice);
    door(0,.32,out,1.53,2.94,wood,limestone);
    steps(0,.32,out,2.95,.45,0);
    for(const dx of [-1.34,1.34]) lantern(dx,2.74,out);
    if(east && !side) for(const k of [-1,1]) beam(k*.61,3.58,out+.16,1.39,.16,.48,cornice,-k*.39);
  }
  face(0);
  sign(-3.14,d/2+2.14,east?'NEW EAST':'NEW WEST','Building');
}

function column({box,drum,arc},x,z,y,h,r,style){
  const theatre=style==='leaf', trim=theatre?'#844f3f':limestone;
  const shaft=theatre?'#e9c4ae':'#efe1c8';
  box(x,y+.11,z,2.6*r,.22,2.6*r,trim);
  drum(x,y+.32,z,1.28*r,1.15*r,.23,trim);
  drum(x,y+.5,z,1.14*r,r,.13,trim);
  drum(x,y+h/2-.066,z,r,r*.83,h-1.21,shaft);
  drum(x,y+h-.62,z,r*.94,r*1.06,.15,trim);
  drum(x,y+h-.39,z,r,r*1.37,.38,trim);
  box(x,y+h-.09,z,2.86*r,.19,2.86*r,trim);
  if(style==='ionic') for(const side of [-1,1]){
    arc(x+side*r*1.04,y+h-.37,z+r*1.29,.153,.047,cream,0,pi*2);
  }
  if(theatre){
    for(let j=-3;j<=3;j++){
      const theta=j*.44;
      box(x+Math.sin(theta)*r*.91,y+h/2,z+Math.cos(theta)*r*.91,.042,h-1.5,.056,'#c09176');
      drum(x+Math.sin(theta)*r*1.13,y+h-.43,z+Math.cos(theta)*r*1.13,.054,.126,.64,brown);
    }
  }
}

function theatre(ctx){
  const {w,d,face,box,block,roof,sash,door,steps,sign}=ctx;
  const clay='#bb9781', front=d/2-3.33;
  block(0,-1.665,w,d-3.33,9.53,clay,gray);
  box(0,9.51,0,w+.21,.28,d+.13,wood);
  box(0,9.99,0,w+.36,.74,d+.3,clay);
  roof(0,10.45,0,w+.69,d+.44,2.35,clay,wood,brown);
  for(const side of [0,2]){
    face(side);
    const z=side?d/2:front;
    door(0,1.01,z,2.17,3.91,wood,brown);
    sash(0,5.74,z,2.17,1.33,brown,3,brown);
    if(!side) for(const x of [-3.48,3.48]) sash(x,3.79,z,1.28,2.98,wood,2,brown);
    else steps(0,1.01,z,3.23,.67);
    for(let i=-6;i<=6;i++) box(i*.87,10.15,d/2+.34,.16,.29,.38,wood);
  }
  face(0);
  box(0,5.18,front+.013,w-.48,8.29,.042,'#a58977');
  steps(0,1.01,front,w,3.31,6,gray);
  for(const x of [-4.7,-1.57,1.57,4.7]) column(ctx,x,d/2-.73,1.01,8.38,.565,'leaf');
  for(const side of [-1,1]){
    face(side);
    for(let i=0;i<=14;i++){
      const x=side*(d/2-.27-i*(d-3.88)/14);
      box(x,5.16,w/2+.092,.48,8.67,.255,clay);
      box(x,9.15,w/2+.16,.65,.33,.32,'#c1967b');
      if(i<14) sash(x-side*(d-3.88)/28,5.8,w/2,1.22,3.6,brown,4,wood);
    }
    for(let j=-20;j<=20;j++) box(j*.916,10.15,w/2+.34,.13,.24,.34,wood);
  }
  face(0);
  sign(-6.42,d/2+.23,'PLAYMAKERS','Theatre');
}

function gerrard(ctx){
  const {w,d,face,box,block,roof,sash,door,steps,sign}=ctx;
  const buff='#dfb089', base='#947466';
  block(0,0,w,d,9.55,buff,base);
  box(0,.77,0,w+.19,.91,d+.19,base);
  face(1);
  roof(0,9.57,0,d+.23,w+.25,2.94,buff,limestone,slate);
  for(const side of [0,2,1,-1]){
    face(side);
    const main=side===0||side===2,z=main?d/2:w/2;
    for(let j=main?-3:-2;j<=(main?3:2);j++){
      const x=j*(main?2.98:2.78);
      for(const y of [3.54,7.54]){
        if(!main && !j && y<5) continue;
        sash(x,y,z,1.25,2.68,cream,6,'#84695c');
        box(x,y+1.59,z+.036,1.79,.39,.095,'#b77558');
      }
    }
    if(!main){
      door(0,1.18,z,1.74,3.05,wood,cream);
      steps(0,1.18,z,2.87,.81);
    }
  }
  face(0);
  steps(0,1.18,d/2,10.6,2.06,6,base);
  for(const x of [-4.39,-1.46,1.46,4.39]) column(ctx,x,d/2+1.31,1.18,7.64,.456,'ionic');
  box(0,9.29,d/2,10.19,.98,4.39,cream);
  box(0,9.57,d/2,10.41,.12,4.55,limestone);
  roof(0,9.89,d/2-.98,10.35,6.61,2.39,cream,cream,slate);
  sign(6.67,d/2+2.28,'GERRARD','Hall');
}

function graham(ctx){
  const {w,d,face,box,block,sash,door,steps,sign,arc,lantern}=ctx;
  const brick='#ac654f', front=d/2-4.03;
  block(0,-2.015,40.53,d-4.03,11.26,brick,limestone);
  box(0,10.84,-2.015,41.04,.85,d-3.56,cream);
  box(0,11.31,-2.015,41.35,.14,d-3.18,gray);
  box(0,11.87,-2.015,40.48,1.08,d-4.06,brick);
  box(0,12.45,-2.015,40.67,.14,d-3.83,limestone);
  box(0,12.58,-2.015,40.85,.13,d-3.72,slate);
  for(const side of [0,2,1,-1]){
    face(side);
    const wide=side===0||side===2, z=wide?(side?d/2:front):20.265;
    const bays=wide?5:2;
    for(let j=-bays;j<=bays;j++){
      const x=wide?j*3.69:j*3.09+side*2.015;
      if((!side && Math.abs(j)<=1) || (side && !j)){
        door(x,.44,z,1.92,3.47,limestone,cream);
        arc(x,3.98,z+.138,1.057,.113,cream);
        for(let k=-5;k<=5;k++){
          const h=Math.sqrt(1-(k*.168)**2);
          box(x+k*.168,4.0+h/2,z+.11,.147,h,0,glass);
        }
        if(side)steps(x,.44,z,2.73,.6);
      } else sash(x,3.19,z,1.58,3.23,limestone,7,limestone);
      box(x,6.16,z+.06,1.79,.69,.16,limestone);
      sash(x,8.33,z,1.55,1.91,limestone,4,limestone);
      box(x,9.56,z+.071,.31,.39,.16,cream);
    }
  }
  face(0);
  steps(0,.44,front,w,4.09,0,limestone);
  for(let j=0;j<8;j++) {
    const x=(j-3.5)*(w-1.82)/7;
    column(ctx,x,d/2-.87,.44,9.86,.565,'doric');
    box(x,5.18,front+.17,.98,9.88,.4,limestone);
    box(x,11.95,d/2-.31,.78,1.04,.62,limestone);
  }
  for(const x of [-6.49,6.49]){
    box(x,8.43,d/2-2.24,.05,3.9,.05,iron);
    lantern(x,6.42,d/2-2.52);
  }
  box(0,10.71,d/2-2.0,w+.44,1.04,4.62,limestone);
  box(0,11.28,d/2-2.0,w+.84,.19,4.96,cream);
  box(0,11.43,d/2-2.0,w+.87,.13,5,gray);
  box(0,12.45,d/2-.29,w+.17,.24,.72,cream);
  for(let i=-36;i<=36;i++) {
    box(i*.346,11.92,d/2-.27,.112,.93,.128,limestone);
    box(i*.346,11.89,d/2-.27,.177,.37,.183,limestone);
    box(i*.346,11.08,d/2+.31,.155,.18,.19,cream);
  }
  sign(8.37,d/2+1.88,'GRAHAM','Memorial Hall');
}

function campusY({w,d,face,box,beam,block,roof,sash,door,arc,sign,steps}){
  const pink='#e3beb2', eave=9.36, tail=15.42;
  block(0,0,w,d,eave,pink,cream);
  block(-.24,-(d+tail)/2,8.55,tail,eave-.14,pink,cream);
  roof(-.24,eave-.12,-(d+tail)/2,8.87,tail+.18,3.35,pink,cream);
  face(2);
  for(const x of [-2.09,.24,2.57]) for(const y of [2.46,6.67]) sash(x,y,d/2+tail,1.25,2.21,cream,3,cream);
  for(const x of [-6.69,6.69]) for(const y of [2.46,6.67]) sash(x,y,d/2,1.42,2.21,cream,3,cream);
  face(1);
  roof(0,eave,0,d+.23,w+.23,4.63,pink,cream);
  face(0);
  const front=d/2+1.34;
  block(.17,d/2-.03,8.62,2.74,eave+.22,pink,cream);
  roof(.17,eave+.24,d/2-2.44,8.72,7.75,4.48,pink,cream);
  for(const side of [-1,1]){
    face(side);
    for(const y of [2.47,6.67]){
      for(const j of [-1,0,1])sash(j*3.21,y,w/2,1.5,2.28,cream,3,cream);
      for(let j=0;j<4;j++) sash(side*(d/2+2.2+j*3.57),y,4.275-.24*side,1.35,2.29,cream,3,cream);
    }
    face(0);
    for(let j=0;j<10;j++) box(side*(w/2-.27),.51+j*.895,d/2+.05,j%2 ? .49 : .74,.86,.23,cream);
    for(const y of [2.56,6.66]){
      for(const dx of [-.51,.51])sash(side*6.62+dx,y,d/2,.91,2.06,cream,2,cream);
      box(side*6.62,y+1.27,d/2+.13,2.54,.17,.32,cream);
    }
    for(const dx of [.72,2.16]) sash(.17+side*dx,6.68,front,.99,2.19,cream,2,cream);
    sash(.17+side*.58,10.65,front+.1,.98,1.63,cream,2,cream);
  }
  box(.17,4.89,front+.17,8.91,.29,.42,cream);
  box(.17,8.03,front+.18,6.59,.21,.44,cream);
  box(.17,2.39,front+.27,5.18,4.78,.58,cream);
  const z=front+.61;
  box(.17,1.64,z+.08,1.71,2.87,.15,limestone);
  box(.17,1.64,z+.17,1.49,2.77,.12,cream);
  box(.17,1.92,z+.24,.93,1.17,.038,glass);
  for(let i=-5;i<=5;i++) {
    const rise=.38-Math.abs(i)*.068;
    box(.17+i*.085,2.49+rise/2,z+.24,.085,rise,.038,glass);
  }
  box(-.43,1.3,z+.27,.065,.34,.082,iron);
  box(.17,.83,z+.23,1.19,.66,.034,limestone);
  box(.17,.83,z+.25,1.08,.55,.028,cream);
  steps(.17,.21,z,2.74,.71,0);
  for(const k of [-1,1]){
    box(.17+k*1.32,1.74,z+.18,.27,3.32,.44,limestone);
    box(.17+k*1.52,1.74,z+.24,.139,3.32,.37,cream);
    box(.17+k*.96,1.78,z+.19,.17,2.51,.11,glass);
    beam(.17+k*.44,3.72,z+.22,1.19,.12,.27,wood,-k*.51);
    for(const offset of [0,.19]){
      const start=k>0?0:pi-1.105;
      arc(.17-k*.75,3.13,z+.19+offset,1.98+offset,.106,cream,start,1.105);
    }
  }
  for(let m=-5;m<=5;m++) {
    const h=.939-Math.abs(m)*.11;
    box(.17+m*.196,3.11+h/2,z+.14,.167,h,0,glass);
  }
  sign(6.87,front+2.81,'CAMPUS Y','Chapel Hill');
}

export const historicLandmarks=Object.fromEntries(Object.keys(plans).map(id=>[id,historic]));
