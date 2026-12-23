// Coordinates in the Rams Head plaza frame. West doors are on the deck,
// while the opposite elevation reaches the lower drive. See research/Chase.md.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { site, brick, stone, white, iron, silver, glass } from './athleticsKit.js';
import { patioTables } from '../ramsHead.js';

const slate='#545b62', trim='#e2d6c7', metal='#58656b', deck=4.25;

function gable(f,y,width,rise,depth) {
  const half=width/2, outline=new THREE.Shape();
  outline.moveTo(-half,0);outline.lineTo(0,rise);outline.lineTo(half,0);outline.closePath();
  f.add(new THREE.ExtrudeGeometry(outline,{depth,bevelEnabled:false}),0,y,-depth,brick);
  for(const s of [-1,1]){
    const angle=-s*Math.atan2(rise,half), l=Math.hypot(half,rise);
    f.add(new THREE.BoxGeometry(l+.32,.2,depth+.55).rotateZ(angle),s*half/2,y+rise*.5,-depth/2,slate);
    f.add(new THREE.BoxGeometry(l+.31,.18,.13).rotateZ(angle),s*half/2,y+rise*.5-.096,.29,trim);
  }
}

function opening(f,x,y,w,h,panes=3) {
  f.windows(x,y,.065,w,h,panes,trim);
  f.box(x,y-h/2-.096,.119,w+.37,.14,.33,stone);
  f.box(x,y+h/2+.102,.119,w+.36,.14,.32,trim);
  for(const v of [-.17,.17])f.box(x,y+h*v,.266,w,.049,.067,trim);
}

function courtyard(m){
  const f=m.face(33.45,-33.3,-Math.PI/2);
  f.box(.3,-1.45,-6.78,44.46,21.58,13.56,brick);
  f.box(.3,.68,-.18,44.55,.37,.74,stone);
  f.box(.3,9.01,-.19,44.55,.67,.73,trim);
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const x=s*(6.02+j*3.47);
      if(j%2===0)f.box(x,2.1,.024,3.44,2.72,.105,stone);
      opening(f,x,2.13,1.67,2.25);
      f.box(x,5.21,.066,.82,.82,.13,stone);
      opening(f,x,6.43,.66,1.98,1);
    }
  }
  // The two-storey entry projects four metres from the flanking sash windows.
  const port=m.face(29.45,-33.3,-Math.PI/2);
  for(const s of [-1,1]){
    port.box(s*3.05,3.97,-2,1.74,11.18,4.025,brick);
    port.box(s*3.05,.67,-1.99,1.85,.36,4.23,stone);
    port.box(s*2.16,3.97,-1.92,.27,8.06,3.96,trim);
    port.box(s*2.96,3.55,.11,.25,.58,.27,iron);
    port.box(s*2.96,3.55,.265,.19,.39,.1,'#ffdf97');
    const side=m.face(31.47,-33.3+s*3.92,s===1?0:Math.PI);
    opening(side,0,6.46,.7,2.07,1);
  }
  const arch=new THREE.Shape();
  arch.moveTo(-2.21,7.18);arch.quadraticCurveTo(0,8.28,2.21,7.18);
  arch.lineTo(2.21,9.56);arch.lineTo(-2.21,9.56);arch.closePath();
  port.add(new THREE.ExtrudeGeometry(arch,{depth:4.09,bevelEnabled:false}),0,0,-4.04,brick);
  port.box(0,8.95,.083,6.76,.79,.19,trim);
  port.sign('CHASE DINING HALL',0,8.94,.2,6.31,.64,'#594635');
  gable(port,9.55,7.85,2.44,11.72);
  port.box(0,-.61,-1.9,7.9,1.36,4.38,stone);
  f.box(0,3.78,.12,4.24,7.34,.36,stone);
  f.doors(0,.08,.35,4,white);
  f.windows(0,5.55,.35,3.81,3.07,5,trim);
  f.box(0,5.55,.57,3.82,.06,.09,trim);
  f.box(0,3.68,.42,4.09,.54,.47,'#a39687');
  f.sign('CHASE HALL',0,3.69,.69,2.62,.46,iron);
  for(const s of [-1,1]){
    const wing=m.face(40.22,s>0?-10.78:-55.2,s>0?0:Math.PI);
    if(s>0)gable(wing,9.33,13.56,3.05,44.5);
    for(const x of [-4.21,4.21])opening(wing,x,6.22,.74,2.1,1);
    for(const y of [4.68,8.07])wing.box(0,y,.04,3.98,.16,.19,trim);
    for(const x of [-1.92,1.92])wing.box(x,6.4,.04,.16,3.42,.19,trim);
    if(s>0){
      wing.box(0,1.97,.042,13.38,2.97,.146,stone);
      for(const [x,w,n] of [[-5.35,.82,1],[-1.61,1.91,2],[3.61,2.14,2]])
        opening(wing,x,2.02,w,2.13,n);
      wing.box(0,3.83,.14,13.56,.181,.43,trim);
    }
  }
}

