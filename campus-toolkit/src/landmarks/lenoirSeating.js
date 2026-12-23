import * as T from 'three';
import {rng} from '../geom.js';
import * as lenoir from '../lenoir.mjs';
import {parts,texture} from './lenoirModel.js';

const dark='#302321',steel='#c5c1b4',white='#fffcf2';
function laminate(){
  const rand=rng(373);
  const map=texture(768,512,g=>{
    g.fillStyle='#e7e1d9';g.fillRect(0,0,768,512);
    for(let i=0;i<3400;i++){
      const z=rand()*512;
      g.strokeStyle=i%2?'#532b1b26':'#fff2c933';
      g.lineWidth=.32+rand()*1.1;
      g.beginPath();
      const x=rand()*1010-250;
      for(let j=0;j<=12;j++){
        const u=x+j*31;
        g.lineTo(u,z+Math.sin(u*.013+z*.09)*1.86+rand()*.37);
      }
      g.stroke();
    }
    for(let i=0;i<6200;i++){
      g.fillStyle=i%2?'#391f183b':'#ffebd477';
      g.fillRect(rand()*768,rand()*512,rand()*2+.4,rand()*.81);
    }
  });
  return new T.MeshPhongMaterial({map,vertexColors:true,shininess:31,specular:0x585048});
}
function chair(g,sage,palette){
  const {box,rod,add}=g;
  const frame=palette==='union'?'#ebede9':palette==='chase'?'#676b63':sage?'#777a59':'#50251e';
  box(0,.444,0,.438,.045,.416,palette==='union'?'#e5e4dd':palette==='chase'?'#98a57e':sage?'#999564':'#904132');
  box(0,.41,0,.414,.045,.4,frame);
  for(const side of [-1,1]){
    const x=side*.19;
    rod([x,.018,.205],[x,.43,.17],.018,frame,.027,4);
    rod([x,.018,-.204],[x,.45,-.176],.021,frame,.029,4);
    rod([x,.45,-.176],[x,.918,-.246],.027,frame,.021,5);
    box(x,.21,0,.022,.032,.374,frame);
  }
  box(0,.22,-.19,.394,.034,.025,frame);
  for(let i=-2;i<=2;i++){
    const x=i*.067;
    add(new T.BoxGeometry(.033,.375,.021).rotateX(-.14),x,.63,-.225+x*x,frame);
  }
  for(let i=-1;i<=1;i++)box(i*.134,.856+Math.abs(i)*.011,-.249+Math.abs(i)*.01,.146,.086,.034,frame,-i*.16);
  box(0,.54,-.196,.41,.035,.025,frame);
}

function table(g,round,palette){
  const top=palette==='union'?'#89bad6':palette==='chase'?'#e7e2d7':round?'#d1a860':'#ab6949';
  if(round){
    g.round(0,.718,0,.619,.041,'#233550',.625,30);
    g.round(0,.743,0,.614,.012,top,.611,30);
    g.round(0,.751,0,.552,.007,palette?'#8d958f':'#664f33',.552,30);
    g.round(0,.756,0,.541,.005,palette?top:'#d1b46f',.541,30);
    g.round(0,.764,0,.11,.006,'#263a4c',.11,16);
  }else{
    g.box(0,.71,0,1.328,.058,.852,dark);
    g.box(0,.743,0,1.325,.017,.837,top);
    g.box(0,.751,0,1.319,.002,.825,palette?top:'#af7353');
  }
  for(const x of round?[0]:[-.37,.37]){
    g.round(x,.361,0,.052,.681,dark);
    g.round(x,.68,0,.084,.042,'#171619');
    if(round)g.round(x,.043,0,.318,.052,dark,.17,16);
    else g.box(x,.045,0,.078,.061,.633,dark);
  }
}

function setTable(g){
  const {box,round,add}=g;
  box(0,.76,0,.325,.013,.156,'#745140');
  box(0,.835,0,.194,.159,.125,steel);
  box(0,.915,0,.188,.015,.122,'#ebe5d8');
  box(0,.924,0,.111,.005,.025,'#60524a');
  add(new T.BoxGeometry(.091,.059,.004).rotateX(.32),0,.949,.01,white);
  add(new T.BoxGeometry(.079,.058,.004).rotateZ(.15).rotateX(-.28),.006,.944,-.012,'#ede2cd');
  for(const s of [-1,1]){
    box(0,.841,s*.064,.153,.124,.003,'#f4e9d9');
    box(0,.86,s*.066,.106,.039,.002,'#6a93ac');
    for(let i=0;i<3;i++)box(0,.805+i*.01,s*.066,.105,.003,.002,'#907967');
    round(s*.13,.801,0,.025,.083,s===1?white:'#594437',.02,7);
    round(s*.13,.853,0,.022,.021,steel,.017,7);
  }
}

