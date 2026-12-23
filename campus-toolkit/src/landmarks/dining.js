import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {ride} from '../style.js';
import { paint } from '../look.js';
import {boothPlan} from '../indoor.mjs';
import {person} from './lenoirSeating.js';
import {makeMeal} from './lenoirFood.js';
import {parts,labels} from './lenoirModel.js';
import {franklinDining} from './franklinDining.js';
import {canes} from './canes.js';
import {restaurants} from './restaurants.js';
import {cafes} from './cafes.js';
import {grills} from './grills.js';
import {quick} from './quick.js';
import {menus} from '../menu.mjs';

// Project the three views made by the outdoor game camera beyond the glass.
// The sidewalk and doors remain geometry, so they move as the player walks.
function throughGlass(scene,image,z){
  const panels=[],r=12.5,w=2*r/Math.sqrt(3);
  for(let i=-1;i<=1;i++){
    const a=i*Math.PI/3;
    const panel=new THREE.PlaneGeometry(w+.008,2*r).rotateY(Math.PI+a)
      .translate(r*Math.sin(a),1.6,z+r*Math.cos(a));
    const uv=panel.attributes.uv;
    for(let j=0;j<4;j++)uv.setXY(j,(1.5-i+(uv.getX(j)-.5)/1.05)/3,.5+(uv.getY(j)-.5)/1.05);
    panels.push(panel);
  }
  const map=new THREE.CanvasTexture(image);
  map.colorSpace=THREE.SRGBColorSpace;
  scene.add(new THREE.Mesh(mergeGeometries(panels),new THREE.MeshBasicMaterial({map,fog:false})));
}