function drive(m,grade){
  // Three stepped cross gables face the lower street. Wide openings lie
  // between the brick piers, with the upper dining rooms above the deck edge.
  const east=m.face(70.07,-15,Math.PI/2);
  east.box(5.23,-2.74,-11.64,68.8,20.73,23.26,brick);
  east.box(5.23,7.54,-11,68.44,.38,22.7,stone);
  east.box(5.23,7.84,-11,68.83,.23,23.06,slate);
  east.box(5.25,9.07,-6.17,68.51,.17,12.61,slate,.2);
  east.box(5.25,9.07,-18.44,68.51,.17,12.61,slate,-.2);
  for(const v of [-49.42,-15,19.1]){
    const t=m.face(72.36,v,Math.PI/2), base=grade(72.36,v);
    t.box(0,-2.15,-3.58,10.21,20.33,7.16,brick);
    gable(t,8,10.23,2.94,16.1);
    t.box(0,1.63,.04,5.41,3.38,.13,stone);
    opening(t,0,4.74,4.53,2.88,6);
    opening(t,0,8.03,2.14,1.87,3);
    t.box(0,-2.15,.06,5.41,4.13,.17,stone);
    t.box(0,-4.34,.06,5.68,.25,.35,trim);
    t.windows(0,base+3.31,.09,5.24,1.03,6);
    t.doors(0,base,.11,4,white);
    for(const s of [-1,1]){
      t.box(s*3.77,-1.06,.04,.62,2.93,.14,stone);
      const side=m.face(71.24,v+s*5.11,s>0?0:Math.PI);
      opening(side,0,4.65,1,2.8,2);
    }
  }
  for(const v of [-32,2]){
    const bay=m.face(70.08,v,Math.PI/2);
    bay.box(0,2.79,.04,23.86,.39,.49,stone);
    for(let i=-2;i<=2;i++){
      const x=i*4.52;
      opening(bay,x,4.93,3.59,2.24,5);
      bay.box(x,-1.17,.04,3.64,5.86,.16,stone);
      bay.windows(x,-.74,.15,2.5,4.53,3);
      bay.box(x,-5.26,.04,3.6,.64,.29,trim);
      bay.box(x,-7.63,.05,3.54,3.74,.18,'#292c2e');
      for(const y of [-8.47,-7.59,-6.71])bay.box(x,y,.18,3.53,.093,.14,silver);
    }
  }
  // Service drive passes beneath the northern wing.
  m.box(51.73,2.9,-59.39,32,12.9,8.51,brick);
  m.box(51.73,9.44,-59.39,32.65,.28,9.07,slate);
  const north=m.face(51.73,-63.65,Math.PI);
  for(let i=-3;i<=3;i++)opening(north,i*4.16,5.98,2.3,2.66);
  for(const u of [36.4,44.02,51.68,59.38,67.05])m.box(u,-7.19,-62.7,1.4,8.17,1.97,brick);
  m.box(63.2,-3.43,18.92,18,17.07,10,brick);
  const south=m.face(63.2,23.93,0);
  for(const x of [-5.2,0,5.2])opening(south,x,2.44,2.76,2.53,4);
  m.box(63.2,5.27,18.85,18.27,.33,10.73,slate);
  // Small lobby and inset cash machine at the end of the deck.
  const lobby=m.face(54.15,17.06,-Math.PI/2);
  lobby.box(0,1.81,.04,5.84,3.61,.19,stone);
  lobby.doors(-.22,.04,.141,2,trim);
  lobby.windows(-2.15,1.62,.139,1.12,2.53,2,trim);
  lobby.box(1.83,1.53,.136,1.46,2.78,.26,trim);
  lobby.box(1.83,1.599,.263,1.067,1.93,.142,'#862f2a');
  lobby.box(1.83,1.39,.396,.81,1.182,.342,'#656358');
  lobby.box(1.83,1.54,.575,.52,.38,.041,'#213649');
  lobby.box(1.83,1.083,.594,.62,.09,.352,iron);
  lobby.sign('ATM',1.83,2.273,.344,.731,.243,'#fff9dc');
  lobby.box(0,3.43,.386,5.86,.169,.986,trim);
  for(const x of [-2.16,-.22,1.83])lobby.box(x,3.32,.498,.27,.043,.205,'#ffeab2');
  lobby.box(1.84,5.46,.208,10.7,.233,.64,trim);
  lobby.box(1.84,6.11,-2.63,10.74,.159,6.46,slate,.252);
  for(let i=0;i<19;i++)lobby.box(-3.31+i*.57,6.203,-2.63,.042,.066,6.47,metal,.252);
}

