// One simulation for offline practice and the shared room. Blue attacks right.
export function createMatch(sport,now) {
  return {sport,down:1,first:192.4,until:now+90000,score:[0,0],owner:0,lock:now+800,players:[0,1,2,3].map(i=>({x:i<2?140:460,y:i%2?205:106}))};
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function tick(m,controls,now,dt){
  if(m.practice)m.until=now+90000;
  if(now>=m.until&&!m.flight)return;
  const football=m.sport==='football',p=m.players;
  function reset(team){
    if(m.practice)team=0;
    m.owner=team*2;m.lock=now+850;
    m.down=1;m.first=team?407.6:192.4;
    p.forEach((a,i)=>Object.assign(a,{x:i<2?140:460,y:i%2?205:106}));
  }
  if(m.flight){
    if(now<m.flight.end)return;
    const {hit,team,points}=m.flight;
    if(hit)m.score[team]+=points;
    m.result={text:hit?(team?'White':'Blue')+' +'+points+' · '+(m.flight.perfect?'Perfect release':'Basket'):m.flight.miss,hit,at:now};
    const f=m.flight;
    delete m.flight;
    if(!m.practice){
      if(hit)reset(1-team);
      else{
        const sign=team?1:-1;
        const x=Math.max(20,Math.min(580,f.gx+sign*(f.blocked?17:68)));
        const y=Math.max(20,Math.min(280,f.gy+(f.gy>150?26:-26)));
        m.rebound={fromX:f.gx,fromY:f.gy,x,y,start:now,blocked:f.blocked};
      }
    }
    return;
  }
  const ball=p[m.owner],team=m.owner>>1;
  if(!football&&!m.practice&&!m.rebound)for(let i=0;i<4;i++){
    const defender=p[i];
    if((i>>1)!==team&&controls[i]?.act==='block'&&now>=(defender.ready||0)){
      defender.jump=now;defender.ready=now+1250;
    }
  }
  for(let i=0;i<(m.practice?1:4);i++){
    const a=p[i],side=i>>1,dir=side?-1:1,goal=side?38:562;
    let {x,y,act}=controls[i]||{};
    if(m.rebound&&!controls[i]){
      x=m.rebound.x-a.x;y=m.rebound.y-a.y;
    }else if(!controls[i]){
      const chasing=(m.owner^2)===i;
      const mark=chasing?ball:p[i^2];
      const attack=side===team;
      x=attack?goal-a.x:mark.x+dir*(chasing?0:35)-a.x;
      y=attack?(i===m.owner?150+Math.sin(now*.005)*66:(ball.y>150?60:242))-a.y:mark.y-a.y;
      if(i===m.owner&&now>=m.lock){
        if(football&&distance(a,p[i^2])<49&&now>=(m.dash||0))act='shoot';
        else if(!football&&Math.abs(x)<126)act='shoot';
        else if(distance(a,p[i^2])<31 && (p[i^1].x-a.x)*dir>-15)act='pass';
      }
    }
    const speed=dt*(football?.47:1)*(controls[i]?151:i===m.owner?106:98)/Math.max(1,Math.hypot(x,y));
    a.x=Math.max(18,Math.min(582,a.x+x*speed));a.y=Math.max(18,Math.min(282,a.y+y*speed));
    if(!m.rebound&&i===m.owner){
      if(football&&(a.x-goal)*dir>=0){
        m.score[team]+=6;reset(1-team);return;
      }
      if(now<m.lock&&!controls[i])continue;
      if(act==='pass'){
        if(now<(m.passUntil||0))continue;
        m.owner=i^1;m.lock=m.passUntil=now+330;return;
      }
      if(act==='shoot'&&!football){
        const d=Math.hypot(goal-a.x,150-a.y),angle=Math.atan2(150-a.y,goal-a.x);
        const error=(controls[i]?.aim??angle)-angle;
        const release=controls[i]?.release??0;
        const perfect=release>=.46&&release<=.64;
        const defended=!m.practice&&p.some((b,j)=>(j>>1)!==team&&distance(b,a)<36);
        const blocked=!m.practice&&p.some((b,j)=>(j>>1)!==team&&distance(b,a)<51&&now-b.jump<480);
        const limit=(defended?98:190)+(perfect?49:0);
        const miss=blocked?'Blocked':d>=limit?defended?'Contested':'Too far':
          Math.cos(error)<Math.cos((perfect?.31:.21)+11/Math.max(10,d))?'Off target':
          release>.74?'Late release':release>.18&&release<.36?'Early release':'';
        const hit=!miss;
        m.flight={x:a.x,y:a.y,gx:blocked?a.x-dir*23:goal,gy:blocked?a.y:hit?150:150+(Math.sin(error)<0?-24:24),
          end:now+560,team,hit,blocked,miss,perfect,points:d>145?3:2};return;
      }
      if(act==='shoot'&&football&&now>=m.lock&&now>=(m.dash||0)){
        a.x=Math.max(18,Math.min(582,a.x+dir*36));m.lock=now+240;m.dash=now+2300;
        if((a.x-goal)*dir>=0){m.score[team]+=6;reset(1-team);return}
      }
    }
  }
  if(m.rebound){
    if(now-m.rebound.start<(m.rebound.blocked?250:540))return;
    let best=25;
    for(let i=0;i<4;i++){
      const d=distance(p[i],m.rebound);
      if(d<best){best=d;m.owner=i}
    }
    if(best<25){
      m.lock=now+620;
      m.result={text:(m.owner<2?'Blue':'White')+' rebound',at:now};
      delete m.rebound;
    }
    return;
  }
  if(!m.practice&&now>=m.lock)for(let i=0;i<4;i++)if((i>>1)!==team&&distance(p[i],ball)<18){
    if(!football){m.owner=i;m.lock=now+700;break}
    // Spot the ball and line up for the next snap.
    const spot=ball.x, gained=team?spot<=m.first:spot>=m.first;
    const offense=gained||m.down<4?team:1-team,dir=offense?-1:1;
    m.down=gained||offense!==team?1:m.down+1;
    if(m.down===1)m.first=Math.max(38,Math.min(562,spot+dir*52.4));
    m.owner=offense*2;m.lock=now+550;
    p.forEach((a,j)=>{
      a.x=Math.max(18,Math.min(582,spot+((j>>1)===offense?0:64)*dir));
      a.y=j%2?224:76;
    });
    break;
  }
}