export function restaurant(scene,p,windows) {
  const [accent,dishes,complaint]=menus.get(p.name);
  const plan=boothPlan(p.name,dishes);
  scene.background=new THREE.Color('#cae4f2');
  const sun = new THREE.DirectionalLight(0xffe3ac, 1.96);
  sun.position.set(-3, 6, 4);
  scene.add(sun, new THREE.HemisphereLight(0xfff5e1, 0xdcb5b0, 1.9));
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  const milk = '#fff8e8', gold = '#f6b33d', wood = '#a55f39', ink = '#1e3043', red = '#d64024', leaf = '#75a745';
  let shapes = [];
  function oval(x,y,z,w,h,d,color){
    shapes.push(paint(new THREE.SphereGeometry(1,16,12).scale(w,h,d).translate(x,y,z),color));
  }
  function box(x, y, z, w, h, d, color, twist = 0) {
    shapes.push(paint(new THREE.BoxGeometry(w, h, d).rotateY(twist).translate(x, y, z), color));
  }
  function disk(x, y, z, r, h, color, top = r, n = 16) {
    shapes.push(paint(new THREE.CylinderGeometry(top, r, h, n).translate(x, y, z), color));
  }
  function batch() {
    const mesh = new THREE.Mesh(mergeGeometries(shapes), material);
    scene.add(mesh);
    shapes = [];
    return mesh;
  }
  function board(x, y, z, w, h, text, fill, yaw=0) {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = Math.round(c.width * h / w);
    const pen = c.getContext('2d');
    pen.fillStyle = fill;
    pen.fillRect(0, 0, c.width, c.height);
    pen.lineWidth = 3;
    pen.strokeStyle = '#faf0d38f';
    pen.strokeRect(9, 9, c.width - 18, c.height - 18);
    pen.fillStyle = milk;
    pen.font = 'bold ' + Math.round(c.height * 0.55) + 'px Georgia';
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.fillText(text, 384, c.height * 0.52, 700);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
    sign.position.set(x, y, z);sign.rotation.y=yaw;
    scene.add(sign);
  }

  if(windows)throughGlass(scene,windows,plan.stair?13.43:7.72);
  if(plan.stair){
    shapes.push(canes(scene,plan,windows));
    box(0,-.088,15,28,.151,3.21,'#c0a589');
  }else if(plan.takeout){
    // Drive-through only. Step up to the window in an outdoor pickup scene.
    const cream='#ffeed4',yellow='#efae4a',tar='#656471';
    box(0,-.074,4,65,.143,61,tar);
    for(let i=-5;i<6;i++)box(i*2.61,.003,11.1,.068,.012,5.36,cream);
    for(const [x,z,yaw,color] of [[-7.1,2.3,1.57,'#2f5268'],[8.1,2.3,1.57,'#dbccbc'],[-4,11,0,red],[3.93,11,0,ink]]){
      const car=ride('car',color);
      car.material.dispose();car.material=material;
      car.rotation.y=yaw;car.position.set(x,0,z);scene.add(car);
    }
    for(const k of [-1,1]){
      box(18.84*k,1.22,0,1.26,2.46,43,'#435827');
      box(4.62*k,.111,6.16,.219,.221,3.6,cream);
      for(let i=-4;i<=4;i++){
        const x=k*(14+Math.cos(i)*2.56),z=i*4.6;
        disk(x,2.4,z,.29,4.8,wood,.126);
        for(let j=0;j<8;j++)oval(x+2*Math.sin(2.42*j),5.51+j%3,z+2*Math.cos(2.42*j),2.3,2.66,2.33,j%2?'#52662a':'#668842');
      }
      box(0,3,k*21,44,6,4,'#be8b6d');
      for(let j=-7;j<=7;j++)box(j*2.86,2.15,k*18.93,2.47,2.99,.16,'#556978');
    }
    // Narrow pickup window, horizontal siding and deep red-edged canopy.
    box(0,1.574,-4.237,10.64,3.148,5.897,'#918f8f');
    box(0,.544,.072,10.689,1.077,.426,'#b9babc');
    for(let j=0;j<7;j++)box(0,.041+j*.153,.292,10.67,.018,.041,'#777577');
    box(0,.113,.304,10.691,.18,.112,red);
    box(0,1.032,.377,4.97,.103,.747,'#c5c1b9');
    box(0,1.817,-1.17,4.74,1.478,.19,ink);
    box(0,1.506,-.904,2.443,.044,.39,'#e4d6ae');
    for(let j=-4;j<=4;j++){
      box(j*.241,1.648,-.93,.209,.257,.126,j%3?'#bd8448':'#e2ad6a');
      box(j*.241,1.747,-.862,.194,.037,.031,cream);
    }
    for(const s of [-1,1]){
      for(let j=0;j<12;j++)box(s*3.856,1.127+j*.153,.084,2.944,.144,.376,'#b9babc');
      box(s*1.572,1.801,.16,1.542,1.392,.127,'#405865');
      for(const x of [.752,2.344])box(s*x,1.806,.244,.071,1.496,.077,ink);
      box(s*4.929,1.384,2.215,.119,2.763,.114,red);
      disk(s*4.617,.486,2.232,.073,.961,yellow);
      box(s*4.552,.819,1.804,.066,.065,2.823,'#595357');
      box(s*4.55,.387,.451,.063,.836,.067,'#595357');
      box(s*5.313,1.302,.277,.101,2.598,.084,red);
    }
    box(0,2.516,.188,4.953,.117,.323,ink);
    box(0,2.776,-2.214,11.18,.231,9.725,'#b0b3b5');
    box(0,2.876,2.633,11.258,.143,.142,red);
    for(let j=-2;j<=2;j++)box(j*2.14,2.642,1.476,.246,.039,1.42,milk);
    for(let j=0;j<7;j++)box(0,2.958+j*.148,-.113,10.917-j*.787,.139,.289,'#b4babc');
    box(0,4.002,-.167,6.252,.132,.384,red);
    board(0,3.402,.053,4.697,.712,p.name,red);
    for(const station of plan.counters)board(station.x,2.238,.297,1.295,.292,station.name,'#a72b25');
    box(5.987,2.184,.391,.147,4.368,.152,red);
    box(5.985,3.677,.433,2.32,1.507,.132,red);
    board(5.985,3.879,.512,2.214,.832,'Sunrise',red);
    board(5.985,3.182,.512,2.214,.464,'DRIVE THRU','#973730');
    const staff=parts();
    person(staff,1,false,true);staff.finish(scene).position.set(.336,.072,-.169);
    box(-1.96,.514,7.18,.76,1.028,.74,'#283b3d');
    box(-1.96,1.117,7.18,.856,.201,.806,ink);
    board(-1.96,.77,6.799,.521,.169,'TRASH',ink,Math.PI);
    box(0,.012,7.36,1.78,.017,.106,yellow);
    box(0,.013,7.062,1.78,.017,.106,yellow);
  }else{
    booths();
  }
  function booths(){
  // Entrance aisle, two rows of booths and three walk-up counters.
  const body=/Sutton/.test(p.name)||p.name==='Waffle House'||p.name==='Epilogue'
    ?franklinDining(scene,plan,p.name):restaurants(scene,plan,p.name)||cafes(scene,plan,p.name)||
      grills(scene,plan,p.name)||quick(scene,plan,p.name);
  shapes.push(body);
  // Glass front, center doors and a short view across the sidewalk.
  for(let i=-4;i<=4;i++){
    if(plan.shack&&Math.abs(i)>3||plan.cats&&i>3)continue;
    const x=i*1.06;
    box(x,3.42,7.79,1.07,.96,.14,'#e8d7c3');
    box(x+.53,1.47,7.74,.078,2.94,.14,ink);
    box(x,2.92,7.73,1.06,.083,.14,ink);
    if(!i){
      box(0,1.18,7.66,.072,2.36,.13,ink);
      for(const sign of [-1,1])box(sign*.12,1.16,7.54,.034,.42,.052,'#ccb898');
    }
    if(Math.abs(i)<2)box(x,2.33,7.7,1.06,.083,.14,ink);
    else box(x,.35,7.69,1.06,.7,.18,accent);
  }
  board(0,2.622,7.55,.67,.241,'EXIT','#aa3733',Math.PI);
  box(0,.005,7,1.87,.026,1.324,'#403f39');
  box(0,-.081,windows?9.33:11,36,.13,windows?3.34:6.71,'#d0b89f');
  for(let i=-9;i<=9;i++)box(i*1.6,-.012,windows?9.33:10.93,.013,.009,windows?3.32:6.4,'#908174');
  if(!windows){
  box(0,-.174,16.38,60,.1,8.27,'#736e67');
  for(let j=-3;j<=3;j++){
    const x=6*j;
    box(x,3,20.35,5.93,6.37,1.63,j%2?'#9a5543':'#bc8765');
    box(x,3.42,19.34,6,.32,.52,'#e1cfb8');
    for(let i=-1;i<=1;i++){
      box(x+i*1.85,1.4,19.52,1.652,2.43,.121,'#364951');
      box(x+i*1.85,4.95,19.525,1.25,1.52,.18,'#67818a');
    }
    disk(x+.59,1.72,11.33,.149,3.5,'#593823',.092);
    for(let i=0;i<9;i++)oval(x+.59+1.38*Math.sin(i*2.41),3.84+Math.cos(i*3.24)*.621,
      11.33+1.22*Math.cos(i*2.41),1.54,1.24,1.15,i%2?'#648641':'#537133');
  }
  }
  if(plan.shack)return;
  for(const {k,j,z} of plan.tables){
    if(j===1&&!p.name.includes('Cat Tales'))continue;
    // Students and striped paper cups.
    const x = k * (3.76 + j * 0.1);
    const g=parts();
    person(g,(j*4+k+2)%12,true,false);
    const student=g.finish(scene);
    student.position.set(x,.06,z-.645);student.rotation.y=-k*.184;
    disk(x,.834,z-.145,.133,.026,milk,.161,22);
    for(let n=0;n<7;n++)oval(x+.068*Math.sin(2*n),.858,z-.145+.061*Math.cos(2*n),.029,.023,.038,[leaf,gold,red][n%3]);
    disk(x+k*.22,.903,z-.128,.038,.169,milk,.056);
    disk(x+k*.22,.922,z-.128,.046,.063,accent,.051);
  }
  }
  batch();

  // The counter shows the same single serving that comes off the line.
  for(const s of plan.counters){
    const {group,hands,grip,lap}=makeMeal(s.name,s.id);
    for(const m of [hands,grip,lap]){m.removeFromParent();m.geometry.dispose()}
    group.position.set(s.x,plan.takeout?1.087:.991,s.z+(plan.takeout?.482:.341));
    group.scale.setScalar(1.24);
    scene.add(group);
  }
  return {...plan,complaint};
}

