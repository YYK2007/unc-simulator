// Photo and gate references in research/Sports.md and research/SportsEntrances.md.
import { stoneLetters } from './polk.js';
import {frame} from '../sitework.js';

// OSM way 690831489 goes through the west stands. Both approaches are
// close to the same grade. The bare earth underneath drops almost 10 m.
export const stadiumFrame=frame(-483.45,1276.8,-.435);
const concourseY=9.86;
export function westConcourse({land,surface,beam,barrier}){
  const P=stadiumFrame.world,y=concourseY;
  const a=P(-109.25,-43),b=P(-109.25,43);
  surface(a,b,9.5,y,y);
  beam(a,b,y-.238,y-.238,9.5,.46,cement);
  for(const x of [-113.73,-104.77])barrier(P(x,-40.44),P(x,40.44),y-.3,y-.3,6,.39);
  for(const s of [-1,1]){
    const u=P(-109.25,s*43),v=P(-108.4,s*49);
    surface(u,v,9.44,y,land(...v)+.024);
    beam(u,v,y-.49,land(...v)-.461,9.42,.95,cement);
  }
}

const blue = '#79b4df', navy = '#203e60', cream = '#f7f1e6', glass = '#405871';
const cement = '#d2c9bb', brick = '#ab5944', charcoal = '#47505d';

function model({ THREE, paint, mergeGeometries, material }) {
  const parts = [];
  function box(x, y, z, w, h, d, color, yaw = 0, pitch = 0, roll = 0) {
    const g = new THREE.BoxGeometry(w, h, d).rotateZ(roll).rotateX(pitch).rotateY(yaw).translate(x, y, z);
    parts.push(paint(g.toNonIndexed().deleteAttribute('uv'), color));
  }
  // Face the spectator. Local +Z points out of a gate.
  function entrance(x,y,z,angle) {
    const c=Math.cos(angle), s=Math.sin(angle);
    function block(u,v,t,w,h,d,color,roll=0,pitch=0) {
      box(x+c*u+s*t,y+v,z-s*u+c*t,w,h,d,color,angle,pitch,roll);
    }
    function lettering(text,u,v,t,size,color=cream) {
      stoneLetters((a,b,f,w,h,ink,r)=>{
        // Omit the doubled centre bar in B.
        const i=Math.round((a-u)/(.94*size)+(text.length-1)/2);
        if (text[i]==='B' && b===v && Math.abs(r)===Math.PI) return;
        block(a,b,f,w,h,size*.13,ink,r);
      },color)(text,u,v,t,size);
      if(text.endsWith('X'))for(const r of [-1,1])
        block(u+(text.length-1)*size*.47,v,t,size*1.12,size*.105,size*.13,color,r*1.107);
    }
    return {block,lettering};
  }
  function panel(a, b, c, d, color) {
    const g = new THREE.BufferGeometry();
    const vertices = b[0] === c[0] && b[1] === c[1] && b[2] === c[2] ? [...a, ...c, ...d] : [...a, ...b, ...c, ...a, ...c, ...d];
    g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    g.computeVertexNormals();
    parts.push(paint(g, color));
  }
  function finish(x, y, z, yaw = 0) {
    const mesh = new THREE.Mesh(mergeGeometries(parts), material);
    mesh.position.set(x, y, z);
    mesh.rotation.y = yaw;
    return mesh;
  }
  return { box, panel, entrance, finish };
}

