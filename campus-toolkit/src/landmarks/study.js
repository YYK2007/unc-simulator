import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {paint} from '../look.js';
import {studyGroup} from '../studyGroup.js';

// Set the desk just outside Davis's west-facing window strip. The exterior
// visible through the glass is the game world with the player's chosen season.
export function study(root,scene,camera,complete){
  const davis=scene.getObjectByName('landmark:w44343213');
  const room=new T.Group(),parts=[];
  room.position.copy(davis.localToWorld(new T.Vector3(-44.8,29.4,4.5)));
  room.rotation.y=davis.rotation.y+Math.PI/2;
  const put=(g,x,y,z,c)=>parts.push(paint(g.translate(x,y,z),c));
  const box=(x,y,z,w,h,d,c)=>put(new T.BoxGeometry(w,h,d),x,y,z,c);
  const oak='#b07c55',trim='#d3b38c',stone='#d9ccb4',ink='#142439',milk='#f5f0db';
  box(0,.4,-1.53,8,.8,.24,stone);
  box(0,.81,-1.51,8,.045,.36,trim);
  box(0,2.52,-1.53,8,1.25,.24,stone);
  for(let i=-3;i<=3;i++)box(i*1.22+.61,1.36,-1.53,.062,1.15,.1,ink);
  box(0,1.9,-1.53,8,.06,.13,ink);
  box(0,.715,-.65,6,.07,1.04,oak);
  box(0,.71,-.125,6,.045,.02,trim);
  for(const side of [-1,1]){
    box(side*.89,1.09,-.71,.038,.82,1.2,trim);
    box(side*.89,1.49,-.71,.048,.04,1.2,oak);
    for(let j=0;j<4;j++){
      const x=side*(.67+j*.056),h=.25+j*.032;
      box(x,.75+h/2,-.98,.055,h,.23,[ink,'#953d36',milk,'#205959'][j]);
      box(x,.802,-.862,.043,.049,.003,milk);
    }
  }
  // Coffee, notebook, pencil, keyboard and display.
  put(new T.CylinderGeometry(.054,.04,.148,32),.47,.825,-.61,milk);
  put(new T.CylinderGeometry(.052,.044,.065,32),.47,.834,-.61,'#305274');
  put(new T.CylinderGeometry(.057,.054,.015,32),.47,.903,-.61,ink);
  box(-.49,.766,-.54,.29,.03,.38,'#79b2d7');
  box(-.49,.784,-.54,.27,.01,.36,milk);
  for(let j=0;j<11;j++)box(-.49,.79,-.42-j*.025,.235,.001,.0015,'#7ba0bc');
  put(new T.CylinderGeometry(.005,.005,.19,8).rotateX(1.57).rotateY(.22),-.44,.796,-.52,'#e8a63d');
  box(0,.762,-.54,.546,.024,.315,'#aab1ba');
  for(let i=-6;i<=6;i++)for(let j=0;j<5;j++)box(i*.038,.778,-.53-.034*j,.033,.008,.028,ink);
  box(0,.778,-.46,.17,.004,.073,'#87939d');
  box(0,.936,-.696,.546,.348,.024,'#19222d');
  const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true}));
  const c=document.createElement('canvas');c.width=1024;c.height=610;
  const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const display=new T.Mesh(new T.PlaneGeometry(.52,.313),new T.MeshBasicMaterial({map}));
  display.position.set(0,.938,-.682);
  const lamp=new T.PointLight(0xffebc8,1.32,3);
  lamp.position.set(-.65,1.8,-.66);
  room.add(mesh,display,lamp,new T.HemisphereLight(0xfffcf1,0xc7d3dd,1.5));
  scene.add(room);
  root.innerHTML='<h2>Davis Library · 8</h2><div id="counter"><p aria-live="polite"></p><div class="row"><button>Keep</button><button>Correct</button></div></div>';
  const msg=root.querySelector('p'),buttons=root.querySelectorAll('button');
  const cards=[['Kenan Stadium','Keenan Stadium'],['Wilson Library','Willson Library'],['Woollen Gym','Woolen Gym'],['Morehead-Cain','Morehead-Cane'],['Lenoir Hall','Lenior Hall']];
  let i=0,errors=0,typo;
  function next(feedback){
    typo=Math.random()<.5?1:0;
    ctx.fillStyle='#f7f4e9';ctx.fillRect(0,0,c.width,c.height);
    ctx.fillStyle=ink;ctx.fillRect(0,0,c.width,112);
    ctx.textAlign='center';ctx.fillStyle=milk;ctx.font='600 42px system-ui';
    ctx.fillText('CAMPUS GUIDE     /     PROOF '+(i+1)+' OF 5',512,73);
    ctx.fillStyle=ink;ctx.font='bold 94px Georgia';ctx.fillText(cards[i][typo],512,331,930);
    ctx.font='48px system-ui';ctx.fillText('Check the spelling',512,485);
    map.needsUpdate=true;
    msg.textContent=feedback+'  “'+cards[i][typo]+'”';
  }
  buttons.forEach((button,j)=>button.onclick=()=>{
    const correct=typo===j;
    if(!correct)errors++;
    const line=correct?'Good catch. Next up.':'It’s '+cards[i][0]+'. Next up.';
    if(++i<cards.length)next(line);
    else complete((5-errors)+'/5 · '+(correct?'Proof submitted.':'Last one was '+cards[4][0]+'.')+' Someone unzipped a backpack. The floor is recovering.');
  });
  const panel=root.querySelector('#counter'),proof=Array.from(panel.children);
  const group=document.createElement('div'),switcher=document.createElement('button');
  panel.replaceChildren(group,switcher);
  switcher.className='alternative';switcher.textContent='Proofread the campus guide';
  switcher.onclick=()=>{panel.replaceChildren(...proof);next('Proofread the campus guide.')};
  studyGroup(group,complete,(heading,major,caption)=>{
    ctx.fillStyle='#f7f4e9';ctx.fillRect(0,0,c.width,c.height);
    ctx.fillStyle=ink;ctx.fillRect(0,0,c.width,112);
    ctx.textAlign='center';ctx.fillStyle=milk;ctx.font='600 42px system-ui';
    ctx.fillText(heading,512,73);
    ctx.fillStyle=ink;ctx.font='bold 90px Georgia';ctx.fillText(major,512,301,930);
    ctx.fillStyle='#395878';ctx.font='50px system-ui';ctx.fillText(caption,512,423,916);
    map.needsUpdate=true;
  });
  const eye=room.localToWorld(new T.Vector3(0,1.195,.048));
  const target=room.localToWorld(new T.Vector3(0,1.017,-.695));
  function update(){camera.position.copy(eye);camera.lookAt(target)}
  function dispose(){
    scene.remove(room);map.dispose();
    for(const m of [mesh,display]){m.geometry.dispose();m.material.dispose()}
  }
  return {update,dispose};
}
