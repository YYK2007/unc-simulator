// Health campus elevations and source limits in research/HealthAnnex.md.
import * as T from 'three';
import { site, silver, stone, glass, white, iron } from './athleticsKit.js';
import { frame } from '../sitework.js';

const pale='#e1dcd3',brick='#995340',bronze='#76544a',slate='#58616b';

// Each building keeps the actual perimeter, including the narrow returns of
// the clinic and the research towers. Work in the main roof's local axes.
function building(ctx,angle,top,color) {
  const {rings,base}=ctx.building,[x,z]=rings[0][0],local=frame(x,z,angle).local;
  const f=site(ctx,x,z,angle),p=rings[0].map(q=>local(...q));
  const roof=base-ctx.heightAt(x,z)+top;
  const shape=new T.Shape(p.map(([u,v])=>new T.Vector2(u,-v)));
  function shell(y,h,tint) {
    f.add(new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2),0,y,0,tint);
  }
  shell(-10,roof+10,color);
  shell(roof,.18,slate);
  function edge(i) {
    const [u,v]=p[i],[a,b]=p[(i+1)%p.length],yaw=Math.atan2(b-v,u-a);
    const cx=(u+a)/2,cz=(v+b)/2,length=Math.hypot(a-u,b-v);
    return {...f.face(cx,cz,yaw),length,ground:f.grade(cx,cz)};
  }
  function hip(u,v,w,d,h,tint=slate) {
    const a=w/2,b=d/2,s=Math.max(0,a-b),t=Math.max(0,b-a);
    const pts=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b],[-s,h,t],[s,h,-t]];
    const idx=a>b?[0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4]:[0,1,4,1,2,5,1,5,4,2,3,5,3,0,4,3,4,5];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(idx.flatMap(j=>pts[j]),3));
    g.computeVertexNormals();
    f.add(g,u,roof+.19,v,tint);
  }
  return {...f,p,roof,edge,hip};
}

function entry(f,label,width=7,depth=1.9) {
  const {ground:y,box,doors,sign}=f;
  box(0,y+1.34,.13,width-.22,3.95,.32,iron);
  doors(0,y,.34,width<5.1?2:4,silver);
  box(0,y+3.54,depth/2,width,.69,depth,'#454b4d');
  sign(label,0,y+3.54,depth+.028,width-.32,.56);
}

function brinkhous(ctx) {
  const f=building(ctx,-.377,53.9,pale),{roof,edge}=f;
  for(let i=0;i<f.p.length;i++) {
    const {length:w,box,windows}=edge(i);
    box(0,roof-.2,.15,w+.22,.38,.5,iron);
    if(w<11)continue;
    // Cast-concrete piers around dark recessed ribbons. Keep the service
    // shaft at the east end nearly solid.
    const width=i===15?4.2:w-3.2;
    for(let j=0;j<12;j++) {
      const y=roof-3.68-j*3.89;
      box(0,y-1.77,.018,w,.045,.054,'#b8b1a9');
      windows(0,y,.051,width,1.68,Math.ceil(width/2.08),'#919291');
    }
    for(const side of [-1,1]) {
      const u=side*(width/2+.42);
      box(u,roof-26,.46,.79,51.77,1.06,'#ece7dd');
      if(i===15)box(side*4.91,roof-28,.41,3.81,54.6,.95,pale);
    }
    if(i!==15)windows(0,roof-51.78,.08,width,4.07,Math.ceil(width/1.6),silver);
  }
  const front=edge(15);
  front.box(0,front.ground+4.1,.18,6.49,8.37,.43,glass);
  entry(front,'BRINKHOUS-BULLITT',9.65,2.27);
  for(let i=0;i<5;i++)f.box(-44+i*8,roof+.87,-15,5.42,1.38,8.75,'#a8a7a4');
  return f.finish();
}

