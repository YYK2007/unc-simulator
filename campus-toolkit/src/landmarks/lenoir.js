import * as T from 'three';
import * as main from '../lenoir.mjs';
import * as agora from '../agora.mjs';
import {agoraHall} from './agoraHall.js';
import * as chase from '../chase.mjs';
import * as union from '../union.mjs';
import {chaseHall} from './chaseHall.js';
import {unionHall} from './unionHall.js';
const {foyer,checkout,approach,pickup,plusSwipe,rise}=main;
import {lenoirHall} from './lenoirHall.js';
import {hallLight} from './lenoirLight.js';
import {lunch} from './lunch.js';
import {kitchen} from './kitchen.js';
import {makeMeal,diningCard} from './lenoirFood.js';
import {extraCourse,isDrink} from '../menu.mjs';
import {character,pose} from '../style.js';
import {chairNearby,seatApproaches,doorwayAt} from '../indoor.mjs';
import {restaurant,dishReturns} from './dining.js';
import {joystick} from '../stick.js';
import {studyGroup} from '../studyGroup.js';
import {texture} from './lenoirModel.js';

const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const jokes={
  bojangles:'One bite in and my notes are seasoned too.',
  draft:'The sandwich is finished. My actual first draft is still a title.',
  pizza:'Top of Lenoir took the weekend off. My stomach has a Saturday lab.',
  bakery:'Two bakery items per visit. I visited twice.',
  waffle:'Breakfast was ready before my group project partner was.',
  fruit:'I packed this for my 8 a.m. It’s been to three lectures since then.',
  grill:'You said “save me a seat.” I saved a napkin. That felt more realistic.',
  pasta:'I told myself one serving. I was using the size of a mixing bowl.',
  bowls:'I committed to this line three lectures ago.',
  kitchen:'My roommate said “just grab me a fork.” Now I’m carrying two dinners.',
  greens:'One crouton fell off the spoon and took the rest of lunch with it.',
  plant:'We got the same thing. Why does yours look better?',
  drinks:'The ice came out first. All of it.',
  grab:'Grabbed it in four seconds. Still waiting on the “go” part.',
  soda:'Left for a minute and lost my table. Send a pin.',
  chicken:'Got in line as a first-year. They called my name at graduation.',
  scoop:'Said I’d get a little treat. They handed me a structural engineering problem.',
  bento:'Found an empty table. I’d like to thank my advisor.',
  lafarm:'It’s a long way from La Farm to Davis when you keep stopping for “just one more bite.”',
  med:'Med Deli took a minute. Picking what I wanted took the rest of the lunch break.',
  alpaca:'Picked three sides faster than I picked my major.',
  zayka:'The rice made it to class. It’s on my hoodie.',
  bandidos:'I was told we were getting lunch. Nobody mentioned sharing.'
};
const dishJokes={
  'Smothered burrito':'I tucked my burrito in more carefully than I’ve made my bed all semester.',
  'Tacos':'The first taco fell apart. The third one is legally a salad.',
  'Nachos':'“Can I have one?” He picked up the chip holding all the others together.',
  'Sampler plate':'A three-item sampler and somehow I still asked what everyone else got.',
  'Coffee':'The coffee got me to Davis. The smell of croissants got me back here.',
  'Banana':'My banana made it to the bottom of my backpack. I now own a smoothie.',
  'Burrito':'I committed to this burrito three lectures ago.',
  'Cookie':'This cookie made it exactly three steps toward the library.'
};
function dispose(group){
  const resources=new Set();
  group.traverse(o=>{
    if(o.isInstancedMesh)resources.add(o);
    if(o.geometry)resources.add(o.geometry);
    if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}
  });
  resources.forEach(item=>item.dispose());
  group.removeFromParent();
}

