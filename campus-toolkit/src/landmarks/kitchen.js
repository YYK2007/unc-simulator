import * as T from 'three';
import {glazing} from './hallWindows.js';
import {navigation} from '../indoor.mjs';
import {parts,labels} from './lenoirModel.js';
import {person} from './lenoirSeating.js';
import {students} from '../students.js';
import {rng} from '../geom.js';

const navy='#1c3a57',blue='#76b3dd',cream='#faf1e3',steel='#aab2b6',oak='#b67b48',dark='#46322c';
const dishes=['Shawarma wrap','Toast pita','Mint iced tea'];
const lines=[
  'Dinner for six. Please keep it between us.',
  'I brought my roommate. He brought the rest of the suite.',
  'Did you send the invite to your floor? Define floor.',
  'Someone put Cobb on the dining app.',
  'HoJo just texted. They’re halfway here.',
  'Who gave the entire quad a plus-one?'
];

export function cobbPlan(){
  const walls=[[-7,-16,7,.42],[-7,9.84,7,16],[-16,-6,-5.62,12],[5.62,-6,16,12],[1.81,9.27,3.61,10]];
  const chairs=[],tables=[];
  for(const side of [-1,1])for(const z of [1.96,4.85,7.74]){
    const x=4.69*side;
    tables.push({x,z,side});
    walls.push([x-1.04,z-1.13,x+1.04,z+1.13]);
    for(const k of [-1,1]){
      chairs.push({x:x-side*.39,z:z+k*.666,side:k,floor:0,yaw:k<0?Math.PI:0});
      if(k<0)chairs.push({x:x+side*.39,z:z-.666,side:k,floor:0,yaw:Math.PI});
    }
  }
  const counters=dishes.map((name,i)=>({name,id:['shawarma','host','mint'][i],x:(i-1)*1.99,z:0,floor:0,yaw:0,menu:[name]}));
  return {counters,chairs,tables,entry:[{x:0,z:9.21,floor:0,yaw:0,pitch:-.036}],
    levelName:['Cobb · Shawarma Night'],exits:[{x:0,z:9.78,floor:0,yaw:0,half:1.21}],
    returns:[{x:2.71,z:9.47,yaw:Math.PI,bins:true,floor:0}],
    complaint:'The invite said six people. Somebody counted buildings.',
    ...navigation([walls])};
}

