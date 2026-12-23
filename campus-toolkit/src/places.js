import {fronts,facade} from './franklin.mjs';
import { inside, closest } from './geom.js';
import {bottom,extras} from './lenoir.mjs';
import {approaches,foodSites} from './sites.js';

// World-space thresholds, matched to each shop's modeled door.
const shopDoors={
  w44343272:[-1327.75,855.45,.424,2.18],
  w685722687:[-1822.26,904.868,-2.6986,2.15],
  w685722686:[-1826.367,959.971,-2.6986,2.15],
  w44346860:[-1427.924,2485.954,-1.431,1.25],
  w44341292:[-969.953,374.316,-1.161,1.68],
  w44341407:[-949.034,416.145,-1.144,1.1],
  w44342123:[-1469.371,583.717,0.4,1.46],
  w44343001:[-1878.5,776.4,0.348,1.87],
  w44343153:[-1490.124,770.774,-2.715,1.98],
  w44343155:[-1546.2,773.2,-2.691,1.99],
  w44343330:[-1549.715,798.916,-2.734,1.07],
  w44343469:[-1998.366,827.774,-2.976,1.22],
  w44343527:[-1656.666,839.994,-2.689,1.19],
};
const specials = [
  ['Old Well',-795,699,'Sip for a 4.0','well','first day luck',-2.70],
  ['Cobb Residence Hall',null,null,'Shawarma Night','kitchen','kitchen wraps crowd'],
  ['Morehead-Cain Foundation',-663,480,'Plan a summer','cain','east wing fellowship',2.0098],
  ['Morehead Planetarium',-776,430,'Star navigation','stars','astronomy dome',-2.58],
  ['Dean Dome',null,null,'Basketball','hoops','basketball dean e smith center play cheer game'],
  ['Kenan Stadium',null,null,'Football','football','football kenan memorial keenan game cheer'],
  ['Davis Library',-547,868,'Study group','study','study books finals quiet desk',-1.16],
  ['Wilson Library',-690,919,'Study group','archive','books wilson willson',-2.72],
  ['Polk Place',-713,864,'Quad relay','quad','main quad lawn',-2.73],
  ['The Pit',-545,936,'Flyer dodge','pit','student union pit',.44],
  ['Lenoir Hall',-593.4,839.3,'Enter Top of Lenoir','food','tolo tol top of lenoir dining hall food lunch eat',-2.7],
  ['Chase Dining Hall',null,null,'Enter Chase','food','dining rams head dinner food eat'],
  ['Fraternity Court',-1143,788,'Get on the list','party','frat party court rush',.83],
  ['Franklin Street & Columbia Street',-1197.6,592,'Rush Franklin','cheer','franklin & columbia victory downtown',-1.128],
  ['Bell Tower',-624,1050,'Play the chimes','chime','morehead patterson',-2.72],
  ['McCorkle Place',-811,574,'Quad relay','quad','north quad'],
  ['Davie Poplar',-824.1,632.1,'Count the leaves','trees','legend davie tree junior jr iii kissing bench',.43],
  ['West Franklin · Merritt Mill',-2035,976,'Street sprint','quad','carrboro'],
  ['East Franklin · Fordham',2003,-2448,'Street sprint','quad','eastgate'],
];
const ids = ['w44342795','w44342528',null,'w44341651','w44345694','w187098628','w44343213','w30677827',null,null,'w44343534','w157963563',null,null,'w44341889'];
const aliases = { 'Karen Shelton':'field hockey','Family Medicine':'family practice clinic','Hinton James':'hojo',Ehringhaus:'ehaus e-haus',Morrison:'mo-town', 'Craige North':'manning west','Ram Village':'rams' };
export const dist = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
export const searchable=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’.-]/g,'').replace(/\s+/g,' ').trim();
export function directory(data,buildings) {
  const free = (x,z) => !buildings.grid.at(x,z).some(b=>!b.soffit&&!b.gap&&inside(b.rings,x,z));
  function clear(x,z){
    if(!free(x,z))return false;
    for(const b of buildings.grid.at(x,z))for(const r of b.rings)for(let i=0;i<r.length;i++)
      if(closest(x,z,...r[i],...r[(i+1)%r.length])[2]<2.89)return false;
    return true;
  }
  // Put arrival points outside a footprint, facing the façade.
  function arrival(b) {
    const [l,t,r,d]=b.box, x=(l+r)/2,z=(t+d)/2;
    const gap=Math.max(12,Math.min(32,b.h*1.5));
    // Use mapped entrances and the adjacent exterior wall's normal.
    let best;
    for(const [x,z] of b.doors||[]){
      let wall=Infinity,angle;
      const ring=b.rings[0];
      ring.forEach(([u,v],i)=>{
        const [a,c]=ring[(i+1)%ring.length],q=closest(x,z,u,v,a,c);
        if(q[2]<wall){wall=q[2];angle=Math.atan2(c-v,u-a)}
      });
      for(const a of [angle,angle+.5,angle-.5]){
        for(let d=1;d<=gap;d++){
          const u=x+d*Math.sin(a),v=z+d*Math.cos(a);
          if(!free(u,v))break;
          if(d>=7&&(!best||d>best[3])&&clear(u,v))best=[u,v,a,d];
        }
      }
      if(best&&best[3]>gap*.7)break;
    }
    if(best)return best;
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,dx=Math.sin(a),dz=Math.cos(a);
      const u=x+(gap+(r-l)/2)*dx,v=z+(gap+(d-t)/2)*dz;
      if(clear(u,v)&&free(u+4*dx,v+4*dz))return [u,v,a];
    }
    return [x,t-8,Math.PI];
  }
  const places=[];
  function add(name,x,z,label,type,alias='',yaw=0,b) {
    const approach=approaches[b?.id];
    let door;
    if(foodSites[b?.id]){
      const [i,along]=foodSites[b.id],r=b.rings[0],[u,v]=r[i],[s,t]=r[(i+1)%r.length];
      yaw=Math.atan2(t-v,u-s);
      const dx=Math.sin(yaw),dz=Math.cos(yaw);
      door={x:(u+s)/2+dz*along,z:(v+t)/2-dx*along,yaw,w:1.68};
      x=door.x+dx*5.9;z=door.z+dz*5.9;
    }else if(approach)[x,z,yaw]=approach;
    else if(x===null)[x,z,yaw]=arrival(b);
    if(!clear(x,z)) {
      search:for(let j=2;j<130;j+=2)for(let a=0;a<6.28;a+=.5){
        const u=x+j*Math.sin(a),v=z+j*Math.cos(a);
        if(clear(u,v)){x=u;z=v;if(j>2)yaw=a;break search}
      }
    }
    if(type==='hoops'||type==='football')label='Enter '+(type==='football'?'stadium':'court');
    if(type==='hoops')alias+=' basketball';
    if(name.includes('Woollen'))alias+=' woolen';
    if(name.includes("Ram's Head"))alias+=' rams head';
    if(name==="Brandwein's Bagels")alias+=' brandweins rosemary street';
    const p={name,x,z,label,type,yaw,pitch:approach?.[3],b,search:searchable(name+' '+alias)};
    if(door)Object.assign(p,{door,pitch:.213});
    places.push(p);
    if(b)b.place=p;
    return p;
  }
  specials.forEach(([name,x,z,label,type,alias,yaw],i)=>add(name,x,z,label,type,alias,yaw,buildings.records.find(b=>b.id===ids[i])));
  // Use the exact sign placement for storefront navigation. A single building
  // can have several independently enterable businesses on the same block.
  for(const [id,u,v,w,name] of fronts){
    const b=buildings.records.find(b=>b.id==='w'+id);
    const door=facade(b,u,v,w);
    const [label,type]=/Sportswear|Classic Carolina|Julian|Shrunken/.test(name)?['Try on an outfit','locker']:
      /Varsity|Local 506|The Cave|Records/.test(name)?['Hit your cue','arts']:
      name==='He’s Not Here'?['Party bingo','party']:name==='Top of the Hill'?['Rush Franklin','cheer']:
      name==='Chapel Hill Florist'?['Match the bouquet','trees']:['Go inside','food'];
    const nick={'Top of the Hill':'topo','Italian Pizzeria III':'ip3','Raising Cane’s':'canes chicken',
      'Varsity Theatre':'movies theater','Mediterranean Deli · Franklin':'med deli','Epilogue':'coffee books'};
    const d=name==='Lantern'?5.78:Math.min(6.1,4.3+w*.106);
    const p=add(name,door.x+d*Math.sin(door.yaw),door.z+d*Math.cos(door.yaw),label,type,'franklin '+(nick[name]||''),door.yaw);
    Object.assign(p,{door,pitch:.23,front:b.id});
    if(name==='Top of the Hill')Object.assign(p,{x:-1202.86,z:594.16,yaw:-1.79,pitch:.255});
  }
  const lenoir=places.find(p=>p.name==='Lenoir Hall');
  lenoir.hall='lenoir';
  places.find(p=>p.name==='Chase Dining Hall').hall='chase';
  // One outside entrance for the whole retail floor. Only the main pin owns the building.
  for(const s of [{id:'lobby',name:'Bottom of Lenoir'},...bottom,...extras.filter(c=>!c.floor)]){
    const alias='bolo bol lenoir mainstreet food '+(s.alias||'');
    const shop=add(s.name,-554,922,s.id==='lobby'?'Enter BOLO':'Find counter','food',alias,.42);
    shop.bolo=s.id;shop.hall='lenoir';
  }
  const union='carolina union frank porter graham student union fpg';
  function wing(id,name,level){
    const p=add(name,null,null,'Enter Union','food',union,0,buildings.records.find(b=>b.id===id));
    return Object.assign(p,{hall:'union',level});
  }
  const west=wing('r324644_1','Carolina Union',1);
  const south=wing('r324644','Carolina Union · South Road',0);
  for(const [name,stop,p,alias] of [
    ['Bojangles','bojangles',south,'bo jangles biscuit cajun chicken food'],
    ['First Draft Deli','draft',west,'bagel sandwich food'],
    ['The Underground','underground',south,'pool table sound check music'],
    ['Union Art Gallery','gallery',west,'exhibit art'],
    ['Union Welcome Desk','welcome',west,'information desk']
  ]){
    const shop=add(name,p.x,p.z,stop==='bojangles'||stop==='draft'?'Find counter':'Visit in Union','food',alias+' '+union,p.yaw);
    Object.assign(shop,{hall:'union',level:p.level,stop,pitch:p.pitch});
  }
  for(const [name,x,z,yaw,pitch,label,type,alias] of [
    ['Forest Theatre',-209.65,589.35,.2054,-.20,'Hit your cue','arts','theater amphitheater outdoor plays'],
    ['Coker Arboretum',-582,624.48,-1.117,.04,'Count the leaves','trees','gardens pergola arbor'],
    ['Unsung Founders Memorial',-835.2,573.7,.43,-.22,'Learn the history','memorial','mccorkle monument'],
    ['Caldwell Monument',-837,604,.43,.11,'Learn the history','memorial','joseph mccorkle obelisk'],
    ['Thomas Wolfe Memorial',-628,859.6,-2.71,.023,'Learn the history','memorial','angel murphey greenlaw author'],
    ['Polk Place flagpole',-735.4,819.4,-2.716,.35,'Start a relay','quad','united states american us flag'],
    ['University seal',-741.4,809.4,.429,-.35,'Learn the history','memorial','polk place path brick'],
    ['Rams Head Plaza',-323.14,1354.1,2.719,.09,'Start a relay','quad','chase deck lawn'],
    ['Morrison footbridge',-346.4,1482.1,-.423,.048,'Start a relay','quad','rams head bridge south campus'],
    ['The Daily Tar Heel box',-552.99,914.8,-1.8,.015,'Make the front page','news','dth newspaper pit lenoir'],
    ['UNC Visitors Center',-1091.46,550.92,-2.72,.24,'Start a tour','tour','admissions 134 east franklin visitor'],
    ['Carolina Square',-1392.3,673.7,-2.765,.27,'Start a relay','quad','c square c-square target west franklin'],
    ['Starbucks · East Franklin',-1181.15,597.75,-1.8693,.27,'Go inside','food','coffee topo'],
    ['Amber Alley',-1027.68,499.41,.442,.05,'Read the sign','memorial','rathskeller rat rosemary franklin street shortcut'],
    ['Morehead sundial',-769.2,437.7,-2.58,.18,'Read the dial','memorial','planetarium sun clock'],
    ['Old Chapel Hill Cemetery',-211,876,-.448,.06,'Learn the history','memorial','historic cemetery south road rebecca clark gazebo'],
    ['Memorial Grove',-17.45,797.1,.396,.0,'Count the leaves','trees','garden grove'],
    ['Bowman Gray Memorial Pool',-335.6,1007.2,.21,.13,'Swim a length','swim','woollen pool swimming'],
    ['Kessing Outdoor Pool',-305.1,1093.3,.183,.01,'Swim a length','swim','swimming summer'],
    ['Anderson Softball Stadium',1019,1274,2.1,.14,'Rally the stands','cheer','softball'],
    ['Dorrance Field',-174,1099,.226,.14,'Rally the stands','cheer','soccer lacrosse'],
    ['Hooker Fields',-134,977,.233,.08,'Start a relay','quad','intramural turf'],
    ['Military & Veteran Student Success Center',-206.8,1573.4,3.053,.27,'Find the center','directory','carolina veterans resource center military veteran student services sasb south 1310'],
    ['N.C. Children’s Hospital',-755,1584,-.37,.26,'Find your car','parking','hospital medical manning children'],
    ['N.C. Women’s Hospital',-681,1600,-.36,.26,'Find your car','parking','hospital medical manning women'],
    ['N.C. Neurosciences Hospital',-651,1577,-.3,.24,'Find your car','parking','hospital medical manning']
  ])add(name,x,z,label,type,alias,yaw).pitch=pitch;
  places.find(p=>p.name==='Starbucks · East Franklin').door={x:-1173.5,z:600.1,yaw:-1.8693,w:6};
  for(const b of buildings.records){
    const n=({w1189743047:'Tru by Hilton',w44341836:'Welcome to Willie’s',
      'w44345524':'William R. Kenan Jr. Center','w30677844':'Sonja Haynes Stone Center','r318179':'Van Hecke-Wettach Hall',
      w685722687:'Cat Tales Cat Cafe',w685722686:'Vimala’s Curryblossom Cafe',
      w44341041:'Holy Trinity Ministry Center',w44342804:'Gimghoul Castle · Hippol Castle',
      w44341067:'Alpha Phi',w44340618:'Alpha Delta Pi',w44341111:'307 E. Franklin Street',w44341185:'303 E. Franklin Street',
      w44342291:'Junius Webb House · 302 Pittsboro Street',w44344123:'207 W. Cameron Avenue',
      w44342522:'Tate-Turner-Kuralt Building',w44959632:'Banks D. Kerr Hall',w30718557:'FedEx Global Education Center',
      w867180947:'Karen Shelton Stadium',
      w44344976:'EPA Human Studies Facility',w44341407:'Imbibe · Rougarou',
      w44343001:'Mama Dip’s · Historic location',
      w137929293:'1900 Baity Hill Drive',w137929294:'1600 Baity Hill Drive',w137929295:'1700 Baity Hill Drive',
      w137929296:'2000 Baity Hill Drive',w137929297:'1800 Baity Hill Drive',
      w44346167:'Baity House · Baity Hill Office',r324643:'N.C. Memorial Hospital'})[b.id]||b.name;
    if(!n||b.place||places.some(p=>p.name===n))continue;
    const [label,type]=/Residence Hall|Old East|Old West|Baity Hill Drive|Ram Village|Granville Towers/.test(n) ? ['Laundry room','dorm']
      : /Pantana Bob|Dead Mule Club|Alpha|Beta |Gamma|Delta|Kappa|Phi |Theta|Sigma|Omega|Psi |Zeta |Chi |Pi |St. Anthony/.test(n)?['Party bingo','party']
      : n==='Carrboro Coffee Roasters'?['Try a roast','roast']
      : n==='Sunrise Biscuit Kitchen'?['Visit pickup window','food']
      : /Parking|Deck$|Tru by Hilton/.test(n)?['Find your car','parking']
      : /Natatorium/.test(n)?['Swim a length','swim']
      : /Student Union|Media Center/.test(n)?['Make the front page','news']
      : /Student Stores|Apparel|Sportswear/.test(n)?['Choose an outfit','locker']
      : /Theatre|Theater|Cinema|Ballet|Art |Museum|Memorial Hall|Music/.test(n)?['Hit your cue','arts']
      : /Gymnasium|Auditorium|Recreation Center/.test(n)?['Pickup basketball','hoops']
      : /Stadium|Athletic Field|Soccer|Field House|Grandstands|Practice Complex/.test(n)?['Rally the stands','cheer']
      : /Imbibe|Coffee|Restaurant|Kitchen|Pizza|Burger|Cafe|Caffè|411 West|Bagels|Chipotle|Cook Out|Heavenly Buffaloes|Lantern|Mama Dip|^McDonald's|Merritt's Store|MinGa|Panera Bread|Shake Shack|Squids|Starbucks|Sup Dogs|The Agora|TRU Deli|^Welcome to Willie/.test(n)?['Go inside','food']
      : /Library/.test(n)?['Study group','archive']:['Study group','study'];
    const keywords=Object.entries(aliases).filter(([key])=>n.includes(key)).map(e=>e[1]);
    if(b.name&&b.name!==n)keywords.push(b.name);
    if(['w685722686','w685722687'].includes(b.id))keywords.push('the courtyard 431 west franklin street');
    if(['w44343153','w44343155','w44343527','w44343330'].includes(b.id))keywords.push('west franklin street');
    if(['w44341407','w44341292'].includes(b.id))keywords.push('henderson street');
    const p=add(n,null,null,label,type,keywords.join(' '),0,b);
    if(n==='The Agora')Object.assign(p,{hall:'agora',label:'Enter the Agora',search:p.search+' granville dining hall'});
    if(shopDoors[b.id]){
      const [x,z,yaw,w]=shopDoors[b.id];
      p.door={x,z,yaw,w};
    }
  }
  for(const a of data.areas) {
    if(!a.name||places.some(p=>p.name===a.name)||!/Garden|Arboretum|Field|Woods|Tennis|Park$|Plaza|Pond|Lawn/.test(a.name))continue;
    const r=a.rings[0], center=k=>r.reduce((sum,v,i)=>sum+(i%2===k?v:0),0)*2/r.length;
    // Overpass also returns whole polygons belonging to nearby relations.
    const x=center(0),z=center(1);
    if(Math.abs(x)<=2204&&Math.abs(z)<=2704)add(a.name,x,z,'Outdoor relay','quad');
  }
  const mainstreet=places.find(p=>p.bolo==='lobby');
  function nearest(pos){
    let best=Infinity,result;
    for(const p of places) {
      const d=p.door?Math.min(dist(pos,p),dist(pos,p.door)):dist(pos,p);
      if(d<best){best=d;result=p}
    }
    for(const b of buildings.grid.at(pos.x,pos.z)){
      if(!b.place)continue;
      const ring=b.rings[0];
      ring.forEach((a,i)=>{
        const d=Math.sqrt(closest(pos.x,pos.z,...a,...ring[(i+1)%ring.length])[2]);
        if(d<best-1){best=d;result=b.place}
      });
    }
    if(result===lenoir&&dist(pos,mainstreet)<dist(pos,lenoir))result=mainstreet;
    return {p:result,d:best};
  }
  return {places,nearest,free};
}