function ambulatory(ctx) {
  const f=building(ctx,-.377,13.28,bronze),{roof,edge}=f;
  // Sloped site. The western drop-off is almost a storey below the east.
  for(let i=0;i<f.p.length;i++) {
    const {length:w,box,windows,ground}=edge(i);
    box(0,roof-.08,.32,w+.6,.48,.88,pale);
    if(w<4.03||i===9||i===28||i===37)continue;
    const n=Math.max(1,Math.round(w/7.8)),bay=w/n;
    for(let j=0;j<n;j++) {
      const u=bay*(j+.5)-w/2;
      for(let k=0;k<4;k++) {
        const y=roof-2.21-k*4.02;
        if(y<ground-.24)continue;
        windows(u,y,.055,bay-1.81,2.53,Math.max(2,Math.round(bay/1.76)),silver);
        box(u,y+.48,.24,bay-1.87,.071,.12,pale);
        if(k<2)box(u,y-2,.07,bay-1.55,1.25,.22,'#b3aaa1');
      }
      box(u-bay/2,roof-8.94,.177,1.51,17.97,.51,bronze);
      for(const v of [3.38,7.39,11.4])box(u-bay/2,roof-v,.46,.28,.28,.072,stone);
    }
  }
  for(const [i,span] of [[9,15.45],[28,10.3]]) {
    const face=edge(i),{box,ground:y}=face;
    entry(face,'AMBULATORY CARE CENTER',span,6.1);
    for(const s of [-1,1])for(const z of [2.05,5.27]) {
      const x=s*(span/2-1.25);
      box(x,y+1.21,z,1,4,1,bronze);
      box(x,y+.19,z,1.14,1.6,1.14,stone);
      box(x,y+3.01,z,1.23,.44,1.23,stone);
      box(x,y+2.25,z+.53,.16,.62,.14,'#ffd9a0');
    }
  }
  // Repeated facets follow the setbacks on both long elevations.
  for(const [u,v,w,d] of [[-61,-85.5,22,31],[-50,-71.5,35,23],[-44,-61.2,25,19],
    [-29,-56,39,26],[-24,-44,32,23],[-12,-34.9,36,25],[-4.5,-24.4,21,25],
    [7.7,-15.6,32,26],[18.4,-10.7,27.4,17.4]])
    f.hip(u,v,w,d,Math.min(w,d)*.204,'#89929e');
  return f.finish();
}

function epa(ctx) {
  const f=building(ctx,-.377,30.9,'#734d43'),{roof,edge}=f;
  for(let i=0;i<f.p.length;i++) {
    const {box,length:w,windows}=edge(i);
    const curved=i>=11&&i<=13;
    box(0,roof-.02,.06,w+.29,.42,.54,stone);
    if(w<6)continue;
    const n=Math.ceil(w/(curved?4.54:5.94)),bay=w/n;
    for(let k=0;k<6;k++) {
      const y=roof-2.52-4.12*k;
      box(0,y-1.89,.107,w,.32,.45,pale);
      for(let j=0;j<n;j++)windows(bay*(j+.5)-w/2,y,.036,bay-(curved?.65:1.96),2.77,2,iron);
    }
    if(curved) {
      for(let j=0;j<n;j++) {
        const x=bay*j-w/2;
        box(x,roof-12.7,.35,.53,25.53,.67,stone);
        box(x,roof-28.81,.38,.84,7,.97,pale);
      }
      box(0,roof-24.99,.28,w,.94,1.04,stone);
      windows(0,roof-28.18,.04,w-.18,5.25,n*2,silver);
    }
  }
  entry(edge(12),'HUMAN STUDIES FACILITY',10.26,1.87);
  f.box(-12,roof+1.99,-22,13.12,3.78,34.1,'#967161');
  f.box(-12,roof+3.93,-22,13.7,.35,34.72,stone);
  return f.finish();
}

function wings(ctx) {
  const f=building(ctx,-.377,14.98,brick),{roof,edge}=f;
  const pane=new T.PlaneGeometry(1.34,2.01),sash=new T.PlaneGeometry(1.32,.086);
  // Wings B, C and D frame the courtyard. E and F occupy the higher
  // cross-wing to the west, where the ground falls toward Medical Drive.
  f.box(-12.23,roof+1.74,-15.46,11.8,3.36,31.24,brick);
  for(let i=0;i<f.p.length;i++) {
    const {box,add,length:w}=edge(i);
    const high=[27,30,33].includes(i);
    box(0,roof+.067,.215,w+.42,.45,.56,pale);
    if(w<6.5)continue;
    const n=Math.max(2,Math.round(w/3.37));
    for(let k=high?-1:0;k<=(high?4:3);k++)for(let j=0;j<n;j++) {
      const x=(j+.5)*w/n-w/2,y=roof-2.41-k*3.69;
      if((i===11||i===16||i===30)&&Math.abs(x)<3.4&&k>=3)continue;
      box(x,y,.052,1.57,2.24,.15,pale);
      add(pane.clone(),x,y,.15,glass);
      add(sash.clone(),x,y,.18,silver);
      box(x,y-1.13,.16,1.72,.15,.34,stone);
    }
  }
  for(const [u,v,w,d,rise] of [[73,2,14.76,43.5,3.4],[41,12,48.3,14.2,3.1],
    [9.8,10.2,17.5,37.8,3.8],[-12.1,-15.7,14.2,41.6,6.95],[-14.6,4.6,33.9,15.8,3.19]])
    f.hip(u,v,w,d,rise);
  for(const [u,v] of [[73,-12],[73,10],[33,12],[51,12],[10,1],[10,19],[-22,4.6]]) {
    f.box(u,roof+3.54,v,1.73,2.14,1.72,slate);
    f.box(u,roof+4.65,v,1.91,.2,1.93,iron);
  }
  entry(edge(11),'MEDICAL SCHOOL • WING D');
  entry(edge(16),'WING C',5.03);
  entry(edge(30),'WINGS E & F',5.6);
  return f.finish();
}