function smithEntry({block,lettering},letter,width) {
  const bronze='#453d39', trim='#978876', gold='#ffdfa7';
  block(0,4.84,-1.47,width,9,.82,bronze);
  // Three banks of paired glass doors between pale concrete piers.
  const bay=width/3, step=(bay-.58)/8;
  for (const side of [-1,1]) block(side*bay/2,1.13,-.91,.5,3.4,.64,cement);
  for(let j=-1;j<=1;j++) {
    const u=j*bay;
    block(u,1.18,-1.04,bay-.52,3.15,.34,'#201f23');
    block(u,1.24,-.83,bay-.65,2.72,.1,glass);
    block(u,.12,-.73,bay-.6,.18,.12,bronze);
    for(let k=0;k<=8;k++) {
      const dx=u+(k-4)*step;
      block(dx,1.25,-.74,.075,2.8,.12,bronze);
      if(k%2===1)for(const sign of [-1,1])
        block(dx+sign*.105,1.16,-.63,.039,.56,.13,trim);
    }
    for(const sign of [-1,1]) {
      block(u+sign*bay*.25,7.35,-.86,.34,.28,.5,'#635950');
      block(u+sign*bay*.25,7.37,-.589,.28,.16,.06,cream);
    }
  }
  block(0,2.84,-.82,width,.16,.58,'#332e2b');
  block(0,8.87,-.93,width,.27,.5,'#292728');
  lettering('DEAN E SMITH CENTER',0,4.68,-.99,.6,gold);
  block(-1.98,4.41,-.99,.075,.075,.08,gold);
  // Blue entry pylons stand just inside the mapped edge of the recess.
  for(const side of [-1,1]) {
    const x=side*(width/2-.96);
    block(x,1.79,-.52,1.35,5.4,1,bronze);
    block(x,3.32,-.005,1.28,2.22,.065,blue);
    block(x,1.35,-.005,1.28,1.62,.07,'#464448');
    lettering(letter,x,3.62,.09,1.08);
    lettering('ENTRY',x,2.61,.05,.235);
    for(const h of [1.79,1.13]) {
      lettering(h>1.5?'LOWER':'UPPER',x,h,.04,.157);
      for(const row of [0,.09,.18])block(x,h-.18-row,.04,.66,.025,.015,cream);
    }
  }
}

export function dome(ctx) {
  const { box, panel, entrance, finish } = model(ctx);
  // The small eastern annex shifts the OSM bounding box away from the roof centre.
  const [x0, z0, , z1] = ctx.building.box;
  const outline = [[-30,-52],[30,-52],[58,-27],[58,27],[30,52],[-30,52],[-58,27],[-58,-27]];
  const crown = [[-19,-17],[19,-17],[19,-17],[19,17],[19,17],[-19,17],[-19,17],[-19,-17]];
  const sandstone = '#c7a77e', bronze = '#594e4a';
  box(61, 1, 0, 8, 17, 50, sandstone);
  box(61, 9.7, 0, 8.2, .55, 50.4, cement);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8, [x,z] = outline[i], [u,v] = outline[j];
    const len = Math.hypot(u-x, v-z), cos = (u-x)/len, sin = (v-z)/len;
    function facade(dx, y, inset, w, h, d, color) {
      box((x+u)/2 + dx*cos - inset*sin, y, (z+v)/2 + dx*sin + inset*cos,
        w, h, d, color, -Math.atan2(sin, cos));
    }
    // Deep, square-cut portals at the four bevels, dark ribbon glazing on the long sides.
    const entry = i % 2, width = entry ? len * .64 : len - 9;
    facade(0, 4, 4.5, len + 1, 26, 4, bronze);
    facade(0, 17.5, 2.4, len + .25, 6.5, 5, sandstone);
    facade(0, 20.9, 1, len + .55, .55, 3, cream);
    for (const s of [-1,1]) facade(s*(len+width)/4, 3, 1.95, (len-width)/2, 23, 4, sandstone);
    facade(0, 11.6, 2.25, width, 5.4, .65, glass);
    const panes = Math.round(width / 1.68);
    for (let k = 1; k < panes; k++) facade((k/panes-.5)*width,11.6,1.9,.09,5.4,.15,bronze);
    facade(0,11.6,1.89,width,.085,.16,bronze);
    for(let k=1;k<12;k++) facade((k/12-.5)*len,17.56,-.113,.055,6.21,.052,'#a2896e');
    if (entry) {
      const mx=(x+u)/2,mz=(z+v)/2;
      const ground=ctx.heightAt(x0+58+mx,(z0+z1)/2+mz)-ctx.building.base;
      smithEntry(entrance(mx,ground,mz,Math.atan2(sin,-cos)),'ADCB'[(i-1)/2],width);
      facade(0,(9+ground+8.8)/2,1.2,width,1.8,.23,'#3b3432');
      facade(0,ground-.24,.48,width,.58,1.31,cement);
    } else {
      facade(0, .28, 1.51, width, 17, 2.7, sandstone);
      for (let k = -3; k <= 3; k++) facade(k*width/8, 2.9, .13, .32, 11.5, .4, '#b48762');
    }
    // Eight radial sheet-metal roof planes. The diagonals taper to a point.
    const [a,b] = crown[i], [c,d] = crown[j];
    const edge = t => [x+(u-x)*t, 21, z+(v-z)*t];
    const top = t => [a+(c-a)*t, 26, b+(d-b)*t];
    for (let k = 0; k < 24; k++) {
      const t = k/24, q = (k+1)/24;
      panel(edge(t), top(t), top(q), edge(q), k%2 ? '#939398' : '#99989b');
    }
    const span = Math.hypot(a-x, b-z);
    box((x+a)/2, 23.76, (z+b)/2, .63, .6, Math.hypot(span,5), charcoal,
      Math.atan2(a-x,b-z), -Math.atan2(5,span));
  }
  // A small white pillowed cap above the dark octagon.
  const cap = (x,z) => [x*19, 26.12 + 5*(1-x*x)*(1-z*z), z*17];
  for (let x=-4; x<4; x++) for (let z=-4; z<4; z++)
    panel(cap(x/4,z/4), cap(x/4,(z+1)/4), cap((x+1)/4,(z+1)/4), cap((x+1)/4,z/4), '#fcfaf5');
  return finish(x0+58, ctx.building.base, (z0+z1)/2);
}