function courses(counters,{side,beverage}){
  const station=side&&counters[side[0]];
  return {side:station&&{id:station.id,dish:station.menu[side[1]]},beverage:beverage&&counters[beverage[0]].menu[beverage[1]]};
}
function diners(scene,room,hall,{height,counters,complaint}){
  const here=u=>u.lenoir?.hall===hall;
  const peers=new Map();
  function build(u,p,key){
    const rig=new T.Group(),body=character(u.outfit);
    const fabric=new T.MeshLambertMaterial({vertexColors:true});
    body.traverse(part=>{if(part.isMesh){part.material.dispose();part.material=fabric}});
    const tag=new T.Sprite(new T.SpriteMaterial({map:texture(128,64,g=>{
      g.fillStyle='#142b47';g.beginPath();g.roundRect(2,2,124,60,30);g.fill();
      g.fillStyle='#ccedff';g.font='bold 42px Arial';g.textAlign='center';g.fillText('P'+u.number,64,47);
    })}));
    tag.scale.set(.36,.18,1);tag.position.y=2.13;
    rig.add(body,tag);scene.add(rig);
    const counter=counters[p.counter];
    let tray;
    if(counter){
      tray=makeMeal(counter.menu[p.dish],counter.id,p.combo,u.outfit,courses(counters,p));
      tray.hands.visible=false;
      rig.add(tray.group,tray.lap);
    }
    rig.position.set(p.x,height(p.x,p.z,p.floor),p.z);
    rig.rotation.y=p.yaw;
    return {rig,body,tag,tray,key};
  }
  return (dt,camera)=>{
    for(const [num,peer] of peers)if(!room.others.some(u=>u.number===num&&here(u))){
      dispose(peer.rig);peers.delete(num);
    }
    for(const u of room.others){
      const p=u.lenoir;
      if(!here(u))continue;
      const key=[...u.outfit,p.counter,p.dish,p.combo,p.side,p.beverage].join(',');
      let peer=peers.get(u.number);
      if(peer?.key!==key){
        if(peer)dispose(peer.rig);
        peer=build(u,p,key);peers.set(u.number,peer);
      }
      const {rig,body,tag,tray}=peer;
      const moving=distance(rig.position,p)>.065;
      const t=p.seated?1:1-Math.exp(-dt*12);
      rig.position.lerp(new T.Vector3(p.x,height(p.x,p.z,p.floor),p.z),t);
      rig.rotation.y+=delta(rig.rotation.y,p.yaw)*t;
      rig.visible=Math.abs(rig.position.y+1.5-camera.position.y)>.8||distance(rig.position,camera.position)>.45;
      tag.visible=!p.seated;
      body.position.y=p.seated?-.334:0;
      const phase=performance.now()*.012;
      pose(body,moving&&!p.seated?Math.sin(phase):0,false,moving&&!p.seated?Math.cos(phase):0);
      if(p.seated)body.children[0].rotation.y=.077*Math.sin(phase*.125+u.number);
      for(const i of [1,3])body.children[i].visible=!p.seated;
      if(tray){
        for(const i of [2,4]){
          const side=i===2?-1:1;
          const angle=p.seated?.124:p.combo?.105:tray.drink?.405:.237;
          body.children[i].rotation.set(p.seated?1.18:1.06,side*angle,0,'YXZ');
          body.children[i].children[0].rotation.x=0;
        }
        tray.lap.visible=p.seated;
        tray.group.position.set(0,p.seated?(complaint?.818:p.combo?.766:.754):1.11,-.451);
        tray.pieces.forEach((piece,i)=>piece.visible=i>=p.bites);
      }
    }
  };
}

