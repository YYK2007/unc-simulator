import {frame} from '../sitework.js';
// Photo notes and surveyed edges in research/Polk.md. Each front is an edge
// index in the CCW map ring. Side entrances follow the mapped door points.
const halls = {
  w44343232: { front:7, depth:17.5, rise:1.95, bays:7, sides:[0,6], ramp:-1 },
  w30684079: { front:1, depth:16.6, rise:2.02, bays:7, sides:[0,2,5], ramp:1 },
  w30684055: { front:4, depth:18.9, rise:1.31, bays:7, units:true },
  w30684064: { front:0, depth:17.4, rise:1.19, bays:5, sides:[1,7], units:true },
  w44343511: { front:7, depth:16.1, rise:0.89, bays:7, sides:[0,6] },
  w30698512: { front:0, depth:12.9, rise:0.87, steele:true },
  w33850350: { front:8, depth:15.1, rise:1.97, sides:[13], portico:3.45 },
  w44343762: { front:6, depth:14.4, rise:2.08, sides:[1,11,15], portico:3.18, carroll:true },
  w44344055: { front:9, depth:16.8, sides:[2,3,4,7,11], dey:true },
  w30684020: { front:0, depth:28.5, rise:0.16, greenlaw:true },
};
export const polkLandmarks = Object.fromEntries(Object.entries(halls).map(([id,hall]) =>
  [id, context => build(context,hall)]));

