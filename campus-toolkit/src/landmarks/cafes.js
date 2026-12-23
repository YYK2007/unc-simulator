// Compact interpretations of twelve local café interiors. Photo notes in research/Cafes.md.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {parts,texture,labels} from './lenoirModel.js';
import {person} from './lenoirSeating.js';
import {rng} from '../geom.js';

// Wall, woodwork, counter, upholstery, floor and the counter width.
const rooms={
  'Cha House':              ['#e9e5db','#c4925c','#e8dece','#252522','#706962',6.77],
  'Ben & Jerry’s':          ['#84bada','#ae7343','#f7eee5','#5d973d','#cbba97',7.23],
  'Cold Stone':             ['#ebdfc1','#7d2c2d','#302929','#bb3534','#d7cfbd',8.13],
  'Carolina Coffee Shop':   ['#994f36','#4f291d','#42281e','#40231c','#89633f',7.59],
  'Insomnia Cookies':       ['#512964','#34223e','#262127','#8a578c','#a4978b',7.16],
  'Moge Tee':               ['#e2cab7','#c88757','#f5ddd3','#ad623e','#c69267',7.48],
  'Yaya Tea':               ['#ebdfcc','#a77345','#734b2d','#2e383d','#928d80',7.04],
  'Starbucks · East Franklin':['#737675','#78402a','#e6e2da','#473c35','#897971',7.66],
  'Courtyard Cafe':         ['#e9e4d7','#a87a48','#b4b6b2','#456f86','#576676',8.54],
  'Caffè Driade':           ['#c3a77b','#644125','#c8bb90','#456664','#8c8272',7.08],
  'Caribou Coffee':         ['#b37741','#75452a','#49362d','#3c5142','#ac7642',7.16],
  'Starbucks':             ['#bba691','#4c3428','#a4ae59','#75583b','#c0b198',7.37],
};
const cream='#fff7e5',slate='#27282a',steel='#a5a9a6',amber='#ffd286',navy='#163658',blue='#7fbcdf';
const sides=[-1,1],pi=Math.PI;