// Dark metal two-tops on the light paving just outside the glass.
function terrace(m){
  const black='#323a39',edge='#57615b';
  for(const [u,v,yaw] of patioTables){
    const {box,add}=m.face(u,v,yaw);
    add(new THREE.CylinderGeometry(.052,.079,.717,8),0,.379,0,black);
    add(new THREE.CylinderGeometry(.298,.324,.037,12),0,.032,0,black);
    add(new THREE.CylinderGeometry(.406,.405,.042,16),0,.744,0,edge);
    for(const s of [-1,1]){
      box(0,.449,s*.671,.431,.042,.428,black);
      for(const k of [-1,1]){
        box(k*.194,.23,s*.493,.033,.462,.033,black,s*.106);
        box(k*.192,.431,s*.876,.034,.86,.034,black);
        box(k*.194,.578,s*.714,.029,.037,.352,black);
      }
      for(let j=0;j<4;j++)box(0,.632+j*.074,s*.871,.412,.04,.027,edge);
    }
  }
  for(const u of [31.51,43.71])m.box(u,.018,2.62,.068,.032,26.85,iron);
  m.box(37.61,.017,16.15,12.22,.031,.085,iron);
}

function pavilion(m){
  // The narrow western extension has transparent glazing. The low-relief
  // tables, wood panelling and ceiling strips are visible through the panes.
  const {box}=m;
  box(49.12,-6.06,1.39,29.81,12.21,24.49,brick);
  box(43.51,-.08,1.41,18.95,.25,24.69,stone);
  box(50.4,1.96,1.4,14.21,4.1,24.52,brick);
  box(43.25,1.97,1.36,.18,3.96,24.29,'#bd8451');
  box(38.79,4.15,1.42,9.41,.42,24.44,'#b48963');
  for(let i=0;i<13;i++){
    const v=-10.63+i*2.01;
    box(34.24,2,v,.106,4,.103,silver);
    box(38.75,3.91,v,9.19,.13,.12,white);
    box(35.93,3.82,v,2.54,.051,.12,'#fff1c1');
    if(i%2===0){
      box(32.96,4.59,v,2.76,.25,.075,metal,.04);
      for(const u of [31.85,33.02])box(u,4.738,v,.08,.218,.122,silver);
    }
  }
  for(let i=0;i<=5;i++){
    const u=34.25+1.81*i;
    box(u,2,13.52,.12,4.05,.13,white);
    if(i<5)for(let j=0;j<9;j++)box(u+.91,3.03+j*.089,13.44,1.723,.046,.038,'#b1a98a');
  }
  for(let j=0;j<16;j++)box(42.997,1.95,-9.78+j*1.477,.052,3.907,.028,'#7f5b39');
  for(let j=0;j<29;j++)box(34.55+j*.289,3.879,1.38,.078,.076,24.37,'#c7a26e');
  for(let i=0;i<10;i++){
    const v=-9.52+2.38*i;
    box(35.87,.77,v,1.34,.09,1.09,white);
    box(35.87,.4,v,.096,.74,.096,iron);
    for(const s of [-1,1]){
      box(35.85,.49,v+s*.78,.55,.09,.47,metal);
      box(35.85,.77,v+s*.99,.55,.61,.08,stone);
      box(35.85,.27,v+s*.78,.07,.51,.07,iron);
    }
    box(43.07,3.39,v,.14,.27,.24,'#ffdc96');
  }
  box(34.17,4.42,1.39,.34,.91,24.56,metal);
  box(38.94,4.42,13.56,9.82,.91,.31,metal);
  box(47.31,4.28,1.42,9.27,.23,24.75,slate);
  // The long gridded skylight is visible looking down from the upper floors.
  box(42.82,4.55,1.44,16.41,.28,24.14,trim);
  box(42.25,4.74,1.44,5.25,.19,13.06,glass);
  for(let i=-2;i<=2;i++)box(42.25+1.31*i,4.86,1.44,.07,.08,13.14,silver);
  for(let i=-5;i<=5;i++)box(42.25,4.85,1.44+1.3*i,5.31,.08,.065,silver);
  for(let i=0;i<7;i++){
    const u=31.96+i*1.865;
    box(u,4.61,14.45,.08,.23,2.26,metal);
    box(u,4.746,15.42,.104,.196,.105,silver);
  }
  for(let i=0;i<=3;i++)box(37.52,4.829,13.55+i*.669,11.78,.029,.034,metal);
  for(let i=0;i<14;i++)box(32.93,4.828,-10.66+i*2.006,2.61,.023,.032,metal);
  terrace(m);
  const panes=[
    new THREE.PlaneGeometry(24.16,3.95).rotateY(-Math.PI/2).translate(34.22,2.01,1.43),
    new THREE.PlaneGeometry(9.14,3.95).translate(38.76,2.01,13.51),
    new THREE.PlaneGeometry(11.75,26.2).rotateX(-Math.PI/2).translate(37.53,4.81,2.43),
  ];
  const mesh=new THREE.Mesh(mergeGeometries(panes),
    new THREE.MeshBasicMaterial({color:'#7399ab',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true}));
  mesh.userData.noShadow=true;
  return mesh;
}

export function chase(ctx){
  const m=site(ctx,-336.8,1383.9,-.4226);
  const y0=ctx.heightAt(-336.8,1383.9);
  courtyard(m);
  drive(m,(u,v)=>m.grade(u,v)+y0-deck);
  m.add(new THREE.CylinderGeometry(10.9,15.3,3.8,4).rotateY(Math.PI/4),49.3,10.56,-28.86,slate);
  m.box(49.3,12.51,-28.86,15.37,.18,15.37,trim);
  m.box(51.76,9.56,-49.6,17.36,.76,9.51,trim);
  for(let j=-2;j<=2;j++)m.box(51.76+j*3.36,10.14,-49.6,2.32,.62,1.12,silver);
  const panes=pavilion(m), group=m.finish();
  group.position.y=deck;
  group.add(panes);
  return group;
}
