import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint, solidMaterial } from '../look.js';
export { franklinLandmarks } from './franklinBlocks.js';

import {origin,angle,east,south,cream,ink,blue,red,green,gold,fronts,facade,retailBase} from '../franklin.mjs';

export function downtown(records,heightAt) {
  const group=new T.Group(),walls=[],lettering=[],windows=[];
  const byId=new Map(records.map(b=>[b.id,b]));
  const canvas=document.createElement('canvas');
  canvas.width=2048; canvas.height=2048;
  const ctx=canvas.getContext('2d');
  const pose=new T.Matrix4();
  function place(x,y,z,yaw) {
    pose.makeRotationY(yaw).setPosition(x,y,z);
  }
  function part(geo,x,y,z,color){
    const g=geo.index?geo.toNonIndexed():geo;
    walls.push(paint(g.deleteAttribute('uv').translate(x,y,z).applyMatrix4(pose),color));
  }
  function box(x,y,z,w,h,d,c){part(d?new T.BoxGeometry(w,h,d):new T.PlaneGeometry(w,h),x,y,z,c)}
  function lamp(x,y,z,r,c){part(new T.CircleGeometry(r,10),x,y,z,c)}
  // A single text atlas gives the independently styled fronts one draw call.
  function sign(x,y,z,w,h,text,bg,fg,font='bold 46px Arial'){
    box(x,y,z,w,h,.15,bg);
    const l=(lettering.length%4)*512,t=Math.floor(lettering.length/4)*64;
    ctx.fillStyle=bg;ctx.fillRect(l,t,512,64);
    ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';
    const stretch=8*h/w;
    ctx.setTransform(stretch,0,0,1,l+256,t+33);
    ctx.fillStyle=fg;ctx.fillText(text,0,0,484/stretch);
    ctx.setTransform(1,0,0,1,0,0);
    const g=new T.PlaneGeometry(w,h).translate(x,y,z+.111).applyMatrix4(pose);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(l+2+508*uv.getX(i))/2048,1-(t+2+60*(1-uv.getY(i)))/2048);
    lettering.push(g);
  }
  // Small original shop displays below the lettering in the same texture.
  // Interior shelves, hanging shirts and café lights are painted behind the mullions.
  for(let i=0;i<8;i++){
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    ctx.setTransform(1,0,0,1,i*256,1792);
    rect(0,0,256,256,'#202427');
    rect(10,48,236,182,i%2?'#433936':'#493126');
    for(let j=0;j<3;j++){
      const x=j*82+43;
      rect(x,0,2,36,ink);
      rect(x-24,35,49,6,'#eec989');
      rect(x-15,42,31,4,'#fff2b1');
      if(i<3){
        rect(x-36,140,71,8,'#bc8658');
        rect(x-4,148,9,71,'#161e22');
        for(const k of [-1,1]){
          rect(x+k*31,112,5,101,'#231d1a');
          rect(x+k*22-8,163,19,7,'#8e583a');
          rect(x+k*11,128,9,12,cream);
        }
      }else if(i<6){
        const fabric=[blue,cream,ink,'#7fa2c9'][(i+j)%4];
        rect(x-32,88,64,26,fabric);
        rect(x-22,88,44,63,fabric);
        rect(x-7,88,14,5,'#222a32');
        ctx.fillStyle=j%2?ink:cream;ctx.font='bold 13px Arial';ctx.textAlign='center';
        ctx.fillText(String(12+i+j*8),x,113);
        for(let k=0;k<4;k++)rect(x-29,179+k*9,58,8,k%2?blue:cream);
      }else{
        for(let k=0;k<4;k++){
          rect(x-42,99+k*37,84,4,'#b49167');
          for(let l=0;l<7;l++)rect(x-39+l*11,73+k*37+l%3*4,8,26-l%3*4,[red,gold,ink,cream,green][(i+l+k)%5]);
        }
      }
    }
    rect(0,0,256,256,'#26465f62');
    for(let row=0;row<185;row++)rect(0,row,Math.max(0,241-row*1.21),1,'#a9cde32c');
    rect(0,0,256,8,ink);rect(0,246,256,10,ink);
  }
  ctx.setTransform(1,0,0,1,0,0);
  function display(x,y,z,w,h,i){
    const g=new T.PlaneGeometry(w,h).translate(x,y,z).applyMatrix4(pose);
    const uv=g.attributes.uv;
    for(let j=0;j<4;j++)uv.setXY(j,(i*256+3+uv.getX(j)*250)/2048,(3+uv.getY(j)*250)/2048);
    windows.push(g);
  }
  function storefront(w,trim,name) {
    const steel='#263237';
    box(0,1.46,.194,w,3.64,.32,steel);
    for(const s of [-1,1]){
      const span=(w-2.12)*.5;
      const cx=s*(1+span/2);
      const type=/SPORTSWEAR|HEAD|JULIAN|CLASSIC/.test(name)?3:/DRUG|RECORDS|EPILOGUE/.test(name)?6:0;
      display(cx,1.67,.388,span,2.49,type+(name.length+(s>0?1:0))%(type===6?2:3));
      box(cx,.16,.392,span,.52,.13,trim);
      box(cx,1.69,.45,.061,2.64,.07,trim);
      box(s*.47,1.22,.4,.89,2.43,.093,trim);
      box(s*.47,1.39,.47,.76,1.89,0,'#314a54');
      box(s*.14,1.14,.515,.039,.47,.077,gold);
      box(s*(w/2-.07),1.64,.45,.15,3.43,.17,trim);
    }
    box(0,2.47,.49,w,.106,.13,trim);
    box(0,3.01,.5,w,.113,.11,trim);
    box(0,3.27,.28,w,.46,.53,trim);
  }
  function awning(x,y,w,c,striped=false){
    const n=striped?Math.round(w/.33):1;
    for(let j=0;j<n;j++){
      const dx=x+w*((j+.5)/n-.5), color=j%2?cream:c;
      part(new T.BoxGeometry(w/n,.064,1.58).rotateX(.345),dx,y+.21,1.18,color);
      box(dx,y-.19,1.92,w/n,.29,.085,color);
    }
    for(const k of [-1,1])part(new T.BoxGeometry(.033,.049,1.61).rotateX(-.24),x+k*(w/2-.1),y-.34,1.21,ink);
  }
  function edge(b,i,j) {
    const p=b.rings[0][i],q=b.rings[0][j];
    place((p[0]+q[0])/2,retailBase(b,heightAt),(p[1]+q[1])/2,Math.atan2(p[1]-q[1],q[0]-p[0]));
  }
  for(const [id,u,v,width,label,bg,fg] of fronts){
    const name=({'Varsity Theatre':'VARSITY','Julian’s':'J U L I A N ’ S','Lantern':'L A N T E R N',
      'Italian Pizzeria III':'PIZZERIA III','Mediterranean Deli · Franklin':'MEDITERRANEAN DELI'})[label]||label.toUpperCase();
    const b=byId.get('w'+id);
    if(!b)continue;
    const front=facade(b,u,v,width);
    if(!front)continue;
    const {x,z,w,yaw}=front;
    place(x,heightAt(x+Math.sin(yaw),z+Math.cos(yaw)),z,yaw);
    if(name!=='TOP OF THE HILL')storefront(w,id===44341983?'#232628':id===44343004?cream:bg,name);
    if(name==='VARSITY'){
      // The two reader boards point at walkers coming from opposite ends of Franklin.
      edge(b,1,0);
      for(const s of [-1,1]){
        awning(s*4.67,3.11,3.18,'#222326');
        box(s*2.02,1.82,.61,.96,1.66,.21,ink);
        box(s*2.02,1.82,.749,.83,1.52,0,s>0?'#e49b35':'#217e92');
        sign(s*2.02,1.72,.81,.82,.35,'7 PM',ink,cream);
        sign(s*2.64,8.64,.39,.79,.72,s>0?'27':'19',cream,ink);
      }
      sign(0,8.64,.39,3.06,.76,'SORRELL',cream,ink,'46px Georgia');
      const shape=new T.Shape([[-3.05,-.41],[3.05,-.41],[.56,-3.24],[-.56,-3.24]].map(p=>new T.Vector2(...p)));
      for(const y of [3.32,4.97])part(new T.ExtrudeGeometry(shape,{depth:.2,bevelEnabled:false}).rotateX(-Math.PI/2),0,y,0,ink);
      box(0,4.24,3.19,1.14,1.57,.15,cream);
      for(const s of [-1,1]){
        const saved=pose.clone();
        pose.multiply(new T.Matrix4().makeTranslation(s*1.805,0,1.825)).multiply(new T.Matrix4().makeRotationY(s*.849));
        sign(0,4.72,0,3.79,.51,'F I N A L S   W E E K',cream,red);
        sign(0,4.21,0,3.79,.51,'THE  LAST  P2P',cream,ink);
        sign(0,3.7,0,3.79,.51,'7:00   /   9:30',cream,ink);
        sign(0,5.65,0,3.32,.98,'Varsity','#5c1524','#fff5d7','italic bold 59px Georgia');
        for(let n=-10;n<=10;n++)lamp(n*.181,3.37,.18,.042,'#fff49c');
        pose.copy(saved);
      }
    }else if(name==='TOP OF THE HILL'){
      edge(b,4,3);
      sign(0,4.48,2.19,7.2,.72,'STARBUCKS','#1c302c',cream);
      sign(0,12.16,.16,7.73,.76,name,ink,cream,'bold 47px Georgia');
      for(const k of [-1,1])box(k*.97,1.54,.38,.104,3.19,.12,cream);
      edge(b,5,4);
      sign(42.1,12.12,.14,9.23,.77,name,ink,cream,'bold 46px Georgia');
      sign(38.78,4.29,.42,4.11,.59,'E FRANKLIN',ink,cream);
      for(const center of [4.11,-5.31,-14.73,-24.15,-33.57,-42.99]){
        awning(center,3.49,8.63,center===-24.15?green:ink);
      }
      edge(b,3,2);
      sign(-10.1,12.13,.15,9.24,.78,name,ink,cream,'bold 46px Georgia');
    }else if(name==='RAISING CANE’S'){
      sign(-1.99,4.47,1.63,9.83,.79,name,'#211e1e',cream,'bold 51px Georgia');
      box(-6.48,6.45,.47,.89,2.67,.21,red);
      for(let j=0;j<5;j++)sign(-6.48,7.4-j*.47,.58,.58,.46,'CANES'[j],red,cream);
      for(let j=0;j<10;j++)for(const k of [-1,1])lamp(-6.48+k*.39,5.27+j*.26,.611,.037,gold);
      edge(b,1,0);
      sign(2.74,4.46,1.79,7.62,.81,name,'#302929',cream,'bold 51px Georgia');
      sign(-3.78,2.15,.23,4.86,1.86,'CANE’S',red,cream,'italic bold 46px Georgia');
    }else if(name==='SHRUNKEN HEAD'){
      box(0,3.07,1.38,w,.114,2.28,blue);
      for(const k of [-1,1]){
        part(new T.BoxGeometry(.029,.029,2.41).rotateX(.453),k*1.7,3.59,1.33,cream);
        box(1.87*k,1.52,.51,.27,3.04,.18,cream);
        for(let n=0;n<4;n++)lamp(1.87*k,.54+n*.6,.61,.079,blue);
      }
      sign(0,2.81,2.32,2.35,.43,name,cream,ink,'bold 48px Georgia');
      sign(0,.28,.55,w-.37,.24,'SHRUNKENHEAD.COM',blue,ink);
    }else if(name==='YAYA TEA'||name==='HIBACHI & COMPANY'||name==='TAILGATE BY SHRUNKEN HEAD'){
      sign(0,3.55,.51,w,.94,name.startsWith('TAILGATE')?'T A I L G A T E':name,bg,fg);
      if(name==='YAYA TEA'){
        lamp(-1.91,1.9,.57,.34,cream);lamp(-1.91,1.9,.58,.269,bg);
        sign(2.67,2.97,.63,.52,.28,'157',ink,cream);
      }
    }else if(name==='SUTTON’S DRUG STORE'){
      sign(0,4.19,.49,w+.21,1.14,name,cream,'#72634e','43px Georgia');
      awning(0,3.01,w+.24,red,true);
      sign(0,2.81,1.93,w*.72,.32,'S U T T O N ’ S',red,cream);
      for(const k of [-1,1])box(k*2.62,.29,.58,2.74,.61,.24,cream);
      box(-2.08,5.26,1.16,.065,.072,1.95,ink);
      for(const k of [-1,1]){
        const saved=pose.clone();
        pose.multiply(new T.Matrix4().makeTranslation(-2.08,4.42,1.37)).multiply(new T.Matrix4().makeRotationY(k*Math.PI/2));
        sign(0,0,0,1.51,1.19,'Sutton’s',cream,red,'bold 53px Georgia');
        sign(0,-.69,0,1.51,.35,'EST. 1923',cream,ink);
        pose.copy(saved);
      }
    }else if(name==='CAROLINA COFFEE SHOP'){
      sign(0,4.27,.46,w,.84,name,cream,ink,'52px Georgia');
      sign(0,3.74,.46,w,.32,'CHAPEL HILL   •   ESTABLISHED 1922',cream,green,'44px Georgia');
      box(0,4.81,.32,w+.16,.22,.88,cream);
      for(const k of [-1,1]){
        box(k*5.76,4.62,.79,.062,.37,.83,ink);
        part(new T.CylinderGeometry(.112,.285,.27,12),k*5.76,4.32,1.15,ink);
        sign(k*3.88,2.12,.53,2.83,.53,k<0?'MEET   EAT   DRINK':'19       22',ink,cream);
      }
    }else if(name==='MEDITERRANEAN DELI'){
      awning(0,3.47,w,'#23262b');
      sign(0,3.23,1.976,w,.51,'MEDITERRANEAN DELI & CATERING','#23262b',cream,'50px Georgia');
      for(const k of [-1,1]){
        box(k*4.71,.28,2.39,2.33,.58,.84,'#9f5d40');
        for(let j=-2;j<=2;j++)part(new T.IcosahedronGeometry(.385),k*4.71+j*.4,.64,2.39,j%2?'#607634':'#4a643b');
        for(const y of [1.04,1.82])box(k*4.24,y,.48,6.12,.075,.046,cream);
      }
    }else if(name==='AL’S BURGER SHACK'){
      sign(0,4.15,.45,w*.84,.89,name,'#25292d',cream,'bold 48px Georgia');
      box(-1.48,4.95,1.29,.09,.065,1.93,ink);
      for(const k of [-1,1]){
        const saved=pose.clone();
        pose.multiply(new T.Matrix4().makeTranslation(-1.48,4.41,1.61)).multiply(new T.Matrix4().makeRotationY(k*Math.PI/2));
        sign(0,0,0,1.23,1.01,'Al’s',ink,cream,'italic bold 49px Georgia');
        pose.copy(saved);
      }
    }else{
      const h=Math.min(1.03,w*.157),y=3.56+h*.5;
      sign(0,y,.49,w,h,name,bg,fg);
      box(0,y+h*.5,.41,w+.13,.082,.49,fg);
      if(id%3!==0)awning(0,2.99,w-.02,name==='BEN & JERRY’S'?ink:bg);
      if(name==='HE’S NOT HERE')sign(0,4.98,.45,5.45,.57,'HOME OF THE BLUE CUP',cream,bg);
    }
  }
  // The passage between Yaya Tea and Sutton's has its own arch, a
  // lower-level door and an upper landing reached by the right stair.
  const alleyX=origin[0]+194.16*east-15.42*south,alleyZ=origin[1]-194.16*south-15.42*east;
  place(alleyX,heightAt(alleyX,alleyZ),alleyZ,angle);
  for(let j=-9;j<=9;j++){
    const x=j*.206;
    part(new T.BoxGeometry(.219,.338,.116).rotateZ(-x*.216),x,3.96-x*x*.109,.53,'#27211b');
  }
  sign(0,3.923,.609,2.46,.312,'A M B E R   A L L E Y','#27211b','#edbd6d','bold 48px Georgia');
  box(1,5.11,-8.71,1.88,2.5,.16,'#713e33');
  box(1,5.37,-8.59,1.12,1.39,.12,'#24394c');
  box(1.55,4.89,-8.52,.076,.37,.09,gold);
  box(-1.74,-.32,-12.49,.18,3.18,4.1,'#875444');
  box(-1.59,-.46,-12.49,.18,2.87,2.46,'#3f2523');
  for(let j=0;j<6;j++){
    const v=-1.33-j*4.52,h=j%2?.15:0;
    box(0,3.24+h,v,3.84,.033,.046,ink);
    for(let i=-2;i<=2;i++){
      box(i*.638,3.14+h,v,.024,.19,.024,ink);
      part(new T.SphereGeometry(.096,7,5),i*.638,3.01+h,v,'#ffd289');
    }
  }
  box(-1,4.69,-5.24,1.94,.23,1.38,ink);
  box(-1,5.79,-4.56,1.96,.078,.069,ink);
  for(let j=0;j<10;j++)box(-1.89+.204*j,5.28,-4.56,.041,1.02,.04,ink);
  const post=byId.get('w44341467');
  if(post){
    edge(post,0,9);
    sign(0,6.42,3.29,10.72,.56,'POST OFFICE   •   COURT BUILDING',cream,ink,'46px Georgia');
    for(const k of [-1,1]){
      box(k*7.75,1.14,.38,.78,2.19,.78,ink);
      box(k*7.75,1.87,.83,.54,.12,.13,blue);
    }
    part(new T.CylinderGeometry(.046,.118,13.9,10),3.86,6.74,6.12,'#cac8c0');
    for(let j=0;j<13;j++)box(5.05,13.06-j*.096,6.12,2.31,.098,.05,j%2?cream:red);
    box(4.44,12.82,6.17,1.1,.57,.06,ink);
  }
  const target=byId.get('w520644281'), square=byId.get('w520644285');
  if(target){
    edge(target,1,0);
    sign(-35.7,4.94,.43,7.47,.98,'Target','#e9dfcc','#d5232a');
    for(let j=0;j<4;j++)box(-26+j*7.7,3.69,.62,6.94,.76,.86,red);
    box(-38.67,17.49,.56,2.08,8.13,.37,ink);
    for(let j=0;j<6;j++)sign(-38.67,20.51-j*1.26,.78,1.51,1.14,'SQUARE'[j],ink,cream);
    edge(target,2,1);
    sign(22.5,4.96,.42,8.47,1.02,'Target','#e9dfcc','#d5232a');
  }
  if(square){
    edge(square,0,3);
    sign(38.45,4.83,.44,13.4,.93,'CAROLINA SQUARE',ink,cream,'45px Georgia');
  }
  // walkways.js already places the mapped bins, lamps and racks. Suspend
  // our lights at OSM signals 172698088, 172667197, 172698076, 172661433
  // and 172650092. Henderson ends at the north side of the street.
  for(const [u,sideA,sideB] of [[.05,'N Columbia St','S Columbia St'],[-234.26,'Church St',''],
    [-370.33,'','Mallette St'],[-743.45,'N Roberson St','S Roberson St'],[290.69,'Henderson St','']])for(let i=0;i<4;i++){
    const yaw=angle+i*Math.PI/2;
    const x=origin[0]+east*u+11.7*Math.cos(yaw)-10.8*Math.sin(yaw);
    const z=origin[1]-south*u-11.7*Math.sin(yaw)-10.8*Math.cos(yaw);
    place(x,heightAt(x,z),z,yaw);
    const iron='#38484e',yellow='#f4b534';
    part(new T.CylinderGeometry(.095,.168,7.45,10),0,3.55,0,iron);
    part(new T.CylinderGeometry(.26,.4,.75,10),0,.31,0,iron);
    for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8,sag=t=>7.26-2.24*t*(1-t);
      const dz=.9/8,dx=22.5/8,dy=sag(b)-sag(a);
      part(new T.BoxGeometry(Math.hypot(dx,dy,dz)+.02,.04,.04).rotateZ(-Math.atan2(dy,dx)).rotateY(-Math.atan2(dz,dx)),-(j+.5)*dx,(sag(a)+sag(b))/2,-(j+.5)*dz,iron);
    }
    const label=[u<0?'W Franklin St':'E Franklin St',sideA,u>1?'E Franklin St':'W Franklin St',sideB][i];
    if(label)sign(-1.78,5.29,.05,3.16,.61,label,'#136447','#ffffff','bold 43px Arial');
    if(!label)continue;
    for(const lane of [-6.9,-10.39,-15.3]){
      const p=pose.clone();
      pose.multiply(new T.Matrix4().makeTranslation(0,0,.04*lane));
      box(lane,6.5,0,.11,.62,.15,iron);
      box(lane,5.72,0,.56,1.51,.33,yellow);
      for(let lens=0;lens<3;lens++){
        const y=6.16-lens*.44;
        part(new T.CylinderGeometry(.206,.206,.25,10).rotateX(Math.PI/2),lane,y,.25,'#191f20');
        lamp(lane,y,.385,.15,lens===0&&i%2===0?'#ff3427':lens===2&&i%2===1?'#23f991':'#352e2a');
      }
      pose.copy(p);
    }
    box(0,2.94,.29,.63,.68,.41,iron);
    box(0,2.94,.5,.54,.58,.06,'#101717');
    box(0,2.94,.55,.21,.29,.04,'#ff7140');
  }
  group.name='Franklin Street';
  group.add(new T.Mesh(mergeGeometries(walls),solidMaterial()));
  const atlas=new T.CanvasTexture(canvas);
  atlas.colorSpace=T.SRGBColorSpace;
  group.add(new T.Mesh(mergeGeometries([...lettering,...windows]),new T.MeshBasicMaterial({map:atlas})));
  return group;
}
