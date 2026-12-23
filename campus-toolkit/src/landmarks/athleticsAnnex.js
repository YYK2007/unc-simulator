// Entrance axes follow the mapped walls. Photographs, names, and the distinction
// between the two parts of the alumni complex are in research/AthleticsAnnex.md.
import * as T from 'three';
import {site,blue,navy,brick,stone,iron,glass,white,silver} from './athleticsKit.js';

const half=Math.PI/2,pi=Math.PI,slate='#53616e',cream='#e8d9bd',ivory='#f6f0dd';

function gable(f,x,y,z,w,d,h,color,trim=cream){
  const section=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,h)]);
  f.add(new T.ExtrudeGeometry(section,{depth:d,bevelEnabled:false}),x,y,z-d,color);
  f.box(x,y,z,w+.26,.24,.32,trim);
  for(const s of [-1,1]){
    const angle=-s*Math.atan2(h,w/2),length=Math.hypot(h,w/2);
    f.add(new T.BoxGeometry(length+.34,.21,d+.61).rotateZ(angle),x+s*w/4,y+h/2,z-d/2,slate);
    f.add(new T.BoxGeometry(length+.38,.18,.17).rotateZ(angle),x+s*w/4,y+h/2,z+.31,trim);
  }
}

function windows(f,x,y,z,w,h,n,trim=ivory){
  f.windows(x,y,z,w,h,n,trim);
  f.box(x,y+.16*h,z+.19,w,.08,.12,trim);
  f.box(x,y-h/2-.08,z+.1,w+.37,.14,.42,stone);
}

function rail(f,x,y,z,w,rise=0,color=iron){
  const a=Math.atan2(rise,w),n=Math.ceil(w/1.42);
  for(const h of [.54,1.03])f.add(new T.BoxGeometry(Math.hypot(w,rise),.083,.079).rotateZ(a),x,y+h,z,color);
  for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),y+.49+rise*(i/n-.5),z,.067,1.1,.069,color);
}

function pyramid(f,x,y,z,w,h,color){
  f.add(new T.ConeGeometry(w/Math.sqrt(2),h,4).rotateY(pi/4),x,y+h/2,z,color);
  f.box(x,y,z,w,.27,w,ivory);
}

function koury(ctx){
  // The pedestrian entrance is on the west side between pool and arena.
  const f=site(ctx,-50.74,2060.2,-1.563),{box,face,finish}=f;
  const sandstone='#c09362',bronze='#473e3c';
  box(38.63,4.46,-22.14,94.7,17.21,44.26,sandstone);
  box(46.7,13.19,-22.14,79.02,.38,44.76,silver);
  box(.08,13.21,-22.14,16.62,.48,44.68,iron);
  for(let i=-4;i<=4;i++)box(46.72,13.42,-22.14+i*4.92,78.9,.14,.13,'#bcbfc0');
  for(const s of [-1,1]){
    const side=face(46.61,s>0?0:-44.29,s>0?0:pi);
    side.windows(0,8.49,.05,77.16,3.24,33,bronze);
    side.box(0,10.21,.14,79,.36,.67,stone);
    for(let i=-5;i<=5;i++)side.box(i*7.39,3.46,.16,.48,11.29,.45,'#af8159');
    side.box(0,12.75,.06,79.12,.38,.51,bronze);
  }
  const north=face(-8.67,-22.16,-half);
  north.box(0,3.58,2.08,32.1,17.97,4.52,sandstone);
  north.box(0,4.01,5.46,26.11,17.04,3.48,sandstone);
  north.box(0,6.87,7.32,22.74,2.32,.44,bronze);
  north.box(0,12.49,3.56,27,.51,8.27,bronze);
  north.box(0,12.45,1.93,32.53,.48,4.96,bronze);
  north.windows(0,2.76,7.28,21.01,3.25,13,iron);
  north.sign('MAURICE J. KOURY NATATORIUM',0,6.82,7.56,20.56,1.24,white);
  const rear=face(85.98,-22.13,half);
  rear.windows(0,8.71,0,37.18,2.6,16,bronze);
  for(const x of [-14,14])rear.doors(x,.65,.05,2,iron);
  box(.14,4.91,.03,14.68,14.19,.34,bronze);
  windows(f,0,7.55,.27,11.29,3.56,7,silver);
  f.doors(0,.08,.29,6,silver);
  box(0,4.17,.99,12.43,1.13,2.36,navy);
  f.sign('KOURY NATATORIUM',0,4.17,2.19,11.48,.93,white);
  for(const s of [-1,1]){
    box(s*5.88,1.36,1.82,.44,4.61,.48,bronze);
    box(s*4.39,1.92,.23,1.36,2.21,.13,blue);
    f.sign(s>0?'DIVE':'SWIM',s*4.39,2,.32,1.2,.4);
  }
  return finish();
}

