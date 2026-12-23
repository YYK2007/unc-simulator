// Replit and the local server share a room service. Attach it once to the
// existing HTTP server. Only upgrades on /uncsimulator/room are handled.
import {WebSocketServer} from 'ws';
import {outfit} from './src/outfit.mjs';
import {createMatch,tick} from './src/match.mjs';
import {counters as lenoir} from './src/lenoir.mjs';
import {counters as union} from './src/union.mjs';
import {counters as agora} from './src/agora.mjs';
import {counters as chase} from './src/chase.mjs';
import {menus,extraCourse} from './src/menu.mjs';

const clamp=(a,n)=>Number.isFinite(a)?Math.max(-n,Math.min(a,n)):0;
function diningState(p){
  if(!p)return;
  const shop=typeof p.hall==='string'&&/^shop:.{1,70}$/.test(p.hall);
  const hall=shop||p.hall==='union'||p.hall==='chase'||p.hall==='agora'?p.hall:'lenoir';
  const counters={union,chase,lenoir,agora}[hall];
  const stairs=hall==='union'||hall==='lenoir'||hall==='shop:Raising Cane’s';
  const state={hall,x:clamp(p.x,16),z:clamp(p.z,16),floor:stairs&&p.floor===1?1:0,yaw:clamp(p.yaw,1e6)};
  const {counter,dish}=p;
  if(p.seated)state.seated=true;
  if(Number.isInteger(counter)&&Number.isInteger(dish)&&(shop?counter>=0&&counter<3&&dish===0:counters[counter]?.menu[dish])){
    const combo=!shop&&counters[counter].id==='chicken'&&!!p.combo;
    const dishes=shop&&menus.get(hall.slice(5))?.[1];
    if(dishes)for(const key of ['side','beverage']){
      if(!Array.isArray(p[key]))continue;
      const [i,d]=p[key];
      if(Number.isInteger(i)&&d===0&&extraCourse(dishes[counter],dishes[i])===key)state[key]=[i,0];
    }
    const buffet=hall==='chase'||hall==='agora'||hall==='lenoir'&&counters[counter].floor===1;
    if(buffet&&!['drinks','scoop'].includes(counters[counter].id)){
      for(const key of ['side','beverage']){
        if(!Array.isArray(p[key]))continue;
        const [i,d]=p[key],s=counters[i];
        if(Number.isInteger(i)&&Number.isInteger(d)&&s?.menu[d]&&s.floor===counters[counter].floor&&
          s.id!=='scoop'&&(s.id==='drinks')===(key==='beverage'))state[key]=[i,d];
      }
    }
    const pieces=combo?5:3+(state.side?3:0)+(state.beverage?1:0);
    Object.assign(state,{counter,dish,combo,seated:!!p.seated,bites:Math.max(0,clamp(p.bites,pieces)|0)});
    if(state.bites===pieces&&(p.reaction==='complain'||p.reaction==='like'))state.reaction=p.reaction;
  }
  return state;
}

function sync(r,user,b,now){
  Object.assign(user,{x:clamp(b.x,2210),y:clamp(b.y,125),z:clamp(b.z,2710),yaw:clamp(b.yaw,1e6),seen:now,
    outfit:outfit(b.outfit),
    vehicle:['car','bike'].includes(b.vehicle)?b.vehicle:'walk'});
  if(b.hunt==='start'&&r.users.size>=2&&(!r.hunt||r.hunt.result)){
    r.hunt={runner:user.number,start:now,next:now+30000,until:now+300000,pin:{x:user.x,z:user.z,at:now}};
    r.pin=null;
  }
  const h=r.hunt;
  const runner=[...r.users.values()].find(u=>u.number===h?.runner);
  if(h&&!h.result&&runner&&b.hunt==='tag'&&user!==runner&&now-h.start>=12000&&now<h.until&&Math.abs(user.y-runner.y)<2.4&&Math.hypot(user.x-runner.x,user.z-runner.z)<=9){
    h.result='Player '+user.number+' caught the runner!';
  }
  if(h&&!h.result&&b.hunt==='end'&&runner===user)h.result='Runner ended the hunt.';
  const hunting=h&&!h.result;
  user.lenoir=hunting?undefined:diningState(b.lenoir);
  if(b.pin&&!hunting)r.pin={at:now,x:clamp(b.pin.x,2210),z:clamp(b.pin.z,2710),by:user.number};
  const sport=!hunting&&['football','hoops'].includes(b.sport)?b.sport:null;
  const venue=sport&&typeof b.venue==='string'&&/^[wr][0-9]{1,12}$/.test(b.venue)?b.venue:'';
  const game=sport?sport+venue:null;
  const team=b.team===0||b.team===1?b.team:2;
  if(game!==user.game||user.team!==team){delete user.slot;user.sport=sport;user.venue=venue;user.team=team;user.game=game;user.control=null}
  let match;
  if(sport){
    match=r.games[game];
    if(!match||b.rematch&&now>=match.until)match=r.games[game]=createMatch(sport,now);
    if(b.team===0||b.team===1){
      user.slot??=[2*b.team,2*b.team+1].find(i=>![...r.users.values()].some(u=>u.game===game&&u.slot===i));
      user.control??={};
      Object.assign(user.control,{x:clamp(b.dx,1),y:clamp(b.dy,1)});
      if(['shoot','pass','block'].includes(b.act))Object.assign(user.control,{
        act:b.act,aim:clamp(b.aim,1e6),release:Math.max(0,clamp(b.release,2))
      });
    }
    if(b.cheer&&now-(match.lastCheer||0)>300){match.cheers=(match.cheers||0)+1;match.lastCheer=now}
  }
  return {now,match,hunt:h,count:r.users.size,slot:user.slot,number:user.number,pin:r.pin,others:[...r.users.values()].filter(u=>u!==user&&(!hunting||Math.hypot(u.x-user.x,u.z-user.z)<42)).map(({x,y,z,yaw,number,sport,venue,slot,outfit,vehicle,lenoir})=>({x,y,z,yaw,number,sport,venue,slot,outfit,vehicle,lenoir:hunting?undefined:lenoir}))};
}

