import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from '../look.js';
import { rng } from '../geom.js';

// Lenoir's mustard soffit, bronze heat lamps, stainless appliances and china cubbies.
// https://www.thedanieleco.com/copy-of-project-management-1
// https://img05.restaurantguru.com/ref5-Lenoir-Dining-Hall-image.jpg
// All materials and signs drawn here. The island dimensions and menu are estimates.
function finishes(random) {
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = 1536;
  const g = sheet.getContext('2d');
  function tile(id, color) {
    g.setTransform(1, 0, 0, 1, id % 4 * 384, Math.floor(id / 4) * 384);
    g.fillStyle = color;
    g.fillRect(0, 0, 384, 384);
  }
  tile(0, '#fff');
  tile(1, '#e7dcc3');
  for (let j = 0; j < 11500; j++) {
    g.fillStyle = j % 4 ? '#78665032' : '#fff6dc8a';
    g.fillRect(random() * 382, random() * 382, random() * 2.5, 1.9);
  }
  tile(2, '#a29d92');
  const steel = g.createLinearGradient(0, 0, 110, 370);
  ['#7a746a','#d2cdbf','#ffefcb','#a39886','#d9dbd8','#817d78','#a9aaa7'].forEach((s,i) => steel.addColorStop(i / 6, s));
  g.fillStyle = steel;
  g.fillRect(0, 0, 384, 384);
  for (let j = 0; j < 350; j++) {
    g.fillStyle = '#fff3d420';
    g.fillRect(random() * 242, random() * 384, 140, 0.8);
  }
  tile(3, '#b58a5b');
  for (let j = 0; j < 600; j++) {
    g.fillStyle = j % 2 ? '#5127154f' : '#fff6c833';
    g.fillRect(random() * 180, random() * 382, 198, 2);
  }
  for (const id of [4, 5]) {
    tile(id, '#eaddc1');
    const n = id === 4 ? 7 : 44, size = 384 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.fillStyle = id === 4 ? ['#bcaa8d','#ccb998','#c3ad8d'][Math.floor(random() * 3)] :
        ['#8a765d','#d5bd8f','#72614a','#bcaf88','#cebf94'][Math.floor(random() * 5)];
      g.fillRect(i * size, j * size, size - 1.3, size - 1.3);
    }
  }
  tile(6, '#ebeae1');
  for (let j = 0; j < 9; j++) {
    g.fillStyle = '#c9c4b7';
    g.fillRect(0, j * 46, 384, 3);
  }
  g.translate(192, 192);
  g.rotate(Math.PI / 2);
  g.scale(1, 3.1);
  g.fillStyle = '#578bbc';
  g.font = '900 84px sans-serif';
  g.textAlign = 'center';
  g.fillText('C A R O L I N A', 0, 30, 314);
  tile(7, '#d7d8ce');
  for (let j = 0; j < 13; j++) {
    g.fillStyle = '#786e61';
    g.fillRect(0, j * 30, 384, 8);
    g.fillStyle = '#fff';
    g.fillRect(0, j * 30 + 8, 384, 6);
  }
  const screens = [
    ['Pizza','Pepperoni','Three cheese','Garden veggie'],
    ['Bakery','Chocolate chip','Brownies','Bagels'],
    ['Hot entrées','Roast chicken','Green beans','Mac & cheese'],
  ];
  screens.forEach(([name, ...dishes], i) => {
    tile(8 + i, '#102638');
    g.fillStyle = '#73b5de';
    g.fillRect(0, 0, 384, 111);
    g.scale(1, 1.65);
    g.font = 'bold 38px Georgia';
    g.fillStyle = '#082233';
    g.fillText(name, 192, 47);
    g.fillStyle = '#f5eedc';
    g.font = '22px sans-serif';
    dishes.forEach((dish, j) => g.fillText(dish, 192, 105 + j * 37));
  });
  tile(11, '#15212a');
  g.scale(1, 7);
  g.fillStyle = '#fff6da';
  g.font = 'bold 19px sans-serif';
  g.fillText('PLEASE TAKE ONLY 2 BAKERY ITEMS', 192, 34, 357);
  tile(12, '#dd8c30');
  const glow = g.createRadialGradient(197, 180, 0, 190, 180, 240);
  glow.addColorStop(0, '#ffc458');
  glow.addColorStop(1, '#bb6019');
  g.fillStyle = glow;
  g.fillRect(0, 0, 384, 384);
  tile(13, '#e2eff4');
  // Broken reflections of the lights across the front glass.
  const gleam = g.createLinearGradient(0,0,354,124);
  for (const [stop,a] of [[0,.55],[.21,.63],[.22,1],[.3,.83],[.32,.44],[.65,.61],[.74,.93],[.75,.56],[1,.45]])
    gleam.addColorStop(stop,'rgba(226,241,255,'+a+')');
  g.clearRect(0,0,384,384);
  g.fillStyle=gleam;g.fillRect(0,0,384,384);
  for(const y of [41,172,299]) {
    g.fillStyle='#fffee8';g.fillRect(y,y*.22+22,74,14);
  }
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function lenoirServery(scene) {
  const random = rng(44343534), map = finishes(random);
  const solid = [], lights = [], glass = [];
  const steel = '#d6d4cb', dark = '#282424', brass = '#6b3a21', ivory = '#fff7e7';
  function put(geo, x, y, z, color, tile = 0, batch = solid) {
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (tile % 4 + 0.012 + uv.getX(i) * 0.976) / 4,
        (3 - Math.floor(tile / 4) + 0.012 + uv.getY(i) * 0.976) / 4);
    }
    batch.push(paint(geo.translate(x, y, z), color));
  }
  function box(x, y, z, w, h, d, c, tile, batch) {
    put(new T.BoxGeometry(w,h,d), x,y,z,c,tile,batch);
  }
  function round(x, y, z, r, h, c, n = 12, top = r, tile = 0, batch) {
    put(new T.CylinderGeometry(top,r,h,n), x,y,z,c,tile,batch);
  }
  function face(x, y, z, w, h, tile, batch = lights) {
    put(new T.PlaneGeometry(w,h),x,y,z,'#ffffff',tile,batch);
  }

  // Dropped canopy, recessed edge lighting and fluorescent strips.
  box(0, 3.11, -2.91, 11.98, 0.4, 5.76, '#e1d7bd');
  box(0, 3.267, -2.91, 12.01, 0.114, 5.786, '#fffdf1', 0, lights);
  box(0, 3.195, -2.91, 12.026, 0.041, 5.797, ivory, 2);
  box(0, 2.951, -2.91, 12.008, 0.082, 5.789, '#c3874a');
  box(0, 2.918, -2.9, 11.96, 0.046, 5.74, ivory, 12, lights);
  for (const z of [-1.45,-2.4,-3.35,-4.3,-5.27]) {
    box(0, 2.89, z, 10.92, 0.018, 0.095, ivory, 0, lights);
  }
  for (const x of [-5.58,-4.3,-2.89,-1.4,0,1.48,2.92,4.38,5.56]) {
    round(x,2.884,-0.92,0.095,0.024,steel);
    round(x,2.87,-0.92,0.073,0.012,ivory,12,0.073,0,lights);
  }
  // Tiled service core and back kitchen.
  for (const x of [-4.17,-1.39,1.39,4.17]) box(x,1.45,-4.46,2.78,2.9,0.14,ivory,4);
  for (const x of [-4.81,-1.31,-0.42,0.47,1.36,3.72,4.61]) {
    box(x,1.12,-3.86,0.875,2.24,0.97,ivory,2);
    box(x,1.02,-3.362,0.816,1.88,0.036,dark);
    box(x,1.02,-3.331,0.784,1.82,0.04,ivory,2);
    box(x+0.32,1.18,-3.26,0.043,0.67,0.07,steel,2);
    for (const y of [0.86,1.5]) box(x+0.32,y,-3.29,0.043,0.035,0.08,steel);
    for (let i=0;i<5;i++) box(x,2.03+i*0.04,-3.36,0.73,0.014,0.04,dark);
    box(x+0.22,1.98,-3.34,0.15,0.042,0.036,'#6ac0de',0,lights);
  }
  for (const x of [-3.57,2.76]) {
    for (const dx of [-0.43,0.43]) for (const z of [-2.74,-2.06]) {
      round(x+dx,0.94,z,0.021,1.86,steel,8);
      round(x+dx,0.06,z,0.06,0.1,dark,8);
    }
    for (let j=0;j<13;j++) {
      box(x,0.19+j*0.137,-2.4,0.91,0.025,0.72,steel,2);
      if (j%3) box(x,0.22+j*0.137,-2.4,0.79,0.036,0.62,'#7e766c');
    }
  }
  // Both end returns with small mosaic tiles, stainless drawers and rail glass.
  for (const s of [-1,1]) {
    box(s*5.75,1.45,-1.23,0.49,2.9,0.54,ivory,5);
    box(s*5.67,0.45,-3.64,0.62,0.9,4.28,ivory,5);
    box(s*5.66,0.93,-3.64,0.68,0.07,4.28,ivory,1);
    box(s*5.64,1.45,-5.24,0.71,2.9,1.1,ivory,5);
    for (const z of [-5.771,-4.711]) box(s*5.99,1.45,z,0.018,2.9,0.033,ivory,2);
    box(s*5.64,0.065,-5.24,0.72,0.13,1.105,dark,2);
    box(s*5.64,2.825,-5.24,0.719,0.046,1.104,ivory,2);
    for (const z of [-2.04,-3.08,-4.12]) {
      box(s*5.97,0.49,z,0.044,0.74,0.96,ivory,2);
      box(s*5.987,0.72,z,0.024,0.034,0.46,dark);
      box(s*5.64,0.986,z,0.48,0.045,0.75,steel,2);
      box(s*5.64,1.013,z,0.42,0.017,0.68,'#514642');
    }
    for (const z of [-1.59,-3.15,-4.65]) round(s*5.93,1.29,z,0.023,0.66,steel);
    box(s*5.935,1.58,-3.12,0.035,0.04,3.09,steel);
    put(new T.PlaneGeometry(3,0.38).rotateY(s*Math.PI/2),s*5.93,1.37,-3.12,'#b6dce6',0,glass);
  }

  // Counter with a continuous stone lip. Keep the three pickup landings open.
  for (const [lo,hi] of [[-6,-3.03],[-3.01,-1.85],[-1.83,0.44],[2.09,4.47],[4.49,6]]) {
    const x = (lo+hi)/2, w = hi-lo;
    box(x,0.45,-0.688,w-0.02,0.88,0.56,'#41251e');
    box(x,0.916,-0.496,w,0.098,0.99,'#ffffff',1);
    for (const side of [-1,1]) {
      box(x+side*(w/2-0.08),0.47,-0.491,0.126,0.8,0.89,ivory,3);
      box(x+side*(w/2-0.08),0.036,-0.13,0.09,0.072,0.09,dark);
    }
    if (lo === -6 || lo === -1.83 || lo === 2.09) {
      const left = lo+0.15;
      box((left+hi-1.26)/2,0.47,-0.103,hi-1.26-left,0.78,0.083,'#a05e44');
      for(const y of [0.124,0.812]) box(hi-0.696,y,-0.244,1.13,0.102,0.36,'#8f5039');
      for (const y of [0.19,0.52]) {
        box(hi-0.696,y,-0.244,1.08,0.047,0.36,ivory,1);
        for (let k=0;k<3;k++) {
          const sx = hi-1.03+k*0.335, h = 0.186+0.07*random();
          round(sx,y+0.025+h/2,-0.209,0.143,h,'#f3f4f1',16,0.143,7);
          round(sx,y+h+0.032,-0.209,0.146,0.018,ivory,16);
        }
      }
    } else box(x,0.47,-0.103,w-0.3,0.78,0.083,'#95533c');
  }
  // Glass sneeze guards and raked top panels.
  for (const [lo,hi] of [[-5.91,-4.31],[-4.28,-2.62],[-1.72,-0.48],[2.16,3.43],[4.18,5.91]]) {
    const x = (lo+hi)/2, w = hi-lo;
    for (const side of [lo,hi]) {
      round(side,0.981,-0.145,0.064,0.032,steel);
      round(side,1.292,-0.145,0.018,0.63,steel);
      for (const y of [1.21,1.49]) box(side,y,-0.124,0.054,0.035,0.07,steel);
    }
    box(x,1.57,-0.14,w,0.024,0.029,steel);
    face(x,1.36,-0.141,w,0.42,13,glass);
    put(new T.PlaneGeometry(w,0.31).rotateX(-1.24),x,1.62,-0.288,'#e1f1ff',0,glass);
    box(x,1.67,-0.435,w,0.014,0.018,steel);
  }
  box(-2.23,1.45,-0.36,0.51,2.9,0.55,ivory);
  face(-2.23,1.45,-0.081,0.5,2.86,6);
  for (const [x,id] of [[-3.8,8],[0,9],[3.8,10]]) {
    box(x,2.72,-0.21,0.048,0.36,0.04,dark);
    box(x,2.37,-0.21,0.92,0.56,0.083,dark);
    face(x,2.37,-0.16,0.865,0.503,id);
  }

  // Bronze pull-down warming lamps. The cable coils read against the tile.
  for (const x of [-4.2,4.03]) box(x,2.865,-0.51,3.41,0.05,0.059,dark);
  for (const x of [-5.61,-4.92,-4.26,-3.39,-2.78,2.55,3.26,4.42,5.25]) {
    round(x,2.76,-0.51,0.084,0.18,dark);
    const path = Array.from({length:61},(_,i)=>new T.Vector3(0.016*Math.cos(i*1.57),-i*0.008,0.016*Math.sin(i*1.57)));
    put(new T.TubeGeometry(new T.CatmullRomCurve3(path),60,0.006,3),x,2.68,-0.51,dark);
    round(x,2.029,-0.51,0.017,0.36,dark);
    round(x,1.904,-0.51,0.055,0.1,brass);
    round(x,1.791,-0.51,0.151,0.15,'#653d31',18,0.047);
    round(x,1.733,-0.51,0.143,0.012,'#cb9356',18);
    round(x,1.712,-0.51,0.147,0.007,'#fff2ad',18,0.147,0,lights);
  }
  for (const x of [-5.54,-4.74,-3.11]) {
    box(x,0.998,-0.535,0.722,0.054,0.644,dark);
    round(x,1.045,-0.535,0.3,0.047,'#d58536',24);
    round(x,1.073,-0.535,0.274,0.015,'#b74920',24);
    round(x,1.086,-0.535,0.267,0.015,'#ffe899',24);
    for (let j=0;j<16;j++) {
      const a = j*2.4, r = 0.23*Math.sqrt(j/16);
      round(x+r*Math.cos(a),1.098,-0.535+r*Math.sin(a),0.031,0.008,
        x === -5.54 ? '#b43815' : j%3 ? '#d49736' : '#718545',7);
    }
    for (let i=0;i<4;i++) put(new T.BoxGeometry(0.005,0.004,0.554).rotateY(i*Math.PI/4),x,1.104,-0.535,'#b97236');
    box(x+0.299,1.031,-0.339,0.097,0.012,0.169,ivory,2);
    put(new T.BoxGeometry(0.029,0.027,0.19).rotateX(-0.38),x+0.299,1.067,-0.172,dark);
  }
  for (const [i,x] of [2.5,3.09,4.58,5.29,5.72].entries()) {
    box(x,0.982,-0.524,0.42,0.04,0.62,steel,2);
    box(x,1.004,-0.524,0.386,0.027,0.572,'#403937');
    for (let k=0;k<32;k++) {
      const c = ['#c77834','#537935','#ffbd3e','#8d4b24','#b64728'][i];
      put(new T.BoxGeometry(0.076,0.05+random()*0.069,0.075).rotateY(random()),
        x+(k%4-1.5)*0.08,1.04,-0.754+Math.floor(k/4)*0.065,c);
    }
  }

  // Rounded pastry case with illuminated shelves.
  box(1.26,0.375,-0.5,1.612,0.75,0.93,dark);
  box(1.26,1.189,-0.937,1.61,0.93,0.065,'#4b3830');
  box(1.26,1.65,-0.72,1.61,0.055,0.48,dark);
  box(1.26,1.64,-0.47,1.61,0.088,0.065,dark);
  face(1.26,1.64,-0.434,1.58,0.081,11);
  for (const x of [0.48,2.04]) {
    const edge = new T.CatmullRomCurve3([new T.Vector3(x,0.69,-0.035),new T.Vector3(x,1.16,-0.075),
      new T.Vector3(x,1.48,-0.223),new T.Vector3(x,1.63,-0.47)]);
    put(new T.TubeGeometry(edge,16,0.031,8),0,0,0,'#ad592e');
    put(new T.PlaneGeometry(0.61,0.79).rotateY(Math.PI/2),x,1.16,-0.592,'#d4e8ff',0,glass);
  }
  const arc = new T.PlaneGeometry(1.56,0.94,1,12);
  const pos = arc.attributes.position;
  for (let j=0;j<pos.count;j++) {
    const f = (pos.getY(j)+0.47)/0.94;
    pos.setZ(j, -0.035-0.43*Math.pow(f,3.55));
  }
  put(arc,1.26,1.16,0,'#f3faff',13,glass);
  for (const [y,z] of [[1.027,-0.048],[1.39,-0.196]]) {
    box(1.26,y,z,1.56,0.012,0.022,steel);
    for (const x of [0.511,1.26,2.009]) {
      box(x,y,z,0.065,0.051,0.029,ivory,2);
      for (const dx of [-0.019,0.019]) box(x+dx,y,z+0.016,0.007,0.007,0.006,dark);
    }
  }
  for (let level=0;level<3;level++) {
    const y=0.76+0.29*level;
    box(1.26,y,-0.54,1.56,0.041,0.711,'#39302a');
    box(1.26,y+0.017,-0.186,1.56,0.018,0.025,steel);
    box(1.26,y+0.25,-0.406,1.42,0.024,0.035,'#ffe39c',0,lights);
    for (let j=0;j<3;j++) {
      const x=0.766+j*0.49;
      box(x,y+0.042,-0.54,0.464,0.045,0.66,'#be905a',3);
      box(x,y+0.066,-0.54,0.446,0.004,0.647,'#fff1ca');
      for (let k=0;k<(level?30:12);k++) {
        if (!level) {
          put(new T.TorusGeometry(0.055,0.026,5,11).rotateX(-0.34),x+(k%2-0.5)*0.196,y+0.141,
            -0.278-Math.floor(k/2)*0.095,j===0?'#b3672f':'#e9b86f');
        } else if (j===2) {
          box(x+(k%5-2)*0.08,y+0.11,-0.31-Math.floor(k/5)*0.091,0.075,0.092+0.024*random(),0.084,
            level===1?'#743d26':'#ffdf9f');
        } else {
          const cx=x+(k%3-1)*0.139, cz=-0.267-Math.floor(k/3)*0.059;
          put(new T.CylinderGeometry(0.063,0.063,0.021,10).rotateX(1.27),cx,y+0.127,cz,
            k%3?'#e6a052':'#bc7533');
          for (let m=0;m<3;m++) box(cx+(random()-0.5)*0.07,y+0.103+random()*0.058,cz+0.018,0.013,0.011,0.015,brass);
        }
      }
    }
  }
  for (const x of [-1.39,-0.831]) {
    box(x,1.05,-0.56,0.413,0.17,0.402,ivory,3);
    round(x,1.152,-0.56,0.204,0.025,ivory);
    put(new T.TorusGeometry(0.105,0.067,9,22).rotateX(Math.PI/2),x,1.222,-0.56,'#4b2219');
  }
  scene.add(
    new T.Mesh(mergeGeometries(solid),new T.MeshLambertMaterial({vertexColors:true,map})),
    new T.Mesh(mergeGeometries(lights),new T.MeshBasicMaterial({vertexColors:true,map})),
    new T.Mesh(mergeGeometries(glass),new T.MeshBasicMaterial({
      vertexColors:true,map,transparent:true,opacity:0.15,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    })),
  );
}
