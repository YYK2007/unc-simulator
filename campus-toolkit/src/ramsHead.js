// Rams Head sits over a garage. The DEM records the hillside and service
// drive underneath. Keep those heights for the drive and add the deck above.
import { frame,edge } from './sitework.js';

export const rams=frame(-336.8,1383.9,-.4226);
// Table centres under the two projecting sides of the Chase canopy.
export const patioTables=[-8.14,-4.62,-.98,3.36,6.16,10.02].map(v=>[32.88,v,0])
  .concat([[36.21,14.62,Math.PI/2],[40.56,14.62,Math.PI/2]]);
const P=rams.world,H=4.25;
const brick='#9d5342',cap='#ddcab4',dark='#373834',shadow='#252b2c';
export const ramsTrees=[[-8,-11],[7,-10],[5,-27],[16,-37],[19,-46],[19,-54],[19,-60],[-20,-17],[-20,-39],[-19,-55],[-2,-61],[8,-62]].map(([u,v],i)=>[...P(u,v),0,.64+i%4*.064]);

export function paintRams(c,mask){
  c.save();c.translate(-336.8,1383.9);c.rotate(.4226);
  c.fillStyle=mask?'#fff':'#88ac57';c.fillRect(-26.6,-67.45,61.5,69);
  c.lineCap='butt';c.lineJoin='round';
  c.fillStyle=c.strokeStyle=mask?'#fff':'#bd7f64';
  function path(w,...pts){
    c.lineWidth=w;c.beginPath();for(const q of pts)c.lineTo(...q);c.stroke();
  }
  c.fillRect(24.1,-6,30.1,26.18);
  c.fillRect(29,-55.8,6,48.3);
  c.beginPath();c.arc(0,-33.3,7.6,0,2*Math.PI);c.fill();
  path(5.6,[-34.7,-83.4],[-22.8,-65.5],[0,-33.3],[26.2,-4.2]);
  path(5.5,[0,-53],[0,1.6]);path(5.5,[0,-33.3],[30,-33.3]);
  path(4.4,[-24.4,1],[-24.4,-65.4],[26.3,-65.4],[26.3,.2]);
  path(4.35,[25,-65.5],[53,-65.5]);
  path(3.9,[-25.2,-4.15],[26.2,-4.15]);
  path(6.48,[32.2,19.9],[30.7,96.3]);
  path(4.5,[46.2,-65.6],[46.6,-97.7]);
  c.fillRect(31.3,-10.9,11.8,25.2);
  if(!mask){
    c.fillStyle='#c5bbaa';c.fillRect(31.5,-10.9,12.18,27.13);
    for(let i=0;i<=8;i++){
      const t=i/9;c.fillRect(29.01-1.5*t,20.35+76.1*t,6.4,.23);
    }
  }
  c.restore();
}