function eddieSmith(ctx){
  const f=site(ctx,-47.8,1071.7,.233),{box,face,add,finish}=f;
  const panel='#ecebe4',seam='#a9aeb0';
  box(0,7.41,-40.51,71.83,19.32,81.05,panel);
  box(0,2.04,-40.57,71.97,9.73,81.22,brick);
  box(0,16.98,-40.48,72.21,.47,81.95,iron);
  // Symmetric curved truss shell with a long central strip of skylights.
  for(let j=-9;j<9;j++){
    const x=(j+.5)*4,h=20.78-.00281*x*x;
    add(new T.BoxGeometry(4.11,.27,81.99).rotateZ(-.00562*x),x,h,-40.48,'#434953');
  }
  box(0,21,-31,6.08,.42,37.04,'#abc5d0');
  for(let i=-6;i<=6;i++)box(0,21.33,-31+3.03*i,6.11,.19,.15,stone);
  const end=new T.Shape();
  end.moveTo(-36,16.89);
  for(let i=-9;i<=9;i++)end.lineTo(i*4,20.78-.00281*(4*i)**2);
  end.lineTo(36,16.89);
  add(new T.ExtrudeGeometry(end,{depth:81.04,bevelEnabled:false}),0,0,-81.03,panel);
  for(const s of [-1,1]){
    const side=face(s*35.95,-40.53,s*half);
    side.box(0,8.32,1.43,81.24,4.16,3.12,panel);
    side.box(0,10.5,1.66,81.45,.36,3.59,'#7094ac');
    for(let j=-5;j<=5;j++){
      side.windows(j*6.66,13.47,.08,4.67,1.87,3,seam);
      side.box(j*6.66,6.38,3,.19,7.91,.17,seam);
      side.windows(j*6.66,7.27,3,3.79,1.01,6,seam);
    }
    side.box(0,9.08,3.12,15.33,2.45,.26,panel);
    side.sign('EDDIE SMITH',0,9.53,3.28,12.13,.85,iron);
    side.sign('FIELD HOUSE',0,8.61,3.28,12.13,.85,iron);
  }
  const rear=face(0,-81.13,pi);
  rear.windows(0,13.32,.01,54.39,2.54,25,seam);
  for(const s of [-1,1])rear.doors(25.28*s,4.75,.07,2);
  for(let i=-4;i<=4;i++){
    f.windows(i*7.31,12.79,.12,5.44,1.86,4,seam);
    box(i*7.31,13.81,.19,5.62,.12,.44,white);
  }
  // Crescent lobby, opening toward the Law School parking area.
  for(let i=-5;i<=5;i++){
    const a=i*.187;
    const bay=face(29*Math.sin(a),29*Math.cos(a)-14.36,a);
    bay.box(0,1.66,-7.62,5.55,8.09,15.2,brick);
    bay.box(0,5.78,-7.62,5.75,.45,16.01,white);
    if(i)bay.windows(0,2.37,.01,4.64,3.49,4,iron);
    else bay.doors(0,-.56,.03,4);
  }
  box(0,4.51,15.37,12.6,1.22,2.47,navy);
  f.sign('EDDIE SMITH FIELD HOUSE',0,4.49,16.64,11.81,.88,white);
  return finish();
}