export function cartography(data,field) {
  const sheet=document.createElement('canvas'), ctx=sheet.getContext('2d');
  sheet.width=2048;sheet.height=2048;
  const {x0,z0,W,D}=field;
  ctx.scale(2048/W,2048/D);ctx.translate(-x0,-z0);
  ctx.fillStyle='#c8dfbf';ctx.fillRect(x0,z0,W,D);
  function line(r) {
    ctx.beginPath();for(let i=0;i<r.length;i+=2)ctx.lineTo(r[i],r[i+1]);
  }
  for(const a of data.areas)if(['wood','park','water'].includes(a.k)){
    ctx.fillStyle=a.k==='water'?'#8cc9e3':'#9fc49d';line(a.rings[0]);ctx.fill();
  }
  for(const a of data.areas)if(a.k==='walk'||a.k==='slab'||a.k==='drive'){
    ctx.fillStyle=a.k==='walk'?'#eedccc':'#e2e5dc';
    ctx.beginPath();
    for(const r of a.rings){
      ctx.moveTo(r[0],r[1]);for(let i=2;i<r.length;i+=2)ctx.lineTo(r[i],r[i+1]);ctx.closePath();
    }
    ctx.fill('evenodd');
  }
  ctx.lineWidth=2.7;ctx.strokeStyle='#79b6d5';
  for(const stream of data.details.lines)if(stream.k==='stream'){line(stream.p);ctx.stroke()}
  for(const p of data.paths){
    ctx.lineWidth=p.k==='road'?Math.max(p.w,7):3;ctx.strokeStyle='#fffdf3';line(p.p);ctx.stroke();
  }
  for(const b of data.buildings){ctx.fillStyle=b.name?'#778ca0':'#adc0c2';line(b.rings[0]);ctx.fill()}
  return (el,c,span,pos,target,peers)=>{
    const g=el.getContext('2d'),n=el.width,s=n/span;
    const x=p=>n/2+(p.x-c.x)*s,y=p=>n/2+(p.z-c.z)*s;
    g.fillStyle='#c8dfbf';g.fillRect(0,0,n,n);
    g.drawImage(sheet,x({x:x0}),y({z:z0}),W*s,D*s);
    const dot=(p,color)=>{g.beginPath();g.arc(x(p),y(p),10,0,7);g.fillStyle=color;g.fill();g.strokeStyle='white';g.lineWidth=4;g.stroke()};
    if(target){
      g.beginPath();g.moveTo(x(pos),y(pos));g.lineTo(x(target),y(target));g.strokeStyle='#e55035';g.lineWidth=4;g.setLineDash([10,6]);g.stroke();g.setLineDash([]);
      dot(target,'#e55035');
    }
    for(const peer of peers)dot(peer,'#007952');
    g.save();g.translate(x(pos),y(pos));g.rotate(-pos.yaw);g.beginPath();g.moveTo(0,-21);g.lineTo(14,14);g.lineTo(0,9);g.lineTo(-14,14);g.closePath();g.fillStyle='#13294b';g.fill();g.lineWidth=3;g.strokeStyle='white';g.stroke();g.restore();
    g.fillStyle='#13294b';g.font='bold 18px sans-serif';g.fillText('N',n/2-6,26);
  }
}