// Fictional setup for Shawarma Night. The small kitchen opens into a common
// room. The long table separates the serving line from the walking area.
export function kitchen(scene,views){
  const pane=glazing(scene,views,true);
  const layout=cobbPlan(),g=parts(),{box,round,oval,rod}=g,signs=labels(),r=rng(822);
  const pi=Math.PI;
  const bulb=parts();
  const lamp=new T.DirectionalLight(0xffedce,1.62);
  lamp.position.set(1,7,4);
  scene.add(lamp,new T.HemisphereLight(0xfff4e6,0xdecdcf,1.81));
  // Terrazzo tiles, painted masonry, oak doors and a suspended ceiling.
  for(let x=-9;x<=9;x++)for(let j=-6;j<=15;j++){
    box(.646*x,-.042,.646*j,.643,.084,.643,['#c3b89e','#d1c5ad','#cec0a3'][Math.floor(r()*3)]);
  }
  box(0,-.12,3,12.42,.126,14.9,'#8c8272');
  box(0,3.42,3.2,12.1,.15,14.5,'#eae6da');
  for(let j=-6;j<=16;j++)box(0,3.339,j*.636,12.1,.022,.028,'#cfcbc0');
  for(let j=-5;j<=5;j++)box(j*1.244,3.338,3.2,.025,.022,14.3,'#cfcbc0');
  for(const x of [-3.73,0,3.73])for(const z of [-1.59,1.59,4.77,7.95]){
    box(x,3.327,z,1.18,.055,.593,steel);
    bulb.box(x,3.295,z,1.123,.026,.537,'#fffaf0');
  }
  for(const z of [-3.61,10.16])box(0,1.7,z,12.02,3.49,.18,'#eaddc4');
  for(const s of [-1,1]){
    box(s*5.976,1.68,3.21,.18,3.41,13.82,'#e6d7bf');
    box(s*5.83,.116,3.21,.12,.23,13.82,dark);
    box(s*5.83,1.1,3.21,.112,.079,13.82,oak);
    for(const z of [1.96,4.85,7.74]){
      box(s*5.847,1.93,z,.133,2.28,1.72,cream);
      if(views)pane(s<0?'west':'east',s*5.749,1.93,z,-s*Math.PI/2,1.54,2.1);
      else box(s*5.768,1.93,z,.041,2.1,1.54,'#1a355a');
      for(let i=0;i<8;i++)bulb.box(s*5.742,.97+r()*1.38,z-.66+r()*1.3,.01,.043,.048,i%2?'#dbaf65':'#a6bddb');
      for(let i=-1;i<=1;i++)box(s*5.725,1.93,z+i*.387,.054,2.12,.04,cream);
      for(let j=-2;j<=2;j++)box(s*5.725,1.93+j*.358,z,.046,.049,1.56,cream);
      for(let i=0;i<6;i++)box(s*5.697,3.032-i*.059,z,.097,.044,1.69,'#cfc7ab');
      box(s*5.686,.843,z,.322,.066,1.96,cream);
    }
    box(s*.621,1.18,10.012,1.21,2.36,.136,'#875337');
    box(s*.621,1.529,9.935,.92,1.19,.057,'#344159');
    box(s*.621,1.012,9.872,1.12,.063,.091,steel);
    box(s*1.279,1.228,9.933,.103,2.456,.242,dark);
  }
  box(0,2.421,9.93,2.64,.083,.247,dark);
  signs.sign('BACK TO CAMPUS',0,2.633,9.938,1.841,.307,pi,cream,navy);
  box(2.71,.527,9.831,1.326,1.074,.54,'#39414b');
  box(2.71,.851,9.544,1.057,.213,.023,'#161821');
  signs.sign('PLATES  &  CUPS',2.71,.517,9.535,1.01,.224,pi,navy,cream);
  signs.sign('COBB',-3.64,1.755,10.051,2.13,.81,pi,navy,blue,'THE SOBBY IS NOT A SILENT FLOOR');

  // Kitchen wall, upper and lower cabinets, stove, fridge and ice machine.
  box(0,.454,-3.126,11.62,.92,.742,oak);
  box(0,.961,-3.085,11.738,.074,.863,'#e0d3bd');
  for(let i=-5;i<=5;i++){
    const x=i*.885;
    for(const y of [.493,2.169]){
      if(y>1&&Math.abs(i)<2)continue;
      box(x,y,-2.998,.855,.838,.598,'#a8683c');
      for(const s of [-1,1]){
        box(x+s*.211,y,-2.678,.416,.814,.069,'#bd8252');
        box(x+s*.211,y,-2.638,.319,.706,.021,'#ad7346');
        box(x+s*.062,y,-2.614,.027,.136,.058,steel);
      }
    }
  }
  box(0,1.84,-3.409,2.45,1.844,.254,cream);
  for(let i=-1;i<=1;i++){
    box(.765*i,1.874,-3.271,.696,1.61,.122,'#243857');
    box(.765*i,1.947,-3.185,.695,.056,.058,cream);
  }
  for(const x of [-5.034,5.034]){
    box(x,1.195,-2.761,1.421,2.396,1.214,steel);
    box(x,1.018,-2.146,.059,1.102,.112,'#4b565e');
    box(x,1.713,-2.141,1.404,.033,.024,navy);
  }
  signs.sign('ICE',5.034,1.99,-2.137,.847,.276,0,cream,navy);
  box(5.034,1.23,-2.033,.659,.631,.23,'#37475c');
  box(.111,1.009,-3.01,1.354,.03,.618,steel);
  box(.111,1.032,-3.01,1.192,.02,.527,'#616561');
  rod([0,1,-3.31],[0,1.38,-3.31],.028,steel);
  rod([0,1.38,-3.31],[0,1.38,-3.04],.027,steel);
  // Two strings of paper pennants sag gently over the improvised line.
  for(const s of [-1,1])for(let i=0;i<23;i++){
    const z=i*.43-.14,x=s*3.267,y=2.84+.0033*(i-11)**2;
    rod([x,y,z],[x,2.84+.0033*(i-10)**2,z+.43],.006,navy);
    if(i%4===3)bulb.oval(x,y-.041,z,.048,.067,.048,'#ffdd95',7);
    else{
      const flag=new T.Shape();
      flag.moveTo(-.174,0);flag.lineTo(.174,0);flag.lineTo(.047,-.302);flag.closePath();
      const cloth=new T.ExtrudeGeometry(flag,{depth:.009,bevelEnabled:false});
      // The kitchen batch is indexed.
      cloth.setIndex(Array.from({length:cloth.attributes.position.count},(_,k)=>k));
      g.add(cloth.rotateY(pi*.5+.25*r()),x,y,z,[blue,cream,navy][i%3]);
    }
  }
  // Café lights and handwritten menu cards.
  for(let i=-16;i<=16;i++){
    const x=i*.337,y=2.79+i*i*.00145;
    rod([x,y,-1.28],[x+.337,2.79+(i+1)**2*.00145,-1.28],.009,navy);
    round(x,y-.055,-1.28,.027,.104,navy);
    bulb.oval(x,y-.157,-1.28,.056,.071,.056,i%4===1?'#f4b547':'#fff1c7',8);
  }
  box(0,2.321,-.815,3.48,.684,.075,'#2a3e44');
  signs.sign('SHAWARMA NIGHT',0,2.324,-.77,3.398,.613,0,cream,'#274046','COBB KITCHEN    /    6 RSVPs');
  for(const s of [-1,1])rod([s*1.34,2.589,-.82],[s*1.34,3.33,-.82],.014,navy);
  for(const s of [-1,1]){
    box(4.35*s,1.26,-.79,3.04,2.67,.16,'#e6dbc5');
    box(s*4.38,1.782,-.629,1.692,1.24,.118,oak);
    box(s*4.38,1.782,-.563,1.56,1.122,.063,navy);
    for(let i=0;i<8;i++){
      const u=s*4.38-.54+i%4*.355,v=1.534+.475*Math.floor(i/4);
      box(u,v,-.515,.297,.38,.018,i%3===1?'#a5dcf3':cream);
      for(let j=0;j<6;j++)box(u,v+.114-j*.044,-.498,.17+.086*r(),.009,.011,i%2?navy:oak);
    }
  }
  box(0,.47,-.417,6.19,.917,.864,navy);
  for(let i=-14;i<=14;i++)box(i*.202,.49,.019,.14,.78,.04,'#304e63');
  box(0,.984,-.472,6.294,.127,1.161,cream);
  for(const [i,name] of ['PICK UP A WRAP','TOAST PITA','MINT ICED TEA'].entries()){
    signs.sign(name,(i-1)*1.99,.785,.061,1.402,.244,0,navy,cream);
  }
  for(let i=0;i<8;i++)round(-2.64,1.052+i*.021,-.454,.173,.021,cream,.184);
  for(let i=0;i<3;i++){
    const x=.76+i*.341;
    round(x,1.133,-.22,.085,.166,'#f6eddf',.146);
    round(x,1.215,-.22,.133,.012,[cream,'#ab391c','#859335'][i]);
    round(x,1.26,-.592,.078,.412,[cream,'#c84122','#a27244'][i]);
    round(x,1.51,-.592,.047,.102,navy,.013);
    for(let j=0;j<7;j++)round(2.044+i*.205,1.148+j*.026,-.239,.049,.18,cream,.068,10);
    for(let j=0;j<2;j++){
      const u=-2.253+i*.335,z=-.25-.236*j;
      rod([u-.136,1.13,z],[u+.136,1.13,z],.079,'#dfae67');
      rod([u-.139,1.13,z],[u+.043,1.13,z],.081,cream);
      for(let p=0;p<12;p++)box(u+.139,1.126+.048*Math.sin(p),z+.047*Math.cos(p),.026,.032,.031,['#659245','#9c482c','#d37f3f'][p%3]);
    }
  }
  round(2.69,1.406,-.611,.134,.674,'#9a522c');
  round(2.69,1.776,-.611,.142,.066,steel);
  // Rotisserie, toaster and the six hot platters.
  box(-.783,1.585,-.694,.669,1.067,.116,'#6c6c6e');
  for(let i=0;i<5;i++)box(-.787,1.203+.188*i,-.625,.592,.082,.023,'#ff7236');
  round(-.783,1.106,-.347,.254,.057,steel);
  round(-.783,1.624,-.347,.019,1.063,steel);
  box(0,1.095,-.364,.636,.099,.522,'#232733');
  for(let i=0;i<7;i++)box(-.237+i*.079,1.155,-.363,.023,.017,.438,steel);
  const meat=parts();
  for(let i=0;i<26;i++){
    const d=.123+i*.0025+r()*.034;
    meat.round(r()*.026,i*.033,0,d,.038,['#9d461b','#c67942','#73381e','#a35228'][i%4],d+.008);
  }
  const spit=meat.finish(scene);spit.position.set(-.78,1.197,-.349);
  const bread=parts();
  bread.round(0,0,0,.199,.013,'#efcd85',.201,26);
  for(let i=0;i<8;i++)bread.box(-.133+i*.035,.009,0,.006,.003,.303,'#ad5821',.12);
  const pita=bread.finish(scene);pita.position.set(.012,1.174,-.358);
  const prepared=parts();
  prepared.round(0,0,0,.19,.024,cream,.207);
  for(const s of [-1,1]){
    prepared.rod([-.106,.079,s*.07],[.101,.079,s*.07],.055,'#d99454');
    prepared.rod([-.11,.079,s*.07],[.038,.079,s*.07],.057,'#f5e4cf');
  }
  const platter=prepared.finish(scene);
  for(const [i,{x,z,side}] of layout.tables.entries()){
    box(x,.724,z,1.525,.061,.918,oak);
    box(x,.749,z,1.517,.025,.911,'#c69666');
    for(const u of [-1,1])for(const v of [-1,1]){
      box(x+u*.667,.36,z+.378*v,.076,.704,.072,dark);
      const a=x+.39*u,b=z+.666*v;
      box(a,.438,b,.55,.076,.482,'#547897');
      box(a,.727,b+.211*v,.524,.508,.071,'#547897');
      for(const k of [-1,1])box(a+.217*k,.219,b,.042,.435,.333,dark);
    }
    round(x+.371*side,.786,z+.163,.157,.032,cream);
    rod([x+.277*side,.844,z+.164],[x+.461*side,.844,z+.164],.047,'#e9af62');
    round(x+.09*side,.838,z+.187,.037,.146,blue,.045);
    const diner=parts();
    person(diner,i,true,false);
    g.add(diner.geometry().rotateY(pi),x+.39*side,0,z+.666);
  }
  for(const s of [-1,1]){
    const host=parts();
    person(host,4+s,false,true);
    g.add(host.geometry(),1.718*s,0,-1.39);
  }
  g.finish(scene);signs.finish(scene);pane.finish();
  bulb.finish(scene,new T.MeshBasicMaterial({vertexColors:true}));

  // Six guests are already seated. Eighteen more spill in through the lobby.
  const draw=students(scene,false,null,true),line=[];
  const groups=[
    [[2.74,1.12,.25],[1.68,2.42,-.52],[3.18,2.86,1.62],[1.84,3.94,-2.37],[3.01,4.27,1.22],[2.89,5.39,-2.84],[1.7,5.96,-1.68],[3.1,6.45,.81],[2.33,7.47,.52]],
    [[2.14,1.27,.04],[3.15,1.96,.84],[2.37,2.95,.02],[2.2,4.19,-1.46],[3.19,4.46,1.34],[3.12,5.41,.36],[1.55,6.3,-2.5],[2.66,6.89,1.35],[1.43,7.66,-.44]]
  ];
  let elapsed=0,served=0,perfect=0,sent=-10;
  const state={guests:6};
  const meter=()=>.5+.49*Math.sin(elapsed*3.0);
  let needle;
  layout.update=(dt,camera,player)=>{
    elapsed+=dt;
    spit.rotation.y=elapsed*1.89;
    const progress=(elapsed-sent)/.78;
    pita.visible=progress>=1;platter.visible=!pita.visible;
    if(platter.visible)platter.position.set(-progress*1.93,1.19+.25*Math.sin(progress*pi),-.332+.567*Math.sin(progress*pi));
    if(needle?.isConnected)needle.style.left=99*meter()+'%';
    for(let i=0;i<18;i++){
      const t=elapsed-i*1.19+1;
      if(t<0)break;
      const a=line[i]??={id:i*5+17,y:0};
      const s=i%2?1:-1,j=Math.floor(i/2);
      const [lane,dest,angle]=groups[i%2][j];
      a.z=Math.max(dest,10.35-t*1.327);
      const f=T.MathUtils.smoothstep(t,0,1.28),join=T.MathUtils.smoothstep(1.72+dest-a.z,0,1.72);
      a.x=(.65+f*(2.12+join*(lane-2.77)))*s;
      const pass=T.MathUtils.smoothstep(player.x*s,1.78,2.85)*T.MathUtils.smoothstep(2.4-Math.abs(player.z-a.z),0,1.74);
      a.x-=s*1.48*pass*f;
      a.yaw=-s*.71*(1-Math.min(1,t*.94))+s*angle*T.MathUtils.smoothstep(.81+dest-a.z,0,.81);
      a.step=t*6.12+i;a.walk=a.z>dest?.89:0;
    }
    state.guests=6+line.length;
    draw(line.filter(a=>Math.hypot(a.x-player.x,a.z-player.z)>.72),camera);
  };

  layout.host=(prompt,explore,actions,save,grab)=>{
    const toppings=['Garlic','Hot sauce','Pickles'];
    function next(){
      if(served===6){
        const result='Six platters out. '+perfect+' perfectly toasted. Six RSVPs. '+state.guests+' guests.';
        save(result,'Cobb · Shawarma Night');
        prompt('done',result,[['Take a wrap',grab],['Another round',()=>{served=perfect=0;next()}],['Step away',explore]]);
        return;
      }
      const request=Math.floor(r()*3);
      const quote=lines[served];
      const serve=i=>{
        if(i!==request)return dress('They asked for '+toppings[request].toLowerCase()+'.');
        sent=elapsed;served++;
        next();
      };
      function dress(text){
        prompt('dress',text,[...toppings.map((name,i)=>[name,()=>serve(i)]),['Step away',explore]],false);
      }
      const toast=()=>{
        const golden=Math.abs(meter()-.5)<=.17;
        if(golden)perfect++;
        dress((golden?'Golden! ':'Toasted. ')+'Add '+toppings[request].toLowerCase()+' to serve.');
      };
      prompt('toast',quote+'  ·  '+served+'/6 platters. Toast in green.',[['Toast pita',toast],['Step away',explore]]);
      const bar=document.createElement('span');
      bar.className='toastMeter';needle=document.createElement('i');bar.append(needle);
      actions.append(bar);
    }
    next();
  };
  return layout;
}