// The Carolina Club wing, General Alumni Association office and raised
// connector have distinct OSM outlines and different ground elevations.
function alumniHall(ctx){
  const f=site(ctx,-289.8,1260,2.218),{box,face,add,finish}=f;
  const clay='#a15841';
  box(-10.43,2.49,-11.51,58.99,18.26,22.98,clay);
  box(5.68,1.2,-22.06,17.27,15.53,10.51,brick);
  box(5.68,8.99,-22.06,17.64,.34,10.78,stone);
  gable(face(19.04,-10.6,half),0,11.61,0,21.19,59.12,4.68,clay,slate);
  for(const x of [-20.1,-6.67,6.66]){
    box(x,12.03,-1.49,3.72,3.08,3.22,clay);
    gable(f,x,13.58,.19,3.87,3.69,1.08,clay,slate);
    windows(f,x,12.23,.16,1.47,1.8,3);
  }
  for(const s of [-1,1]){
    const side=face(s>0?19.06:-39.96,-10.6,s*half);
    windows(side,0,12.04,.15,1.46,2.49,3);
    for(const x of [-6.32,0,6.32])windows(side,x,7.39,.12,4.56,3.21,5);
    side.box(0,5.07,.15,21.6,.32,.44,stone);
  }
  for(let i=0;i<6;i++){
    windows(f,i*6.17-14.41,6,-.01,3.28,2.02,4);
    windows(f,i*6.17-14.41,9.16,-.01,3.28,2.02,4);
    f.box(i*6.17-17.41,3.22,.11,.51,16.54,.47,brick);
  }
  const west=face(-10.25,-23.03,pi);
  for(let i=-4;i<=4;i++)for(const y of [2.52,6.05,9.42])windows(west,i*6.19,y,.08,2.57,2.17,4);
  add(new T.CylinderGeometry(13.68,13.68,14.25,32),-29.63,.72,-7.95,clay);
  add(new T.CylinderGeometry(13.82,13.82,.29,32),-29.63,7.96,-7.95,stone);
  for(let i=-5;i<=3;i++){
    const a=i*.31,side=face(-29.63+13.58*Math.sin(a),-7.95+13.58*Math.cos(a),a);
    windows(side,0,1.74,0,2.94,3.74,4);
  }
  box(0,2.08,.03,15.71,4.29,.39,brick);
  f.doors(0,.14,.32,4,cream);
  box(0,3.91,.91,10.82,.81,1.64,slate);
  f.sign('THE CAROLINA CLUB',0,3.91,1.76,10.54,.65);
  for(const s of [-1,1])box(s*4.14,.67,1.3,.46,5.98,.46,brick);
  return finish();
}

function alumniOffice(ctx){
  const f=site(ctx,-267.05,1264.1,-2.138),{box,face,finish}=f;
  const axis=face(0,0,-.237),clay='#ac6045';
  axis.box(-7.67,2.73,-23.76,16.82,17.92,39.94,clay);
  gable(axis,-7.67,11.76,-3.68,16.91,40.03,4.48,clay,slate);
  axis.add(new T.CircleGeometry(.71,16),-7.67,12.72,-3.62,stone);
  axis.box(-13.91,5.81,-3.55,1.66,20.51,1.82,brick);
  axis.box(-13.91,15.97,-3.55,1.8,.42,2.09,stone);
  for(const s of [-1,1]){
    const side=face(-1.94+8.41*s*Math.cos(.237),-24.93+8.41*s*Math.sin(.237),s*half-.237);
    for(let i=-3;i<=3;i++)for(let j=-1;j<3;j++)windows(side,i*5.39,1.92+j*3.76,.09,2.03,1.92,3);
  }
  for(const x of [-11.12,-7.83,-4.62,-1.48])for(const y of [2.21,6.18,10.11])
    windows(axis,x,y,-3.76,1.42,1.82,2);
  box(0,2.61,-7.05,9.35,12.74,7.03,clay);
  windows(f,0,6.73,-3.51,6.38,2.08,5);
  box(0,-1.44,-1.92,9.6,3.11,4.27,brick);
  f.doors(0,.15,-3.42,4,ivory);
  for(const x of [-4.14,-3.26,3.26,4.14]){
    box(x,4.4,-.48,.73,8.66,1.09,brick);
    box(x,4.19,-.48,.79,2.07,1.2,stone);
  }
  box(0,4.21,-.23,9.16,2.3,.79,cream);
  box(0,4.23,-1.96,9.42,.48,4.39,stone);
  for(const [text,y,w] of [['GEORGE WATTS',4.84,6.92],['HILL',4.2,6.76],['ALUMNI CENTER',3.55,7.42]])
    f.sign(text,0,y,.27,w,.56,'#68523e');
  box(0,8.45,-1.67,9.51,.72,4.03,cream);
  box(0,8.97,-1.67,9.69,.26,4.24,stone);
  rail(f,0,9.07,.18,9.19,0,silver);
  for(const s of [-1,1]){
    box(s*4.26,-.52,2.64,.38,2.39,5.47,brick);
    box(s*4.26,.71,2.64,.46,.11,5.64,stone);
  }
  return finish();
}