const clients=new Set(['https://uncsimulator.pages.dev','https://yusufkusibati.com','https://www.yusufkusibati.com',
  'https://youssefkusibati.com','https://www.youssefkusibati.com']);

export function attachSimulator(server){
  const rooms=new Map();
  const wss=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:false});
  function remove(r,user){
    if(!r.users.delete(user.id))return;
    if(r.hunt?.runner===user.number&&!r.hunt.result)r.hunt.result='Runner left the room.';
    if(!r.users.size)rooms.delete(r.code);
  }
  const timer=setInterval(()=>{
    const now=Date.now();
    for(const r of rooms.values()){
      for(const u of r.users.values())if(now-u.seen>22000){remove(r,u);u.socket.terminate()}
      if(!r.users.size)continue;
      const h=r.hunt;
      if(h&&!h.result){
        const runner=[...r.users.values()].find(u=>u.number===h.runner);
        if(!runner)h.result='Runner left the room.';
        else if(now>=h.until)h.result='Time! The runner escaped.';
        else if(now>=h.next){
          h.pin={x:runner.x,z:runner.z,at:now};
          h.next+=30000;
        }
      }
      for(const [game,m] of Object.entries(r.games)){
        if(![...r.users.values()].some(u=>u.game===game)){delete r.games[game];continue}
        const controls={};
        for(const u of r.users.values())if(u.game===game&&u.slot!=null&&now-u.seen<650)controls[u.slot]=u.control;
        tick(m,controls,now,Math.min(.08,(now-r.at)/1000));
        for(const c of Object.values(controls))delete c.act;
      }
      r.at=now;
    }
  },33);
  timer.unref();
  server.once('close',()=>clearInterval(timer));

  function accept(socket){
    let r,user,windowStart=Date.now(),sent=0;
    const deadline=setTimeout(()=>socket.close(1008),8000);
    function reject(error){
      socket.send(JSON.stringify({error}));socket.close(1008);
    }
    socket.on('error',()=>socket.terminate());
    socket.on('close',code=>{
      clearTimeout(deadline);
      if(user?.socket!==socket)return;
      // Keep the seat briefly after a network drop. An intentional leave is immediate.
      if(code===1000)remove(r,user);
    });
    socket.on('message',(data,binary)=>{
      if(socket.readyState!==1)return;
      const now=Date.now();
      if(now-windowStart>=1000){sent=0;windowStart=now}
      if(++sent>48||binary||socket.bufferedAmount>65536)return socket.close(1008);
      let body;
      try{body=JSON.parse(data)}catch{return reject('Invalid update')}
      if(!body||typeof body!=='object')return reject('Invalid update');
      if(!user){
        const {room:code,id,open}=body;
        if(typeof code!=='string'||!/^[A-Z0-9]{5}$/.test(code)||typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id))return reject('Invalid room');
        r=rooms.get(code);
        if(open==='create'){
          if(r)return reject('That code is taken. Create another room.');
          if(rooms.size>=128)return reject('Rooms are busy. Try again soon.');
          r={code,users:new Map(),games:{},at:now};
          rooms.set(code,r);
        }
        if(!r||!['join','resume','create'].includes(open))return reject('Room not found. Check the code.');
        user=r.users.get(id);
        if(!user){
          if(open==='resume')return reject('Your seat expired. Join the room again.');
          const number=[1,2,3,4].find(n=>![...r.users.values()].some(u=>u.number===n));
          if(!number)return reject('Room full. Four players are already here.');
          user={number,id};
          r.users.set(id,user);
        }else user.socket.terminate();
        clearTimeout(deadline);
        user.socket=socket;
      }
      socket.send(JSON.stringify(sync(r,user,body,now)));
    });
  }
  server.on('upgrade',(req,socket,head)=>{
    if(req.url!=='/uncsimulator/room')return;
    const origin=req.headers.origin;
    const local=/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host)&&origin==='http://'+req.headers.host;
    if(wss.clients.size>=512||origin&&!local&&!clients.has(origin))return socket.destroy();
    wss.handleUpgrade(req,socket,head,accept);
  });
}

