import {classify} from './suf.mjs';
import * as THREE from 'three';
import {directory,cartography,dist,searchable} from './places.js';
import {activity} from './activities.js';
import {studyGroup} from './studyGroup.js';
import {title,icon,saveView} from './title.js';
import {character,pose,ride,wardrobe,disposeAvatar} from './style.js';
import {U,palette} from './look.js';
import {study} from './landmarks/study.js';
import {lenoir} from './landmarks/lenoir.js';
import {entrances} from './entrances.js';
import {arena} from './arena.js';
import {connect,inviteLink,roomCode,validCode} from './network.js';

const $=id=>document.getElementById(id);
const button=(text,fn,style='')=>{
  const b=document.createElement('button');b.textContent=text;b.onclick=fn;b.className=style;return b;
};
const clock=ms=>new Date(Math.max(0,ms)).toISOString().slice(14,19);
const room={code:'',offset:0,others:[]};
const active=()=>room.hunt&&!room.hunt.result;
const now=()=>Date.now()+room.offset;
const invite=(new URLSearchParams(location.search).get('room')||'').toUpperCase();

export function campus({scene,camera,render,player,data,buildings,field,trees,street,renderStorefront}){
  const {places,nearest,free}=directory(data,buildings);
  const mainstreet=places.find(p=>p.bolo==='lobby');
  const doorway=entrances(places,scene,field,free);
  const draw=cartography(data,field);
  const pos=player.pos,app=$('app'),panel=$('panel'),action=$('action');
  const readJournal=()=>JSON.parse(localStorage.getItem('unc-journal')||'{}');
  let journal=readJournal();
  addEventListener('storage',e=>{if(e.key==='unc-journal')journal=readJournal()});
  let desk,cleanup,target,toastTimer,route,current=places[0],near=true,lastUpdate=-1,pinned,following;
  function toast(msg){
    $('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>$('toast').hidden=true,3100);
  }
  function close(){
    cleanup?.();cleanup=null;$('activity').hidden=true;panel.hidden=true;document.body.classList.remove('open');
    player.state.paused=document.body.classList.contains('intro');app.replaceChildren();$('view').focus();
  }
  function screen(title,markup=''){
    cleanup?.();cleanup=null;
    panel.classList.remove('launcher');
    player.state.paused=true;panel.hidden=false;document.body.classList.add('open');
    app.innerHTML='<h2></h2>'+markup;
    app.firstChild.textContent=title;app.scrollTop=0;
  }
  function arrive(p,others=room.others){
    const busy=q=>others.some(u=>!u.lenoir&&!u.sport&&dist(q,u)<.9);
    if(busy(p)){
      const a=p.yaw||0,c=Math.cos(a),s=Math.sin(a);
      for(const [side,back] of [[1.35,1.8],[-1.35,1.8],[0,2.65],[1.4,0],[-1.4,0]]){
        const x=p.x+c*side+s*back,z=p.z-s*side+c*back;
        if(free(x,z)&&!busy({x,z})&&Math.abs(field.heightAt(x,z)-field.heightAt(p.x,p.z))<.32)return player.go(x,z);
      }
    }
    player.go(p.x,p.z);
  }
  function travel(p){
    if(active()||route)return toast('Follow the next pin on foot, or stop your route first.');
    if(!free(p.x,p.z))return toast('That pin is inside a building. Choose a nearby path.');
    close();$('toast').hidden=true;
    if(player.state.vehicle!=='walk')drive('walk');
    const pitch={football:.28,hoops:.177,pit:.12,dorm:.23,chime:.32,archive:.23,cain:.19,stars:.093,well:.054};
    const views={'Davis Library':.24,'Polk Place':.075,'Top of the Hill':.19,'Lenoir Hall':.19};
    arrive(p);player.look(p.yaw??0,p.pitch??(p.bolo?.19:views[p.name]??pitch[p.type]??.02));
    player.state.yaw=p.yaw??0;target=null;following=null;pinned=p.type?p:null;current=pinned||nearest(pos).p;near=!!pinned;
    lastUpdate=-1;
  }
  function pin(p){
    if(active()||route)return toast('Finish your route before replacing its pin.');
    target=p;following=null;close();toast('Pinned · '+p.name);
  }
  function record(msg,place){
    journal=readJournal();
    journal[place]=msg;localStorage.setItem('unc-journal',JSON.stringify(journal));
  }
  function complete(msg,place=current.name){
    record(msg,place);close();toast(msg);
  }
  function enter(p,walkIn=false){
    if(active())return hunt();
    if(route)return toast('Complete the route first.');
    if(p.type==='tour'){
      close();
      route={tour:true,stops:['Unsung Founders Memorial','Davie Poplar','Old Well','Polk Place','Wilson Library','The Pit','Bell Tower','Kenan Stadium'].map(name=>places.find(p=>p.name===name))};
      target=route.stops[0];toast('Head through Porthole Alley toward McCorkle Place.');return;
    }
    if(p.type==='locker')return locker();
    if(['hoops','football'].includes(p.type))return play(p);
    current=p;close();player.state.paused=true;
    const space=$('activity');
    space.hidden=false;
    const stage=space.querySelector('article');
    stage.replaceChildren();
    const finishStudy=line=>{record(line,p.name);close()};
    if(p.name==='Davis Library'){
      desk=study(stage,scene,camera,finishStudy);
      cleanup=()=>{desk.dispose();desk=null};
    }else if(p.type==='study'||p.type==='archive'){
      stage.innerHTML='<div class="eyebrow"></div><h2>Study group</h2><div class="course"></div>';
      stage.firstChild.textContent=p.name;
      studyGroup(stage.lastChild,finishStudy);
      stage.append(button(p.type==='archive'?'Archive hunt':'Flashcard sprint',()=>{
        stage.replaceChildren();cleanup=activity(stage,p,complete);
      },'alternative'));
    }else if(p.type==='food'||p.type==='kitchen'){
      const h=document.createElement('h2');h.textContent=p.name;stage.append(h);
      const windows=p.name==='Sunrise Biscuit Kitchen'?null:
        renderStorefront(p.type==='kitchen'?'cobb':p.hall||doorway.outside(p,0,pos));
      cleanup=lenoir(stage,p,record,walkIn,room,player.input,(floor,gate)=>{
        const out=doorway.outside(p,floor,pos,gate);
        close();
        if(out&&free(out.x,out.z)){
          player.go(out.x,out.z);player.look(out.yaw,-.04);player.state.yaw=out.yaw;
          pinned=null;lastUpdate=-1;
        }
      },windows,walkIn&&doorway.start(p));
    }else cleanup=activity(stage,p,complete);
  }
  function play(p,withFriends=false){
    if(active())return hunt();
    close();
    const venue=$('venue');
    venue.hidden=false;player.state.paused=true;
    cleanup=arena(venue,room,p,scene.getObjectByName('landmark:w187098628'),close,()=>friends(p),withFriends);
  }
  function destination(p){
    screen(p.name,'<p id="detail"></p><div class="row" id="options"></div>');
    $('detail').textContent=Math.round(dist(p,pos))+' m away · '+(p.label||'Custom pin');
    if(p.name==="Brandwein's Bagels")$('detail').textContent+=' · 505 W. Rosemary St';
    if(p.bolo&&p.bolo!=='lobby')$('detail').textContent+=' · Bottom of Lenoir';
    if(p.type==='tour')$('detail').textContent+=' · 8 stops from Franklin to Kenan. Follow the red pins at your own pace.';
    const options=$('options');options.append(button('Pin',()=>pin(p),'soft'),button('Go there',()=>travel(p)));
    if(p.type)app.append(button(p.label,()=>{travel(p);if(!active()&&!route&&dist(p,pos)<4)enter(p)}));
    if(room.code)app.append(button('Share pin',()=>{
      if(active())return toast('The hunt controls pin drops.');
      room.sendPin={x:p.x,z:p.z};toast('Pin sent to room '+room.code);
    },'soft'));
    app.append(button('Map',()=>map(p),'list'));
  }
  function showList(items,el){
    el.replaceChildren();
    for(const p of items){
      const b=button(p.name==='Lenoir Hall'?'Top of Lenoir':p.name,()=>destination(p),'list');
      const d=document.createElement('small');d.textContent=(journal[p.name]?'✓ ':'')+Math.round(dist(p,pos))+' m';b.append(d);el.append(b);
    }
    if(!items.length)el.textContent='No matches';
  }
  const here=()=>({x:pos.x,z:pos.z,yaw:player.state.camYaw});
  const markers=()=>active()?[]:room.others;
  function map(p){
    screen('Campus map','<input id="query" type="search" placeholder="Find a place, hall or activity"><div class="row"><button id="zoom">Zoom out</button><button id="recenter" class="soft">My location</button></div><canvas id="atlas" width="620" height="620"></canvas><small>Tap a street to drop a pin. Blue is you, red is the target.</small><div id="result"></div>');
    if(active()){
      const line=document.createElement('p');line.id='liveHunt';line.className='feature';
      $('atlas').before(line);
    }
    const el=$('atlas'),q=$('query');
    let center=p||here(),span=1100;
    const redraw=()=>{
      if($('liveHunt'))$('liveHunt').textContent=active()?huntText()+' · '+(target?nearest(target).p.name:'Locating…'):room.hunt?.result||'Hunt over';
      draw(el,active()&&target&&span===1100?target:center,span,here(),active()?target:p||target,markers());
    };
    $('zoom').onclick=()=>{span=span===1100?5650:1100;center=span===1100?here():{x:0,z:0};$('zoom').textContent=span===1100?'Zoom out':'Zoom in';redraw()};
    $('recenter').onclick=()=>map();
    el.onclick=e=>{
      const r=el.getBoundingClientRect(),x=center.x+span*((e.clientX-r.left)/r.width-.5),z=center.z+span*((e.clientY-r.top)/r.height-.5);
      if(Math.abs(x)>2200||Math.abs(z)>2700)return toast('Outside the map');
      const spot=nearest({x,z});
      destination(spot.d<14?spot.p:{x,z,name:'Dropped pin'});
    };
    q.oninput=()=>{
      const search=searchable(q.value);
      el.hidden=!!search;
      const hits=places.filter(a=>a.search.includes(search));
      if(search)hits.sort((a,b)=>Number(b.search.startsWith(search))-Number(a.search.startsWith(search)));
      showList(hits, $('result'));
    };
    q.oninput();redraw();
    const interval=setInterval(redraw,400);cleanup=()=>clearInterval(interval);
  }
  function home(){
    screen('','<div id="day"></div><div class="apps"></div><button id="local">Nearby</button><div class="dock"></div>');
    panel.classList.add('launcher');
    const local=$('local'),loc=document.createElement('span');
    loc.textContent=current.name+'  →';local.append(loc);local.onclick=()=>destination(current);
    $('day').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'America/New_York'});
    updateClock();
    const apps=[
      ['↗','Map',()=>map()],['◎','Hunt',hunt],['+','Friends',friends],
      ['23','Games',()=>list('Play & cheer',p=>['hoops','football','cheer','swim'].includes(p.type))],
      ['S','Ask Suf',()=>suf()],['CC','ConnectCarolina',register],
      ['♨','Food',food],
      ['♫','Social',()=>list('Social',p=>['party','arts','dorm'].includes(p.type))],
      ['¶','Journal',notes],
    ];
    const colors=['#59cbac,#037e7b','#ff7f65,#cc335b','#68b5ff,#3666dc','#ffae47,#dc5b12','#ac96ff,#5a4fcd','#6daccf,#22466d','#fd7b94,#cb344c','#ee66af,#a03cac','#f5bd45,#cb7618'];
    apps.forEach(([,label,go],idx)=>{
      const b=button(label,go);b.prepend(icon(label,colors[idx]));app.querySelector('.apps').append(b);
    });
    for(const [label,go,color] of [
      ['Camera',()=>{close();capture()},'#758797,#283044'],
      ['Locker',locker,'#e587cb,#9942ae'],
      ['Rides',rides,'#5bebe3,#0687a5'],
      ['Seasons',seasons,'#ffca48,#ea642e']]){
      const b=button(label,go);b.prepend(icon(label,color));app.querySelector('.dock').append(b);
    }
  }
  const season=$('season');
  function setSeason(value){
    season.value=value;
    trees.setSeason(value);
    U.uSeason.value=season.selectedIndex;
    U.uSkyTop.value.set(value==='winter'?'#7896ad':palette.skyTop);
    U.uSkyMid.value.set(value==='winter'?'#c4d4e1':palette.skyMid);
    U.uSunTint.value.fromArray(value==='fall'?[1.08,.89,.73]:value==='winter'?[.93,.95,1]:palette.sunTint);
    localStorage.setItem('unc-season',value);
  }
  setSeason(localStorage.getItem('unc-season')||season.value);
  season.onchange=()=>setSeason(season.value);
  function seasons(){
    screen('Seasons');
    for(const opt of season.options)app.append(button(opt.text,()=>{setSeason(opt.value);close()},opt.selected?'':'soft'));
  }
  function locker(){
    screen('');
    cleanup=wardrobe(app,player,look=>{
      localStorage.setItem('unc-outfit',JSON.stringify(look));
      player.outfit(look);player.state.firstPerson=false;cam.textContent='1st person';
      if(player.state.vehicle==='car')drive('walk');
      close();
    });
  }
  $('outfit').onclick=locker;
  function drive(kind){
    if(kind!=='walk'&&(active()||route))return toast('This route is on foot.');
    player.transport(kind);close();
    cam.textContent=kind==='walk'?(player.state.firstPerson?'3rd person':'1st person'):'Get off';
    $('ride').textContent=kind==='walk'?'Rides':kind==='car'?'Car':'Bike';
    $('jump').hidden=kind!=='walk';
    $('keys').textContent=kind==='walk'?'WASD　 Move　 Drag　 Look　 Shift　 Run　 Space　 Jump':'W / S　 Forward & back　 A / D　 Steer　 X　 Get off';
    document.body.classList.toggle('riding',kind!=='walk');
    if(kind==='car')toast('On the nearest road · Steer with the stick or WASD');
    if(kind==='bike')toast('Pedal forward to steer · Back to brake');
  }
  function rides(){
    screen('Rides','<p>Use the stick or WASD to steer. Press X or tap Get off to walk.</p>');
    for(const [label,key] of [['Ride a bike','bike'],['Drive a car · nearest road','car'],['Walk','walk']])app.append(button(label,()=>drive(key),player.state.vehicle===key?'soft':''));
  }
  $('ride').onclick=rides;

  function updateClock(){
    const time=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York'}).split(' ')[0];
    panel.querySelector('time').textContent=time;
    if(panel.classList.contains('launcher')&&app.firstChild)app.firstChild.textContent=time;
  }
  setInterval(updateClock,10000);updateClock();
  function capture(){
    saveView(render,current.name);
  }
  $('swipe').onclick=()=>document.body.classList.contains('intro')||panel.classList.contains('launcher')?close():home();
  const swipe=$('swipe');
  let origin;
  swipe.onpointerdown=e=>{origin=e.clientY;swipe.setPointerCapture(e.pointerId)};
  swipe.onpointerup=e=>{
    if(origin-e.clientY>23){
      swipe.releasePointerCapture(e.pointerId);
      swipe.onclick();
      swipe.addEventListener('click',event=>event.stopImmediatePropagation(),{capture:true,once:true,signal:AbortSignal.timeout(260)});
    }
  };
  function list(title,predicate){
    screen(title,'<div id="result"></div>');showList(places.filter(predicate),$('result'));
  }
  const diningHall=p=>['lenoir','chase','agora'].includes(p.hall)&&!p.bolo;
  function food(){
    screen('Food');
    const stops=places.filter(p=>p.type==='food'&&!p.bolo&&p.hall!=='union');
    const franklin=p=>p.search.includes('franklin')||['411 West','Sup Dogs','Lantern','Chipotle','Heavenly Buffaloes'].includes(p.name);
    function group(title,items){
      const heading=document.createElement('h3'),rows=document.createElement('div');
      heading.textContent=title;app.append(heading,rows);showList(items,rows);
    }
    group('Dining halls',stops.filter(diningHall));
    group('Lenoir Mainstreet',places.filter(p=>p.bolo==='lobby'));
    function more(label,items){
      const other=document.createElement('details'),summary=document.createElement('summary'),rows=document.createElement('div');
      summary.textContent=label;other.append(summary,rows);app.append(other);
      showList(items,rows);
    }
    more('Chick-fil-A and more at BOLO',places.filter(p=>p.bolo&&p.bolo!=='lobby'));
    group('Carolina Union',places.filter(p=>p.hall==='union'&&(!p.stop&&p.level===1||p.stop==='bojangles'||p.stop==='draft')));
    group('Shawarma Night',places.filter(p=>p.type==='kitchen'));
    group('Franklin Street',stops.filter(franklin));
    more('More places nearby',stops.filter(p=>!diningHall(p)&&!franklin(p)).sort((a,b)=>dist(a,pos)-dist(b,pos)));
  }
  function notes(){
    screen('Field notes','<small>Traditions and campus life · The Daily Tar Heel</small>');
    for(const [title,url] of [
      ['First day and finals','742808ed-d7fc-4100-b437-88eef77fee31.original.pdf#page=8'],
      ['Carolina jargon and dining','184ca656-2dd8-45fb-a0e2-7eb97cc0c560.original.pdf#page=4'],
      ['Game day','184ca656-2dd8-45fb-a0e2-7eb97cc0c560.original.pdf#page=11'],
      ['Registration satire','0dd7bc62-2088-48cc-bac8-238371e01d98.original.pdf#page=16']]){
      const a=document.createElement('a');a.className='list';a.href='https://s3.amazonaws.com/snwceomedia/dth/'+url;a.textContent=title+' ↗';a.target='_blank';a.rel='noopener';app.append(a);
    }
    const title=document.createElement('h3');title.textContent='Your campus stamps';app.append(title);
    for(const [name,msg] of Object.entries(journal)){
      const item=document.createElement('p');item.textContent=name+' · '+msg;app.append(item);
    }
    if(!Object.keys(journal).length)app.append('Finish a local activity to collect a stamp.');
  }
  function register(){
    screen('ConnectCarolina','<small>Registration parody • No real login</small><p id="reg">Your enrollment window opens 3 seconds before your Wi-Fi connects.</p>');
    for(const name of ['WALK 101 · HoJo to Hanes in 5 min','FOOD 202 · Mystery sauce lab','REST 404 · Sleep']){
      app.append(button(name,()=>{
        $('reg').textContent='You are #1 on a waitlist of 1 for a section of 0. Your shopping cart is now a historical document.';
        app.replaceChildren(app.firstChild,$('reg'),button('Appeal to Suf',()=>suf('registration')));
      },'list'));
    }
  }
  function suf(initial=''){
    screen('Ask Suf','<small>Local campus guide · Searches this game’s places and activities</small><div class="feature" id="reply"></div><form class="row"><input id="ask" placeholder="Where can we play ball?"><button>Ask</button></form><div id="answers"></div>');
    function answer(query){
      const text=query.toLowerCase(),reply=$('reply'),answers=$('answers');
      answers.replaceChildren();
      if(!text){reply.textContent='I know the campus. Ask me about a hall, late food, a game or the hunt.';return}
      const intent=classify(text);
      if(text.includes('brandwein')){
        reply.textContent='Brandwein’s is a bagel shop at 505 W. Rosemary St, off campus.';
        showList(places.filter(p=>p.name==="Brandwein's Bagels"),answers);return;
      }
      if(/chic?k?[ -]?fil|\bcfa\b|waffle fries/.test(text)){
        reply.textContent='Chick-fil-A is downstairs at Lenoir. I’d get in line before your 12:20 lets out.';
        showList(places.filter(p=>p.bolo==='chicken'),answers);return;
      }
      if(/\bbolo?\b|bottom of lenoir|mainstreet/.test(text)){
        reply.textContent='BOLO is the food court by the Pit. Pick a counter or head upstairs for the dining hall.';
        showList(places.filter(p=>p.bolo),answers);return;
      }
      if(/\btolo?\b|top of lenoir/.test(text)){
        reply.textContent='Top of Lenoir is upstairs. Swipe once and go back for seconds.';
        showList(places.filter(p=>p.name==='Lenoir Hall'),answers);return;
      }
      if(/bojangles|bo jangles|first draft|student union|carolina union|underground/.test(text)){
        reply.textContent='Enter from South Road for Bojangles and the Underground. The Pit doors take you to the West Lounge, First Draft Deli and the gallery.';
        showList(places.filter(p=>p.hall==='union'),answers);return;
      }
      if(/dining halls?|meal swipe|campus dining/.test(text)){
        reply.textContent='Top of Lenoir is by the Pit. Chase is down by Rams Head.';
        showList(places.filter(diningHall),answers);return;
      }
      if(intent==='friends'){reply.textContent='Create a room, then give a friend the five-character code. You can share pins from the map.';answers.append(button('Open friends',friends));return}
      if(intent==='map'){reply.textContent='Tap the map to drop a pin or search a name. Open a room first to share the pin.';answers.append(button('Open map',()=>map()));return}
      if(intent==='registration'){reply.textContent='I found a seat! It’s a bench outside Davis. Want the pin?';showList([places[6]],answers);return}
      if(intent==='hunt'&&text.trim()!=='chase'){reply.textContent='Your runner leaves a new pin every 30 seconds. Between drops, think like someone who just missed the bus.';answers.append(button('Open hunt',hunt));return}
      const words=searchable(text).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!['the','how','where','can','near','want','what','there','find','are','get','for','with','and','you','show','play','please'].includes(w));
      const ranked=places.map(p=>({p,score:words.reduce((s,w)=>s+(searchable(p.name).split(/[^a-z0-9]+/).includes(w)?7:p.search.includes(w)?2:0),p.type===intent?5:0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||dist(a.p,pos)-dist(b.p,pos));
      const results=ranked.length?ranked.slice(0,4).map(x=>x.p):[...places].sort((a,b)=>dist(a,pos)-dist(b,pos)).slice(0,3);
      const pick=results[0],metres=Math.round(dist(pick,pos));
      const tips={hoops:'Join the same team for co-op, or pick opposite sides.',football:'Try a dash near the goal line. Or join the stands and cheer.',study:'Pick a major. Your study group has thoughts.',kitchen:'We invited six. Somebody forwarded it.',food:diningHall(pick)?'Your swipe comes with a free opinion.':'Walk up to the counter and pick a seat.',party:'The theme is “casual.” There is a dress rehearsal.',cain:'Look for the east wing. Your first summer starts outdoors.'};
      reply.textContent=ranked.length?pick.name+' is '+metres+' m away. '+(tips[pick.type]||'Tap a result to share it or go.'):'I can suggest these nearby places. Try a name or activity for a closer match.';
      showList(results,answers);
    }
    app.querySelector('form').onsubmit=e=>{e.preventDefault();answer($('ask').value)};answer(initial);
  }
  let disconnect;
  function join(code,open,game){
    if(!validCode(code))return toast('Enter a five-character room code.');
    room.code=code;
    disconnect=connect(room,open,sendState,receive,error=>{
      const inRoom=!!$('roster');
      if(room.ctl)close();
      leave();
      if(inRoom)friends(game,error);
      else toast(error);
    });
    friends(game);
  }
  function friends(game,error){
    screen('Friends','<div id="roster" class="feature"></div>');
    const roster=$('roster');
    if(!room.code){
      roster.textContent=error||'Walk, eat and play together. Up to four people can join from phones or computers.';
      app.append(button('Create room',()=>join(roomCode(),'create',game),'createRoom'));
      const form=document.createElement('form');form.className='row';
      form.innerHTML='<input aria-label="Room code" placeholder="Room code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="5"><button>Join</button>';
      if(validCode(invite))form.firstChild.value=invite;
      form.onsubmit=e=>{e.preventDefault();join(form.firstChild.value.trim().toUpperCase(),'join',game)};
      app.append(form);
      app.insertAdjacentHTML('beforeend','<small>Only share your code with friends. They can see your in-game location, outfit and actions. No GPS.</small>');
      return;
    }
    const code=document.createElement('strong'),state=document.createElement('small'),list=document.createElement('div');
    code.textContent=room.code;roster.append(code,state,list);
    const copy=button('Copy invite link',async()=>{
      const link=inviteLink(room.code);
      try{await navigator.clipboard.writeText(link);copy.textContent='Link copied'}
      catch{
        const field=document.createElement('input');
        field.value=link;field.readOnly=true;field.setAttribute('aria-label','Invite link');
        copy.replaceWith(field);field.focus();field.select();
      }
    },'createRoom');
    app.append(copy);
    let rosterKey;
    function render(){
      copy.disabled=room.connecting;
      state.textContent=room.connecting?(room.number?'Reconnecting…':'Connecting…'):'Player '+room.number+' · '+room.count+' of 4 here';
      if(!room.number)return;
      const key=JSON.stringify([active(),room.pin,room.others.map(u=>[u.number,u.venue,u.lenoir?.hall,u.lenoir?.floor])]);
      if(key===rosterKey)return;
      rosterKey=key;list.replaceChildren();
      if(active())return;
      for(const u of room.others){
        const d=u.lenoir;
        const floor=d&&(d.hall.startsWith('shop:')?places.find(p=>p.name===d.hall.slice(5)):d.hall==='union'?places.find(p=>p.hall==='union'&&p.level===d.floor&&!p.stop):
          d.hall==='chase'||d.hall==='agora'?places.find(p=>p.hall===d.hall):d.floor?places.find(p=>p.name==='Lenoir Hall'):mainstreet);
        const match=u.sport&&places.find(p=>p.b?.id===u.venue&&p.type===u.sport);
        const name='Player '+u.number,place=match||floor;
        list.append(button(name+' · '+(place?.name||'Meet up'),()=>{
          if(match&&!route){travel(match);play(match,true)}
          else{
            const current=room.others.find(peer=>peer.number===u.number);
            if(current)destination(place||{...current,name});
          }
        },'list'));
      }
      if(room.pin)list.append(button('Player '+room.pin.by+' shared a pin',()=>destination({...room.pin,name:'Shared pin'}),'list'));
    }
    render();const t=setInterval(render,360);cleanup=()=>clearInterval(t);
    if(game?.type==='hoops'||game?.type==='football')app.append(button('Play at '+game.name,()=>play(game,true)));
    app.append(button('Hunt',hunt),button('Leave room',()=>{leave();friends()},'soft'));
  }
  function hunt(){
    if(route?.tour){
      screen('Campus walk','<p>Next stop · '+target.name+'</p>');
      app.append(button('Show route on map',()=>map(target)),button('End walk',()=>{route=null;target=null;close()},'soft'));
      return;
    }
    screen('Manhunt','<div id="clock" class="feature"></div><p>Start as the runner. Hunters get a snapshot every 30 seconds. Reach the same level and get within 9 m to tag after a 12-second head start. The runner wins after five minutes. Travel is locked. Only game positions are shared.</p>');
    const clockFace=$('clock');
    function update(){
      const h=room.hunt;
      clockFace.textContent=active()?huntText():h?.result||'Two or more players needed';
    }
    update();const timer=setInterval(update,250);cleanup=()=>clearInterval(timer);
    if(active()){
      app.append(button('See last pin',()=>map(room.hunt.pin)),button(room.number===room.hunt.runner?'End hunt':'Tag runner',()=>{room.command=room.number===room.hunt.runner?'end':'tag';close()},'soft'));
    }else{
      if(room.code&&room.others.length)app.append(button('Start as runner',()=>{route=null;room.command='start';close()}));
      else app.append(button('Open friends',friends));
      app.insertAdjacentHTML('beforeend','<h3>Scavenger run</h3><p>Solo · Three minutes. Visit the Old Well, Wilson, Bell Tower and Kenan on foot. Your next pin drops at each stop.</p>');
      app.append(button(route?'Stop run':'Start run',()=>{
        if(route){route=null;target=null}
        else{travel(places[0]);route={end:Date.now()+180000,stops:[places[7],places[14],places[5]]};target=route.stops[0]}
        close();
      },'soft'));
    }
  }
  function huntText(){
    const h=room.hunt;
    return (h.runner===room.number?'Run':'Hunt')+' · '+clock(h.until-now())+' left · next pin '+Math.max(0,Math.ceil((h.next-now())/1000))+'s'+(h.pin?' · '+Math.floor((now()-h.pin.at)/1000)+'s old':'');
  }
  function leave(){
    disconnect?.();disconnect=null;
    Object.assign(room,{code:'',others:[],count:0,number:null,hunt:null,pin:null,offset:0,command:null,sendPin:null});
    following=target=null;
    for(const rig of clones.values()){scene.remove(rig);disposeAvatar(rig)}
    clones.clear();
  }
  function sendState(){
    const {ctl}=room;
    const command=room.command;
    const body={...here(),y:pos.y,outfit:player.state.outfit,vehicle:player.state.vehicle,yaw:player.state.yaw,pin:room.sendPin,hunt:command,lenoir:room.lenoir?.()};
    if(ctl){
      for(const key of ['sport','venue','team','act','aim','release','dx','dy','cheer','rematch'])body[key]=ctl[key];
      ctl.act=null;ctl.cheer=ctl.rematch=false;
    }
    room.command=room.sendPin=null;
    return body;
  }
  function receive(value,{command,ctl,time}){
    if(!room.number&&player.state.vehicle==='walk')arrive({...here(),yaw:player.state.yaw},value.others);
    const old=room.hunt;
    Object.assign(room,{number:value.number,count:value.count,offset:value.now-(time+Date.now())/2,others:value.others,hunt:value.hunt,pin:value.pin});
    if(ctl&&room.ctl===ctl){ctl.match=value.match;ctl.slot=value.slot}
    if(active()){
      route=null;
      if(room.lenoir||room.ctl)close();
      if(old?.start!==room.hunt.start){target=null;drive('walk');toast('Player '+room.hunt.runner+' is running!')}
      if(room.hunt.pin&&room.hunt.pin.at!==old?.pin?.at){
        target={...room.hunt.pin,name:'Runner snapshot'};
        toast('New pin · '+nearest(target).p.name+' · '+new Date(target.at).toLocaleTimeString());
      }
      if(command==='tag')toast('Same level, within 9 m, after the head start');
    }else if(value.hunt?.result&&!old?.result){toast(value.hunt.result);target=null}
    if(!active()&&!route&&value.pin&&value.pin.by!==room.number&&following!==JSON.stringify(value.pin)){
      following=JSON.stringify(value.pin);target={...value.pin,name:'Shared pin'};toast('Player '+value.pin.by+' shared a pin');
    }
  }
  const clones=new Map();
  function updateOthers(dt){
    for(const [number,rig] of clones)rig.visible=room.others.some(u=>u.number===number&&!u.lenoir&&!u.sport);
    for(const u of room.others){
      if(u.lenoir||u.sport)continue;
      let rig=clones.get(u.number);
      const key=u.outfit.join(',')+u.vehicle;
      if(rig?.name!==key){
        if(rig){scene.remove(rig);disposeAvatar(rig)}
        rig=new THREE.Group();rig.name=key;rig.userData.peer=true;
        if(u.vehicle!=='car')rig.add(character(u.outfit));
        if(u.vehicle!=='walk')rig.add(ride(u.vehicle));
        scene.add(rig);rig.position.set(u.x,field.heightAt(u.x,u.z,u.y),u.z);clones.set(u.number,rig);
      }
      if(u.vehicle!=='car'){
        const moving=Math.hypot(u.x-rig.position.x,u.z-rig.position.z)>.08;
        const phase=performance.now()*.012;
        pose(rig.children[0],moving?Math.sin(phase):0,u.vehicle==='bike',moving?Math.cos(phase):0);
      }
      const next=new THREE.Vector3(u.x,field.heightAt(u.x,u.z,u.y),u.z);
      rig.position.lerp(next,rig.position.distanceToSquared(next)>144?1:1-Math.exp(-dt*13));
      rig.visible=!player.state.firstPerson||dist(rig.position,pos)>.45;
      rig.rotation.y+=Math.atan2(Math.sin(u.yaw-rig.rotation.y),Math.cos(u.yaw-rig.rotation.y))*(1-Math.exp(-dt*14));
    }
  }
  const besideCar=()=>player.state.vehicle==='walk'&&street.parked.visible&&street.parked.position.distanceTo(pos)<4;
  function interact(){
    if(active()){
      if(room.hunt.runner===room.number)hunt();
      else room.command='tag';
    }else if(route)hunt();
    else if(besideCar())drive('car');
    else if(player.state.vehicle!=='walk')drive('walk');
    else {
      const entry=doorway(pos);
      if(entry)enter(entry,true);
      else if(near)enter(current);
    }
  }
  $('depart').onclick=close;
  action.onclick=interact;$('phone').onclick=$('home').onclick=home;$('close').onclick=close;$('mapOpen').onclick=()=>map();
  addEventListener('keydown',e=>{
    if(e.code==='Escape')return close();
    if(!$('venue').hidden||!$('activity').hidden)return;
    if(document.body.classList.contains('intro')){if(panel.hidden&&e.code==='Enter'&&e.target===document.body)$('start').click();return}
    if(e.target.matches?.('input,select')||e.repeat)return;
    if(e.code==='KeyP')panel.hidden?home():close();
    if(!panel.hidden)return;
    if(e.code==='KeyB')drive('bike');
    if(e.code==='KeyC')drive('car');
    if(e.code==='KeyX')drive('walk');
    if(e.code==='KeyM')map();
    if(e.code==='KeyV')cam.click();
    if(e.code==='KeyE')interact();
  });
  player.state.firstPerson=true;
  const cam=$('cam');
  cam.onclick=()=>{
    if(player.state.vehicle!=='walk')return drive('walk');
    player.state.firstPerson=!player.state.firstPerson;
    cam.textContent=player.state.firstPerson?'3rd person':'1st person';
  };
  player.state.paused=true;
  if(validCode(invite))$('together').lastChild.textContent='Join '+invite;
  const intro=title(camera,render,player,field,together=>{
    travel(places[0]);
    if(together)validCode(invite)?join(invite,'join'):friends();
  });
  return dt=>{
    if(document.body.classList.contains('intro'))return intro();
    if(room.code||clones.size)updateOthers(dt);
    if(desk){desk.update();return}
    const t=performance.now();
    if(t-lastUpdate<125&&lastUpdate>=0)return;
    lastUpdate=t;
    const entry=doorway(pos);
    const found=nearest(pos);
    if(pinned&&dist(pos,pinned)>5)pinned=null;
    current=entry||pinned||found.p;
    near=!!(entry||pinned)||found.d<3.6;
    if(route){
      if(!route.tour&&Date.now()>route.end){route=null;target=null;toast('Time! Start another run in Hunt.')}
      else if(dist(pos,target)<15||current===target&&near){
        route.stops.shift();target=route.stops[0];
        if(target)toast('Next · '+target.name);
        else if(route.tour){route=null;complete('Walked from Franklin Street to Kenan.','UNC Visitors Center')}
        else{route=null;toast('You made it to Kenan!')}
      }
    }
    if(target&&!active()&&!route&&dist(target,pos)<7){toast('Arrived · '+target.name);target=null}
    $('place').textContent=near||found.d<18?(current.name==='Lenoir Hall'?'Top of Lenoir':current.name):'Chapel Hill';
    $('peers').textContent=room.code?'Room '+room.code:'Solo';
    $('route').textContent=(active()?huntText()+'  ':route?.tour?'Walk · ':route?clock(route.end-Date.now())+'  ':'')+(target?target.name+' · '+Math.round(dist(target,pos))+' m':'');
    const prompt=active()?(room.number===room.hunt.runner?'Hunt status':'Tag runner')
      :route?.tour?'Campus walk':route?'Run status':besideCar()?'Get in car'
      :player.state.vehicle==='car'?player.state.mph+' mph · Park':player.state.vehicle==='bike'?'Get off bike'
      :entry?'Enter '+entry.name:near?current.label:'';
    action.hidden=!prompt;
    if(prompt&&action.lastChild?.textContent!==prompt){
      const key=document.createElement('kbd');key.textContent='E';
      action.replaceChildren(key,prompt);
    }
    draw($('mini'),pos,280,here(),target,markers());
  };
}