function alumniBridge(ctx){
  const f=site(ctx,-262.3,1277.8,-2.678);
  f.box(0,6.49,-2.11,14.83,4.61,4.31,brick);
  f.box(0,4.21,-2.11,14.9,.35,4.56,stone);
  f.box(0,8.87,-2.11,14.98,.3,4.74,slate);
  for(const s of [-1,1])windows(f.face(0,s>0?.08:-4.3,s>0?0:pi),0,6.52,0,9.24,2.67,8);
  return f.finish();
}

function mccaskill(ctx){
  const f=site(ctx,-254.05,1061.75,.7),{box,face,finish}=f;
  const rear=face(4.51,-9.31,.37);
  rear.box(0,2.1,0,21.56,11.7,9.17,brick);
  rear.box(0,8.03,0,22.2,.27,9.39,slate);
  box(0,2.61,-4.96,13.01,11.08,9.65,brick);
  pyramid(f,0,8.18,-4.79,13.26,2.72,'#858c92');
  windows(f,0,1.49,-.05,7.66,3.28,7);
  f.doors(0,-.04,.17,4,ivory);
  windows(f,0,6.04,-.06,7.89,2.53,8);
  box(0,3.88,.81,11.74,.51,2.79,brick);
  box(0,4.17,.81,11.84,.13,2.87,stone);
  rail(f,0,4.22,2.13,11.72,0,ivory);
  f.sign('McCASKILL SOCCER CENTER',0,3.86,2.24,9.24,.49);
  for(const s of [-1,1]){
    const side=face(s*8.81,s>0?-2.91:1.04,s*.37);
    side.box(0,2.27,-4.46,6.63,11.31,8.91,brick);
    gable(side,0,7.97,0,6.89,9.02,1.88,'#9dabad',ivory);
    windows(side,0,6.11,.04,4.17,2.33,4);
    box(5.61*s,.42,.92,.67,7.46,1.51,brick);
    // Reversing stair flights frame the opening below the balcony.
    const stairs=face(s*7.07,s<0?4.26:2.03,-half);
    for(let j=0;j<16;j++)stairs.box(2.92-j*.32,.01+j*.132,0,.34,.38+j*.264,1.48,stone);
    for(const k of [-1,1]){
      rail(stairs,.53,2.18,k*.78,5.04,-4.12,white);
      for(let j=0;j<8;j++)stairs.box(2.81-j*.64,.06+j*.269,k*.8,.66,.82+j*.536,.23,brick);
    }
  }
  return finish();
}

function stallings(ctx){
  const f=site(ctx,-343.9,1073.75,-.236),{box,face,finish}=f;
  const side=face(0,0,.459);
  side.box(19.83,3.15,-15.42,28.69,13.92,28.98,brick);
  side.box(19.8,10.21,-15.42,29.16,.42,29.43,stone);
  side.box(20.14,2.12,-3.03,34.31,11.13,5.06,brick);
  side.box(20.14,7.78,-3.03,34.62,.36,5.41,stone);
  side.box(20.14,8.64,-3.03,34.87,.26,5.98,slate,.31);
  for(let i=0;i<7;i++){
    const x=i*4.57+6.62;
    windows(side,x,4.61,-.45,1.73,3.64,3);
    side.box(x,5.76,-.26,1.65,.07,.12,white);
    side.box(x,6.58,-.4,2.09,.21,.25,stone);
  }
  const west=face(-5.4,-4.86,-1.431);
  west.box(-12.47,1.46,-4.6,25.12,12.76,9.18,brick);
  west.box(-12.47,7.81,-4.6,25.47,.33,9.54,cream);
  for(let i=0;i<5;i++){
    west.box(-2.42-i*4.76,2.57,.02,.46,10.73,.35,'#a85c43');
    windows(west,-4.67-i*4.71,4.49,.02,1.98,3.11,3);
  }
  // Small, glazed corner lantern over the brick gateway.
  box(0,1.76,-5.16,6.23,11.23,10.28,brick);
  box(0,7.4,-4.79,6.76,.38,10.06,stone);
  box(0,8.61,-2.6,5.52,2.46,5.46,brick);
  pyramid(f,0,9.91,-2.61,6.55,2.46,slate);
  for(let j=-1;j<=1;j++){
    const front=face(2.79*Math.sin(j*half),2.79*Math.cos(j*half)-2.61,j*half);
    windows(front,0,8.66,.07,4.66,1.98,5);
  }
  for(const s of [-1,1]){
    box(2.55*s,2.87,.17,.87,8.15,.7,brick);
    box(2.55*s,6.69,.19,.96,.32,.79,cream);
    box(s*2.09,2.5,.52,.28,.77,.31,iron);
    box(s*2.09,2.51,.69,.18,.49,.06,'#fff0c8');
  }
  f.doors(0,.16,.09,2,ivory);
  windows(f,0,4.4,.03,3.49,2.1,4);
  box(0,3.21,.28,3.69,.34,.82,stone);
  box(0,6.15,.21,4.57,1.18,.31,cream);
  f.sign('STALLINGS-EVANS',0,6.43,.39,4.67,.47,iron);
  f.sign('SPORTS MEDICINE CENTER',0,5.94,.39,4.26,.39,iron);
  for(const s of [-1,1]){
    const side=face(s*2.72,2.49,half);
    const h=f.grade(s*2.72,4.85);
    rail(side,0,h/2+.14,0,4.58,.11-h);
    box(s*2.72,h/2-.56,2.51,.24,1.46,4.9,brick);
  }
  return finish();
}

