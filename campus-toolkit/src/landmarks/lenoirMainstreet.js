import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from '../look.js';
import { rng } from '../geom.js';

// Carolina Dining's Mainstreet photo shows pale millwork, inset patterns, steel
// rails and a curved white soffit. The bays and equipment are interpretations.
// Names and menu selections from https://eatunc.com/locations and the CDS guide.
const shops = {
  chicken: ['#bd123b','#fff4da'],
  med: ['#393451','#cfd1dc'],
  zayka: ['#842f40','#ffbb48'],
  bandidos: ['#15594a','#ffc544'],
  bento: ['#292627','#c0d74a'],
  alpaca: ['#272728','#bad953'],
  lafarm: ['#292929','#bca583'],
  scoop: ['#83325d','#ffb5ed'],
};

// Each shop gets 1024 x 512 pixels of the same sign, menu and millwork atlas.
function graphics(g, id, name, menu) {
  const [ink, accent] = shops[id];
  const cream = '#fff9e9';
  function rect(color,x,y,w,h) {
    g.fillStyle = color;
    g.fillRect(x,y,w,h);
  }
  function label(text,color,font,x,y,w) {
    g.fillStyle = color;
    g.font = font;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text,x,y,w);
  }
  const bakery = id === 'lafarm', scoop = id === 'scoop';
  rect(bakery ? cream : ink,0,0,1024,132);
  for (const x of [35,883]) {
    if (id==='med') for (let j=0;j<3;j++) {
      const u=x+j*32;
      rect(accent,u,55,34,5);rect(accent,u,55,5,29);
      rect(accent,u,79,23,5);rect(accent,u+18,66,5,17);
    } else if (!bakery&&!scoop) {
      rect(accent,x,60,106,4);
      rect(accent,x+13,70,80,2);
    }
  }
  if (scoop) {
    rect('#f1d5dc',0,0,1024,132);
    for (let j=0;j<30;j++){
      const x=(j<15?0:832)+23+(j%5)*35,y=24+j%3*40;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+(j%2?12:-12),y+19);
      g.strokeStyle=['#bc435d','#d0909d','#ff809f'][j%3];
      g.lineWidth=7;g.stroke();
    }
    g.shadowColor = '#fb0ca1';
    g.shadowBlur = 22;
    label(name,'#eb0c95','italic bold 99px cursive',512,68,613);
    label(name,'#fff1ff','italic bold 93px cursive',512,68,607);
    g.shadowBlur = 0;
  } else if (bakery) {
    label('LA FARM',ink,'bold 84px Georgia',512,49,675);
    label('B A K E R Y',ink,'29px Georgia',512,105,386);
  } else label(name,cream,'bold 88px Arial',512,68,710);
  const digital=id==='alpaca'||id==='bento'||id==='chicken';
  rect(id==='alpaca'?'#dcf2ff':cream,0,132,1024,190);
  rect(digital?accent:ink,17,146,990,6);
  rect(digital?accent:ink,17,304,990,5);
  // Draw small dish illustrations on the digital menus in the shared atlas.
  function oval(color,x,y,w,h,turn=0){
    g.beginPath();g.ellipse(x,y,w,h,turn,0,2*Math.PI);g.fillStyle=color;g.fill();
  }
  if (digital) for (const x of [107,623]) {
    oval('#c2b7a7',x,232,86,69);oval('#fff',x,227,85,68);
    if (id==='chicken'){
      if(x<512){
        oval('#bb6523',x,254,64,18);oval('#6c9638',x,244,66,15);
        for(let j=-3;j<=3;j++)oval(j%2?'#ae5219':'#ce6e21',x+j*16,231,21,18);
        oval('#e09c3c',x,209,61,26);oval('#f8be63',x,201,49,17);
      }else for(let j=0;j<7;j++){
        const a=j*2.4;
        oval(j%2?'#c3681f':'#ec9b35',x+41*Math.sin(a),226+28*Math.cos(a),24,16,a);
      }
    }else if (id==='bento' && x>512){
      oval('#d99b43',x,227,73,59);
      for(let j=0;j<6;j++){
        oval('#ffe892',x-24+j*11,228,12,42,.4);
        oval('#c58527',x-24+j*11,228,8,35,.4);
      }
      oval('#fff8db',x+36,208,22,24);oval('#edab24',x+36,208,12,14);
      for(let j=0;j<5;j++)oval('#69883d',x-46+j*9,215+j*7,6,7);
    }else if (id==='bento'){
      for(let j=0;j<6;j++){
        const u=x+(j%3-1)*39,v=209+Math.floor(j/3)*37;
        oval('#243527',u,v,20,18);oval('#fff9d9',u,v-2,15,12);
        oval(j%2?'#e07443':'#93b74a',u,v-2,9,8);
      }
    }else{
      for(let j=0;j<43;j++){
        const a=j*2.4,r=Math.sqrt(j)*8;
        oval(['#89a239','#d84825','#d8ad58','#5d8a35'][j%4],x+r*Math.sin(a),224+r*.76*Math.cos(a),13,11,a);
      }
      if(x<512)for(let j=-1;j<=1;j++)oval('#a04d1e',x+j*24,226,33,15,-1);
    }
  }
  menu.forEach((text,i) => {
    const slot=id==='chicken'?[0,2,1,3][i]:i;
    const x = (slot%2 ? 762 : 262)+(digital?84:0);
    const y = (menu.length > 3 || (menu.length === 3 && !(slot%2))) ? (slot<2 ? 194 : 256) : 225;
    label(text, ink,'bold 39px Arial',x,y,digital?282:449);
  });
  rect(ink,0,322,1024,190);
  if (id==='alpaca') {
    rect(accent,0,322,164,190);
    label(name,cream,'bold 94px Arial',540,414,580);
    return;
  }
  if (id==='bento') {
    rect(cream,0,322,1024,190);
    rect(accent,453,322,118,190);
    label('bento',ink,'bold 34px Arial',512,415,100);
    return;
  }
  if (bakery || scoop) rect(cream,0,322,1024,190);
  g.save();
  g.beginPath();
  g.rect(0,322,1024,190);
  g.clip();
  g.strokeStyle = accent;
  g.lineWidth = 3;
  g.globalAlpha = .69;
  for (let i=-1;i<14;i++) {
    const x=i*80;
    for (let y=337; y<510; y+=80) {
      g.beginPath();
      if (bakery) {
        for (let n=0;n<16;n++) {
          const r = n%2 ? 19 : 39;
          g.lineTo(x+r*Math.cos(n*Math.PI/8),y+r*Math.sin(n*Math.PI/8));
        }
        g.fillStyle = '#34363a';
        g.fill();
      } else if (scoop) {
        g.strokeStyle = i%2 ? '#dc3860' : '#ff88ae';
        g.lineWidth = 9;
        g.lineCap = 'round';
        g.moveTo(x-15,y+24);
        g.lineTo(x+15,y-24);
      } else if (id === 'zayka') {
        for (let n=0;n<3;n++) {
          g.moveTo(x+12+n*8,y);
          g.arc(x,y,12+n*8,0,Math.PI*2);
        }
      } else if (id === 'med') {
        g.rect(x-30,y-30,60,60);
        g.rect(x-15,y-15,30,30);
      } else if (id === 'chicken') {
        g.moveTo(x-80,y+80);
        g.lineTo(x,y);
      } else {
        g.moveTo(x-39,y);
        g.lineTo(x,y+39);
        g.lineTo(x+39,y);
        g.lineTo(x,y-39);
        g.closePath();
      }
      if (!bakery) g.stroke();
    }
  }
  g.restore();
}