function coolingBank(f,x,z,y,n,spacing,angle) {
  const bank=f.face(x,z,angle),width=n*spacing;
  bank.box(0,y-5.48,0,width-1.1,10.42,8.54,'#9f9587');
  bank.box(0,y-.27,0,width,.6,9.13,pale);
  for(const s of [-1,1]) {
    for(let j=0;j<n;j++) {
      const u=(j+.5)*spacing-width/2;
      bank.box(u,y-2.69,s*4.32,spacing-.34,4.12,.28,'#767d7d');
      for(let i=0;i<7;i++)bank.box(u,y-.9-i*.56,s*4.53,spacing-.37,.11,.25,silver);
    }
  }
  for(let i=0;i<n;i++) {
    const u=(i+.5)*spacing-width/2;
    bank.add(new T.CylinderGeometry(spacing*.39,spacing*.422,1.61,16),u,y+.8,0,pale);
    bank.add(new T.CylinderGeometry(spacing*.345,spacing*.345,.112,16),u,y+1.59,0,'#434c50');
    for(let j=0;j<3;j++)bank.add(new T.BoxGeometry(.22,.16,spacing*.686).rotateY(j*Math.PI/3),u,y+1.73,0,silver);
  }
}

function northChiller(ctx) {
  const f=building(ctx,-.377,11.9,brick),{roof,edge}=f;
  for(let i=0;i<f.p.length;i++) {
    const {box,length:w}=edge(i);
    box(0,roof-.42,.1,w+.36,1.16,.44,stone);
    box(0,roof+.16,.17,w+.41,.19,.47,silver);
    for(let j=0;j<Math.floor(w/6);j++) {
      const x=(j+.5)*w/Math.floor(w/6)-w/2;
      box(x,roof-4.05,.12,4.59,3.27,.29,'#575958');
      for(let k=0;k<8;k++)box(x,roof-2.64-k*.4,.27,4.56,.112,.149,'#a1a29c');
    }
  }
  const west=edge(1);
  west.box(0,west.ground+1.84,.08,4.61,4.46,.23,'#626462');
  for(let j=0;j<10;j++)west.box(0,west.ground+.2+j*.41,.21,4.49,.048,.07,silver);
  west.box(0,west.ground+4.44,.21,7.2,.76,.52,iron);
  west.sign('NORTH CHILLER PLANT',0,west.ground+4.45,.53,6.83,.61);
  for(const s of [-1,1]) {
    west.add(new T.CylinderGeometry(.34,.34,9,10),s*4.5,west.ground+3,.46,pale);
    f.add(new T.CylinderGeometry(.34,.34,34,10).rotateZ(Math.PI/2),-20,roof-7.12+s*.5,.39,pale);
  }
  coolingBank(f,-9,-44.7,roof-.72,7,8.51,0);
  return f.finish();
}

function eastTowers(ctx) {
  const [x,z]=ctx.building.rings[0][0];
  const f=site(ctx,x,z,-.377);
  coolingBank(f,-5,-18.4,ctx.building.base-ctx.heightAt(x,z)+8.37,6,6.07,Math.PI/2);
  return f.finish();
}

export const healthAnnexLandmarks={
  w44343008:brinkhous,w44345239:ambulatory,w44344976:epa,
  w44342901:wings,w44342792:northChiller,w44342848:eastTowers,
};