function taylor(ctx){
  const f=site(ctx,-618.4,1389.2,2.759),{box,face,finish}=f;
  const clay='#97523e';
  // A T-shaped complex with the public entrance looking towards Kenan.
  for(const [x,z,w,d,h] of [[-5.96,-11.58,42.22,19.43,11.67],[27.19,2.97,24.11,48.65,11.86],[-5.59,-29.35,20.53,17.09,12.26]]){
    box(x,(h-7)/2,z,w,h+7,d,clay);
    box(x,h,z,w+.29,.31,d+.32,'#858887');
    for(let j=1;j<=4;j++){
      if(j===4&&x===-5.96)continue;
      const a=j*half,r=(j%2?w:d)/2,len=j%2?d:w;
      const side=face(x+r*Math.sin(a),z+r*Math.cos(a),a);
      for(const y of [-1.94,2.14,5.93,9.38])
        for(const s of [-1,1])side.windows(s*len*.25,y,.02,len*.39,1.52,Math.ceil(len/4.07),iron);
    }
  }
  box(-5.99,9.35,-.9,42.26,4.51,1.83,clay);
  box(-16.37,1.76,-.89,21.52,11.09,1.86,clay);
  for(const x of [-15.73,4.91])f.windows(x,9.21,.07,16.92,1.39,14,iron);
  f.windows(-16.43,5.46,.07,15.87,1.59,13,iron);
  f.windows(4.43,5.24,-1.79,18.82,2.65,14,iron);
  f.windows(4.61,1.51,-1.78,19,3.17,16,iron);
  f.doors(0,.02,-1.63,4,white);
  box(0,3.51,-.22,30.39,.33,.64,iron);
  box(0,3.68,-.94,30.38,.28,2.35,iron);
  box(0,3.46,.16,10.26,.69,.18,iron);
  f.sign('CAMPUS HEALTH SERVICES',0,3.45,.27,9.61,.53);
  box(4.02,1.67,-.75,2.83,3.37,.73,slate);
  f.sign('CAMPUS',4.02,2.27,-.36,3.82,.36);
  f.sign('HEALTH',4.02,1.84,-.36,3.82,.36);
  box(0,-.74,-.48,13.83,1.59,3.44,stone);
  const west=face(39.31,3.72,half);
  west.doors(0,-3.02,.06,3,white);
  west.box(0,.72,.35,11.76,1.29,1.01,slate);
  west.sign('JAMES A. TAYLOR',0,.73,.89,10.66,.87);
  for(const s of [-1,1]){
    const h=f.grade(s*7.25,5.57);
    box(s*7.25,h-.6,5.46,4.53,2,5.71,brick);
    box(s*7.25,h+.42,5.46,4.66,.13,5.85,stone);
    for(let j=-2;j<=2;j++)f.add(new T.DodecahedronGeometry(1.02),s*7.25,h+.93,5.46+j,'#47653a');
    rail(face(s*4.82,4.58,half),0,h/2+.13,0,7.04,-h);
  }
  return finish();
}