function build({ THREE:T, building, heightAt, material, flight }, hall) {
  const { front, depth, rise, bays, steele, portico, carroll, dey, greenlaw } = hall;
  const ring = building.rings[0].map(p=>p.slice());
  const brick = steele ? '#b47c5d' : greenlaw ? '#814a3e' : hall.units ? '#a7614d' : '#9e5948';
  const slate = '#565b64', stone = '#e1cfb6', white = '#fff8e7', shade = '#ad9b85';
  const iron = '#292c32', glass = '#354755', bronze = '#443335';
  const eave = greenlaw ? 19.95 : steele ? 11.14 : portico ? 12.92 : 12.12;

  // Orient +z out of each wall and +x to the viewer's right. Keep elevations
  // level within the building, but sample individual flights at their feet.
  let cx,cz,ux,uz,len;
  function face(i) {
    const [x,z] = ring[i], [x1,z1] = ring[(i+1)%ring.length];
    cx = (x+x1)/2; cz = (z+z1)/2;
    len = Math.hypot(x-x1,z-z1);
    ux = (x-x1)/len; uz = (z-z1)/len;
  }
  const at = (x,z) => [cx+ux*x-uz*z, cz+uz*x+ux*z];
  face(front);
  const level = hall.ramp ? heightAt(...at(4.51*hall.ramp,.9))
    : dey ? heightAt(...at(0,1.3)) : Math.max(building.base+0.11, heightAt(cx,cz)+rise);
  const ground = (x,z) => heightAt(...at(x,z))-level;
  const foot = Math.min(...ring.map(p=>heightAt(...p)))-level-1;
  if (portico) {
    // Map traces the outer edge of the porch. Set the doors and wall behind it.
    for (const i of [front,front+1]) {
      ring[i][0] += uz*portico;
      ring[i][1] -= ux*portico;
    }
  }

  // Batch one indexed mesh. Cache templates so the many sash muntins and
  // roof mouldings never allocate a separate geometry per piece.
  const positions=[], normals=[], colors=[], indices=[];
  const cube = new T.BoxGeometry(), pane = new T.PlaneGeometry();
  const cylinder = new T.CylinderGeometry(1,1,1,12);
  const shaft = new T.CylinderGeometry(0.84,1,1,16);
  const circle = new T.CircleGeometry(1,12), half = new T.CircleGeometry(1,12,0,Math.PI);
  const color = new T.Color();
  function add(g,x,y,z,w,h,d,c,angle=0,pitch=0) {
    const { position:p, normal:n }=g.attributes, start=positions.length/3;
    const co=Math.cos(angle), si=Math.sin(angle), cp=Math.cos(pitch), sp=Math.sin(pitch);
    const [a,b]=at(x,z);
    color.set(c);
    for(let i=0;i<p.count;i++) {
      const X=p.getX(i)*w, Y=p.getY(i)*h, Z=p.getZ(i)*d;
      const u=X*co-Y*si, v=X*si+Y*co, q=Z*cp+v*sp;
      positions.push(a+ux*u-uz*q,y+v*cp-Z*sp,b+uz*u+ux*q);
      const r=n.getX(i)*co-n.getY(i)*si, s=n.getX(i)*si+n.getY(i)*co, t=n.getZ(i)*cp+s*sp;
      normals.push(ux*r-uz*t,s*cp-n.getZ(i)*sp,uz*r+ux*t);
      colors.push(color.r,color.g,color.b);
    }
    for (const index of g.index.array) indices.push(start+index);
  }
  const box = (x,y,z,w,h,d,c,a,p) => add(cube,x,y,z,w,h,d,c,a,p);
  const panel = (x,y,z,w,h,c,a) => add(pane,x,y,z,w,h,1,c,a);
  const drum = (x,y,z,r,h,c) => add(cylinder,x,y,z,r,h,r,c);
  function triangle(a,b,c,tint) {
    function world([x,y,z]) {
      const [east,south]=at(x,z);
      return new T.Vector3(east,y,south);
    }
    const p=world(a), q=world(b), r=world(c), start=positions.length/3;
    const n=new T.Vector3().subVectors(q,p).cross(new T.Vector3().subVectors(r,p)).normalize();
    color.set(tint);
    for(const v of [p,q,r]) {
      positions.push(v.x,v.y,v.z); normals.push(n.x,n.y,n.z); colors.push(color.r,color.g,color.b);
    }
    indices.push(start,start+1,start+2);
  }
  function hip(x,z,w,d,h) {
    const a=[x-w/2,eave,z], b=[x+w/2,eave,z], c=[x+w/2,eave,z-d], f=[x-w/2,eave,z-d];
    const l=Math.max(0,(w-d)/2), t=Math.max(0,(d-w)/2);
    const u=[x-l,eave+h,z-d/2+t], v=[x+l,eave+h,z-d/2-t];
    triangle(a,b,u,slate); triangle(c,f,v,slate);
    if (l) { triangle(b,v,u,slate); triangle(f,u,v,slate); }
    triangle(a,u,f,'#454c56'); triangle(b,c,v,'#626675');
    if(t) { triangle(f,u,v,'#454c56'); triangle(b,v,u,'#626675'); }
  }
  function sash(x,y,w=1.36,h=2.2,z=0,paired=false) {
    const tint = ['#31414e','#4d6577','#485868','#36495e'][Math.round(Math.abs(x)*7+y*3)%4];
    box(x,y,z+0.057,w,h,0.123,white);
    panel(x,y,z+0.144,w-0.139,h-0.14,tint);
    const count=paired?4:3;
    for(let k=1;k<count;k++) panel(x+w*(k/count-0.5),y,z+0.17,paired&&k===2?0.095:0.032,h,white);
    for(const k of [-1,0,1]) panel(x,y+h*k*0.244,z+0.19,w,k?0.032:0.073,white);
    box(x,y-h/2,z+0.091,w+0.15,0.09,0.265,stone);
  }
  function fan(x,y,r,z,arched=true) {
    add(half,x,y,z,r,r,1,stone);
    if(!arched) return;
    const k=r*0.78;
    add(half,x,y,z+0.018,k,k,1,glass);
    for(let j=1;j<8;j++) {
      const a=j*Math.PI/8;
      panel(x+k*0.5*Math.cos(a),y+k*0.5*Math.sin(a),z+0.031,k,0.038,white,a);
    }
    panel(x,y,z+0.047,r*1.84,0.083,white);
  }
  function pediment(x,y,z,w,h,c) {
    triangle([x-w/2,y,z],[x+w/2,y,z],[x,y+h,z],c);
    box(x,y,z,w+0.17,0.14,0.24,stone);
    for(const s of [-1,1]) box(x+s*w/4,y+h/2,z,Math.hypot(w/2,h)+0.19,0.16,0.32,white,-s*Math.atan2(h,w/2));
  }
  function doors(x,light=false) {
    box(x,1.48,0.089,2.35,3.05,0.2,stone);
    for (const s of [-1,1]) {
      const dx=x+s*0.476;
      box(dx,1.235,0.216,0.938,2.47,0.107,light?white:bronze);
      panel(dx,1.718,0.282,0.66,1.09,glass);
      if(light) {
        panel(dx,0.64,0.282,0.66,0.86,glass);
        panel(dx,1.23,0.305,0.06,2.28,white);
        for(const h of [0.63,1.72]) panel(dx,h,0.312,0.69,0.063,white);
      } else panel(dx,0.59,0.282,0.64,0.73,'#5e4543');
      box(x+s*0.112,1.12,0.347,0.047,0.38,0.087,'#d0ae69');
    }
    box(x,2.97,0.197,2.51,0.19,0.31,white);
    box(x+2,1.58,0.117,0.49,0.36,0.073,'#574536');
    for(let j=-2;j<=2;j++) panel(x+2,1.58+j*0.045,0.164,0.35-Math.abs(j)*0.036,0.009,stone);
  }
  function lowerDoor(x,light) {
    const before=positions.length,y=ground(x,.56)+.04;
    doors(x,light);
    for(let j=before+1;j<positions.length;j+=3)positions[j]+=y;
  }
  function steps(x,width,z=0.72,frontCount=0) {
    let drop=Math.max(0.14,-ground(x,z+1.8));
    let count=Math.max(1,Math.round(drop/.175));
    while(-ground(x,z+count*.31)>.196*count)count++;
    const tread=frontCount&&!carroll?.28:.31;
    if(frontCount)count=frontCount;
    const run=count*tread;
    drop=Math.max(.14,-ground(x,z+run));
    const rails=[-1,1].map(s=>s*(width/2-.17));
    if(frontCount)rails.push(...(carroll?[-4.76,4.76]:[0]));
    flight(at(x,z),Math.atan2(-uz,ux),width,level,count,drop/count,tread,z,rails);
    box(x,foot/2,z/2,width,-foot,z+0.025,shade);
    for(let i=0;i<count;i++){
      const h=-i*drop/count;
      box(x,(foot+h)/2,z+tread*(i+.5),width,h-foot,tread+.003,i%2?stone:'#c7bdac');
    }
    for(const offset of rails){
      const a=x+offset;
      if(frontCount&&!carroll&&offset){
        box(a,foot/2-drop/2+.26,z+run/2,.38,-foot+.52,run+.1,brick,0,Math.atan2(drop,run));
        box(a,.55-drop/2,z+run/2,.44,.1,Math.hypot(drop,run)+.12,stone,0,Math.atan2(drop,run));
        if(Math.sign(offset)!==hall.ramp)box(a,foot/2+.29,z/2,.43,-foot+.58,z,brick);
        continue;
      }
      box(a,0.99-drop/2,z+run/2,0.065,0.074,Math.hypot(drop,run)+0.12,iron,0,Math.atan2(drop,run));
      for(let j=0;j<=count;j++)box(a,0.46-drop*j/count,z+j*tread,0.042,1.09,0.043,iron);
    }
  }

  // The wall shell follows the actual outline including wings, rear stair
  // blocks and the courts of the H-shaped Dey Hall.
  const inscription=stoneLetters(panel);
  const outline=ring.map(p=>new T.Vector2(...p));
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline,[])) {
    const cap = i=>[ring[i][0],eave-0.011,ring[i][1]];
    cx=cz=uz=0; ux=1;
    triangle(cap(a),cap(c),cap(b),slate);
  }
  for(let i=0;i<ring.length;i++) {
    face(i);
    if(greenlaw) { modern(i); continue; }
    if(carroll && (i===0 || i===14 || i===15)) { annex(i); continue; }
    box(0,(foot+eave)/2,-0.116,len,eave-foot,0.232,brick);
    box(0,foot/2,-0.083,len,-foot,0.22,'#864939');
    box(0,0.09,0.024,len+0.09,0.17,0.166,stone);
    for(const [y,w,h,c] of [[0.65,0.19,0.37,stone],[0.43,0.31,0.12,shade],[0.22,0.44,0.23,stone],[0.063,0.54,0.12,white]]) {
      box(0,eave-y,0,len+w,h,w,c);
    }
    if(!steele&&!portico) for(const y of [7.34,8.22]) box(0,y,0,len+0.14,0.14,0.19,stone);
    if(i===front) {
      if(bays) colonnade();
      else if(steele) steeleFront();
      else if(portico) temple();
      else deyFront();
    } else rear(i);
  }

  function rear(i) {
    const door = hall.sides?.includes(i);
    const count = door ? Math.floor((len-1)/5.72)*2+1 : Math.floor((len-0.45)/2.87);
    const accessible=building.id==='w30684079'&&i===5;
    const offset=dey?({2:.14,3:-.94,4:-.29,7:-.45,11:-.55}[i]||0)
      :carroll?(i===1?10.4:.1):accessible?-.69:0;
    for(let j=0;j<count;j++) {
      const x=(j-(count-1)/2)*len/count;
      // The lower entrances occupy the storey below the quad, on the
      // downhill side of the building. Keep the first-floor windows above.
      const below=(dey||carroll)&&ground(x,.3)<-2.94;
      if(below&&(!door||Math.abs(x-offset)>2.07))
        sash(x,-1.52,1.22,1.72);
      for(const y of [1.92,5.77,steele?9.03:9.78]) {
        if(door&&y<4&&Math.abs(x-offset)<2.24&&!below)continue;
        if(portico && (carroll?[4,8]:[7,10]).includes(i) && y>8) {
          sash(x,9.47,1.49,1.87,0,true);
          fan(x,10.4,0.815,0.15);
        } else sash(x,y,1.34,y>8?1.83:2.16);
      }
    }
    if(door){
      if(carroll||dey||accessible)lowerDoor(offset,!dey);
      else{doors(offset);steps(offset,3.47)}
    }
  }

  // Paired sashes in the outer bays, narrow vertical strips around the
  // two-storey arch. The two halls facing Manning have radial fanlights.
  function colonnade() {
    const span=len/2-10.3;
    for(const s of [-1,1]) {
      for(let j=0;j<bays;j++) {
        const x=s*(3.49+(span-4.48)*j/(bays-1));
        box(x,3.83,0.045,1.04,7.02,0.118,stone);
        for(const y of [1.71,5.52,9.63]) {
          sash(x,y,0.97,y<3?2.64:y<8?2.17:1.95,0.106);
          if(hall.units && (j+Math.round(y)+s)%3===0) {
            box(x,y-0.63,0.395,0.73,0.42,0.44,'#879298');
            for(let k=-1;k<=1;k++) panel(x,y-0.63+k*0.081,0.63,0.61,0.037,iron);
          }
        }
      }
      for(let j=0;j<3;j++) {
        const x=s*(span+2+j*2.73);
        for(const y of [1.72,5.52,9.57]) sash(x,y,1.56,y>8?2.29:2.64,0,true);
        panel(x+s*1.36,9.57,0.106,0.49,0.49,stone,Math.PI/4);
      }
      for(const x of [span,3.49+(span-4.48)*2.5/(bays-1)]) box(s*x,5.63,0.126,0.145,11.79,0.146,iron);
      panel(s*1.39,9.59,0.096,0.5,0.5,stone,Math.PI/4);
      box(s*1.77,2.22,0.17,0.54,4.44,0.386,stone);
      add(circle,s*1.58,6.41,0.256,0.34,0.34,1,stone);
    }
    box(0,7.78,0.078,4.21,0.79,0.196,stone);
    inscription(building.name.toUpperCase(),0,7.78,0.193,0.233);
    sash(0,9.62,1.53,2.23,0,true);
    doors(0);
    if(!hall.ramp) pediment(0,3.22,0.372,2.75,0.6,stone);
    else box(0,3.43,0.19,3.05,0.83,0.25,stone);
    fan(0,4.51,2.05,0.357,!!hall.ramp);
    if(!hall.ramp) {
      add(half,0,4.51,0.379,1.51,1.51,1,glass);
      for(let j=-2;j<=2;j++) panel(j*0.54,4.92,0.395,0.064,1.89-Math.abs(j)*0.28,white);
      panel(0,5.04,0.421,2.85,0.054,white);
    }
    panel(0,4.166,0.37,3.02,0.692,glass);
    for(let j=-2;j<=2;j++) panel(j*0.54,4.166,0.428,0.057,0.692,white);
    box(0,6.48,0.354,0.39,0.51,0.19,stone);
    if(hall.ramp)steps(0,8.75,1.705,hall.ramp<0?12:11);
    else steps(0,7.16,1.1);
    hip(0,0.35,len+0.7,depth+0.69,3.58);
    for (const s of [-1,1]) for (const z of [-4.33,4.33-depth]) {
      box(s*7.5,eave+2.39,z,1.34,3.74,1.04,brick);
      box(s*7.5,eave+4.29,z,1.49,0.18,1.17,shade);
    }
  }

  function steeleFront() {
    hip(0,0.32,len+0.64,depth+0.64,3.26);
    for(const x of [-13.33,-1.96,10.14]) {
      doors(x);
      fan(x,2.73,0.91,0.341,false);
      for (const s of [-1,1]) {
        for (const dx of [0.97,1.51]) {
          drum(x+s*dx,1.46,0.36,0.155,2.86,stone);
          box(x+s*dx,2.91,0.37,0.42,0.26,0.43,white);
        }
        for(const dx of [2.93,4.84]) {
          if(Math.abs(x+s*dx)>len/2-0.8) continue;
          for(const y of [1.79,5.48,8.96]) sash(x+s*dx,y,1.18,1.94);
          panel(x+s*dx,-0.51,0.08,1.14,0.56,glass);
        }
      }
      pediment(x,3.35,0.465,2.6,0.59,stone);
      inscription('STEELE',x,2.863,0.366,0.14);
      sash(x,6.71,1.93,4.75,0,true);
      fan(x,9.07,1.04,0.153);
      steps(x,3.29);
    }
    for(const y of [1.79,5.48,8.96]) sash(17.09,y,1.18,1.94);
  }

  function deyFront() {
    hip(0,0.31,len+0.63,depth+0.62,2.5);
    hip(0,0.22-depth,17.31,21.58,2.46);
    hip(0,-37.21,43.8,13.48,2.39);
    for(let j=-6;j<=6;j++) {
      for(const y of [1.86,5.57,9.66]) if(j||y>3) sash(j*3.16,y,1.54,2.1,0,true);
    }
    doors(0);
    for(const s of [-1,1]) {
      drum(s*1.29,1.54,0.43,0.221,3.08,stone);
      box(s*1.29,3.12,0.431,0.53,0.23,0.49,white);
    }
    box(0,3.4,0.321,3.32,0.5,0.79,stone);
    inscription('WILLIAM M DEY HALL',0,3.4,0.74,0.167);
    add(half,0,3.65,0.63,1.76,0.689,1,white);
    add(half,0,3.65,0.651,1.52,0.52,1,stone);
    box(2.34,1.59,.085,.58,.39,.097,'#764932');
    panel(2.34,1.59,.14,.47,.25,'#966142');
  }

  function temple() {
    const span=carroll?16.47:16.12, p=portico-0.74, peak=3.77;
    const w=carroll?45.1:47.62, center=carroll?-0.26:-1.49;
    hip(center,0.54,w+0.7,depth+0.9,3.64);
    if(!carroll) hip(-3.58,-21.6,42.04,16.32,3.32);
    for(let j=-2;j<=2;j++) {
      const x=j*span/5;
      if(Math.abs(j)===2) sash(x,1.59,1.61,2.51);
      else doors(x,true);
      sash(x,5.79,1.55,2.42,0,true);
      if(carroll) {
        panel(x,7.77,0.12,1.19,0.49,stone);
        sash(x,9.47,1.49,1.87,0,true);
        fan(x,10.4,0.815,0.15);
      } else {
        if (j) sash(x,9.89,1.17,1.17);
        else {
          sash(0,7.51,2.21,2.17,0.157,true);
          fan(0,8.6,1.18,0.287);
        }
      }
    }
    fan(0,2.67,1.03,0.316);
    if(carroll) pediment(0,7.04,0.245,2.11,0.55,stone);
    steps(0,span+0.36,portico+0.29,carroll?12:0);
    for(let j=0;j<6;j++) {
      const x=(j/5-0.5)*span;
      box(x,0.15,p,1.47,0.28,1.45,stone);
      drum(x,0.35,p,0.68,0.19,white);
      add(shaft,x,5.99,p,0.608,11.12,0.608,stone);
      drum(x,11.57,p,0.59,0.29,white);
      box(x,11.77,p,1.43,0.219,1.31,stone);
      for (const s of [-1,1]) {
        add(circle,x+s*0.53,11.58,p+0.66,0.211,0.211,1,white);
        add(circle,x+s*0.53,11.58,p+0.68,0.111,0.111,1,shade);
      }
    }
    box(0,12.25,portico/2,span+1.57,0.81,portico+0.01,stone);
    if(carroll) inscription('DUDLEY DEWITT CARROLL HALL',0,12.26,portico+0.028,0.45);
    else inscription('MANNING HALL',0,2.56,0.363,0.125);
    box(0,12.79,portico/2,span+1.88,0.27,portico+0.19,white);
    pediment(0,eave,portico+0.17,span+1.9,peak,brick);
    fan(0,eave+0.56,2.48,portico+0.21);
    for (const s of [-1,1]) {
      const halfWidth=span/2+0.95;
      box(s*halfWidth/2,eave+peak/2+0.072,portico-5.14,Math.hypot(halfWidth,peak)+0.26,
        0.174,10.51,slate,-s*Math.atan2(peak,halfWidth));
    }
    const z=carroll?-6.48:-7.91, base=eave+3.67;
    box(0,base+0.43,z,3.35,1.46,3.35,stone);
    drum(0,base+1.36,z,1.9,0.29,white);
    const h=carroll?2.13:4.02;
    drum(0,base+1.55+h/2,z,1.39,h,white);
    if(!carroll) {
      for(let i=0;i<10;i++) drum(0,base+1.99+i*0.28,z,1.421,0.136,shade);
      for(let i=0;i<8;i++) drum(1.42*Math.cos(i*Math.PI/4),base+3.54,
        z+1.42*Math.sin(i*Math.PI/4),0.18,4.04,white);
      drum(0,base+6.21,z,1.12,1.34,white);
    } else {
      add(circle,0,base+2.26,z+1.42,0.609,0.609,1,stone);
      panel(0,base+2.36,z+1.45,0.048,0.36,iron);
      panel(0.17,base+2.26,z+1.47,0.34,0.044,iron);
    }
    const cap=base+(carroll?3.78:6.96);
    drum(0,cap,z,1.58,0.273,stone);
    add(new T.SphereGeometry(1,16,6,0,Math.PI*2,0,Math.PI/2),0,cap+0.14,z,1.38,1.25,1.38,'#5a847d');
    drum(0,cap+1.91,z,0.046,1.43,iron);
    box(0,cap+2.34,z,1.1,0.071,0.071,iron);
  }

  // Projecting concrete and reflective ribbon of Carroll's west addition.
  function annex(i) {
    const count=Math.round(len/2.09);
    box(0,(foot+8.16)/2,-1.15,len-0.79,8.16-foot,0.72,brick);
    box(0,8.52,-0.32,len,0.77,1.94,'#bfb6a5');
    box(0,10.01,-0.24,len,2.31,1.56,glass);
    box(0,11.99,-0.28,len,1.87,1.85,'#b5ad9e');
    for(let j=0;j<count;j++) {
      const x=(j-(count-1)/2)*len/count;
      box(x,10.02,0.54,0.067,2.27,0.1,iron);
      if(j%7!==0) {
        box(x,5.22,-0.47,len/count-0.045,3.41,1.04,glass);
        box(x,3.02,-0.45,len/count-0.017,1.17,1.09,'#bfae96');
        box(x,5.22,0.063,0.043,3.54,0.069,iron);
      }
    }
    if(i===15) {
      const y=ground(.99,.56);
      box(.99,y+1.5,-.4,3.5,3.36,.98,brick);
      lowerDoor(.99,true);
      box(.99,y+3.19,.74,4.01,.17,2.06,'#949b99');
      for(const sign of [-1,1])box(.99+sign*1.42,y+1.51,.131,.37,2.93,.08,glass);
    }
  }

  function modern(i) {
    // Greenlaw's raised block stands out against the brick and stone halls.
    const long=i%2===0, count=long?11:5;
    box(0,11.46,-0.17,len,15.96,0.345,brick);
    box(0,19.43,0,len+0.39,1.02,0.402,'#c2bdb1');
    box(0,19.93,0,len+0.563,0.088,0.57,iron);
    box(0,3.26,0,len+0.32,0.59,0.34,'#a7a4a2');
    box(0,(foot+3.05)/2,-1.05,len-1,3.05-foot,1.09,'#494344');
    box(0,3.07,-1.57,len,0.136,3.19,'#999187');
    for(let j=0;j<count;j++) {
      const x=(j-(count-1)/2)*(len-1.23)/count;
      if(!long && j===2) {
        for(let k=0;k<19;k++) box(x,15.56+k*0.18,0.121,7.11,0.127,0.252,'#5b5650');
      }
      for(const s of (long?[-1,1]:[1])) {
        const a=x+s*(long?0.721:0.31);
        box(a,11.28,0.287,1.155,15.42,0.63,'#a69e97');
        box(a,11.28,0.603,1.03,15.41,0.085,'#5b6069');
        for(let k=0;k<4;k++) {
          const y=5.41+3.85*k;
          panel(a,y,0.67,0.881,2.19,glass);
          panel(a,y+1.12,0.68,1.045,0.047,iron);
        }
        box(a,19,0.311,1.25,0.157,0.743,stone);
      }
      if(Math.abs(x)>2) {
        box(x,1.27,-0.439,(len-2)/count-0.12,3.34,0.153,'#6c645c');
        if(j%3===0) box(x,1.25,-0.21,0.68,3.85,0.63,'#b2aa9d');
      } else if(long) {
        box(0,(foot+0.035)/2,-0.197,3.63,0.035-foot,0.72,'#979083');
        box(0,2.771,-0.11,3.84,0.46,0.39,'#cfc5b6');
        inscription('GREENLAW HALL',0,2.77,0.11,0.215);
        for(const s of [-1,1]) {
          box(s*1.585,1.22,-0.247,0.64,2.7,0.246,'#b1a598');
          panel(s*1.585,1.36,-0.095,0.517,2.16,glass);
          box(s*0.64,1.33,-0.296,1.237,2.68,0.32,'#9f958d');
          panel(s*0.64,1.49,-0.108,1.061,2.06,glass);
          box(s*0.18,1.21,-0.071,0.068,0.42,0.084,stone);
        }
      }
    }
    if(long) for(const s of [-1,1]) {
      drum(s*17.4,20.87,-1.19,0.058,2.53,iron);
      for(let j=-1;j<2;j++) box(s*17.4+j*0.52,21.21,-1.19,0.23,1.43,0.217,'#acaead');
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  const mesh=new T.Mesh(geo,material);
  mesh.position.y=level;
  return mesh;
}

// Incised stone capitals shared with the residence halls. Each stroke is a
// path across a 3×5 grid that shares the wall mesh and its lighting.
export function stoneLetters(panel,ink='#786759') {
  const letters={
    A:'c1e 68', B:'c0187 68edc', C:'20ce', D:'c015bdc', E:'20ce 68', F:'20c 68',
    G:'20ce87', H:'0c 2e 68', I:'02 1d ce', J:'02 2ec9', K:'0c 62 6e', L:'0ce',
    M:'c072e', N:'c0e2', O:'02ec0', P:'c0286', R:'c0286 7e', S:'2068ec',
    T:'02 1d', U:'0ce2', W:'0c7e2', Y:'072 7d',
  };
  return (text,x,y,z,size)=>{
    const scale=size/4;
    for(const [j,ch] of [...text].entries()) for(const line of (letters[ch]||'').split(' ')) {
      for(let k=1;k<line.length;k++) {
        const a=parseInt(line[k-1],16), b=parseInt(line[k],16);
        const dx=b%3-a%3, dy=Math.floor(a/3)-Math.floor(b/3);
        panel(x+(j-(text.length-1)/2)*size*0.94+(a%3-1+dx/2)*scale,
          y+(2-Math.floor(a/3)+dy/2)*scale,z,scale*Math.hypot(dx,dy)+0.009,size*0.104,ink,Math.atan2(dy,dx));
      }
    }
  };
}

// The two approaches face each other across the court. Carolina doubles
// back twice and Murphey has one long return. Each turn is level, so the
// rail, masonry, tread and collision meet at the same height.
export function polkRamps({surface,beam,rail,barrier,land}){
  for(const [x,z,a,s,count,end] of [
    [-670.05,804.75,.439737,-1,12,13],
    [-651,845.3,-2.703487,1,11,20.6]
  ]){
    const W=frame(x,z,a).world,P=(u,v)=>W(s*u,v);
    const start=5.4,pitch=1.61,runs=s<0?3:2;
    const A=start+.805,B=end-.805;
    const low=land(...P(runs===3?end:start,.9+runs*pitch))+.034;
    const top=land(...P(0,5.08))+count*.166;
    const Y=i=>top+(low-top)*i/runs;
    const strip=(u,v,l,r,h,k)=>{
      const a=P(u,v),b=P(l,v);
      surface(a,b,r,h,k,{concrete:true});
      beam(a,b,h-1.24,k-1.24,r,2.46,'#984e3d');
    };
    const wall=(u,v,l,r,y,h)=>{
      const a=P(u,v),b=P(l,r);
      beam(a,b,y-.81,h-.81,.24,3.12,'#a05643');
      beam(a,b,y+.79,h+.79,.286,.088,'#d7c9b5');
      barrier(a,b,y-1,h-1,1.89,.26);
    };
    strip(4.34,.9,A,pitch,top,top);
    for(let i=0;i<runs;i++){
      const v=.9+i*pitch,h=Y(i),k=Y(i+1),out=!(i%2);
      const u=out?A:B,l=out?B:A,t=out?end:start;
      strip(u,v,l,pitch,h,k);
      // Fill both halves of the turning square. Leave the lower one open
      // to the transverse path along the base of the stairs.
      strip(t-.805,v,t+.805,pitch,k,k);
      if(i<runs-1){
        strip(t-.805,v+pitch,t+.805,pitch,k,k);
        const left=out?4.49:end+.81;
        rail(P(left,v+.805),P(l,v+.805),h,k);
        const side=out?end+.84:start-.84;
        wall(side,v-.805,side,v+pitch+.805,k,k);
      }else{
        const f=v+.805;
        strip(t-.805,f+.29,t+.805,.58,k,k);
        wall(u,f,l,f,h,k);
        wall(u,f,u+(out?-pitch:pitch),f,h,h);
        wall(t+(out?.83:-.83),v-.805,t+(out?.83:-.83),f,k,k);
      }
    }
  }
}

// The two sets of stairs at Dey turn onto a shared porch. The mapped
// straight line ends in the hedge in front of it.
export function deySteps({surface,beam,post,barrier,land}){
  const P=frame(-721.95,947.1,2.02386232).world;
  const top=land(...P(0,5.5))+1.78,iron='#24282a';
  function run(a,b,w,low,high,n=0){
    surface(a,b,w,low,high,{n,draw:false});
    const count=n||1;
    const at=i=>[a[0]+(b[0]-a[0])*i/count,a[1]+(b[1]-a[1])*i/count];
    for(let i=1;i<=count;i++){
      const h=low+(high-low)*i/count,A=at(i-1),B=at(i);
      beam(A,B,h-1.13,h-1.13,w,2.08,'#98513d');
      beam(A,B,h-.054,h-.054,w+.036,.108,'#d4cab9');
    }
  }
  function guard(a,b,h,k=h){
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.16);
    beam(a,b,h+1,k+1,.06,.057,iron);
    beam(a,b,h+.12,k+.12,.033,.034,iron);
    for(let i=0;i<=n;i++)post([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],
      h+(k-h)*i/n-.04,1.04,i&&i<n?.023:.057,iron,'square');
    barrier(a,b,h-.32,k-.32,1.34,.056);
  }
  run(P(-2.92,1.3),P(2.92,1.3),2.36,top,top);
  guard(P(-2.92,2.46),P(2.92,2.46),top);
  for(const s of [-1,1]){
    const p=(x,z)=>P(x*s,z);
    const low=land(...p(5.85,4.13))+.016,mid=low+(top-low)*5/11;
    run(p(5.85,4.13),p(5.85,2.48),2.26,low,mid,5);
    run(p(5.85,2.48),p(5.85,.12),2.26,mid,mid);
    run(p(4.72,1.3),p(2.92,1.3),2.36,mid,top,6);
    guard(p(2.92,2.46),p(4.74,2.46),top,mid);
    guard(p(6.96,.18),p(6.96,2.46),mid);
    for(const x of [4.74,6.96])guard(p(x,2.46),p(x,4.13),mid,low);
  }
}