function kenanEntry({block,lettering},north,ground) {
  // The upper portion projects out of the concrete frame. Recess the lobby
  // behind the portal so that the stair feet meet the map's collision edge.
  const back=north?-7:-5, h=24.2-ground, dark='#373534', rail='#c0dff2';
  block(0,h,back,34,3.25,3.25,cement);
  block(0,h-.63,back+1.64,34,.09,.09,'#ac9f92');
  lettering('KENAN MEMORIAL STADIUM',0,h+.29,back+1.7,.72,dark);
  for(const side of [-1,1]) {
    block(8.35*side,h/2,back,1.18,h,2.55,cement);
    block(8.35*side,h-2,back,2.1,1.6,2.6,cement);
    block(15.35*side,h/2,back-.86,1.05,h,2.9,cement);
    for(let j=0;j<4;j++) block(side*(.4+j*4.1),h-1.58,back-3,.32,.68,8,cement);
  }

  // Central gridded window over a blue canopy and paired entry doors.
  block(0,7.3,back-2,15.9,18.8,4,'#d3d1ca');
  block(0,9.64,back+.09,15.44,5.1,.34,'#233546');
  for(let j=-4;j<=4;j++)block(j*1.66,9.64,back+.29,.088,5.1,.12,cream);
  for(let j=0;j<4;j++)block(0,7.1+j*1.69,back+.29,15.5,.085,.11,cream);
  // Bring the vestibule out to the level of the stair feet. The sampled
  // hillside rises steeply underneath the recessed, upper part of the bay.
  block(0,1,back/2-.43,9.15,5.76,-back,'#504b49');
  block(0,1.12,-.365,8.55,4.55,.2,glass);
  for(let j=-4;j<=4;j++)block(j*1.042,1,-.221,.094,4.88,.153,cement);
  for(const y of [1.15,2.74])block(0,y,-.194,8.52,.091,.163,cement);
  block(0,3.96,back/2,10,.91,-back+.25,blue);
  block(0,3.48,back/2,10.15,.11,-back+.33,cream);
  block(0,3.97,.14,9.62,.79,.09,dark);
  lettering(north?'POPE BOX':'PRESS BOX',0,3.97,.23,.49);
  // Numerals use the same solid strokes as the wall inscription.
  const sign=back+.18;
  block(0,14.36,back+.085,8.62,2.68,.17,'#4a4542');
  lettering('GATE',-1.01,14.36,sign+.068,1.15);
  for(const row of [-1,0,1])block(2.46,14.36+row*.64,sign+.09,.83,.153,.157,blue);
  block(north?2.795:2.125,14.68,sign+.09,.16,.64,.158,blue);
  block(2.125,14.04,sign+.09,.16,.64,.159,blue);
  if(!north)block(2.795,14.04,sign+.09,.16,.64,.16,blue);

  // Paired flights turn back onto the circulation deck.
  for(const side of [-1,1]) {
    const run=5.6,rise=2.96;
    for(let j=0;j<16;j++) {
      const top=(j+1)*rise/16;
      block(side*(3.9+(j+.5)*run/16),top-.14,-1.95,run/16,.28,3.7,cement);
    }
    block(6.7*side,rise/2-.32,-1.94,Math.hypot(run,rise),.39,3.74,cream,side*Math.atan2(rise,run));
    block(11.9*side,rise-.21,-1.95,4.8,.42,3.72,cream);
    for(let j=0;j<=5;j++)block(side*(3.9+run*j/5),rise*j/5+.48,-.11,.078,1.24,.081,rail);
    for(const y of [.43,.72,1.05]) {
      block(6.7*side,rise/2+y,-.1,Math.hypot(run,rise),.07,.08,rail,side*Math.atan2(rise,run));
      block(11.9*side,rise+y,-.1,4.82,.075,.082,rail);
    }
    block(14.1*side,rise+.5,-.115,.09,1.13,.092,rail);
    block(12.1*side,rise+1.48,-6.71,4.2,.58,7.18,cement,0,.48);
    block(12.1*side,1.07,-2.8,.86,4.06,.92,cement);
  }
}