// The wooded challenge course is a separate mapped area east of the tennis
// courts. The towers and crossings are scenery, not a traversal system.
function challenge(ctx){
  const f=site(ctx,521.4,1332,-.348),wood='#8e6343';
  const base=Math.max(...[-16,0,16].map(x=>f.grade(x,0)));
  for(const x of [-16,0,16]){
    for(const z of [-1.72,1.72]){
      const ground=f.grade(x,z)-.52,length=base+13.5-ground;
      f.add(new T.CylinderGeometry(.17,.26,length,9),x,ground+length/2,z,wood);
    }
    for(const h of [5,10]){
      f.box(x,base+h,0,3.9,.27,4.34,wood);
      f.box(x,base+h+2.81,0,.2,.23,4.6,wood);
      for(const z of [-1.93,1.93])rail(f,x,base+h,z,3.89,0,wood);
    }
  }
  for(const x of [-8,8]){
    for(const h of [5,10]){
      for(const s of [-1,1]){
        f.box(x,base+h+1.51,.96*s,15.78,.036,.036,iron);
        f.box(x,base+h+2.68,.96*s,16,.046,.046,iron);
      }
      for(let j=-6;j<=6;j++){
        const y=base+h-.46*(1-j*j/49);
        f.box(x+j*.99,y,0,.72,.15,2.19,wood);
        if(j%2===0)for(const s of [-1,1])f.box(x+j*.99,(base+h+2.68+y)/2,s*.96,.046,base+h+2.68-y,.046,silver);
      }
    }
  }
  for(let k=0;k<4;k++){
    const side=f.face(-19,0,k%2?pi:0);
    for(let i=0;i<13;i++)side.box((i-6)*.31,base+k*2.5+i*.192+.1,.83,.34,.23,1.52,wood);
    rail(side,0,base+1.29+k*2.5,1.59,3.95,2.49,wood);
    side.box(2.46,base+2.5*(k+1),0,1.27,.23,3.27,wood);
  }
  return f.finish();
}

function outdoor(ctx){
  const f=site(ctx,373.25,1266.25,2.813),{box,face,finish}=f;
  const timber='#9a683e',panel='#6b4834';
  // The eastern edge is a covered trail under the eaves.
  box(-2.04,-.34,-7.93,8.89,8.27,15.34,panel);
  box(-7.92,3.65,-8.1,3.11,.31,14.98,timber);
  for(const v of [-1.35,-6.07,-10.79,-15.32]){
    box(-9.02,1.14,v,.23,5.18,.23,timber);
    box(-7.85,3.28,v,2.74,.25,.23,timber);
    box(-9.02,-.2,v,.41,.75,.41,stone);
  }
  box(3.63,-.53,-7.65,4.89,8.52,8.07,panel);
  gable(f,-2.49,3.79,.14,13.76,16.12,2.54,timber,timber);
  for(let i=0;i<=17;i++)box(-6.43+i*.505,1.48,-.24,.054,4.62,.14,timber);
  windows(f,-4.36,1.84,-.18,3.48,1.98,4,timber);
  f.doors(0,.06,-.11,2,white);
  for(let i=-1;i<=1;i++)windows(face(-6.48,-7.97,-half),i*4.71,.42,.03,3.38,2.83,4,timber);
  box(-1.84,3.43,1.27,11.09,.25,3.4,slate,.16);
  for(const x of [-6.87,3.16])box(x,.56,2.47,.27,5.11,.27,timber);
  box(-1.85,3.02,2.86,10.45,.67,.28,'#283e36');
  f.sign('OUTDOOR EDUCATION CENTER',-1.85,3.05,3.03,9.34,.54,white);
  // Timber-framed trail board at the court approach.
  const board=face(4.38,4.02,-.37),y=f.grade(4.38,4.02);
  for(const x of [-1.16,1.16])board.box(x,y+.92,0,.16,2.91,.16,timber);
  board.box(0,y+1.39,0,2.48,1.72,.19,timber);
  board.box(0,y+1.4,.11,2.18,1.48,.04,'#d2d6ac');
  board.box(0,y+2.39,.13,2.87,.14,.94,timber,.26);
  board.sign('Outdoor Education Center',0,y+2,.16,2.02,.14,iron);
  for(const s of [-1,1]){
    board.box(s*.52,y+1.36,.14,.74,.64,.013,'#98ab7e');
    board.add(new T.BoxGeometry(1.09,.08,.028).rotateZ(s*.47),s*.47,y+1.31,.17,white);
  }
  const result=finish();
  result.attach(challenge(ctx));
  return result;
}

export const athleticsAnnexLandmarks={
  w44345668:koury,w44341565:eddieSmith,
  w44342554:alumniHall,w44685578:alumniOffice,w44685576:alumniBridge,
  w867180949:mccaskill,w38876149:stallings,w44411451:taylor,w44342620:outdoor,
};
