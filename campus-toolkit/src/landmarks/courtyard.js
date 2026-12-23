// The Courtyard, 431 West Franklin. Central alley and the Roberson passage
// are separate public approaches to the same patio. See research/LocalShops.md.
import * as T from 'three';
import {site,iron,white} from './athleticsKit.js';
import {frame} from '../sitework.js';

const paint='#ac6344',red='#a4264d',awning='#254636',dark='#2c3334',half=Math.PI/2;
export const court=frame(-1827,904,.443);
const P=court.world;
const tables=[[-20.3,38.72],[-16.8,38.72],[-13.3,38.72],[-10,38.72],[-10.9,45.57],[-14.54,45.57]];
export function courtyardWalk({barrier,land}){
  for(const [u,v] of tables){
    const p=P(u,v),h=land(...p);
    barrier(p,p,h,h,1,1.86);
  }
  for(const [a,b] of [[[-32.4,26.98],[-20.7,26.98]],[[-32.4,30.16],[-25.7,30.16]]]){
    const p=P(...a),q=P(...b);
    barrier(p,q,land(...p),land(...q),4,.12);
  }
}
function model(ctx){
  const f=site(ctx,-1827,904,.443),{box,add,face,grade,finish}=f;
  const id=ctx.building.id,east=id==='w685722687',west=id==='w44343948';
  const ring=ctx.building.rings[0].map(q=>court.local(...q));
  const height=east?14.46:west?8.39:6.37;
  const slate='#5d645d',wheat='#eedab3';
  function mass(points,y,h,color){
    const shape=new T.Shape(points.map(([u,v])=>new T.Vector2(u,-v)));
    add(new T.ExtrudeGeometry(shape,{depth:h-y,bevelEnabled:false}).rotateX(-half),0,y,0,color);
  }
  if(west){
    // Roof and gallery over the short covered return to S Roberson.
    mass(ring,4.51,height,paint);
    mass([[-32.45,26.88],...ring.slice(1,22),[-20.9,33.3],[-20.9,26.88]],-4,4.51,paint);
    mass([[-32.42,30.22],[-25.78,30.22],ring[25],ring[0]],-4,4.51,paint);
    for(let i=0;i<5;i++){
      box(-31.87+i*2.47,4.42,28.5,.19,.2,3.28,dark);
      box(-31.48+i*2.47,4.44,28.5,.18,.16,.61,wheat);
    }
    face(-24.32,30.6).sign('←  S ROBERSON',0,4.9,.1,5.36,.36,wheat);
  }else mass(ring,-4,height,east?'#ba785b':'#a1533b');
  mass(ring,height,height+.146,slate);
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length],w=Math.hypot(a-x,b-z);
    const wall=face((x+a)/2,(z+b)/2,Math.atan2(b-z,x-a));
    if(w<.75)continue;
    wall.box(0,height-.16,.11,w+.41,.32,.74,dark);
    if(w<4.9)continue;
    const start=grade((x+a)/2,(z+b)/2),n=Math.max(1,Math.round(w/4.27));
    if(east&&i!==5&&w>10){
      wall.box(0,11.02,.014,w,6.57,.21,'#ddc39c');
      wall.box(0,7.85,.22,w+.32,.27,.64,dark);
    }
    for(let j=0;j<n;j++){
      const u=((j+.5)/n-.5)*w;
      if(east&&w>10)for(let k=0;k<2;k++){
        wall.windows(u,9.2+3.24*k,.13,1.91,1.79,2,dark);
        wall.box(u,8.25+3.24*k,.22,2.16,.16,.36,wheat);
      }
      const wide=w/n-.59;
      if(east||west)wall.windows(u,6.06,.09,wide,1.81,3,dark);
      if((west&&[0,21,23,24].includes(i))||(east&&[4,5].includes(i))||(!east&&!west&&[3,5].includes(i)))continue;
      wall.windows(u,start+1.65,.11,wide,2.29,3,iron);
      wall.box(u,start+2.23,.34,wide,.06,.067,iron);
    }
  }
  function door(x,z,a,name,tint,w){
    const shop=face(x,z,a),y=grade(x,z);
    shop.doors(0,y,.18,2,dark);
    for(const s of [-1,1]){
      shop.windows(s*(w/4+.55),y+1.75,.12,w/2-1.33,2.68,2,dark);
      shop.box(s*(w/2-.09),y+1.54,.36,.13,3.49,.16,dark);
    }
    shop.box(0,y+3.65,.71,w,.113,1.54,tint,.24);
    shop.box(0,y+3.21,1.45,w,.63,.086,tint);
    shop.sign(name,0,y+3.21,1.513,w-.16,.36,white);
  }
  if(east){
    door(3.91,2.816,Math.PI,'CAT TALES CAT CAFE',red,5.41);
    const corner=face(1.1,7,-half);
    corner.windows(0,1.95,.072,7.75,2.91,4,dark);
    corner.box(0,3.49,.397,7.77,.63,.79,red);
    corner.sign('CAT TALES',0,3.48,.803,4.61,.36,white);
    for(let i=0;i<=6;i++)corner.box(-3.85+i*1.28,1.87,.32,.1,3.05,.09,iron);
    const sign=face(.53,9,Math.PI);
    sign.box(0,4.25,0,1.17,1.61,.14,iron);
    sign.sign('431',0,4.56,.09,.92,.4,wheat);
    sign.sign('COURTYARD',0,3.98,.09,1.01,.19,wheat);
  }else if(west){
    for(const [u,v,w] of [[-16.35,2.67,8.95],[-26.32,8.55,9.6]]){
      const g=face(u,v,Math.PI);
      g.windows(0,2.19,.12,w-.73,2.62,5,dark);
      g.box(0,3.81,.62,w+.12,.26,1.52,dark,.18);
      g.box(0,3.44,1.32,w,.45,.16,awning);
    }
    const westSide=face(-32.5,28.5,-half);
    westSide.box(0,4.26,.15,3.44,.52,.29,iron);
    westSide.sign('THE COURTYARD',0,4.26,.31,3.28,.306,wheat);
    const patio=face(-14.72,33.38);
    for(const s of [-1,1])patio.windows(s*3.6,2.53,.21,4.26,2.24,3,dark);
    patio.doors(0,1.02,.18,2,iron);
    patio.box(0,4.5,.51,12.53,.28,1.18,awning,.14);
    patio.sign('THE COURTYARD',0,5.107,.13,7.56,.54,wheat);
    for(let k=0;k<4;k++){
      const roof=face(-16.48,10.61);
      roof.box(0,8.59,-(k+1)*1.36,14.49,.21,1.51,'#5e6369',.17);
    }
  }else{
    door(-23.42,50.84,Math.PI,'VIMALA’S CURRYBLOSSOM',awning,10.6);
    door(-11.3,48.09,Math.PI,'YOGA',dark,7.5);
    for(const [i,[x,z]] of tables.entries()){
      const y=grade(x,z);
      add(new T.CylinderGeometry(.65,.65,.056,14),x,y+.81,z,'#694936');
      add(new T.CylinderGeometry(.07,.11,.8,7),x,y+.4,z,iron);
      for(const s of [-1,1]){
        box(x+s*.841,y+.48,z,.51,.081,.53,iron);
        box(x+s*1.037,y+.766,z,.074,.53,.52,awning);
        for(const b of [-1,1])box(x+s*.9,y+.247,z+.17*b,.046,.52,.047,iron);
      }
      if(!(i%2)){
        box(x,y+1.4,z,.052,2.86,.052,iron);
        add(new T.CylinderGeometry(.116,1.56,.59,8),x,y+2.6,z,awning);
      }
    }
  }
  return finish();
}

export const courtyardLandmarks={w44343948:model,w685722687:model,w685722686:model};
