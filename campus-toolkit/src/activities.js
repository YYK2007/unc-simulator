import {hash} from './geom.js';
const memories={
  'Craige North':'North of Craige. That’s the entire promise.',
  'Hinton James':'You texted “almost there” from HoJo. Your friends can see the distance.',
  'Kenan Residence':'Your tailgate found the other Kenan. Great seats. Very quiet field.',
  'Morrison':'Ten floors. One person holding the elevator for their entire group project.',
  'Koury':'Your teammate is waiting at the pool. Send a better pin.',
  'Graham Residence':'Your study group is at Graham Memorial. Again.',
  'Carmichael Residence':'Someone in a jersey just asked where the stands are.',
  'Old East':'Your first-day photo has the entire Old Well line in the background.',
  'Old West':'Your roommate thinks the sunrise is on this side.',
  'Ehringhaus':'By the time you spell Ehringhaus the bus is gone. Try E-Haus.',
  'Horton':'The roommate who proposed a cleaning spreadsheet is up first.',
  'McIver':'The umbrella has three owners. Only one knows the sticker.',
  'Spencer':'Four coffees. One trip from Franklin. No tray.',
  'Alderman':'Find the blue umbrella. On second thought, find a more specific clue.',
  'Everett':'Race to Davis without stopping to say hey to twelve people.',
  'Lewis':'Reassemble the quad panorama before the group chat sees it.',
  'McClinton':'A returning grad needs a pin for the right hall.',
  'Stacy':'The dryer returned an odd number of socks.',
  'Grimes':'The Upper Quad picnic has attracted a very confident squirrel.',
  'Mangum':'Intercept a flying disc before it takes out the picnic.',
  'Manly':'Return the disc. Account for a crosswind and an ambitious hammock.',
  'Ruffin':'Land the final disc in the laundry basket.',
  'Alexander':'Film all four Connor stops before the camera roll fills.',
  'Connor':'Four group members volunteered to make the title slide.',
  'Joyner':'Your friend’s clue is a close-up of a brick on Raleigh Street.',
  'Winston':'Identify the South Road bus from the sound of brakes.',
  'Avery':'Follow your friend’s chalk arrows. Two of them are actually leaves.',
  'Parker':'Announce the tailgate lineup like it’s a national final.',
  'Teague':'Start a wave all the way down Stadium Drive.',
  'Craige':'Eight people. Eight 9 AMs. One mirror.',
  'Hardin':'The moving cart is on Hardin. The driver is also on Hardin.',
  'Ram Village':'Five buildings are contributing to the potluck. Everyone brought cups.',
  'Granville':'The Agora breakfast relay starts when someone admits they’re still in bed.',
  'Baity':'Find a picnic table with enough seats for the whole family.'
};
const games={
  roast:['Coffee cupping','Your espresso cooled while you compared notes. Reconstruct the tasting order.','Aroma Acidity Body'],
  study:['Study sprint','Your study group is typing. Nobody has opened the document. Repeat the flashcard sequence.','Read Note Review'],
  archive:['Archive hunt','Restore the order of the collection before the exhibit opens.','Date Author Shelf'],
  chime:['Bell rehearsal','Repeat the chimes from memory.','Low Middle High'],
  quad:['Relay','Hit each checkpoint in order.','Left Sprint Right'],
  stars:['Star navigation','Memorize your route across the dome.','Polaris Vega Altair'],
  trees:['Canopy count','Remember the pattern of leaves against the sky.','Bud Leaf Branch'],
  pit:['Flyer dodge','Make it across the Pit without joining another mailing list.','Smile Sidestep Wave'],
  arts:['Curtain call','The stage manager lost the cue sheet. Rehearse the sequence.','Lights Sound Go'],
  cheer:['Rush Franklin','Time the chant with your section.','Let’s Go Blue'],
};
export function activity(root,p,complete){
  const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;root.append(n);return n};
  const btn=(text,fn)=>{const b=el('button',text);b.onclick=fn;b.style.margin='3px';return b};
  el('div',p.name).className='eyebrow';
  if(p.name==='Old Chapel Hill Cemetery'){
    const note='The first recorded burial here was in 1798, for student George Clarke. A low stone wall marks the historic division between the Black and white sections. Many graves in the Black sections have no inscribed marker.';
    el('h2','The wall through the grounds');el('p',note);
    btn('Save to journal',()=>complete(note));return;
  }
  if(p.type==='directory'||p.type==='memorial'){
    const [question,answer,other,note]={
      'Military & Veteran Student Success Center':['Where is the center on South Campus?','SASB South','SASB North','Look for room 1310 in the Student and Academic Services Building South.'],
      'Amber Alley':['What gave Amber Alley its name?','Lights in the passage','A shop window','Ted Danziger named the alley for the amber lights on the way to the Rams Head Rathskeller. The left stairs lead down toward Rosemary.'],
      'Morehead sundial':['What casts the shadow across the dial?','A gnomon','A pendulum','The raised blade is called a gnomon. Follow the edge of its shadow to read local solar time.'],
      'Unsung Founders Memorial':['What do the bronze figures support at the real memorial?','A table','A bell','Do Ho Suh’s memorial honors the free and enslaved Black people who built the university.'],
      'Caldwell Monument':['Who is remembered by this obelisk?','Joseph Caldwell','William Davie','Caldwell was the university’s first president.'],
      'Thomas Wolfe Memorial':['Which novel does the angel on Wolfe’s memorial recall?','Look Homeward, Angel','Of Time and the River','Thomas Wolfe studied at Carolina. His memorial now stands between Murphey and Greenlaw.'],
      'University seal':['What do Lux and Libertas mean?','Light and liberty','Truth and wisdom','The university motto means light and liberty. A compass marks the seal’s location in this game.']
    }[p.name];
    el('h2',question);
    const line=el('p','Take a look at the landmark.');
    for(const word of (p.name.length%2?[answer,other]:[other,answer]))btn(word,()=>{
      if(word!==answer){line.textContent='Look again.';return}
      root.replaceChildren();el('h2',p.name);el('p',note);btn('Save to journal',()=>complete(note));
    });
    return;
  }
  if(p.type==='well'){
    el('h2','First day luck');el('p','One sip, four points. You still have to attend class.');
    btn('Take a sip',()=>complete('4.0 pending attendance.'));return;
  }
  if(p.type==='cain'){
    el('h2','A summer in four acts');el('p','Build a plan in the east wing. Put the four Morehead-Cain summer experiences in order.');
    const steps=['Outdoor leadership','Civic collaboration','Global perspective','Professional experience'];
    let i=0; const msg=el('p','First summer');
    for(const j of [2,0,3,1]){
      const b=btn(steps[j],()=>{
        if(j!==i){msg.textContent='Suf suggests starting with '+steps[i]+'.';return}
        b.disabled=true;b.style.opacity='.4';if(++i===4)complete('Your four summers are planned.');else msg.textContent='Summer '+(i+1);
      });
    }return;
  }
  if(p.type==='parking'){
    el('h2','Where did we park?');
    const spot=1+Math.floor(Math.random()*12),row=Math.ceil(spot/4),bay=(spot-1)%4+1;
    const note=el('p','Your only photo shows row '+row+', space '+bay+'. Count from the top left.');
    const grid=el('div','');grid.className='squares laundry';
    for(let i=1;i<=12;i++)grid.append(btn('Car',()=>{
      if(i===spot)complete('Found it. The bus would have been faster.');
      else note.textContent='Somewhere else, a very similar car just beeped. Row '+row+', space '+bay+'.';
    }));
    return;
  }
  if(p.type==='swim'){
    el('h2','Koury · One length');
    const status=el('p','Alternate left and right. Tap in the green to move five metres.');
    const bar=el('div','');bar.className='stroke';
    const needle=document.createElement('i');bar.append(needle);
    let strokes=0;
    for(const [i,label] of ['Left','Right'].entries())btn(label,()=>{
      const x=(needle.getBoundingClientRect().x-bar.getBoundingClientRect().x)/bar.clientWidth;
      if(i!==strokes%2||Math.abs(x-.5)>.17)status.textContent='Try the '+(strokes%2?'right':'left')+' arm in the green.';
      else if(++strokes===5)complete('25 m · Your goggles have left two permanent rings.');
      else status.textContent=strokes*5+' / 25 m · '+(strokes%2?'Right':'Left')+' next';
    });
    return;
  }
  if(p.type==='news'){
    el('h2','Front page deadline');
    const line=el('p','Pick a headline for the student paper. Keep it under 42 characters.');
    for(const title of ['One free slice, 300 new club members','Local student discovers that their group project is actually a solo assignment','Cobb kitchen reaches capacity again']){
      btn(title,()=>{
        if(title.length>=42)line.textContent='That headline took the entire front page. Try a shorter one.';
        else complete('In print · '+title);
      });
    }
    return;
  }
  if(p.type==='party'){
    el('h2','Party bingo');
    el('p','Mark the squares as the night unfolds. Three in a row gets you out before cleanup.');
    const stories=[
      ['“Tiny get-together”','There’s a second line to get into the first line.'],
      ['Dress code','The host and six other guys are wearing the same polo.'],
      ['DJ request','He says he’ll get to your song. He’s playing his own remix again.'],
      ['Group photo','Everyone is here. Nobody has looked up from the group chat.'],
      ['Plus one','Someone brings a friend, a roommate and a couch.'],
      ['Theme','The theme is beach. The floor is somehow sandy.'],
      ['Party next door','Your neighbors ask for the address. They’re already here.'],
      ['Door list','The guy with the clipboard is looking at his economics homework.'],
      ['Irish goodbye','A friend announces they’re sneaking out for the third time.']
    ];
    const clue=el('p',''),grid=el('div','');clue.className='feature';grid.className='squares';
    const left=stories.map((_,i)=>i);
    let index;
    const next=()=>{index=left.splice(Math.floor(Math.random()*left.length),1)[0];clue.textContent=stories[index][1]};
    const marked=new Set();
    const lines=['012','345','678','036','147','258','048','246'];
    stories.forEach(([label],i)=>{
      const b=btn(label,()=>{
        if(i!==index){clue.textContent='Try another square. '+stories[index][1];return}
        b.disabled=true;marked.add(i);
        if(lines.some(line=>[...line].every(n=>marked.has(+n))))complete('Bingo! You escaped with both shoes.');
        else next();
      });grid.append(b);
    });
    next();return;
  }
  if(p.type==='dorm'){
    el('h2','Laundry room');
    el('p',Object.entries(memories).find(([key])=>p.name.includes(key))?.[1]||'Somebody has been “on the way down” for thirty minutes.');
    el('p','Match the socks before your roommate claims the dryer.');
    const board=el('div','');board.className='squares laundry';
    const colors=['Sky','Navy','Checks','Stripes'],deck=[...colors,...colors];
    let last,matched=0;
    while(deck.length){
      const item=deck.splice(Math.floor(Math.random()*deck.length),1)[0];
      const b=btn('?',()=>{
        if(b===last)return;
        if(last?.textContent===item){
          last.disabled=b.disabled=true;b.textContent=item;last=null;
          if(++matched===4)complete('Eight socks accounted for. The dryer is under investigation.');
        }else{
          if(last)last.textContent='?';
          b.textContent=item;last=b;
        }
      });board.append(b);
    }
    return;
  }
  const [title,blurb,words]=games[p.type]||games.study;
  el('h2',title);
  el('p',blurb);
  const options=words.split(' '),display=el('div',''),status=el('p',''),controls=el('div','');
  display.className='feature';
  let level=1,seq=[],timer,deadline;
  function start(){
    const seed=hash(p.name+level+Date.now());
    seq=Array.from({length:level+2},(_,i)=>options[Math.floor(seed*3**(i+1))%3]);
    display.textContent=seq.join('  ·  ');status.textContent='Round '+level+' / 3  ·  Remember the order';
    controls.replaceChildren();
    timer=setTimeout(()=>{
      display.textContent='Your turn';let idx=0;deadline=Date.now()+8500;
      timer=setInterval(()=>{
        status.textContent='Repeat in order · '+Math.max(0,Math.ceil((deadline-Date.now())/1000))+'s';
        if(Date.now()>=deadline)retry();
      },100);
      for(const word of options)controls.append(btn(word,()=>{
        if(seq[idx++]!==word)return retry();
        display.textContent=seq.slice(0,idx).join(' · ');
        if(idx===seq.length){
          clearInterval(timer);
          if(++level===4)complete('Cleared '+p.name+'!');else start();
        }
      }));
    },2000+level*480);
  }
  function retry(){
    clearInterval(timer);display.textContent='Try that one again.';status.textContent='';
    controls.replaceChildren(btn('Replay round',start));
  }
  controls.append(btn('Start',start));
  return ()=>clearTimeout(timer);
}