// Students are articulated in seated, standing and staff poses, then instanced.
const skin=['#865139','#c88159','#f1bb96','#754733','#d59870','#542f26','#ebad87','#b8714e'];
const fabrics=['#152c49','#768898','#af4141','#f6ebdf','#4c5750','#7ab6de','#c4bbb1','#232430','#8c979c','#353a4b','#eaa461','#567391'];
const hair=['#211c1a','#552e1f','#986243','#251913','#ce9d69','#181518'];
export function person(g,i,seated,staff){
  const {oval,box,round,rod}=g;
  const skinTone=skin[(i*3+Math.floor(i/5))%8],tee=staff?(i%2?'#ece5d6':'#2e2727'):fabrics[i%12];
  const pants=['#232537','#3e4852','#283649','#997a58'][i%4],h=hair[(i*5)%6];
  const hip=seated?.543:.88,neck=hip+.548,head=neck+.178;
  const lean=seated?.073:0;
  oval(0,hip,0,.18,.106,.139,pants);
  g.add(new T.CylinderGeometry(.211,.163,.488,12).scale(1,1,.754).rotateX(lean*2),0,hip+.261,lean*.5,tee);
  oval(0,neck-.075,lean,.219,.093,.158,tee);
  round(0,neck+.026,lean,.068,.125,skinTone,.062);
  round(0,neck-.009,lean,.104,.021,i%3===0?white:tee,.093);
  if(i%3===0&&!staff){
    const trim=i%12===3?'#75859b':white;
    for(const x of [-.026,.026]){
      box(x,neck-.177,lean+.144,.019,.095,.011,trim);
      box(x-.006,neck-.134,lean+.147,.033,.012,.009,trim);
    }
  }else if(i%3===1&&!staff){
    oval(0,neck-.043,lean-.109,.232,.109,.119,tee);
    for(const x of [-.062,.062])rod([x,neck-.016,lean+.114],[x*.79,neck-.179,lean+.159],.004,white);
  }else if(!staff){
    box(-.083,neck-.156,lean+.131,.052,.027,.012,'#9dbfd2');
  }
  // Turn faces slightly, so pairs look across the table.
  g.place(0,lean+.019,Math.sin(i*2.17)*.54,head);
  oval(0,0,0,.103,.139,.112,skinTone,11);
  oval(0,-.048,.045,.085,.081,.072,skinTone);
  oval(0,.073,-.02,.115,.103,.123,h,13);
  oval(0,.002,-.064,.099,.1,.078,h);
  for(const s of [-1,1]){
    oval(s*.1,-.011,-.005,.018,.028,.018,skinTone,6);
    oval(s*.044,.006,.101,.011,.009,.006,dark,6);
    box(s*.044,.026,.102,.031,.006,.006,h);
  }
  oval(0,-.023,.113,.014,.019,.013,skinTone,6);
  box(0,-.057,.117,.042,.005,.004,'#8c4e42');
  if(staff||i%6===0){
    const cap=staff?dark:i?'#85b7d5':'#1f304a';
    oval(0,.094,-.005,.125,.097,.14,cap,14);
    oval(0,.062,.13,.111,.009,.082,cap);
    box(0,.105,.124,.051,.029,.008,white);
  }else if(i%4===1){
    oval(0,-.076,-.085,.136,.227,.088,h);
    oval(.087,.007,.021,.042,.163,.062,h);
  }else if(i%4===2){
    oval(0,.046,-.153,.062,.053,.062,h);
    oval(0,-.044,-.188,.052,.129,.057,h);
  }else if(i%4===3){
    for(let j=0;j<8;j++)oval(.076*Math.sin(j*.785),.107,.09*Math.cos(j*.785),.059,.057,.053,h,7);
  }else{
    oval(-.027,.096,.064,.091,.068,.078,h);
    oval(.064,.086,.032,.055,.079,.084,h);
  }
  g.place();
  for(const s of [-1,1]){
    const x=s*.091,knee=[x,.484,seated?.356:.024];
    rod([x,hip,.035],knee,.092,pants,.078);
    rod(knee,[x,.113,seated?.28:-.013],.078,pants,.047);
    oval(x,.061,seated?.343:.045,.073,.057,.139,white,7);
    const shoulder=[s*.21,neck-.066,lean],elbow=[s*.248,neck-.313,lean+(seated?.134:.04)];
    const eating=seated&&s>0&&i%5===0;
    const phone=!staff&&i%4===1;
    const hand=[s*(phone?.043:seated?.143:.117),neck+(eating?.036:phone?-.116:seated?-.232:-.256),
      lean+(eating?.232:phone?.303:seated?.417:staff?.336:.30)];
    oval(...shoulder,.07,.078,.078,tee,7);
    rod(shoulder,elbow,.06,skinTone,.052);
    rod(shoulder,[s*.232,neck-.219,lean+(seated?.083:.03)],.078,tee,.067);
    rod(elbow,hand,.054,skinTone,.035);
    oval(...hand,.041,.038,.053,skinTone,7);
    if(eating)rod(hand,[.043,neck+.103,lean+.159],.007,steel);
    if(phone&&s===1){
      g.add(new T.BoxGeometry(.086,.155,.013).rotateX(.25),0,hand[1]+.032,hand[2],dark);
      g.add(new T.BoxGeometry(.073,.132,.004).rotateX(.25),0,hand[1]+.032,hand[2]-.009,'#6596b4');
    }
  }
  if(!seated&&!staff){
    oval(0,hip+.235,-.193,.176,.263,.124,i%2?'#182335':'#41454a');
    box(0,hip+.176,-.295,.22,.173,.06,'#2c3439');
    box(0,hip+.209,-.326,.178,.014,.004,steel);
    for(const s of [-1,1])rod([s*.174,neck,-.064],[s*.155,hip+.216,.145],.027,'#302e32');
  }else if(staff){
    box(0,hip+.272,.175,.275,.549,.04,dark);
    box(.069,neck-.124,.209,.084,.041,.005,white);
  }
}