export function lenoir(root,p,record,walkIn=false,room,input,onExit,windows,gate){
  const hall=p.hall||'shop:'+p.name,isUnion=hall==='union',isChase=hall==='chase',isShop=!p.hall;
  const isAgora=hall==='agora',singleBuffet=isChase||isAgora;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.023,60);
  scene.background=new T.Color('#c5b6a5');
  scene.fog=new T.FogExp2(0xfff6ed,.011);
  const cobb=p.type==='kitchen';
  const layout=cobb?kitchen(scene,windows):isShop?restaurant(scene,p,windows):isUnion?union:isChase?chase:isAgora?agora:main;
  const {entry,levelName,counters,height,move,pathTo,inSteps,exits,returns,stair=main.stair}=layout;
  const destinations=isUnion?[...counters,...union.stops]:counters;
  const renderer=new T.WebGLRenderer();
  const canvas=renderer.domElement;
  const title=root.querySelector('h2'),panel=document.createElement('div'),guide=document.createElement('div');
  panel.id='counter';panel.className='lenoir';
  panel.innerHTML='<p aria-live="polite"></p><div></div>';
  guide.id='hallGuide';guide.innerHTML='<i>↑</i><span></span>';guide.hidden=true;
  canvas.setAttribute('aria-label',p.name+'. Drag to look. Walk with W A S D or the joystick.');
  root.append(canvas,guide,panel);
  // Use the outdoor stick while it is still under a player's thumb.
  const keys=new Set(input?.keys);
  let pad=input?.pad,stick;
  if(!pad){
    stick=document.createElement('div');
    stick.id='hallStick';stick.innerHTML='<i></i>';root.append(stick);pad=joystick(stick);
  }
  const note=panel.firstChild,actions=panel.lastChild;
  const shared=!!room?.code,chairs=layout.chairs||[];
  const build=isAgora?agoraHall:isChase?chaseHall:isUnion?unionHall:lenoirHall;
  const update=!isShop&&build(scene,shared,chairs,windows),light=hallLight(renderer,camera,layout,isShop&&!cobb);
  const dishBelt=dishReturns(scene,returns,singleBuffet||layout===main);
  const card=(singleBuffet||layout===main)&&diningCard(camera,isAgora);
  scene.add(camera);
  let swiped=false,swipeTime=-Infinity,pickupTime=-Infinity,learned=false;
  function swipeIn(){
    swiped=true;swipeTime=performance.now();
  }
  const entrance=layout===main?(p.bolo?foyer:{x:-10.16,z:14.32,floor:1,yaw:-.66,pitch:-.03}):entry[p.level||0];
  const player={...(exits.find(d=>d.gate===gate)?.entry||entrance)};
  const point=s=>isShop?approach(s,1.48):pickup(s);
  const payment=approach(checkout,1.63);
  const bin=f=>approach(returns[f],isShop?.94:1.21);
  const peerStates=()=>shared?room.others.map(u=>u.lenoir).filter(q=>q?.hall===hall):[];
  const freeChair=()=>chairNearby(player,chairs,peerStates(),room?.number);
  let mode,focus,meal,order,seat,standing,goal,waypoints,origin,primary;
  let start=0,progress=0,eye=1.59,pan=0,tilt=0,looking,moving=0,last=performance.now(),w,h,walkTime=0;
  const friends=shared&&diners(scene,room,hall,layout);
  const chat=shared&&document.createElement('aside');
  if(chat){
    chat.id='mealChat';chat.hidden=true;chat.setAttribute('aria-live','polite');root.append(chat);
  }
  const passers=!isShop&&lunch(scene,hall,layout);
  if(shared)room.lenoir=()=>({
    hall,x:player.x,z:player.z,yaw:player.yaw,floor:player.floor,seated:progress===1,
    counter:order&&counters.indexOf(order.s),dish:order&&order.s.menu.indexOf(order.dish),combo:order?.combo,bites:order?.bites,side:order?.side,beverage:order?.beverage,
    reaction:order?.until>performance.now()?order.reaction:undefined
  });
  function prompt(state,text,choices,shortcut=true){
    mode=state;note.textContent=text;
    actions.replaceChildren();
    panel.dataset.mode=mode;
    for(const [name,run] of choices){
      const btn=document.createElement('button');
      btn.type='button';btn.textContent=name;btn.onclick=run;
      actions.append(btn);
    }
    primary=shortcut?actions.firstChild:null;
    if(primary)primary.dataset.key='E';
    panel.scrollTop=0;
  }
  function directTo(target,name){
    goal=target;origin=null;
    guide.hidden=!goal;
    if(goal)guide.lastChild.textContent=name;
    explore();
  }
  function directions(){
    if(!goal)return;
    if(goal===payment&&nearTill()){
      if(atRegister())return directTo();
      guide.firstChild.style.transform='rotate('+(player.yaw-Math.PI)+'rad)';
      guide.lastChild.textContent='Face self-checkout';
      return;
    }
    if(goal===payment)guide.lastChild.textContent='Self-checkout';
    if(goal!==payment&&player.floor===goal.floor&&distance(player,goal)<.86){
      directTo();return;
    }
    if(!origin||origin.floor!==player.floor||distance(origin,player)>.46){
      origin={...player};waypoints=pathTo(player,goal);
    }
    const q=waypoints.find(pt=>distance(pt,player)>.63)||goal;
    guide.firstChild.style.transform='rotate('+(player.yaw-Math.atan2(player.x-q.x,player.z-q.z))+'rad)';
  }
  function suggestSeat(){
    const free=chairs.filter(q=>q.floor===player.floor).sort((a,b)=>distance(a,player)-distance(b,player));
    const others=peerStates();
    for(const seat of free){
      for(const [dx,dz] of seatApproaches(seat)){
        const pos={x:seat.x+dx,z:seat.z+dz,floor:seat.floor,yaw:seat.yaw};
        if(layout.clear(pos.floor,pos.x,pos.z)&&chairNearby(pos,[seat],others)&&pathTo(player,pos).at(-1)===pos){
          return directTo(pos,'Open seat');
        }
      }
    }
  }
  function inRange(s){
    if(s.floor!==player.floor||inSteps(player.x,player.z))return false;
    const dx=player.x-s.x,dz=player.z-s.z,c=Math.cos(s.yaw),a=Math.sin(s.yaw);
    const front=dx*a+dz*c,side=Math.abs(dx*c-dz*a);
    return front>0&&front<=(isShop?2.19:s.id==='bojangles'||s.id==='draft'?3.72:2.74)&&side<(isShop?1.23:1.89);
  }
  // All three screens face the same aisle. Keep showing which way to
  // turn if the player reaches the till by walking backwards or sideways.
  const nearTill=()=>player.floor===0&&player.z>4.52&&player.z<6.85&&Math.abs(player.x-checkout.x)<2.17;
  const atRegister=()=>nearTill()&&Math.cos(player.yaw)<-.42;
  const atReturn=()=>distance(bin(player.floor),player)<(isShop?1.03:1.59);
  const empty=()=>order&&meal.pieces.length===order.bites;
  function addOn(station){
    if(!isShop||cobb||!order||order.bites||station===order.s)return;
    if(meal.drink)return extraCourse(station.name,order.dish)==='beverage'?'main':null;
    const kind=extraCourse(order.dish,station.name);
    if(kind&&!order[kind])return kind;
  }
  const exit=door=>onExit?onExit(player.floor,door.gate):root.closest('#activity').querySelector('#depart').click();
  function explore(refresh=false){
    const f=player.floor;
    const near=destinations.filter(inRange).sort((a,b)=>distance(player,a)-distance(player,b))[0];
    const onSteps=inSteps(player.x,player.z);
    const steps=levelName.length>1&&(onSteps||distance(player,{x:stair.mid,z:f?stair.top:stair.bottom})<2.1&&Math.cos(player.yaw)*(f?-1:1)>.4);
    const chair=(!order||order.paid)&&!onSteps&&freeChair();
    const door=doorwayAt(exits,player,-Math.sin(player.yaw),-Math.cos(player.yaw));
    const payHere=order&&!order.paid&&atRegister();
    const drop=order&&order.paid&&atReturn();
    const swipe=card&&!order&&!swiped&&(singleBuffet?distance(player,{x:-1.62,z:11.79})<3.1:
      f&&!onSteps&&distance(player,{x:-10.7,z:9.44})<4.74);
    const accepted=performance.now()-swipeTime<1720;
    const annex=layout.annex;
    const inside=annex&&(layout.cats?player.x>3.28:player.x< -3.72);
    const id=[f,near?.id,steps,chair?.x,chair?.z,payHere,drop,door?.x,swipe,accepted,learned,inside,!!goal,w<801,h<471].join('/');
    if(refresh===true&&id===focus)return;
    focus=id;
    const choices=[];
    const touch=matchMedia('(pointer:coarse),(max-width:800px),(max-height:470px)').matches;
    let hint=learned?'':touch?'Use the stick to walk · Drag to look':'WASD to walk · Drag to look';
    if(steps)hint=Math.cos(player.yaw)>0?'Stairs · '+levelName[1]:'Stairs · '+levelName[0];
    if(order)hint=empty()?(layout.takeout?'Find a bin':'Return your dishes'):order.name;
    if(door)choices.push([door.name?'Exit to '+door.name:'Exit',()=>exit(door)]);
    if(swipe)choices.push([isAgora?'Tap Granville pass':'Tap One Card',swipeIn]);
    if(drop)choices.push([layout.takeout?'Throw away wrappers':'Return dishes',dropOff]);
    if(payHere)choices.push(['Self-checkout',pay]);
    if(near&&addOn(near))choices.push(['Add '+near.name,()=>visit(near)]);
    else if(near&&(!order||empty()||!order.paid||singleBuffet||layout===main&&near.floor)){
      if(!order)hint=near.id==='host'?'At the grill':near.menu?'Order here':near.name;
      if(order?.s===near&&!order.paid&&near.id==='chicken'&&!order.combo&&order.dish!=='Waffle fries'){
        choices.push(['Add fries & drink',()=>take(near,order.dish,true)]);
      }
      const name=order&&!empty()&&near===order.s?'Change order':near.id==='host'?'Host Shawarma Night':isShop?'Order '+near.name:near.name;
      choices.push([name,()=>visit(near)]);
    }
    if(chair&&!empty()){
      if(!order&&!near)hint='Open chair';
      choices.push(['Sit down',()=>sit(chair)]);
    }
    if(order?.paid&&!empty()&&(isShop||isUnion||layout===main&&!order.s.floor)){
      if(order.bites)hint=order.name+' · '+(meal.pieces.length-order.bites)+' left';
      choices.push([sip()?'Sip':'Eat',bite]);
    }
    const shortcut=choices.length>0;
    if(goal)choices.push(['Stop directions',()=>directTo()]);
    else if(!order)choices.push([isShop?'Menu':isUnion?'Union directory':'Find a station',directory]);
    else if(!order.paid&&!payHere)choices.push(['Find checkout',()=>directTo(payment,'Self-checkout')]);
    else if(empty()&&!drop)choices.push([layout.takeout?'Find a bin':'Find dish return',()=>directTo(bin(f),layout.takeout?'Bin':'Dish return')]);
    else if(chairs.length&&order.paid&&!chair&&!empty())choices.push(['Find a table',suggestSeat]);
    if(layout.stair&&order?.paid&&!goal&&!onSteps){
      choices.push([f?'Downstairs':'Upstairs',()=>directTo({x:stair.mid,z:f?11.81:.74,floor:1-f},levelName[1-f])]);
    }
    if(annex&&!goal&&!inside&&!empty())choices.push([annex.name,()=>directTo(annex,annex.name)]);
    if(accepted)hint=order?.paid&&layout===main&&!order.s.floor?'Checkout complete':isAgora?'Granville pass accepted':'One Card accepted';
    prompt(order?'carry':'explore',hint,choices,shortcut);
  }
  function directory(){
    const f=player.floor;
    const choices=destinations.filter(c=>isUnion||c.floor===f).map(c=>[c.name,()=>inRange(c)?visit(c):directTo(point(c),c.name)]);
    if(levelName.length>1){
      const next=1-f;
      choices.push([f?'Downstairs':'Upstairs',()=>directTo({x:stair.mid,z:next?.74:11.81,floor:next},levelName[next])]);
    }
    const doors=exits.filter(d=>d.floor===f);
    if(!isShop||f)for(const d of doors.length?doors:[exits[0]]){
      const label=d.name?'Exit to '+d.name:'Exit doors';
      choices.push([label,()=>directTo(d,label)]);
    }
    prompt('list',cobb?'Pick up dinner or take a turn at the grill':isShop?'Walk to the counter to order':'Choose a destination',[...choices,['Back',explore]],false);
  }
  function visit(s){
    if(!inRange(s))return directTo(point(s),s.name);
    if(s.id==='host'){
      if(meal)discard();
      goal=null;guide.hidden=true;
      return layout.host(prompt,explore,actions,record,()=>take(counters[0],counters[0].menu[0]));
    }
    if(isShop){
      const kind=addOn(s);
      if(kind==='main')return take(s,s.name,false,{beverage:[counters.indexOf(order.s),0]});
      if(kind)return take(order.s,order.dish,false,{side:order.side,beverage:order.beverage,[kind]:[counters.indexOf(s),0]});
      if(!order||empty())take(s,s.menu[0]);
      return;
    }
    if(!swiped&&(singleBuffet||layout===main&&s.floor))swipeIn();
    if(s.id==='welcome'){
      const guide=destinations.filter(d=>d!==s).map(d=>[d.name,()=>visit(d)]);
      prompt('list','Welcome Desk  ·  Where are you headed?',[...guide,['Back',explore]]);return;
    }
    if(s.id==='gallery'){
      const guess=correct=>prompt('done',correct?'You spotted the white circle in the center print.':'Look at the circle in the middle print again.',[[correct?'Keep exploring':'Try again',correct?explore:()=>visit(s)]]);
      prompt('order','What color is the circle in the middle print?',[['Navy',()=>guess(false)],['White',()=>guess(true)],['Back',explore]]);return;
    }
    if(s.id==='underground'){
      let beat,lastTap,hits=0;
      function tap(){
        const now=performance.now();
        if(lastTap!==undefined){
          if(Math.abs(now-lastTap-500)<110)hits++;
          else hits=0;
        }
        lastTap=now;
        if(hits===4)prompt('done','You got the room clapping in time.',[['Encore',()=>visit(s)],['Keep exploring',explore]]);
        else beat.textContent='Clap  ·  '+hits+' / 4';
      }
      prompt('order','Sound check  ·  Clap every half second for four beats.',[['Start clapping',tap],['Back',explore]]);
      beat=actions.firstChild;return;
    }
    const mix=order&&!order.bites&&order.s!==s&&order.s.floor===s.floor&&
      (singleBuffet||layout===main&&s.floor)&&s.id!=='scoop'&&order.s.id!=='scoop';
    const beverage=s.id==='drinks';
    const title=mix?(beverage?'Pick a drink':meal.drink?'Choose a main':'Choose a side'):s.name;
    const choices=s.menu.map((d,i)=>[d,()=>{
      if(!mix)return take(s,d);
      const item=[counters.indexOf(s),i];
      if(meal.drink)return take(s,d,false,{beverage:[counters.indexOf(order.s),order.s.menu.indexOf(order.dish)]});
      return take(order.s,order.dish,false,{side:order.side,beverage:order.beverage,[beverage?'beverage':'side']:item});
    }]);
    prompt('order',title,[...choices,['Back',explore]]);
  }
  function take(s,dish,combo=false,extras={}){
    if(meal)discard();
    const items=courses(counters,extras);
    meal=makeMeal(dish,s.id,combo,undefined,items);
    scene.add(meal.group,meal.lap);meal.lap.visible=false;
    const name=[dish+(combo?' combo':''),items.side?.dish,items.beverage].filter(Boolean).join(' + ');
    order={s,dish,combo,name,paid:layout!==main||s.floor===1,bites:0,...extras};
    pickupTime=performance.now();
    if(order.paid)directTo();else directTo(payment,'Self-checkout');
  }
  function pay(){
    const swipe=()=>{order.paid=true;swipeTime=performance.now();directTo()};
    const options=[['Use Dining Flex',swipe],['Back',explore]];
    if(plusSwipe(order.s,order.dish,order.combo))options.unshift(['Use PLUS Swipe',swipe]);
    prompt('pay',order.dish+(order.combo?' combo':'')+'  ·  In-game checkout',options);
  }
  function discard(){
    meal.group.add(meal.lap);dispose(meal.group);meal=null;order=null;
  }
  function dropOff(){
    if(!empty()){
      prompt('order','Still eating?',[['Keep my plate',explore],['Return it',()=>{discard();directTo()}]]);
    }else{discard();directTo()}
  }
  function sit(chair){
    if(!chair||seat)return;
    goal=null;guide.hidden=true;
    seat=chair;standing={...player};start=performance.now();
    prompt('sit','',[]);
  }
  function stand(){
    if(!seat||mode==='stand'||mode==='bite')return;
    start=performance.now();
    prompt('stand','',[]);
  }
  const sip=()=>meal.drink||meal.pieces.length-order.bites===1&&meal.cup;
  function bite(){
    mode='bite';start=performance.now();
    for(const button of actions.children)button.disabled=true;
  }
  function eat(){
    if(!meal)return prompt('rest','At the table',[['Stand up',stand],['Study here',()=>{
      prompt('study','',[],false);
      const course=document.createElement('div');
      actions.append(course);
      studyGroup(course,line=>{record(line,p.name);eat()});
      const back=document.createElement('button');back.onclick=eat;back.textContent='Back to table';actions.append(back);
    }]]);
    const left=meal.pieces.length-order.bites;
    const verb=sip()?'Sip':'Eat';
    const {side,beverage}=courses(counters,order);
    const food=side&&order.bites>=3?side.dish:order.dish;
    const n=Math.min(3-order.bites%3,left);
    const label=order.combo?(left===1?'Fountain drink':left===2?'Waffle fries':order.dish+' combo'):
      left===1&&beverage?beverage:food+'  ·  '+n+(meal.drink?' sip':' bite')+(n===1?'':'s')+' left';
    prompt('eat',label,[[verb,bite],['Stand up',stand]]);
  }
  function comment(s,dish,reaction){
    if(reaction==='complain'){
      const chaseLine=isChase&&({pizza:'Lenoir took the weekend off. Apparently all of North Campus walked here.',grill:'They called my number while I was still looking for a seat in the glass room.'})[s.id];
      const granvilleLine=isAgora&&({pizza:'I walked all the way from Granville East. Nobody is allowed to mention how far that is.',bakery:'Dessert is called Encore. Going back was in the instructions.'})[s.id];
      return layout.complaint||granvilleLine||chaseLine||dishJokes[dish]||jokes[s.id];
    }
    if(cobb)return 'Somebody get the big skillet. The rest of Cobb is on the stairs.';
    if(layout.cats)return 'Got a coffee date with the tuxedo cat.';
    if(layout.shack)return 'Saving you the last blue bench on the patio.';
    if(isDrink(dish))return 'Worth the walk from HoJo.';
    if(/pizza|pie/i.test(dish))return 'I found the slice with the most cheese. Come quick.';
    if(/wing|tender|chicken/i.test(dish))return 'I went back for sauce and came back with another order.';
    if(/Cookie|Ice cream|Choc chip|Brownie|cone/.test(dish))return 'Dinner was great. By dinner I mean dessert.';
    return 'I said I was saving half for later. It’s later.';
  }
  // Only preset reactions from friends at this same place and level.
  function reactions(){
    const lines=[];
    for(const friend of room.others){
      const p=friend.lenoir;
      if(!p?.reaction||p.hall!==hall||p.floor!==player.floor)continue;
      const s=counters[p.counter];
      if(s)lines.push('P'+friend.number+'   '+comment(s,s.menu[p.dish],p.reaction));
    }
    if(chat.hidden&&!lines.length)return;
    const text=lines.join('\n');
    if(chat.textContent!==text)chat.textContent=text;
    chat.hidden=!text;
  }
  function review(){
    const name=(order.s.floor?order.s.name+' · ':'')+order.name;
    const place=isShop||isAgora?p.name:isChase?'Chase Dining Hall':isUnion?order.s.name:order.s.floor?'Lenoir Hall':order.s.name;
    record(name,place);
    const leave=seat?['Stand up',stand]:['Keep walking',explore];
    function respond(complain){
      order.reaction=complain?'complain':'like';
      order.until=performance.now()+5600;
      const line=comment(order.s,order.dish,order.reaction);
      record(name+' · '+line,place);
      prompt('done','“'+line+'”',[leave]);
    }
    prompt('review',shared?'Tell friends on this floor?':'How was it?',[['Compliment',()=>respond(false)],['Complain',()=>respond(true)],leave]);
  }
  function tap(e){
    if(mode==='eat')return primary.click();
    if(mode!=='explore'&&mode!=='carry')return;
    if(order&&!order.paid&&atRegister())return pay();
    if(order&&order.paid&&atReturn())return dropOff();
    const rect=canvas.getBoundingClientRect();
    const ray=new T.Raycaster();
    ray.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2},camera);
    const {origin,direction}=ray.ray;
    if((!order||order.paid&&!empty())&&direction.y<-.104){
      const hit=ray.ray.at((player.floor*rise+.66-origin.y)/direction.y,new T.Vector3());
      const chair=freeChair();
      if(chair&&distance(hit,chair)<1.11)return sit(chair);
    }
    if(order&&!empty()&&order.paid&&!(singleBuffet||layout===main&&player.floor||isShop&&!cobb&&!order.bites))return;
    let nearest=Infinity,shop;
    for(const c of destinations){
      if(c.floor!==player.floor)continue;
      const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw),dot=direction.x*sn+direction.z*cs;
      if(dot>=-.01)continue;
      const d=((c.x-origin.x)*sn+(c.z-origin.z)*cs)/dot;
      if(d<0||d>nearest)continue;
      const hit=ray.ray.at(d,new T.Vector3());
      if(Math.hypot(hit.x-c.x,hit.z-c.z)<(isShop?1.07:c.floor?1.76:2.27)&&Math.abs(hit.y-c.floor*rise-1.82)<1.73){nearest=d;shop=c}
    }
    if(shop&&(!isShop||!order||empty()||addOn(shop)))visit(shop);
  }
  const abort=new AbortController(),opts={signal:abort.signal};
  function reset(){keys.clear();pad.x=pad.y=0;looking=null}
  addEventListener('blur',reset,opts);
  addEventListener('keydown',e=>{
    if(e.target.tagName==='SELECT')return;
    if(e.code==='KeyE'&&!e.repeat)primary?.click();
    if(e.code.startsWith('Arrow'))e.preventDefault();
    keys.add(e.code);
  },opts);
  addEventListener('keyup',e=>keys.delete(e.code),opts);
  canvas.onpointerdown=e=>{
    if(looking)return;
    canvas.setPointerCapture(e.pointerId);
    looking={x:e.clientX,y:e.clientY,id:e.pointerId,dragged:false};
  };
  canvas.onpointermove=e=>{
    if(looking?.id!==e.pointerId||mode==='sit'||mode==='stand')return;
    const dx=e.clientX-looking.x,dy=e.clientY-looking.y;
    if(!looking.dragged&&Math.hypot(dx,dy)<4)return;
    looking={x:e.clientX,y:e.clientY,id:e.pointerId,dragged:true};
    if(progress===1){
      pan=clamp(pan-dx*3.25/Math.min(w,790),-1.76,1.76);
      tilt=clamp(tilt-dy*2.21/h,-1.31-player.pitch,.82-player.pitch);
      return;
    }
    player.yaw-=dx*3.25/Math.min(w,790);
    player.pitch=clamp(player.pitch-dy*2.21/h,-1.17,.91);
  };
  canvas.onpointerup=e=>{
    if(looking?.id===e.pointerId){if(!looking.dragged)tap(e);looking=null}
  };
  canvas.onpointercancel=()=>looking=null;
  function walk(dt){
    const key=code=>Number(keys.has(code));
    const x=key('KeyD')-key('KeyA')+pad.x,z=key('KeyS')-key('KeyW')+key('ArrowDown')-key('ArrowUp')+pad.y;
    const turn=key('ArrowLeft')-key('ArrowRight');
    const len=Math.hypot(x,z);
    moving=0;
    if(seat){
      if(progress===1){
        if(len>.1)stand();
        pan=clamp(pan+turn*dt*2.1,-1.76,1.76);
        // Two diners can choose the same empty chair between room updates.
        if(shared&&room.others.some(u=>u.number<room.number&&u.lenoir?.hall===hall&&u.lenoir.seated&&u.lenoir.floor===seat.floor&&distance(u.lenoir,seat)<.34))stand();
      }
      return;
    }
    player.yaw+=turn*dt*2.1;
    if(len>.1){
      if(mode!=='explore'&&mode!=='carry'&&mode!=='bite')explore();
      const step=dt*(key('ShiftLeft')||key('ShiftRight')?5.2:2.88)/Math.max(len,1);
      const c=Math.cos(player.yaw),s=Math.sin(player.yaw);
      const dx=(x*c+z*s)*step,dz=(z*c-x*s)*step;
      const before={x:player.x,z:player.z,floor:player.floor};
      move(player,dx,dz);
      const door=doorwayAt(exits,player,dx,dz);
      if(door)return door;
      if(!swiped&&!meal&&(singleBuffet&&before.z>11.8&&player.z<=11.8||isChase&&before.x< -13.4&&player.x>=-13.4||layout===main&&player.floor&&
        (before.z>12&&player.z<=12||before.z>=stair.top&&player.z<stair.top)))swipeIn();
      moving=Math.min(1,distance(before,player)/Math.max(.001,step));
      walkTime+=dt*moving*11;
      if(walkTime>15)learned=true;
    }
    if(mode==='explore'||mode==='carry'){directions();explore(true)}
  }
  function seatedFrame(t){
    const time=t-start;
    if(mode==='sit')progress=T.MathUtils.smoothstep(time,0,564);
    if(mode==='stand')progress=1-T.MathUtils.smoothstep(time,0,381);
    player.x=lerp(standing.x,seat.x,progress);player.z=lerp(standing.z,seat.z,progress);
    player.yaw=standing.yaw+delta(standing.yaw,seat.yaw)*progress;
    player.pitch=lerp(standing.pitch,meal?(shared?-.461:-.747):-.085,progress);
    eye=lerp(1.59,isShop?1.292:1.237,progress);
    if(progress===1&&mode==='sit')eat();
    if(progress===0&&mode==='stand'){
      seat=null;pan=tilt=0;explore();
    }
  }
  function mealFrame(t){
    const group=meal.group;
    const lift=T.MathUtils.smoothstep(t-pickupTime,0,400);
    meal.hands.visible=progress<.88;
    // On the move, the left hand keeps holding the food while the right
    // picks it up. A drink already has its own single right hand.
    const count=meal.hands.geometry.index.count;
    meal.hands.geometry.setDrawRange(0,!seat&&mode==='bite'&&!meal.drink?meal.halfHands:count);
    meal.hands.position.y=-.193*T.MathUtils.smoothstep(progress,.61,.89);
    meal.lap.visible=progress>.83;
    if(seat){
      meal.lap.position.set(seat.x,seat.floor*rise,seat.z);
      meal.lap.rotation.y=seat.yaw;
    }
    const flat=clamp(player.pitch,-.41,.275);
    const reach=lerp(.492,.451,progress),lower=.224+.23*(1-lift);
    const y=height(player.x,player.z,player.floor)+eye-lower+flat*.43;
    const surface=player.floor*rise+(isShop?.818:seat?.round?.764:order.combo?.766:.754);
    group.position.set(player.x-reach*Math.sin(player.yaw),lerp(y,surface,progress),player.z-reach*Math.cos(player.yaw));
    group.rotation.y=player.yaw;
    if(meal.drink||meal.ice){
      const carry=(1-progress)*(mode==='bite'?1-Math.sin(Math.PI*clamp((t-start)/627,0,1)):1);
      group.translateX(.109*carry);group.position.y-=.052*carry;
    }
    if(mode==='bite'){
      const elapsed=t-start,u=T.MathUtils.smoothstep(elapsed,136,518);
      const hold=T.MathUtils.smoothstep(elapsed,0,145)*(1-T.MathUtils.smoothstep(elapsed,478,627));
      const bite=meal.pieces[order.bites];
      const hand=meal.grip;
      hand.visible=hold>0&&(!!seat||!meal.drink);
      if(meal.drink||bite===meal.cup||bite===meal.liquid){
        const cup=meal.cup||group,f=Math.sin(Math.PI*u);
        if(cup===meal.cup)cup.position.set((order.combo?.142:-.226)*f,0,order.combo?.084*f:0);
        cup.position.y+=f*.256;
        cup.position.z+=f*.264;
        cup.rotation.x=f*.58;
        hand.position.set(lerp(.342,.068+(order.combo?-.142:order.beverage?.226:0),hold),.087,.03);
        if(meal.cup)hand.position.add(cup.position);
      }else{
        bite.position.set(0,u*(seat?.407:.158)+Math.sin(Math.PI*u)*.05,u*.437);
        bite.scale.setScalar(1-u*u);
        if(!bite.geometry.boundingBox)bite.geometry.computeBoundingBox();
        const bounds=bite.geometry.boundingBox;
        const reach=meal.utensil?.126:bounds.max.x+.026;
        const lift=meal.utensil?bounds.max.y+.018:(bounds.min.y+bounds.max.y)*.5;
        const depth=meal.utensil?.055:(bounds.min.z+bounds.max.z)*.5;
        hand.position.set(lerp(.362,lerp(reach,.103,u*u),hold),
          lerp(.035,Math.min(.356,bite.position.y+lift*bite.scale.y),hold),
          lerp(.235,Math.min(.279,bite.position.z+depth*bite.scale.z),hold));
      }
      if(elapsed>=627){
        bite.visible=hand.visible=false;
        if(++order.bites===meal.pieces.length)review();
        else if(seat)eat();
        else explore();
      }
    }
  }
  function resize(){
    if(w===canvas.clientWidth&&h===canvas.clientHeight)return;
    w=canvas.clientWidth||1;h=canvas.clientHeight||1;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(1500000/(w*h))));
    renderer.setSize(w,h,false);light.resize();
    camera.aspect=w/h;
    camera.fov=clamp(2*Math.atan(.65/camera.aspect)*180/Math.PI,61,101);
    camera.updateProjectionMatrix();
  }
  const stop=!walkIn&&destinations.find(s=>s.id===(p.stop||p.bolo));
  if(stop)directTo(point(stop),stop.name);
  else explore();
  renderer.setAnimationLoop(t=>{
    const dt=clamp((t-last)/1000,0,.056);last=t;
    resize();
    const door=walk(dt);
    if(door){exit(door);return}
    if(seat)seatedFrame(t);
    if(card)card(t-swipeTime);
    if(meal){
      mealFrame(t);
      meal.group.visible=t-swipeTime>=1050||!!seat;
    }
    if(title.textContent!==levelName[player.floor]){
      title.textContent=levelName[player.floor];
      canvas.setAttribute('aria-label',title.textContent+'. Drag to look. Walk with W A S D or the joystick.');
    }
    camera.position.set(player.x,height(player.x,player.z,player.floor)+eye+Math.sin(walkTime)*moving*.018,player.z);
    camera.rotation.set(player.pitch+tilt*progress,player.yaw+pan*progress,0,'YXZ');
    const zoom=shared?1-.248*progress:1;
    if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
    if(friends){friends(dt,camera);reactions()}
    if(update)update(t*.001,camera);
    if(cobb||layout.cats)layout.update(dt,camera,player);
    if(passers)passers(dt,camera,player);
    dishBelt(t*.001);
    light.render(scene);
  });
  return ()=>{
    if(shared)delete room.lenoir;
    abort.abort();renderer.setAnimationLoop(null);
    dispose(scene);light.dispose();renderer.dispose();renderer.forceContextLoss();
    canvas.remove();panel.remove();stick?.remove();guide.remove();if(chat)chat.remove();
  };
}