// Local +z faces customers. Centre of the pass stays clear for the interactive meal.
export function lenoirMainstreet(scene, counters) {
  const atlas = document.createElement('canvas');
  atlas.width = atlas.height = 2048;
  const g = atlas.getContext('2d'), random = rng(44343534);
  const solid = [], steel = [], glass = [], signs = [], lights = [];
  const chrome = 0xbac4c4, dark = 0x292727, oak = 0xcc9d68, stone = 0xf5ebd8;
  counters.forEach(({id,name,x,z,yaw,menu}, i) => {
    const [ink] = shops[id];
    const u = i%2*1024, v = Math.floor(i/2)*512;
    g.setTransform(1,0,0,1,u,v);
    graphics(g,id,name,menu);
    const transform = new T.Matrix4().makeRotationY(yaw).setPosition(x,0,z);
    function part(geo,px,py,pz,color,group=solid) {
      if (!geo.index) geo.setIndex(Array.from({length:geo.attributes.position.count},(_,n)=>n));
      paint(geo,color);
      geo.translate(px,py,pz).applyMatrix4(transform);
      group.push(geo);
    }
    function box(px,py,pz,w,h,d,color,group) {
      part(new T.BoxGeometry(w,h,d),px,py,pz,color,group);
    }
    function tin(px,py,pz,r,h,color,base=r,group) {
      part(new T.CylinderGeometry(r,base,h,10),px,py,pz,color,group);
    }
    function oval(px,py,pz,rx,ry,rz,color) {
      part(new T.SphereGeometry(1,8,5).scale(rx,ry,rz),px,py,pz,color);
    }
    function panel(y,depth,w,h,top,bottom,px=0,left=3,right=1021) {
      const plane = new T.PlaneGeometry(w,h);
      const uv = plane.attributes.uv;
      for (let n=0;n<uv.count;n++) {
        uv.setXY(n,(u+left+(right-left)*uv.getX(n))/2048,1-(v+bottom-(bottom-top)*uv.getY(n))/2048);
      }
      signs.push(plane.translate(px,y,depth).applyMatrix4(transform));
    }
    // Rounded soffit, recessed lights, boxed fascia, suspended double menu.
    const edge = new T.Shape();
    edge.moveTo(-2.29,3.65);
    edge.lineTo(-2.29,.36);
    edge.quadraticCurveTo(-2.29,.02,-1.95,.02);
    edge.lineTo(1.95,.02);
    edge.quadraticCurveTo(2.29,.02,2.29,.36);
    edge.lineTo(2.29,3.65);
    edge.closePath();
    const cap = new T.ExtrudeGeometry(edge,{depth:.19,bevelEnabled:false,curveSegments:6});
    part(cap.rotateX(-Math.PI/2),0,3.28,0,stone);
    const heading=id==='lafarm'?2.36:id==='scoop'?2.63:id==='chicken'?3.16:3.97;
    box(0,3.006,-.15,heading+.071,.55,.24,id==='lafarm'||id==='scoop'?stone:dark);
    panel(3.006,-.024,heading,.50,4,127);
    const digital = id==='alpaca' || id==='bento'||id==='chicken';
    for (const px of [-1.5,0,1.5]) {
      tin(px,3.264,-.62,.106,.033,chrome,.106,steel);
      tin(px,3.24,-.62,.083,.02,0xfff3d5,.083,lights);
      box(id==='alpaca'&&px<0?-1.12:px,3.02,-1.8,.024,.52,.024,dark);
    }
    if (digital) {
      for (const side of [-1,1]) {
        const px = side*.85 + (id==='alpaca' ? .39 : 0);
        box(px,2.46,-1.8,1.666,.768,.105,dark);
        panel(2.46,-1.741,1.59,.70,137,315,px,side<0?3:519,side<0?504:1021);
      }
      if (id==='alpaca') {
        box(.39,2.46,-1.87,3.48,.842,.032,0x629bdc,lights);
      }
    } else {
      box(0,2.46,-1.8,4.08,.768,.105,dark);
      panel(2.46,-1.741,4.00,.70,137,315);
    }
    // Tiled backsplash, lower cabinets and a kitchen pass.
    box(0,1.64,-3.625,4.59,3.28,.13,0xa89b86);
    if (digital) {
      for(let j=0;j<6;j++) box(-1.9+j*.76,2,-3.55,.752,2.38,.05,chrome,steel);
      box(0,2.183,-3.205,4.471,.198,.727,0x888c8e,steel);
      box(0,2.073,-3.021,4.338,.039,.086,0xffefbc,lights);
      for(let j=0;j<20;j++)box(-1.919+j*.202,2.185,-2.828,.142,.047,.027,0x656565,steel);
    } else for (let row=0;row<7;row++) {
      for (let col=0;col<12;col++) {
        box(-2.09+col*.38,1.06+row*.195,-3.55,.374,.188,.04,
          row===4 && id!=='lafarm' ? ink : (random()>.5 ? 0xe0ddd4 : 0xefe7d8));
      }
    }
    if (id==='lafarm') {
      box(0,2.768,-3.55,4.56,.88,.055,stone);
      for(let j=0;j<8;j++){
        const px=-1.981+j*.566;
        box(px,2.765,-3.513,.507,.751,.03,0x88847c,steel);
        box(px,2.926,-3.487,.408,.058,.01,0xf8eeda,lights);
      }
      box(1.412,1.538,-3.124,1.088,1.147,.581,dark);
      for(const y of [1.104,1.426,1.753]){
        box(1.412,y,-2.799,1.024,.067,.105,chrome,steel);
        box(1.412,y+.242,-2.867,.986,.03,.048,0xffdb94,lights);
      }
    }
    if (id==='scoop') {
      const rail = new T.TorusGeometry(1.65,.028,6,18,1.46);
      part(rail.rotateZ(-.73).rotateX(Math.PI/2).scale(1,1,.54),-2.19,3.18,-.709,dark);
      for (let n=0;n<5;n++) {
        const t = -.675+n*.3375, px = -2.19+1.65*Math.cos(t), pz = -.709+1.65*Math.sin(t)*.54;
        tin(px,3.055,pz,.07,.244,dark,.097);
        tin(px,2.928,pz,.08,.021,0xffedbe,.08,lights);
      }
      for (let j=0;j<7;j++) {
        const angle = .21*j, px=.80+1.36*Math.sin(angle), pz=-2.077-1.36*Math.cos(angle);
        part(new T.BoxGeometry(.31,2.27,.052).rotateY(-angle),px,2.12,pz,0xffdce4);
        for(let k=0;k<10;k++) {
          const dash = new T.CylinderGeometry(.016,.016,.131,6);
          part(dash.rotateZ(random()*2-1).rotateY(-angle),px-.05*Math.sin(angle),1.126+.217*k,pz+.05*Math.cos(angle),
            random()>.55 ? 0xcf2449 : 0xff87a4);
        }
      }
    }
    box(0,.45,-3.15,4.56,.9,.76,dark);
    box(0,.94,-3.14,4.56,.08,.8,chrome,steel);
    for (let j=0;j<6;j++) {
      const px = j*.75-1.875;
      box(px,.488,-2.755,.733,.79,.06,0x858b88,steel);
      box(px,.79,-2.694,.31,.028,.066,chrome,steel);
    }
    box(0,1.57,-3.52,1.74,1.1,.06,dark);
    box(0,1.19,-3.19,1.86,.05,.8,chrome,steel);
    box(0,2.09,-3.18,1.86,.16,.77,chrome,steel);
    box(0,1.989,-3,1.68,.043,.13,0xffe3ab,lights);
    // Pale counter with inset patterned panels, a dark recessed kick and a stone lip.
    box(0,.07,-.43,4.41,.14,.68,dark);
    if (id==='bento') {
      box(0,.51,-.47,4.49,.78,.64,stone);
      const facade = new T.CylinderGeometry(18,18,.77,25,1,true,-.125,.25);
      part(facade,0,.51,-18.012,stone);
      panel(.50,-.009,.553,.553,328,509,0,453,571);
    } else {
      box(0,.51,-.42,4.51,.78,.77,id==='scoop'?stone:oak);
      box(0,.50,-.03,4.26,.625,.036,0x624936);
      panel(.50,-.009,4.19,.553,328,509);
      if (!digital) for (const px of [-1.05,1.05]) box(px,.5,-.007,.042,.59,.012,oak);
    }
    box(0,.929,-.43,4.56,.072,.86,stone);
    // Payment terminal, order slip, lidded takeaway cups.
    box(1.83,1,-.42,.34,.065,.27,dark);
    box(1.83,1.1,-.45,.09,.19,.08,dark);
    box(1.83,1.23,-.42,.39,.24,.066,dark);
    box(1.83,1.23,-.383,.343,.191,.01,0x233b54,lights);
    for(let j=0;j<3;j++) box(1.77,1.28-j*.048,-.376,.17-j*.03,.013,.01,0xeeedda,lights);
    box(1.935,1.222,-.376,.085,.137,.01,0x83bfba,lights);
    box(1.49,1.046,-.5,.184,.161,.214,dark);
    box(1.49,1.147,-.46,.13,.095,.008,stone);
    for(let j=0;j<4;j++) {
      const px = 1.16+j*.215, h=.24+random()*.23;
      tin(px,.98+h/2,-3.12,.086,h,stone,.072);
      tin(px,.98+h*.47,-3.12,.083,h*.36,ink,.08);
      for(let k=0;k<4;k++) tin(px,.98+h-k*.018,-3.12,.09,.007,0xd5c9b8);
    }
    if (id==='chicken') {
      // Heated pickup rack, boxed sandwiches, paper sacks and striped cups.
      for (const px of [-2.09,-.61]) box(px,1.295,-.49,.046,.66,.61,chrome,steel);
      for (let row=0;row<3;row++) {
        const y = 1+row*.205;
        box(-1.35,y,-.49,1.48,.035,.61,chrome,steel);
        for (let j=0;j<5-row;j++) {
          const px = -1.89+j*.271;
          box(px,y+.071,-.38,.245,.104,.254,ink);
          box(px,y+.136,-.38,.254,.048,.266,stone);
          box(px,y+.084,-.244,.078,.049,.018,stone);
        }
      }
      box(-1.35,1.63,-.49,1.56,.107,.61,ink);
      box(-1.35,1.565,-.29,1.4,.023,.08,0xffd392,lights);
      for (let j=0;j<3;j++) {
        const px=.55+j*.21;
        tin(px,1.076,-.32,.078,.222,0xfffcf4,.058);
        tin(px,1.078,-.32,.075,.085,ink,.067);
        tin(px,1.195,-.32,.085,.024,stone);
        box(px,1.285,-.32,.012,.18,.012,ink);
      }
      box(1.196,1.047,-.28,.168,.164,.118,ink);
      for (let j=0;j<6;j++) {
        const fry = new T.CylinderGeometry(.049,.049,.012,8);
        part(fry.rotateX(Math.PI/2).rotateZ(random()-.5),1.16+random()*.077,1.136+random()*.061,-.32+j*.015,0xe8a349);
      }
      for (let j=0;j<6;j++) {
        const px=-.68+j*.27;
        box(px,1.39,-3,.218,.352,.148,stone);
        box(px,1.554,-2.918,.224,.059,.024,0xd9c5af);
        box(px,1.36,-2.921,.22,.09,.012,ink);
      }
    } else {
      // Segmented glass over food, supported by steel uprights either side of the pass.
      for (const [px,w] of [[-1.29,1.75],[.84,.91]]) {
        box(px,1.261,-.148,w,.58,.012,0xb0e3ed,glass);
        box(px,1.553,-.424,w,.014,.565,0xb0e3ed,glass);
        for (const side of [-1,1]) {
          const end=px+side*w*.5;
          tin(end,1.268,-.151,.019,.606,chrome,.019,steel);
          box(end,1.557,-.424,.038,.036,.57,chrome,steel);
        }
        box(px,1.556,-.151,w,.03,.03,chrome,steel);
        box(px,1.539,-.416,w,.022,.044,0xfff1cc,lights);
        box(px,.995,-.49,w,.06,.63,chrome,steel);
      }
      if (id==='lafarm') {
        // Bakery rack with scored loaves and a two-tier pastry case.
        for(let j=0;j<7;j++) {
          const px = -1.99+j*.219;
          oval(px,1.48,-3.18,.09,.49,.102,0xd68a3a);
          for(let n=0;n<4;n++) oval(px,1.46+n*.091,-3.086,.064,.021,.015,0xffdc94);
        }
        box(-1.335,1.134,-3.15,1.65,.30,.47,oak);
        for(let row=0;row<2;row++) {
          const y=1.048+row*.217;
          box(-1.29,y,-.489,1.7,.023,.55,oak);
          for(let j=0;j<6;j++) {
            const px=-1.98+j*.272;
            for(let k=-2;k<=2;k++) oval(px+k*.041,y+.066,-.37-.023*k*k,.052,.058-.01*Math.abs(k),.08,k%2 ? 0xd99434 : 0xf2b94e);
          }
        }
        for(let j=0;j<3;j++) oval(.584+j*.254,1.092,-.479,.116,.068,.245,0xc7803f);
      } else if (id==='scoop') {
        const colors=[0xf7c3c0,0xb1ddbb,0x683c28,0xffecad,0xa5653e,0xe08093,0xfff1d0,0xcbaee4];
        for (let j=0;j<8;j++) {
          const px=-1.91+(j%4)*.408, pz=j<4 ? -.335 : -.641;
          tin(px,1.079,pz,.149,.11,chrome,.149,steel);
          oval(px,1.131,pz,.137,.062,.137,colors[j]);
        }
        for (let j=0;j<4;j++) {
          const px=.53+j*.21;
          tin(px,1.164,-.49,.081,.27,0xdf9848,.009);
          for (let k=0;k<6;k++) tin(px,1.296+k*.022,-.49,.088,.015,0xfbc57c);
        }
        box(.84,1.11,-.49,.89,.042,.24,chrome,steel);
      } else if (id==='bento') {
        box(-1.29,1.048,-.49,1.78,.125,.65,dark);
        box(-1.29,1.556,-.421,1.78,.055,.596,dark);
        for(const px of [-2.15,-.431]) {
          const frame = new T.TorusGeometry(.51,.025,6,12,Math.PI/2);
          part(frame.rotateY(-Math.PI/2),px,1.046,-.661,dark);
        }
        const cover = new T.CylinderGeometry(.51,.51,1.7,10,1,true,0,Math.PI/2);
        part(cover.rotateZ(Math.PI/2),-1.29,1.046,-.661,0x90bed4,glass);
        for(let j=0;j<4;j++) {
          const px=-1.918+j*.412;
          box(px,1.111,-.46,.38,.022,.47,chrome,steel);
          for(let k=0;k<9;k++) {
            const sx=px-.113+(k%3)*.113, sz=-.61+Math.floor(k/3)*.142;
            tin(sx,1.160,sz,.049,.09,0x27342b);
            tin(sx,1.207,sz,.044,.007,stone);
            tin(sx,1.213,sz,.024,.008,k%2 ? 0xf88158 : 0x81b44c);
          }
        }
        for (const px of [.62,1.05]) {
          for(let k=0;k<5;k++) tin(px,1.105+k*.053,-.47,.174,.15,dark,.092);
          tin(px,1.45,-.47,.18,.022,ink);
        }
      } else {
        // Steam table with distinct sides, serving spoons and a row of sauces.
        const dishes = {
          zayka:[0xf3e8cf,0xe39e28,0xbd5626,0xc85021,0xa53816,0xd98637],
          med:[0xd2b173,0x6a923d,0xe8d5ae,0x933821,0x986334,0x598347],
          alpaca:[0xe5b34d,0x854623,0xe9e0c3,0x91a642,0xb24a1e,0xda852d],
          bandidos:[0xf6ebd4,0x602f24,0x7da547,0xb43626,0xe79732,0x744425],
        }[id];
        dishes.forEach((color,j) => {
          const px=j<4 ? -1.927+j*.423 : .626+(j-4)*.422;
          box(px,1.051,-.489,.409,.065,.568,0x646764,steel);
          box(px,1.087,-.489,.378,.071,.54,color);
          for(let k=0;k<18;k++) {
            const piece = new T.DodecahedronGeometry(.041);
            part(piece,px+(random()-.5)*.3,1.12,-.49+(random()-.5)*.466,k%4 ? color : 0xd7b463);
          }
          oval(px,1.149,-.463,.054,.018,.076,chrome);
          part(new T.BoxGeometry(.024,.023,.29).rotateX(.65),px,1.238,-.616,chrome,steel);
        });
        for(let j=0;j<5;j++) {
          const px=1.07+j*.165;
          tin(px,1.335,-3.055,.061,.254,j%2 ? 0xcb3e22 : 0xedb63f);
          tin(px,1.487,-3.055,.012,.075,stone,.052);
        }
      }
    }
    if (id==='alpaca') {
      for(const px of [-2.118,-1.827,-1.536]){
        tin(px,2.879,-1.506,.012,.802,dark);
        tin(px,2.338,-1.506,.055,.312,0xfffcec,.059,lights);
        tin(px,2.503,-1.506,.056,.036,chrome,.056,steel);
      }
      box(-1.436,1.60,-3.18,1.50,1.24,.60,dark);
      for(let row=0;row<3;row++) {
        const y=1.202+row*.384;
        box(-1.437,y,-2.855,1.33,.252,.053,0xaa441b,lights);
        box(-1.437,y,-2.687,1.47,.034,.034,chrome,steel);
        for(let k=0;k<4;k++) oval(-1.93+k*.33,y,-2.69,.14,.136,.131,0xc26a2a);
      }
      box(-1.434,1.60,-2.53,1.49,1.24,.008,0xc6dae1,glass);
    }
  });
  const map = new T.CanvasTexture(atlas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  function batch(parts,material) {
    if (parts.length) scene.add(new T.Mesh(mergeGeometries(parts),material));
  }
  batch(solid,new T.MeshLambertMaterial({vertexColors:true}));
  batch(steel,new T.MeshPhongMaterial({vertexColors:true,specular:0x998e7c,shininess:36}));
  batch(lights,new T.MeshBasicMaterial({vertexColors:true}));
  batch(signs,new T.MeshBasicMaterial({map}));
  batch(glass,new T.MeshPhongMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.16,side:T.DoubleSide}));
}
