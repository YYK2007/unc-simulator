import {courtAudio} from './courtAudio.js';
import {venue} from './venue.js';
import {createMatch,tick} from './match.mjs';

export function arena(root,room,place,stadium,exit,invite,withFriends){
  const sport=place.type,football=sport==='football',ctl={sport,venue:place.b.id,dx:0,dy:0,team:0};
  let m=createMatch(sport,Date.now()),slot=0,frame,last=performance.now(),mode='',shared=false;
  root.innerHTML=`<canvas id="court" aria-label="Playing surface"></canvas>
    <div id="scoreboard"><strong></strong><div id="score"></div></div>
    <button id="audio" aria-pressed="false">Sound off</button>
    <button id="leave">Exit</button>
    <div id="pregame">
      <h2>${football?'Football':'Basketball'}</h2>
      <p>Two on two. NPCs fill open spots. ${football?'Dash past defenders or pass before contact.':'Aim at the rim. Tap to shoot or hold and release in green for extra range. Block as your opponent shoots.'}</p>
      <button id="friendsMode">Play with friends</button>
      <button id="npc">Play against NPCs</button>
      <button id="practice">Free practice</button>
    </div>
    <div id="playing" hidden>
      <div id="teams"><button id="blue">Blue</button><button id="white">White</button><button id="watch">Watch</button></div>
      <div id="marker" hidden></div>
      <div id="shotResult" hidden></div>
      <div id="meter" hidden><i></i></div>
      <div id="radar"><i></i><i></i><i></i><i></i></div>
      <button id="focus">Face goal</button>
      <div id="movePad"><i></i></div>
      <div id="plays"><button id="cheer">Cheer</button><button id="pass">Pass</button>
      <button id="shoot">${football?'Dash':'Shoot'}</button></div>
      <p id="state"></p><button id="again" hidden>Rematch</button>
      <small>WASD move · Drag to look · Q face goal · F pass · Space ${football?'dash':'shoot'}</small>
    </div>`;
  const $=id=>root.querySelector('#'+id),canvas=$('court');
  root.querySelector('strong').textContent=place.name.replace("Ram's Head Recreation Center",'Rams Head');
  const view=venue(canvas,football,stadium,place.name);
  const sound=courtAudio(football);
  $('audio').onclick=()=>{
    const on=sound.toggle();
    $('audio').textContent=on?'Sound on':'Sound off';
    $('audio').setAttribute('aria-pressed',on);
  };
  const look={angle:0,pitch:football?-.055:.042};
  const pad=$('movePad'),stick={x:0,y:0},held=new Set();
  const buttons=['blue','white','watch'];
  function face(){
    const me=m.players[slot];if(!me)return;
    const dx=(slot<2?562:38)-me.x;
    look.angle=Math.atan2(150-me.y,dx);
    look.pitch=football?-.05:Math.atan2(23,Math.max(39,Math.hypot(dx,150-me.y)));
  }
  let charging=null;
  const select=i=>{
    charging=null;
    ctl.team=i;slot=i===2?undefined:2*i;
    buttons.forEach((b,j)=>$(b).classList.toggle('on',i===j));
    face();
  };
  function start(kind){
    if(kind==='friendsMode'&&!room.code)return invite();
    shared=kind==='friendsMode';mode=kind;
    if(shared)room.ctl=ctl;
    m=createMatch(sport,Date.now());m.practice=mode==='practice';
    $('pregame').hidden=true;$('playing').hidden=false;
    $('pass').hidden=$('teams').hidden=$('cheer').hidden=m.practice;
    select(0);
    if(m.practice)root.querySelector('small').textContent='WASD move · Drag to look · Q face goal · Space '+(football?'dash':'shoot');
  }
  for(const id of ['friendsMode','npc','practice'])$(id).onclick=()=>start(id);
  buttons.forEach((name,i)=>$(name).onclick=()=>select(i));
  $('leave').onclick=exit;$('focus').onclick=face;
  $('again').onclick=()=>{if(shared)ctl.rematch=true;else{m=createMatch(sport,Date.now());face()}};
  $('cheer').onclick=()=>{if(shared)ctl.cheer=true;else {m.cheers=(m.cheers||0)+1;m.lastCheer=Date.now()}};
  $('pass').onclick=()=>ctl.act='pass';
  const defending=()=>!football&&slot!=null&&(slot>>1)!==(m.owner>>1);
  function begin(){
    if($('shoot').disabled||slot==null)return;
    if(football||defending())ctl.act=football?'shoot':'block';
    else if(slot===m.owner)charging=performance.now();
  }
  function fire(){
    if(charging==null)return;
    if(slot===m.owner)Object.assign(ctl,{act:'shoot',aim:look.angle,release:(performance.now()-charging)/1000});
    charging=null;
  }
  $('shoot').onpointerdown=e=>{$('shoot').setPointerCapture(e.pointerId);begin()};
  $('shoot').onpointerup=fire;
  $('shoot').onpointercancel=()=>charging=null;
  $('shoot').onclick=e=>{if(!e.detail&&e.pointerType!=='touch'&&!e.pointerType){begin();fire()}};

  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)};
  pad.onpointermove=e=>{
    if(!pad.hasPointerCapture(e.pointerId))return;
    const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const length=Math.max(32,Math.hypot(x,y));
    stick.x=x/length;stick.y=y/length;
    pad.firstChild.style.translate=(stick.x*32)+'px '+(stick.y*32)+'px';
  };
  pad.onlostpointercapture=()=>{stick.x=stick.y=0;pad.firstChild.style.translate='none'};
  let px,py;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);px=e.clientX;py=e.clientY};
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return;
    look.angle+=(e.clientX-px)*.006;
    look.pitch=Math.max(-.95,Math.min(1,(look.pitch-(e.clientY-py)*.005)));
    px=e.clientX;py=e.clientY;
  };
  function down(e){
    if(!mode)return;
    held.add(e.code);
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)begin()}
    if(e.code==='KeyF'&&!m.practice)ctl.act='pass';
    if(e.code==='KeyQ')face();
  }
  const up=e=>{held.delete(e.code);if(e.code==='Space')fire()};
  const release=()=>{held.clear();charging=null};
  addEventListener('keydown',down);addEventListener('keyup',up);addEventListener('blur',release);
  function run(t){
    const dt=Math.min(.07,(t-last)/1000);last=t;frame=requestAnimationFrame(run);
    if(!mode){m.until=Date.now()+90000;view.render(m,0,Date.now(),look);return}
    if(shared){
      if(!ctl.match){$('state').textContent='Joining the game…';return}
      m=ctl.match;slot=ctl.slot;
    }
    const now=Date.now()+(shared?room.offset:0),me=m.players[slot];
    const forward=held.has('KeyW')-held.has('KeyS')-stick.y,right=held.has('KeyD')-held.has('KeyA')+stick.x;
    const c=Math.cos(look.angle),s=Math.sin(look.angle);
    ctl.dx=c*forward-s*right;ctl.dy=s*forward+c*right;
    if(!shared){
      tick(m,me?{[slot]:{x:ctl.dx,y:ctl.dy,act:ctl.act,aim:ctl.aim,release:ctl.release}}:{},now,dt);ctl.act=null;
    }
    const left=Math.max(0,Math.ceil((m.until-now)/1000));
    $('score').textContent=m.practice?'Practice · '+m.score[0]+' points':'Blue '+m.score[0]+'   •   '+m.score[1]+' White　 '+left+'s　 '+(m.cheers||0)+(m.cheers===1?' cheer':' cheers');
    $('again').hidden=left>0||m.practice;
    $('state').textContent=!left&&!m.practice?(m.score[0]===m.score[1]?'Tie game':(m.score[0]>m.score[1]?'Blue':'White')+' wins!'):!me?(ctl.team===2?'In the stands':'Team full · Watching'):['Blue 1','Blue 2','White 1','White 2'][slot]+' · '+(slot===m.owner?'You have the ball':slot>>1===m.owner>>1?'Get open':football?'Tackle the runner':'Steal on contact');
    if(me&&slot===m.owner&&left&&!football){
      const distance=Math.hypot((slot<2?562:38)-me.x,150-me.y);
      const guarded=!m.practice&&m.players.some((a,i)=>(slot>>1)!==(i>>1)&&Math.hypot(a.x-me.x,a.y-me.y)<36);
      const angle=Math.atan2(150-me.y,(slot<2?562:38)-me.x)-look.angle;
      const limit=guarded?98:190;
      $('state').textContent+=m.flight?' · Shot up':distance>=limit+49?guarded?' · Guarded':' · Out of range':
        Math.cos(angle)<Math.cos(.21+11/Math.max(10,distance))?(Math.sin(angle)>0?' · Rim →':' · ← Rim'):
        distance>=limit?' · Hold for green':guarded?' · Contested':distance>145?' · Open three':' · In range';
    }
    if(slot!==m.owner||!left||m.rebound)charging=null;
    $('meter').hidden=charging===null;
    if(charging!==null)$('meter').firstChild.style.left=Math.min(100,(t-charging)/10)+'%';
    $('shotResult').hidden=!m.result||now-m.result.at>1350;
    if(!$('shotResult').hidden)$('shotResult').textContent=m.result.text;
    if(!football){
      $('shoot').textContent=defending()?'Block':charging!==null?'Release':'Shoot';
      if(defending()&&left)$('state').textContent=now<me.ready?'Recovering…':'Block a shot · Steal on contact';
    }
    if(m.rebound&&me&&left)$('state').textContent='Loose ball · Run to the rebound';
    if(football&&left&&me&&!m.practice){
      const yards=Math.max(0,Math.ceil((m.first-m.players[m.owner].x)*(m.owner<2?1:-1)/5.24));
      $('state').textContent+=yards===0?' · First down gained':' · '+['1st','2nd','3rd','4th'][m.down-1]+' & '+(m.first===38||m.first===562?'goal':yards);
    }
    $('pass').disabled=$('shoot').disabled=slot!==m.owner||!left||!!m.flight;
    if(defending())$('shoot').disabled=!left||!!m.flight||now<me.ready;
    if(m.rebound)$('pass').disabled=$('shoot').disabled=true;
    if(football)$('shoot').disabled||=now<m.lock||now<(m.dash||0);
    $('movePad').hidden=$('focus').hidden=$('shoot').hidden=!me;$('pass').hidden=!me||m.practice;
    for(const [i,dot] of Array.from($('radar').children).entries()){
      const a=m.players[i];dot.hidden=m.practice&&i!==0;
      dot.style.left=a.x/6+'%';dot.style.top=a.y/3+'%';
      dot.className=(!m.rebound&&i===m.owner?'ball ':'')+(slot===i?'me':'');
      if(slot===i)dot.style.rotate=look.angle+'rad';
    }
    sound.update(m,now,!!me&&(forward||right));
    view.render(m,slot,now,look);
    const marker=$('marker');
    marker.hidden=!me||m.practice||!left;
    if(!marker.hidden){
      const attack=(slot>>1)===(m.owner>>1);
      const who=attack?slot^1:m.owner;
      const a=m.rebound||m.players[who],angle=Math.atan2(a.y-me.y,a.x-me.x)-look.angle;
      const screen=view.project(a);
      const side=Math.sin(angle)>0?'right':'left';
      const inView=screen.z<1&&Math.abs(screen.x)<.79&&Math.abs(screen.y)<.67;
      marker.textContent=(m.rebound?'Rebound':attack?'Teammate':'Ball')+(!inView?(side==='left'?' ←':' →'):'');
      marker.style.left=(inView?50+50*screen.x:side==='left'?11:89)+'%';
      marker.style.top=(inView?50-50*screen.y:49)+'%';
    }
  }
  if(withFriends)start('friendsMode');
  run(last);
  return ()=>{cancelAnimationFrame(frame);sound.dispose();view.dispose();removeEventListener('keydown',down);removeEventListener('keyup',up);removeEventListener('blur',release);if(shared)room.ctl=null;root.replaceChildren();root.hidden=true};
}