// Dish racks occupy actual space beside the dining room exits. BOLO already
// has a sorting station by Mainstreet.
export function dishReturns(scene,returns,buffet){
  if(returns.every(s=>s.bins))return ()=>{};
  const g=parts(),text=labels(),belt=[];
  for(const {x,z,yaw,floor,bins} of returns){
    if(bins)continue;
    g.place(x,z,yaw,4*floor);
    g.box(0,.497,-.202,1.453,.981,.623,'#695144');
    g.box(0,1.016,-.175,1.511,.081,.686,'#cfccc2');
    g.box(0,1.611,-.448,1.46,1.112,.107,'#484d4d');
    g.box(0,1.433,-.381,1.27,.619,.053,'#191e1e');
    for(let j=0;j<7;j++)g.box(0,1.131+j*.076,-.357,1.19,.017,.018,'#33363a');
    if(buffet){
      g.box(0,1.066,-.097,1.35,.037,.496,'#243331');
      for(let i=-16;i<=16;i++)g.box(i*.04,1.086,-.097,.032,.007,.48,'#445452');
      for(const s of [-1,1])g.box(s*.681,1.392,-.114,.093,.67,.498,'#7f8b8e');
      for(let i=0;i<3;i++){
        const dish=parts();
        if(i===1) dish.round(0,.08,0,.043,.155,'#6d9cae',.055,16);
        else{
          dish.round(0,.015,0,.104,.027,'#e0dcd1',.15,22);
          dish.round(0,.028,0,.144,.008,'#fffaf3',.146,22);
          for(let j=-1;j<=1;j++)dish.box(.03*j,.04,0,.01,.011,.069,'#c99b4a',j*.56);
        }
        const m=dish.finish(scene);
        m.rotation.y=yaw;
        belt.push(t=>{
          const u=(t*.226+i*.48)%1.44-.72;
          const scale=Math.min(1,(.72-Math.abs(u))/.182);
          m.scale.setScalar(scale);
          m.position.set(x+u*Math.cos(yaw)-.084*Math.sin(yaw),4*floor+1.092,z-u*Math.sin(yaw)-.084*Math.cos(yaw));
        });
      }
    }else{
      for(let i=0;i<5;i++)g.round(-.526,1.064+i*.023,-.061,.132,.024,'#f1efdf',.15,18);
      for(const s of [-1,1])g.box(.352+s*.21,1.147,-.046,.017,.169,.252,'#8f9ea3');
      for(let j=0;j<4;j++)g.box(.35,1.068+j*.021,-.062,.386,.018,.258,j%2?'#428089':'#2d4b63');
    }
    text.sign('DISH RETURN',x-.385*Math.sin(yaw),floor*4+1.948,z-.385*Math.cos(yaw),1.12,.237,yaw,'#faf6ec','#244159');
  }
  g.finish(scene);text.finish(scene);
  return t=>{for(const move of belt)move(t)};
}
