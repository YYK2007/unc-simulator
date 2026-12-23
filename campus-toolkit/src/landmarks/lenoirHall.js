import * as T from 'three';
import {rise,bottom,queues} from '../lenoir.mjs';
import {parts,labels} from './lenoirModel.js';
import {seating} from './lenoirSeating.js';
import {surfaces} from './lenoirSurfaces.js';
import {glazing} from './hallWindows.js';
import {stairs} from './lenoirStairs.js';
import {lenoirMainstreet} from './lenoirMainstreet.js';
import {lenoirServery} from './lenoirServery.js';
import {fixtures} from './lenoirFixtures.js';

const pi=Math.PI,ivory='#e4d9c6',light='#fff9eb',charcoal='#37373a',trim='#6a4b36';
function shell(parent,f,views){
  const g=parts(),pane=glazing(parent,views),lit=parts(),{box,round,rod}=g;
  const text=labels(),h=f?3.34:3.5;
  const cornice='#dfd6c8',cap='#c4baa8',frame=f?'#537787':'#90502f';
  function window(x,z,yaw,w,sill=.74,height=1.54){
    g.place(x,z,yaw);
    const mid=sill+height/2;
    box(0,mid,.038,w+.28,height+.26,.081,frame);
    const key=yaw===pi?(f?'north':'pit'):!f?'lower':x>0?'west':'east';
    pane(key,x+.109*Math.sin(yaw),mid,z+.109*Math.cos(yaw),yaw,w,height);
    for(const s of [-1,1]){
      box(s*(w/2+.044),mid,.153,.098,height+.15,.164,frame);
      box(0,mid+s*(height/2+.043),.152,w+.18,.085,.162,frame);
    }
    box(0,sill-.059,.172,w+.32,.061,.27,'#c8bead');
    if(!f){
      box(0,mid,.155,.052,height,.103,'#78452f');
      box(0,mid+.575,.158,w,.043,.114,'#78452f');
    }else if(sill>.5){
      // Blue-green roller shades stop at slightly different heights.
      const y=sill+height,drop=.475+.103*Math.sin(x+z);
      box(0,y+.068,.207,w+.195,.133,.124,'#4a605f');
      box(0,y-drop/2,.201,w-.012,drop,.022,'#385762');
      box(0,y-drop,.206,w,.023,.035,'#243f48');
      for(const u of [.018,.032])box(w/2-u,y-.404,.221,.004,.92,.005,cap);
      box(0,sill-.092,.211,w+.339,.047,.204,trim);
    }
    g.place();
  }
  for(const s of [-1,1]){
    box(15.855*s,h/2,.7,.11,h,30.32,ivory);
    box(15.778*s,.084,.7,.062,.168,30.2,trim);
    for(let i=0;i<8;i++){
      const z=-11.44+i*3.49;
      if(s===1||f)window(s*15.79,z,-s*pi/2,f?1.23:2.52,f?.705:.486,f?1.355:2.12);
    }
    box(s*15.476,h-.141,.7,.65,.286,30.23,cornice);
    box(s*15.129,h-.264,.7,.058,.063,30.23,cap);
  }
  box(0,h/2,-14.454,31.6,h,.111,ivory);
  box(0,h/2,15.855,31.6,h,.113,f?'#42677c':ivory);
  box(0,.102,15.764,31.6,.206,.094,trim);
  box(10.22,h/2,-14.383,11.12,h,.063,charcoal);
  for(let i=0;i<18;i++)box(5.1+i*.61,h/2,-14.342,.012,h,.049,'#545258');
  if(f){
    for(const x of [-13.38,-6.175,-2.82,.17,6.32,9.72,13.46])window(x,15.78,pi,1.53);
    for(const x of [-10.69,-9.63]){
      window(x,15.78,pi,.917,.13,2.42);
      box(x,1.027,15.55,.971,.068,.066,'#d6d7cd');
    }
    text.sign('EXIT',-10.16,2.93,15.61,.63,.247,pi,'#fff4dc','#c6312c');
    // A flowering dogwood branch across the blue wall.
    g.place(3.35,15.688,pi);
    const branch=[[-1.24,.56,0],[-.44,1.45,0],[.46,1.9,0],[1.12,2.49,0]];
    for(let i=1;i<branch.length;i++)rod(branch[i-1],branch[i],.043-i*.007,'#c7dce0');
    for(const [i,x,y,r] of [[1,-.62,2.23,.28],[1,-.13,1.29,.18],[2,.19,2.56,.21],[2,.88,1.53,.24],[3,1.12,2.49,.16]]){
      if(i!==3)rod(branch[i],[x,y,0],.015,'#c7dce0');
      for(let j=0;j<4;j++){
        const a=j*pi/2+x;
        g.add(new T.CircleGeometry(r*.6,12).scale(1,.73,1).rotateZ(a),x+r*.54*Math.cos(a),y+r*.54*Math.sin(a),.035+j*.002,'#fff6ea');
      }
      g.add(new T.CircleGeometry(r*.27,12),x,y,.05,'#f3b75e');
    }
    g.place();
    box(5.373,.29,6.14,.375,.58,7.989,ivory);
    box(5.625,1.018,6.14,.74,.081,7.983,'#99553b');
    for(let j=0;j<9;j++){
      const z=2.61+j*.873;
      round(6.063,.705,z,.182,.069,'#655a3f');
      round(6.063,.371,z,.045,.669,charcoal);
      round(6.063,.053,z,.19,.059,charcoal,.092);
    }
  }else{
    for(const x of [-13.13,-9.11,-5.2,-1.31,8.19])window(x,15.785,pi,2.95,.47,2.18);
    for(const x of [1.815,2.884,3.953,5.022,12.456,13.524]){
      window(x,15.783,pi,.88,.132,2.453);
      box(x,1.021,15.573,.943,.062,.062,'#777572');
      box(x,1.427,15.563,.159,.126,.024,'#b4af94');
      box(x,.006,14.962,1.02,.012,1.48,'#3e332f');
    }
    for(const [x,name] of [[3.42,'The Pit'],[12.99,'Side doors']]){
      text.sign('EXIT',x,3.131,15.621,.57,.244,pi,'#fff4dc','#c6312c');
      text.sign(name,x,2.803,15.621,1.41,.296,pi,light,trim);
    }
    // Wood-trimmed bulkheads over the fast lines.
    for(const [x,z,w,d] of [[-10.95,1,1.19,18.92],[-.8,-9.53,18.45,.94]]){
      box(x,3.343,z,w,.255,d,'#403932');
      box(x,3.201,z,w,.063,d,'#866245');
    }
    for(let i=0;i<4;i++){
      const x=-6.005+i*4.6,z=-8.951;
      round(x,2.988,z,.013,.998,charcoal);
      lit.round(x,2.475,z,.087,.242,'#fff8e2',.067);
      round(x,2.601,z,.061,.014,charcoal);
    }
  }
  for(const [x,z] of [[5.19,-5.1],[-.4,13.2],...(f?[]:[[-1.6,10.6]])]){
    box(x,h/2,z,.46,h,.46,ivory);
    box(x,.107,z,.506,.21,.506,trim);
    box(x,h-.146,z,.502,.276,.502,cap);
    box(x,1.01,z+.235,.086,.152,.021,'#b2a393');
    if(z<0){
      lit.box(x,2.98,z+.259,.425,.182,.089,'#e85044');
      text.sign('EXIT',x,2.98,z+.307,.418,.171,0,'#fff9f2','#dd352a');
    }
  }
  for(const z of [-12.07,-5.1,1.254,10.968]){
    box(10.49,h-.133,z,10.588,.263,.457,cornice);
    box(10.49,h-.261,z,10.588,.018,.381,cap);
    for(const x of [6.52,9.334,12.171,14.44])lit.round(x,h-.276,z,.087,.023,'#fffcee');
  }
  for(const x of [5.182,-10.532]){
    box(x,h-.133,.7,.422,.269,30.2,cornice);
    box(x+.211,h-.225,.7,.017,.068,30.2,cap);
  }
  // Recessed wall lighting along the hallway.
  for(let i=0;i<8;i++){
    const x=-13.56+3.765*i;
    rod([x,3,15.74],[x,3,15.53],.027,charcoal);
    lit.round(x,2.912,15.528,.046,.276,light);
  }
  g.finish(parent);pane.finish();
  lit.finish(parent,new T.MeshBasicMaterial({vertexColors:true}));
  text.finish(parent);
}