export function ramsHead(site){
  const {beam,post,barrier,surface,rail,land}=site;
  const block=(u,v,w,d,y,h,color)=>beam(P(u-w/2,v),P(u+w/2,v),H+y+h/2,H+y+h/2,d,h,color);
  function deck(x,z,u,v){
    surface(P((x+u)/2,z),P((x+u)/2,v),u-x,H,H,{lawn:true});
    block((x+u)/2,(z+v)/2,u-x,v-z,-.46,.44,cap);
  }
  deck(-26.6,-67.45,34.9,1.5);
  deck(24.1,1.5,54.15,20.15);
  deck(29,-64.1,45,-10.95);
  barrier(P(34.22,-10.75),P(34.22,13.52),H,H,3.95,.09);
  barrier(P(34.22,13.52),P(43.38,13.52),H,H,3.95,.09);
  for(const [u,v,yaw] of patioTables){
    const x=.73*Math.sin(yaw),z=.73*Math.cos(yaw);
    barrier(P(u-x,v-z),P(u+x,v+z),H,H,.88,.68);
  }
  function parapet(a,b,ya=H,yb=H,lights=false){
    const {at,length}=edge(a,b);
    beam(a,b,ya+.405,yb+.405,.36,1.07,brick);
    beam(a,b,ya+.985,yb+.985,.435,.119,cap);
    barrier(a,b,ya,yb,1.07,.37);
    for(let i=0;i<=length;i+=7.6){
      const t=i/length,y=ya+(yb-ya)*t;
      post(at(t),y-.016,1.02,.44,brick,'square');post(at(t),y+.972,.095,.50,cap,'square');
      if(lights&&i+2.7<length){
        const q=(i+2.67)/length,k=ya+(yb-ya)*q;
        beam(at(q-.19/length),at(q+.19/length),k+.46,k+.46,.395,.275,dark);
        beam(at(q-.146/length),at(q+.146/length),k+.45,k+.45,.404,.175,'#edbc62');
        beam(at(q-.15/length),at(q+.15/length),k+.445,k+.445,.408,.026,dark);
      }
    }
  }
  // Open bays with brick piers and horizontal spandrels are visible from the lot.
  function garage(a,b){
    const {length,at}=edge(a,b),n=Math.ceil(length/6.8);
    for(let i=0;i<n;i++){
      const l=at(i/n),r=at((i+1)/n);
      const low=Math.min(land(...l),land(...r))-.8;
      beam(l,r,(H+low)/2,(H+low)/2,.42,H-low,brick);
      barrier(l,r,low,low,H-low,.48);
      for(let j=0;j<3;j++){
        const y=H-1.72-3.04*j;
        if(y+1<low)continue;
        const m=at((i+.071)/n),p=at((i+.929)/n);
        beam(m,p,y,y,.44,1.76,shadow);
        beam(m,p,y-.81,y-.81,.53,.13,'#bca895');
        beam(l,r,y+1.19,y+1.19,.54,.2,cap);
      }
    }
  }
  garage(P(-26.58,-67.4),P(-26.58,48.68));garage(P(-26.58,48.68),P(28.84,48.68));
  garage(P(-26.58,-67.4),P(34.94,-67.4));garage(P(28.84,48.68),P(28.84,20.16));
  garage(P(29,20.16),P(54.15,20.16));
  parapet(P(-26.44,-65.7),P(-26.44,.07));
  parapet(P(-21.1,-67.32),P(27.86,-67.32));
  parapet(P(35.18,20),P(54.1,20),H,H,true);
  // South span to Morrison, west link to the stadium and northeast crossing.
  for(const [a,b,w,y,j] of [
    [P(32.2,20.06),P(30.7,96.2),6.22,H,land(...P(30.7,96.2))+.025],
    [P(-22.8,-65.45),P(-34.7,-83.4),5.64,H,land(...P(-34.7,-83.4))+.025],
    // End at the north edge of the stair landing.
    [P(46.22,-67.52),P(46.6,-97.7),4.26,4.86,land(...P(46.6,-97.7))+.025]
  ]){
    const {length,at}=edge(a,b);
    surface(a,b,w,y,j,{bridge:true,concrete:false});
    beam(a,b,y-.31,j-.31,w,.58,cap);
    for(const d of [-1,1])parapet(at(0,d*(w/2-.13)),at(1,d*(w/2-.13)),y,j,true);
    for(let i=13;i<length-5;i+=15){
      const t=i/length,p=at(t),top=y+(j-y)*t-.5,bottom=land(...p)-.7;
      if(bottom>top)continue;
      post(p,bottom,top-bottom,.93,brick,'square');
      beam(at(t,-w*.39),at(t,w*.39),top-.18,top-.18,1.2,.47,cap);
    }
  }
  // The entire width of the bridge opens onto a flat landing before the 49 steps.
  const east=P(65.4,-65.55),crown=P(48.35,-65.55);
  function stairs(a,b,y0,y1,n){
    const {at}=edge(a,b);
    surface(a,b,3.94,y0,y1,{n});
    beam(a,b,y0-.42,y1-.42,3.93,.81,brick);
    for(const k of [-1,1])rail(at(0,k*1.84),at(1,k*1.84),y0,y1);
  }
  stairs(P(27.9,-65.55),P(30.1,-65.55),H,4.86,4);
  surface(P(30.1,-65.55),crown,3.94,4.86,4.86);
  beam(P(30.1,-65.55),crown,4.49,4.49,3.94,.70,cap);
  parapet(P(30.1,-67.35),P(44.1,-67.4),4.86,4.86);
  stairs(east,crown,land(...east)+.03,4.86,49);
  // Brick parking-lobby pavilion opposite the gym.
  block(-1.4,-51.5,10,8.1,0,4.23,brick);
  block(-1.4,-51.5,10.26,8.2,.17,.29,cap);
  block(-1.4,-51.5,10.4,8.44,4.23,.24,cap);
  block(-1.4,-51.5,10,8.1,4.47,.16,'#929998');
  block(-1.4,-47.35,7.3,.28,.06,3.56,cap);
  block(-1.4,-47.2,6.83,.13,.07,3.26,'#334550');
  for(let i=-3;i<=3;i++)block(-1.4+i*1.09,-47.109,.058,.062,.07,3.28,cap);
  block(-1.4,-47.1,6.84,.08,2.69,.09,cap);
  for(const s of [-1,1]){
    barrier(P(-6.4,-51.5+s*4.1),P(3.6,-51.5+s*4.1),H,H,4.6,.16);
    barrier(P(-1.4+5*s,-55.6),P(-1.4+5*s,-47.4),H,H,4.6,.16);
    // Short stanchions and sagging ropes flanking the Chase approach.
    const z=-33.3+s*2.94;
    for(let u=8.4;u<=27;u+=3.05){
      post(P(u,z),H,.79,.041,dark);
      if(u<25)for(let i=0;i<2;i++)beam(P(u+1.525*i,z),P(u+1.525*(i+1),z),H+(i?.57:.76),H+(i?.76:.57),.02,.023,'#806e43');
    }
  }
}