export function cafes(scene,plan,name){
  if(!Object.hasOwn(rooms,name))return;
  const [wall,wood,top,seat,floor,width]=rooms[name];
  const cha=name==='Cha House',ben=name==='Ben & Jerry’s',cold=name==='Cold Stone',coffee=name==='Carolina Coffee Shop';
  const cookies=name==='Insomnia Cookies',moge=name==='Moge Tee',yaya=name==='Yaya Tea',franklin=name==='Starbucks · East Franklin';
  const court=name==='Courtyard Cafe',driade=name==='Caffè Driade',caribou=name==='Caribou Coffee',eastgate=name==='Starbucks';
  const tea=cha||moge||yaya,ice=ben||cold,brick=coffee||franklin||cold,boards=labels();
  const g=parts(),glass=parts(),{box,round,add,oval,rod}=g,sign=boards.sign;
  const rand=rng(214+Math.round(width*100)),printed=[];

  // A floor, an architectural finish and an illustrated frieze share one sheet.
  const map=texture(1024,1024,c=>{
    function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
    function spot(x,y,r,color){
      c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill();
    }
    function words(str,x,y,w,size,color=cream){
      c.fillStyle=color;c.textAlign='center';c.font='bold '+size+'px Georgia';c.fillText(str,x,y,w);
    }
    rect(0,0,1024,1024,slate);
    // Long boards, staggered stone, square cafeteria carpet or polished tile.
    const planks=coffee||caribou||moge;
    const w=planks?128:franklin?64:32,h=planks?11:32;
    for(let y=0;y<512;y+=h)for(let x=y/h%2&&w>32?-w/2:0;x<512;x+=w){
      rect(x,y,w-.61,h-.61,floor);
      rect(x,y,w-.61,h-.61,rand()<.5?'#fff1cf12':'#1c171111');
      if(planks||court)for(let j=1;j<h;j+=2)rect(x+rand()*7,y+j,w*.84,.8,'#25140821');
    }
    for(let i=0;i<3900;i++)rect(rand()*510,rand()*510,1.6,1.3,i%2?'#fff6df25':'#371d1424');
    function shadow(x,y,w,h){
      c.save();c.translate(x,y);c.scale(w,h);
      const shade=c.createRadialGradient(0,0,0,0,0,1);
      shade.addColorStop(0,'#0f0b0ada');shade.addColorStop(1,'#20130400');
      rect(-1,-1,2,2,shade);c.restore();
    }
    for(const t of plan.tables)shadow(256+t.x*54,(1.45+t.z)*55.5,103,79);
    for(let x=110;x<420;x+=68)shadow(x,94,115,56);
    rect(512,0,512,512,brick?'#cba887':wood);
    if(brick||eastgate||yaya){
      for(let j=0;j<23;j++)for(let i=0;i<10;i++){
        const x=512+i*56-(j%2)*28;
        rect(Math.max(512,x),j*23,Math.min(x+54,1024)-Math.max(x,512),21,
          brick?['#a75f45','#ae6742','#8a4832','#ba6b49'][Math.floor(rand()*4)]:
          [cream,'#bca280','#cfbdac','#e8d4bd'][Math.floor(rand()*4)]);
      }
    }else for(let i=0;i<970;i++)rect(513+rand()*507,rand()*493,1.4,46,i%2?'#ffdab428':'#32180928');
    rect(0,512,1024,512,cha?slate:driade?'#98bed0':ben?'#75bfed':franklin?'#a86543':yaya?'#2a603f':wood);
    if(cha){
      for(let i=0;i<4;i++){
        const x=128+i*256;
        words(['MILK TEA','FRUIT TEA','SPECIALS','TOPPINGS'][i],x,588,211,32);
        rect(x-102,607,204,3,cream);
        const lines=[['Black','Jasmine','Taro','Oolong'],['Passion fruit','Mango','Peach','Lime'],
          ['Matcha','Cold brew','Teapresso','Limeade'],['Boba','Aloe','Grass jelly','Cheese cap']][i];
        lines.forEach((v,j)=>words(v,x,674+68*j,218,31,j%2?cream:'#cdd8c0'));
      }
    }else if(driade||ben){
      for(let j=0;j<9;j++)spot(85+j*135,611+rand()*63,51,cream);
      for(let j=0;j<15;j++)spot(j*80,1030+rand()*98,ben?264:317,j%2?'#4e854b':'#68944b');
      if(driade)for(let j=0;j<28;j++){
        const x=rand()*1024;
        rect(x,519,4+rand()*17,530,j%2?'#473e29':'#55452b');
        for(let k=0;k<23;k++)spot(x+rand()*146-73,504+rand()*319,rand()*36,
          ['#315534','#799b41','#587836','#99b95d','#203e27'][k%5]);
      }
      if(ben){
        // An original basketball court in rolling hills.
        rect(110,715,11,277,steel);rect(99,684,196,33,cream);rect(239,737,118,10,'#e36433');
        spot(579,763,93,'#de6c33');
        rect(488,758,183,7,slate);rect(575,672,7,183,slate);
        for(const a of sides)for(let j=-67;j<=67;j++)rect(578+a*(32+j*j*.006),763+j,6,2,slate);
        words('23',838,925,180,140,cream);
      }
    }else if(franklin){
      // Original branches, seeds and leaves in blue, black and cream on brick.
      for(let j=0;j<18;j++)for(let i=0;i<16;i++)rect(70*i-(j%2)*35,512+29*j,68,27,j%2?'#bd8455':'#bf7754');
      for(let i=0;i<37;i++){
        const x=i*27+19,y=764+Math.sin(i*.29)*82;
        spot(x,y,19,slate);spot(x,y,12,blue);
        const side=i%2?1:-1;
        for(let j=1;j<14;j++){
          const r=Math.sin(j*.226)*17;
          spot(x+j*2.4,y+j*8*side,r+3,slate);spot(x+j*2.4,y+j*8*side,r,j%3?blue:cream);
        }
      }
    }else if(yaya){
      for(let i=0;i<7500;i++)spot(rand()*1024,512+rand()*512,rand()*11,['#458352','#274324','#36633b','#568243'][i%4]);
      words('Meet me',512,726,730,104);words('at the Pit',512,877,840,120);
    }else if(coffee||caribou){
      rect(0,512,1024,512,coffee?'#dccdb4':'#503018');
      for(let i=0;i<110;i++){
        const h=36+rand()*149;rect(i*10,914-h,12,h,i%3?'#8e7c65':'#735c4b');
      }
      for(let j=0;j<3;j++)rect(356+j*16,889-j*18,312-j*32,18,cream);
      for(let j=0;j<5;j++)rect(407+j*50,706,14,152,cream);
      for(let j=0;j<86;j++)rect(371+j,714-j,281-2*j,2,cream);
      rect(366,706,292,16,cream);rect(463,806,18,48,cream);
      words('CHAPEL HILL',512,985,462,49);
    }else{
      rect(0,512,1024,512,cookies?'#2f153d':moge?'#f6d7bd':cold?'#9a172c':navy);
      for(let j=0;j<34;j++)spot(rand()*1024,544+rand()*420,1+rand()*6,cream);
      for(let j=0;j<3;j++){
        const x=196+j*316;
        if(cookies){
          spot(x,756,118,j===1?'#844830':'#e9b568');
          for(let i=0;i<32;i++)spot(x+rand()*158-79,675+rand()*155,5+rand()*7,j===1?cream:'#5e321c');
        }else if(cold){
          for(let k=0;k<145;k++)rect(x-k*.61,917-k,k*1.22+1,2,'#d89354');
          spot(x,737,94,['#794135','#e8bd87','#f5999c'][j]);spot(x-49,687,34,cream);
        }else{
          rect(x-29,599,11,98,slate);rect(x-66,672,132,201,cream);
          rect(x-57,702,114,157,['#b07b48','#8cb378','#cf6851'][j]);
          if(moge)for(let k=0;k<13;k++)spot(x-46+rand()*91,829+rand()*23,8,slate);
        }
      }
      words(cookies?'WARM FROM THE OVEN':moge?'FRESH FRUIT TEA':cold?'SCOOP    •    MIX    •    SERVE':'TAKE A BREAK',512,979,783,49);
    }
  });
  function panel(x,y,z,w,h,yaw,left=0,t=512,a=1024,b=512){
    const p=new T.PlaneGeometry(w,h);
    if(yaw===null)p.rotateX(-pi/2);else p.rotateY(yaw);
    const uv=p.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,(left+2+(a-4)*uv.getX(i))/1024,1-(t+2+(b-4)*(1-uv.getY(i)))/1024);
    printed.push(p.translate(x,y,z));
  }
  panel(0,-.005,3.165,9.52,9.23,null,0,0,512);
  box(0,1.97,-1.45,9.56,3.95,.1,wall);
  const ceiling=caribou||franklin?slate:driade?wood:'#e5dfd5';
  box(0,3.99,3.166,9.56,.1,9.24,ceiling);
  for(const k of sides){
    box(k*4.75,1.97,3.165,.1,3.95,9.23,wall);
    box(k*4.65,.113,3.165,.09,.226,9.23,wood);
    if((franklin&&k<0)||coffee||(cold&&k>0)){
      for(const z of [.92,5.53])panel(k*4.689,1.97,z,4.62,3.94,-k*pi/2,512,0,512);
    }else if(!ben&&!cookies){
      for(const z of [.92,5.53])panel(k*4.686,.563,z,4.62,1.084,-k*pi/2,512,0,512);
      box(k*4.648,1.097,3.15,.086,.083,9.19,wood);
    }
    if(cha||driade||court||caribou&&k<0){
      for(const z of [2.22,4.22,6.22]){
        box(k*4.633,2.038,z,.103,1.984,1.847,wood);
        if(driade)panel(k*4.567,2.038,z,1.728,1.854,-k*pi/2);
        else box(k*4.579,2.04,z,.016,1.866,1.728,'#cde2eb');
        for(const dy of [-.95,.49,.95])box(k*4.541,2.04+dy,z,.105,.061,1.823,wood);
        box(k*4.537,2.04,z,.105,1.875,.055,wood);
      }
    }
    if(coffee||caribou&&k===1){
      for(const z of [2.3,4.13,5.96]){
        box(k*4.6,2.074,z,.164,1.851,1.811,wood);
        box(k*4.508,2.074,z,.051,1.691,1.635,'#3e271c');
        box(k*4.462,2.196,z,.066,.768,1.24,'#150e0c');
        panel(k*4.422,2.196,z,1.153,.679,-k*pi/2);
        box(k*4.441,1.315,z,.197,.038,1.689,amber);
      }
    }
    if(franklin&&k<0||ben||cookies||moge&&k<0||cold&&k<0||eastgate||yaya&&k>0){
      const mural=franklin||ben,wide=mural?7.51:yaya?2.592:4.61;
      box(k*4.637,2.182,3.97,.116,mural?2.82:1.784,wide+.105,mural?wall:wood);
      panel(k*4.567,2.182,3.97,wide,mural?2.746:1.676,-k*pi/2);
      if(moge)for(const dy of [-.923,.923])box(k*4.575,2.182+dy,3.97,.082,.051,4.809,'#685dff');
    }
    if(k<0&&yaya||k>0&&(franklin||moge)){
      for(const z of [2.28,4.13,5.98]){
        box(4.51*k,1.506,z,.344,.068,1.24,wood);
        for(const d of sides){
          const u=z+d*.254;
          round(k*4.463,1.669,u,.086,.261,cream,.136,8);
          for(let j=0;j<11;j++){
            const a=j*2.399;
            add(new T.SphereGeometry(1,6,4).scale(.054,.213,.04).rotateZ(.13+j*.087).rotateY(a),
              k*4.463-.104*Math.cos(a),1.888+rand()*.126,u+.104*Math.sin(a),j%2?'#427342':'#6e904c');
          }
        }
      }
    }
  }
  // Ceiling silhouettes. Keep fixtures clear of the menus and sightline down the aisle.
  if(court||coffee||cold){
    for(let j=-7;j<=7;j++){
      box(j*.61,3.912,3.17,.019,.028,9.16,steel);
      box(0,3.911,3.17+j*.61,9.39,.026,.017,steel);
    }
  }else if(franklin){
    for(const k of sides){
      rod([k*2.87,3.611,-1.38],[k*2.87,3.611,7.72],.168,slate,.168,10);
      for(let j=0;j<6;j++)box(k*2.87,3.56,.32+1.32*j,.411,.406,.069,'#444244');
    }
  }else if(yaya){
    for(let j=0;j<18;j++)round(Math.sin(j*.36)*.732,3.804,j*.413,.986,.23,'#eeeae1',.987,14);
  }else if(caribou||driade||moge){
    for(let j=0;j<7;j++)box(0,3.817,-.742+j*1.331,9.382,.22,.147,wood);
  }
  for(const k of sides)for(const z of [1,3.5,6.1]){
    const x=k*(driade?1.55:caribou?2.63:3.395);
    if(court)box(x,3.886,z,1.19,.033,.577,cream);
    else if(coffee||franklin||cookies||cold||moge||yaya){
      round(x,3.884,z,.136,.066,cream);
      if(moge||franklin||yaya)round(k*1.56,3.613,z,.079,.203,slate);
    }else{
      box(x,3.381,z,.016,1.098,.016,slate);
      if(caribou){
        box(x,2.721,z,.4,.511,.4,slate);
        for(const side of sides){
          box(x+side*.207,2.718,z,.01,.35,.294,amber);
          box(x,2.718,z+side*.207,.294,.35,.01,amber);
        }
      }else{
        round(x,2.803,z,.197,.144,ben?cream:wood,.066);
        oval(x,2.713,z,.123,.105,.123,amber,7);
      }
    }
  }
  if(coffee)for(const z of [2.46,5.74]){
    round(0,3.448,z,.023,.92,slate);
    for(let j=0;j<9;j++){
      const a=j*2.4,y=2.97+j*.079,x=Math.sin(a)*.426,u=z+.426*Math.cos(a);
      rod([0,3.278,z],[x,y,u],.017,'#957344');
      oval(x,y,u,.074,.093,.074,amber,7);
    }
  }

  const booth=coffee||caribou||yaya||franklin;
  for(const {x,k,z,j} of plan.tables){
    if(driade)for(const a of [3.018,3.944])round(k*a,.77,z,.481,.09,steel,.481,16);
    else box(x,.769,z,1.966,.092,.822,coffee||caribou?wood:cha||moge||yaya?wood:top);
    for(const side of sides){
      const u=x+side*.56,v=z+side*.634;
      box(u,.38,z,.072,.721,.099,slate);
      box(u,.039,z,.133,.078,.59,slate);
      if(booth&&(coffee||k<0)){
        box(x,.229,v,1.876,.461,.408,wood);
        box(x,.466,v,1.92,.129,.467,seat);
        box(x,.727,v+side*.218,1.924,coffee?1.033:.769,.082,wood);
        box(x,.833,v+side*.157,1.858,coffee?.604:.462,.085,seat);
        if(coffee)box(x,1.204,v+side*.212,1.929,.048,.123,'#734830');
      }else for(const a of [2.99,3.78+.08*j]){
        const cx=k*a;
        if(cha||cold||ben||driade)round(cx,.488,v,.214,.084,seat,.233,9);
        else box(cx,.493,v,.467,.074,.422,seat);
        for(const d of sides){
          box(cx+d*.171,.231,v-side*.153,.04,.466,.042,slate);
          box(cx+d*.171,cha?.231:.466,v+side*.16,.041,cha?.466:.938,.04,slate);
        }
        if(!cha)box(cx,.877,v+side*.166,.44,.209,.061,ben?wood:seat);
      }
    }
    if(coffee||court||caribou){
      box(4.271*k,.939,z,.19,.248,.183,steel);
      box(4.271*k,1.064,z,.158,.096,.094,cream);
      for(const d of sides)round(4.11*k,.872,z+d*.064,.04,.116,d===1?slate:cream,.038,7);
    }
  }

  // Counter and pickup labels are independent of the serving samples in dining.js.
  const front=court?steel:cold?slate:ben?'#68a044':cookies?'#462453':cha?cream:wood;
  box(0,.436,.174,width,.874,.72,front);
  box(0,.929,.185,width+.14,.112,.83,top);
  box(0,.076,.538,width,.151,.031,slate);
  if(eastgate||franklin)for(const k of sides)round(k*width/2,.928,.183,.416,.114,top,.416,16);
  if(franklin||caribou||yaya||moge){
    for(let x=-width/2+.067;x<width/2;x+=franklin?.142:.192)
      box(x,.523,.546,franklin?.119:.114,.679,.03,rand()>.5?wood:caribou?'#77482d':'#b4764e');
    box(0,.843,.56,width,.037,.036,amber);
  }else if(court||cha||coffee)for(let i=-2;i<=2;i++){
    box(i*width/5,.505,.547,width/5-.071,.62,.032,wood);
    box(i*width/5,.505,.565,width/5-.149,.553,.022,front);
  }
  const menuBg=ice?(ben?navy:'#9c1b32'):tea&&!cha?'#dcf3fc':cookies?'#542b72':court?navy:slate;
  const menuInk=tea&&!cha?'#19415c':cream;
  if(cha){
    panel(0,2.361,-1.302,7.152,1.839,0);
  }else if(coffee||eastgate||cold){
    for(const k of sides)panel(k*2.326,1.939,-1.377,4.64,3.856,0,512,0,512);
  }else if(franklin){
    for(let j=-44;j<=44;j++)box(j*.104,2.024,-1.357,.045,3.795,.083,'#5d6265');
    box(0,3.582,-1.272,9.27,.052,.083,'#b8ecfb');
  }else if(yaya||ben)panel(0,1.704,-1.364,8.63,2.867,0,512,0,512);
  const title=franklin?'Starbucks  /  Franklin St':eastgate?'Starbucks  /  Eastgate':name;
  const boardX=cha?-2.818:0,by=cha?3.591:coffee?3.279:3.336;
  const bw=cha?2.12:ice?3.761:4.751;
  box(boardX,by,-.918,bw+.085,.533,.133,wood);
  for(const k of sides)box(boardX+k*bw*.349,by,-1.189,.047,.129,.467,slate);
  sign(title,boardX,by,-.845,bw,.475,0,coffee?amber:menuInk,menuBg);
  for(const [i,s] of plan.counters.entries()){
    if(cha||coffee||driade||franklin||caribou){
      box(s.x,.534,.583,1.421,.278,.063,wood);
      sign(s.name,s.x,.534,.623,1.364,.235,0,cream,coffee?'#382218':slate);
    }else{
      const y=cookies?2.757:ben?2.493:2.604;
      const bg=cookies?'#dcd7f1':menuBg,ink=cookies?'#482450':menuInk;
      box(s.x,y,-.859,2.113,.753,.119,slate);
      box(s.x,y,-1.162,.107,.18,.509,slate);
      sign(s.name,s.x,y,-.791,2.057,.689,0,ink,bg,
        (tea?['FRESHLY MADE','ICE  /  HOT','CHOOSE SWEETNESS']:ice?['CUP  /  CONE','HAND SPUN','WITH TOPPINGS']:
          cookies?['CLASSIC','DARK CHOCOLATE','BY THE SCOOP']:['DRINKS','SPECIALS','FAVORITES'])[i]);
    }
  }
  if(court){
    box(3.811,2.588,-.96,1.175,.731,.106,slate);
    sign('CAMPUS',3.811,2.588,-.897,1.097,.661,0,navy,blue,'CHAPEL HILL');
  }
  if(franklin||coffee||caribou||driade){
    const messages=franklin?['ESPRESSO','TEA','BAKERY']:['COFFEE','BRUNCH','LUNCH'];
    for(let j=0;j<3;j++){
      const u=(j-1)*1.723;
      box(u,2.603,-1.09,1.699,.682,.106,wood);
      box(u,2.603,-1.248,.076,.147,.318,slate);
      sign(messages[j],u,2.603,-1.031,1.644,.624,0,cream,slate,plan.counters[j].name);
    }
  }
  // The staff member stands in the clear area behind the register.
  const personParts=parts(),cashier=ice?2.811:driade||cookies?1.062:-1.062;
  person(personParts,Math.floor(width*11)%11,false,true);
  add(personParts.geometry().rotateY(-cashier*.096),cashier,.019,-.509);
  box(cashier,1.053,.119,.414,.114,.227,slate);
  box(cashier,1.229,.175,.378,.233,.061,slate);
  sign('ORDER',cashier,1.23,.211,.343,.195,0,cream,navy);
  box(0,.443,-1.151,9.181,.886,.468,wood);
  box(0,.906,-1.141,9.217,.065,.537,steel);
  function refrigerator(x,oven=false){
    box(x,1.095,-.863,1.142,2.196,.888,oven?steel:slate);
    for(let j=0;j<4;j++){
      const y=.403+j*.411;
      box(x,y,-.392,1.023,.387,.074,oven?'#35363a':'#8b9cab');
      box(x,y-.191,-.321,1.032,.027,.116,cream);
      if(oven)box(x,y+.101,-.332,.832,.039,.102,steel);
      else for(let i=-3;i<=3;i++){
        const u=x+.133*i;
        round(u,y-.051,-.287,.047,.237,[cream,blue,'#efb137','#ab4545'][j],.047,6);
        round(u,y+.079,-.287,.035,.041,cream,.035,6);
      }
    }
    if(!oven)glass.box(x,1.004,-.196,1.073,1.622,.02,'#afd5dd');
  }
  function espresso(x){
    box(x,1.192,-1.052,1.102,.502,.432,slate);
    box(x,1.436,-.852,1.171,.211,.485,steel);
    box(x,1.044,-.85,1.172,.072,.478,steel);
    for(let j=-1;j<=1;j++){
      const u=x+j*.321;
      box(u,1.287,-.772,.129,.112,.125,slate);
      box(u,1.431,-.601,.184,.058,.02,j?'#90c8da':cream);
      round(u,1.141,-.745,.068,.12,cream,.08,8);
      round(u,1.681,-.973,.098,.276,'#604532',.151,8);
      round(u,1.838,-.973,.155,.051,slate,.155,8);
    }
  }
  if(ice||court||cookies)refrigerator(3.776);
  if(cookies||court)refrigerator(-3.78,true);
  if(!ice&&!cookies&&!tea)espresso(coffee||caribou?-2.721:2.339);
  if(coffee||caribou||franklin||driade||eastgate||moge||yaya){
    const base=coffee||caribou?1.476:-1.69;
    for(let j=0;j<2;j++){
      const y=1.228+j*.46;
      box(base,y,-1.135,3.52,.064,.386,wood);
      for(let i=0;i<15;i++){
        const u=base-1.54+i*.222,h=.211+rand()*.083;
        const c=[cream,'#813929','#b18751',seat,'#42604c'][i%5];
        if(tea){
          box(u,y+.169,-1.079,.163,.257,.165,c);
          box(u,y+.183,-.989,.119,.081,.012,cream);
        }else{
          round(u,y+.036+h/2,-1.058,.074,h,c,.069,7);
          round(u,y+.074+h,-1.058,.029,.093,steel,.029,6);
          box(u,y+.141,-.989,.099,.092,.011,cream);
        }
      }
    }
  }
  if(tea){
    // Hot water urns, spigots and the cup sealer.
    const base=cha?-2.822:1.384;
    for(let i=0;i<4;i++){
      const x=base+.488*i;
      round(x,1.242,-1.082,.19,.604,steel,.19,10);
      round(x,1.403,-1.082,.193,.184,cha?slate:wood,.193,10);
      round(x,1.563,-1.082,.212,.066,slate,.181,10);
      box(x,1.148,-.845,.067,.091,.13,slate);
    }
    box(1.06,1.3,.103,.359,.629,.362,steel);
    box(1.06,1.274,.288,.302,.432,.022,slate);
    round(1.06,1.222,.32,.062,.256,'#cf944a',.088,8);
    for(let j=0;j<2;j++)add(new T.CylinderGeometry(.115,.115,.217,10).rotateX(pi/2),.936+.246*j,1.71,.103,cream);
  }
  if(ice||cookies){
    // Inserts behind the ice-cream and cookie displays.
    for(let j=0;j<2;j++){
      const y=1.071+j*.479;
      box(-.602,y,-1.094,4.751,.054,.437,steel);
      for(let i=0;i<12;i++){
        const u=-2.701+.379*i;
        if(cookies){
          box(u,y+.163,-1.107,.352,.264,.296,i%3?wood:seat);
          for(let l=0;l<4;l++)box(u,y+.054+l*.065,-.947,.348,.009,.009,'#c59ec7');
        }else{
          round(u,y+.193,-1.092,.136,.334,[cream,'#c5924a','#7d4a2c','#e59f96'][i%4],.138,8);
          round(u,y+.378,-1.092,.146,.057,steel,.146,8);
          box(u,y+.194,-.957,.148,.099,.013,i%2?cream:seat);
        }
      }
    }
  }
  // The landing at each pickup stays free. Tall cases go beside the end pickup.
  function casework(x,type){
    const w=1.017;
    box(x,1.373,-.054,w,.774,.108,slate);
    for(const k of sides)box(x+k*.491,1.362,.251,.034,.768,.673,steel);
    glass.box(x,1.398,.584,w,.714,.016,'#b9dae6');
    box(x,1.755,.258,w,.042,.677,steel);
    for(let j=0;j<3;j++){
      const y=1.006+j*.246;
      box(x,y,.27,w,.029,.607,steel);
      box(x,y+.218,.499,.942,.022,.043,cream);
      for(let i=0;i<5;i++){
        const u=x+(i-2)*.177;
        if(type==='cookies'){
          round(u,y+.048,.364,.082,.048,j===1?'#6d3623':'#d9984c',.084,9);
          for(let n=0;n<5;n++)box(u+Math.cos(n)*.054,y+.073,.364+Math.sin(n)*.052,.019,.012,.017,j===1?cream:slate);
        }else if(type==='fruit'){
          oval(u,y+.103,.402,.089,.094,.089,['#e9c43d','#7c9c48','#e78836'][j],7);
        }else{
          round(u,y+.083,.362,.068,.135,j?'#dda561':'#935432',.087,7);
          oval(u,y+.151,.362,.081,.045,.078,amber,6);
        }
      }
    }
  }
  if(cookies||moge||eastgate||court||driade||franklin||caribou)casework(-width/2+.537,cookies?'cookies':moge?'fruit':'bread');
  if(ice){
    for(const x of [-1.07,1.07]){
      box(x,1.084,.204,1.432,.198,.697,steel);
      for(let j=0;j<5;j++){
        const u=x+(j-2)*.274;
        box(u,1.182,.211,.257,.027,.589,slate);
        const c=['#e6ba79','#ef9199','#774735','#bada97',cream][j];
        for(let i=0;i<3;i++)oval(u,1.195,.038+.179*i,.121,.049,.095,c,7);
      }
      for(const k of sides)box(x+k*.712,1.348,.522,.035,.506,.062,steel);
      glass.box(x,1.425,.546,1.418,.316,.017,'#c7e4f5');
      box(x,1.587,.34,1.453,.036,.498,steel);
    }
    for(let j=0;j<4;j++)for(let i=0;i<6;i++)round(-3.285+.162*j,1.124+.046*i,.233,.018,.238,'#cc893f',.078,7);
  }
  if(cha||moge||eastgate||franklin||cookies||court){
    for(let j=0;j<4;j++){
      const x=width/2-.203-j*.157;
      round(x,1.157,.238,.053,.345,tea?['#e98d39','#bd708e','#90a554','#bd9158'][j]:cream,.074,8);
      for(let i=0;i<4;i++)round(x,1.326-i*.029,.238,.075,.014,tea?cream:seat,.076,8);
    }
  }
  if(yaya)for(const x of [2.814,3.306]){
    box(x,1.348,.282,.076,.712,.068,slate);
    box(x,1.463,.318,.441,.619,.078,slate);
    sign('TAP',x,1.458,.363,.385,.563,0,navy,'#b7e5ed','TO ORDER');
  }
  scene.add(new T.Mesh(mergeGeometries(printed),new T.MeshLambertMaterial({map})));
  boards.finish(scene);
  if(ice||court||cookies||moge||eastgate||driade||franklin||caribou)
    glass.finish(scene,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.163,depthWrite:false}));
  return g.geometry();
}