export function seating(parent,f,shared,chairs,{tables,seats,bottom,queues,palette}=lenoir){
  const random=rng(18278+f);
  const polish=laminate();
  const plain=new T.MeshLambertMaterial({vertexColors:true});
  const cloth=new T.MeshLambertMaterial({vertexColors:true});
  const time={value:0};
  cloth.onBeforeCompile=shader=>{
    shader.uniforms.lunchTime=time;
    shader.vertexShader='uniform float lunchTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float phase = lunchTime + instanceMatrix[3].x * 3.0 + instanceMatrix[3].z * 2.0;
      transformed.z += smoothstep(0.81,1.4,position.y) * 0.016 * sin(phase * 1.7);
      transformed.x += smoothstep(0.98,1.34,position.y) * 0.017 * sin(phase);
    `);
  };
  const groups=new Map();
  function put(key,x,z,yaw,build,mat=polish,scale=1){
    if(!groups.has(key)){
      const g=parts();build(g);
      groups.set(key,{shape:g.geometry(),mat,instances:[]});
    }
    groups.get(key).instances.push(new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(1,scale,1)).setPosition(x,0,z));
  }
  const props=parts();
  let lastInLine;
  function diner(x,z,yaw,seated=false,staff=false){
    let id=Math.floor(random()*(staff?3:12));
    if(!seated&&!staff){
      if(id===lastInLine)id=(id+5)%12;
      lastInLine=id;
    }
    put((staff?'worker':seated?'sitting':'line')+id,x,z,yaw,g=>person(g,id,seated,staff),cloth,.968+random()*.075);
  }
  for(const t of tables[f])for(let j=0;j<t.count;j++){
    const u=t.x+(j-(t.count-1)/2)*1.33;
    put(t.round?'circle':'square',u,t.z,0,g=>table(g,t.round,palette));
    if(!t.round)put('napkins',u,t.z,0,setTable,plain);
    for(const s of [-1,1])for(const k of [-1,1]){
      const x=u+k*(t.round?.4:.331),z=t.z+s*(t.round?.618:.63);
      const yaw=(s===1?Math.PI:0)+k*s*(t.round?.55:.01)+(random()-.5)*.17;
      const slot=seats[f].findIndex(seat=>Math.abs(x-seat.x)<.1&&Math.abs(z-seat.z)<.1)+1;
      const reserved=slot&&(shared||slot===1)||j===0&&k<0&&s>0||j===t.count-1&&k>0&&s<0;
      put(t.round?'green':'wood',x,z,yaw,g=>chair(g,t.round,palette),plain);
      if(reserved||random()>(f?.46:.5)){
        chairs.push({x,z,floor:f,round:t.round,slot,side:s,pavilion:palette==='chase'&&x>7.67,
          yaw:(s<0?Math.PI:0)+(t.round?k*s*.51:0)});
        continue;
      }
      diner(x,z,yaw+Math.sin(x*47+z)*.146,true);
      const px=x-(t.round?k*.179:0),pz=t.z+s*.217;
      props.round(px,.777,pz,.137,.027,white,.16,10);
      const color=random()>.4?'#daa85e':'#7f9850';
      for(let i=0;i<6;i++){
        props.oval(px+.069*Math.sin(i*1.047),.807,pz+.061*Math.cos(i*1.047),.045,.024+i%2*.019,.045,
          i===2?'#ae512f':i===3?'#b9bb60':color,6);
      }
      props.round(px+.192,.843,pz,.034,.158,random()>.48?'#e9e6dd':'#4d7396',.047,7);
      if(!t.round&&random()<.22)props.box(px-.207,.768,pz,.082,.016,.146,'#222329',.17);
    }
  }
  for(const p of queues[f])diner(p.x,p.z,p.yaw);
  if(f&&bottom===lenoir.bottom){
    for(const z of [-2.96,1.21,4.03])diner(-2.56,z,Math.PI/2,false,true);
    for(const x of [-2.44,2.27])diner(x,-13.67,0,false,true);
  }else for(const s of bottom)diner(s.x-1.49*Math.sin(s.yaw),s.z-1.49*Math.cos(s.yaw),s.yaw,false,true);
  props.finish(parent,plain);
  for(const {shape,mat,instances} of groups.values()){
    const mesh=new T.InstancedMesh(shape,mat,instances.length);
    instances.forEach((m,i)=>mesh.setMatrixAt(i,m));
    parent.add(mesh);
  }
  return t=>time.value=t;
}