export function lenoirHall(scene,shared,chairs,views){
  const levels=[],tick=[];
  for(const f of [0,1]){
    const level=new T.Group();
    level.position.y=f*rise;scene.add(level);levels.push(level);
    surfaces(level,f,queues[f]);
    shell(level,f,views);
    if(f){
      const island=new T.Group();
      island.position.set(-1,0,.8);island.rotation.y=pi/2;
      lenoirServery(island);level.add(island);
    }else lenoirMainstreet(level,bottom);
    fixtures(level,f);
    tick.push(seating(level,f,shared,chairs));
  }
  stairs(scene);
  scene.add(new T.HemisphereLight(0xfff9ef,0xe0d2d1,2.27));
  const sun=new T.DirectionalLight(0xfffcf5,1.435);
  sun.position.set(7,9,3);scene.add(sun);
  const bounce=new T.DirectionalLight(0xffefd5,.48);
  bounce.position.set(-6,5,-3);scene.add(bounce);
  return (t,camera)=>{
    const {x,y,z}=camera.position;
    // Both rooms are visible on the stairs. Elsewhere the slab and parapets mask the other floor.
    const nearShaft=x>1&&x<5.8&&z>.1;
    levels[0].visible=y<rise||nearShaft;
    levels[1].visible=y>rise||nearShaft;
    tick.forEach(fn=>fn(t));
  };
}