function fanServices({block,lettering}) {
  block(0,.42,0,7.95,5.26,7.94,brick);
  block(0,3.24,0,8.12,.42,8.1,cement);
  block(0,3.51,0,7.86,.16,7.83,charcoal);
  for(const side of [-1,1]) {
    block(0,1.64,4*side,6.1,1.34,.18,glass);
    block(0,.97,4*side,6.46,.11,.6,cream);
    block(0,2.69,4*side,6.88,.62,1.68,'#474043');
    for(const x of [-2.97,-1.49,0,1.49,2.97])block(x,1.62,4.1*side,.11,1.35,.122,cement);
    block(3.98*side,1.73,0,.16,1.24,4.9,glass);
    block(4*side,1.14,0,.54,.09,5.02,cream);
    block(4*side,2.73,0,1.14,.57,5.25,blue);
  }
  lettering('FAN SERVICES',0,2.69,4.89,.372);
}

export function kenan(ctx) {
  const { box, panel, entrance, finish } = model(ctx);
  // Surveyed from the four corners of the OSM Chris Smith Field pitch relative to the stadium.
  const [x0,z0] = ctx.building.box, cx = x0+134.05, cz = z0+104;
  const yaw = -.435, cos = Math.cos(yaw), sin = Math.sin(yaw);
  const height = (x,z) => ctx.heightAt(cx+x*cos+z*sin, cz-x*sin+z*cos);
  let base = ctx.building.base;
  for (let x=-64; x<=64; x+=8) for (let z=-40; z<=40; z+=8) base = Math.max(base, height(x,z)+.35);
  box(0,-6,0,131,12,91,'#44856b');
  box(0,.05,0,112,.1,51,cream);
  for (let i=0; i<20; i++) box((i-9.5)*4.572,.12,0,4.572,.08,48.77,i%2 ? '#58974e' : '#659f53');
  for (let i=-10; i<=10; i++) {
    const x = i*4.572;
    box(x,.19,0,.18,.06,48.8,cream);
    for (const s of [-1,1]) box(x,.21,s*5.7,.45,.07,.7,cream);
  }
  // End-zone block lettering is made from painted quads, without font or image assets.
  const letters = { C:[7,4,4,4,7], H:[5,5,7,5,5], A:[2,5,7,5,5], P:[7,5,7,4,4],
    E:[7,4,6,4,7], L:[4,4,4,4,7], I:[7,2,2,2,7] };
  for (const s of [-1,1]) {
    box(0,.12,s*26.85,91.44,.08,.38,cream);
    for(let j=-4;j<=4;j++)box(j*9.144,.12,s*26.1,.18,.08,1.16,cream);
    box(s*50.292,.12,0,9.144,.08,48.77,blue);
    const point = (x,z) => [s*(50.292+z),.21,-s*x];
    Array.from('CHAPEL HILL').forEach((ch,i) => {
      letters[ch]?.forEach((mask,j) => {
        for (let k=0; k<3; k++) if (mask & (4>>k)) {
          const x = (i-5)*4+k-1.5, z = (j-2.5)*1.17;
          panel(point(x,z),point(x,z+1.17),point(x+1,z+1.17),point(x+1,z),cream);
        }
      });
    });
    box(s*55,1.55,0,.28,3.1,.28,'#ffcd5b');
    box(s*55,3.1,0,.2,.2,5.8,'#ffcd5b');
    for (const k of [-1,1]) box(s*55,6.4,k*2.8,.2,6.7,.2,'#ffcd5b');

    // Sweep the seating in two banks along the bowed sidelines.
    function tier(inner, outer, y, rise, rows) {
      const p = (u,v) => [s*u*(64+17*v), y+rise*v, s*(inner+(outer-inner)*v-(11+4*v)*u*u)];
      for (let i=-12; i<12; i++) {
        const a = i/12, b = (i+1)/12;
        for (let j=0; j<rows; j++) {
          const low = j/rows, high = (j+1)/rows;
          panel(p(a,low),p(a,high),p(b-.009,high),p(b-.009,low),j%2 ? '#619dce' : blue);
        }
        panel(p(b-.009,0),p(b-.009,1),p(b,1),p(b,0),cement);
        // Stadium soffit faces out towards the gate and masks the far stands.
        panel(p(b,0),p(b,1),p(a,1),p(a,0),'#736d68');
        const [x,top,z] = p(a,1), [u,,v] = p(b,1);
        const angle = Math.atan2(z-v,u-x);
        box((x+u)/2,top-.9,(z+v)/2,Math.hypot(x-u,z-v)+.15,1.9,1.6,cream,angle);
        box(x,top/2-6,z-s*2,1.2,top+12,4.8,cement,angle);
        if (y>0.5) {
          box((x+u)/2,13.9,(z+v)/2-s*8,7.6,1.2,18,cement,angle);
          box((x+u)/2,-.5,(z+v)/2-s*14,7.7,27,5,brick,angle);
          box(x,7,z,1.8,10,.5,navy,angle);
          box(x,10.4,z+s*.31,1.85,3.2,.18,blue,angle);
        }
      }
    }
    tier(43,72,.35,13.8,19);
    tier(64,89,15,14,14);
    const threshold=s<0?-103:97.1, ground=height(0,threshold)-base;
    kenanEntry(entrance(0,ground,threshold,s<0?Math.PI:0),s<0,ground);
    for (let i=-4; i<=4; i++) {
      const x = i*9, z = s*(90-.0024*x*x), angle = s*.0048*x;
      box(x,31.9,z,9.2,6.6,11,cream,angle);
      box(x,32.3,z-s*5.56,9,2.7,.22,glass,angle);
      box(x,32.8,z+s*5.56,8,1.2,.22,charcoal,angle);
      box(x,35.4,z,9.23,.52,11.6,charcoal,angle);
      if (i === -4 || i === 4) box(x,9,z+s*3,6.8,45,7.8,cement,angle);
    }
    // West football center and east Loudermilk Center with stacked spectator terraces.
    const end = s*102;
    if(s===1)box(end,7,0,29,39,81,brick);
    else {
      const floor=concourseY-base;
      // The upper stories span the concourse between the two end blocks.
      box(end,16.25,0,29,20.5,81,brick);
      box(-96,-3.95,0,17,20,81,brick);
      box(-115.25,-3.95,0,2.5,20,81,brick);
      box(-109.25,5.86,0,9.52,.32,81,cement);
      for(let j=-5;j<=5;j++){
        const z=j*7.18;
        box(-109.25,5.43,z,9.6,.55,.62,'#bcb9b1');
        box(-109.25,5.12,z,.38,.11,2.1,'#fff3ce');
        for(const side of [-1,1]){
          const x=-109.25+side*4.5;
          box(x,2.71,z,.41,5.45,.73,cement);
          box(x,3.13,z,.45,.52,.78,blue);
          if(!j&&side>0)continue;
          box(x+side*.16,2.56,z+3.59,.21,2.88,5.87,'#364053');
          for(let k=-2;k<=2;k++)box(x+side*.03,2.57,z+3.59+k*1.22,.11,3,.094,cement);
        }
      }
      const gate=entrance(-104.55,floor,2.96,-Math.PI/2);
      gate.block(0,1.51,0,4.93,3.02,.18,glass);
      for(let k=-2;k<=2;k++)gate.block(k*1.23,1.52,.15,.091,3.08,.11,cream);
      gate.block(0,1.09,.19,4.89,.082,.089,cement);
      gate.block(0,3.41,.17,5.48,.79,.3,navy);
      gate.lettering('TO THE FIELD',0,3.41,.37,.334);
    }
    box(end,26.6,0,30,.75,82,cream);
    box(end,27.16,0,29.7,.56,81.7,'#a29a94');
    for (let level=0; level<3; level++) {
      const y = 1+level*7, x = s*(66+level*7.5);
      box(x+s*11,y-6,0,22,12,70,blue);
      box(x+s*7,y+2.5,0,2,5,69,glass);
      box(x+s*6.6,y+5.2,0,6,.6,70,cream);
      for (let j=-5; j<=5; j++) {
        box(x+s*5.6,y+2.6,j*6.7,1,5.3,.55,cream);
        box(s*116.55,y+2.45,j*6.7,.3,4.6,4,glass);
      }
    }
    for (let j=-6; j<=6; j++) box(s*116.85,8.5,j*6.7,1.2,30,.95,'#c77958');
    for (const k of [-1,1]) {
      const angle = -s*k*.56;
      const center=s<0?88:92,size=s<0?20:25;
      box(s*center,1,k*49,23,25,size,brick,angle);
      box(s*center,13.7,k*49,23.2,.55,size+.3,cement,angle);
      for (let i=-2; i<=2; i++)
        box(s*(center+9.9-i*2.2),7,k*(55.25+i*3.5),.45,7,2.3,glass,angle);
    }
    box(s*92,31,0,2,10,34,navy);
    box(s*90.92,31,0,.3,8,31,blue);
    for (const k of [-1,1]) box(s*90.65,31,k*9,.35,5,7,navy);
  }
  fanServices(entrance(14.16,height(14.16,-110.2)-base,-110.2,Math.PI-.037));
  box(-128,8,0,24,40,33,brick);
  box(-128,28,0,25,1,34,cream);
  for (let j=-2; j<=2; j++) box(-140.1,9,j*6,.45,16,4,glass);
  return finish(cx,base,cz,yaw);
}
