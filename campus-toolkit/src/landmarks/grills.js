// Local photo and map references in research/Grills.md.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {parts,labels} from './lenoirModel.js';
import {person} from './lenoirSeating.js';
import {windowLight} from './lenoirSurfaces.js';

const cream='#fff3d7',slate='#282a30',steel='#a1aaae',honey='#ca8c4a',wood='#663524',
  blue='#7bafd4',red='#b63224',navy='#142e49',white='#eeeadd',green='#335144';
// Each stop has distinct finishes, furnishings and a service line.
const rooms=new Map([
  // Street name, back wall, floor, ceiling, table, chair, counter face
  ['Italian Pizzeria III',['#dbbc88','#aa8b66',cream,honey,red,'#dddace']],
  ['Carolina Brewery',['#ad5737','#69594c',slate,wood,'#353f45','#16557a']],
  ['411 West',['#ca9575','#655f59',white,honey,slate,'#96664f']],
  ['New York Pizza',['#fbefda','#292a2a','#c8bda8',cream,honey,green]],
  ['Sup Dogs',['#916038','#8e6542','#392f28','#bb854b','#834433','#814b27']],
  ['Four Corners',['#884332','#42403c','#242228','#dca253','#8b5631','#552f1d']],
  ['Time Out',['#bcd8e4','#89583e','#3a3b40','#8d8e89','#955931',navy]],
  ["Merritt's Store & Grill",['#a89776','#80523a','#b2a793','#92442a','#292522',green]],
  ['TRU Deli and Wine Bar',['#914834','#997159','#514239','#b78456','#a5403c','#5d3829']],
  ['Welcome to Willie’s',['#e6c394','#996c51',cream,'#c3c8bc','#596a5b','#466359']],
]);

export function grills(scene,plan,name){
  if(!rooms.has(name))return;
  const [wall,floor,ceiling,table,chair,bar]=rooms.get(name);
  const ip=name==='Italian Pizzeria III',brew=name==='Carolina Brewery',west=name==='411 West',
    ny=name==='New York Pizza',sup=name==='Sup Dogs',four=name==='Four Corners',
    time=name==='Time Out',merritt=name==="Merritt's Store & Grill",tru=name==='TRU Deli and Wine Bar';
  const grill=parts(),{box,add,place,rod,oval,round}=grill;
  const {sign,finish}=labels(),windows=[];
  const both=[-1,1];
  function worker(i,x,r){
    const staff=parts();
    person(staff,i,false,true);
    place(x,-.57,r,.022);
    add(staff.geometry(),0,0,0);
    place();
  }
  function board(text,x,y,z,w,r,bg=slate,ink=cream,note=''){
    box(x,y,z,w+.065,r+.061,.061,wood);
    sign(text,x,y,z+.036,w,r,0,ink,bg,note);
  }
  function windowBay(k,z,w,r){
    const x=k*4.628,y=r/2+.976;
    windows.push(new T.PlaneGeometry(w,r).rotateY(-k*Math.PI/2).translate(x,y,z));
    const frame=tru||brew?slate:cream;
    for(const s of both){
      box(x-k*.029,y,z+s*w/2,.155,r+.16,.096,frame);
      box(x-k*.041,y+s*r/2,z,.187,.11,w+.12,frame);
    }
    box(x-k*.033,y,z,.052,r,.049,frame);
    box(x-k*.038,y+r*.22,z,.057,.054,w,frame);
  }
  function lamp(x,y,z,c,r=.196){
    box(x,(3.91+y)/2,z,.018,3.91-y,.017,slate);
    round(x,y,z,r,.211,c,r*.43,10);
    round(x,y-.102,z,r*.873,.046,'#ffdf92',r*.84,10);
  }
  function plant(x,y,z){
    round(x,y+.192,z,.185,.43,'#ab6340',.24);
    for(let j=0;j<9;j++){
      const a=j*2.399;
      add(new T.SphereGeometry(1,6,4).scale(.091,.333,.077).rotateZ(-.81).rotateY(a),
          x+.214*Math.cos(a),y+.542+(j%3)*.089,z-.214*Math.sin(a),j%2?'#507938':'#768d44');
    }
  }
  // Side-wall scenes are framed game illustrations. The score displays are fictional.
  function picture(k,z,y,w,r,n){
    place(4.666*k,z,-k*Math.PI/2,y);
    box(0,0,0,w,r,.088,slate);
    box(0,0,.05,w-.085,r-.085,.019,cream);
    const pw=w-.15,h=r-.15;
    box(0,0,.07,pw,h,.021,n%2?blue:'#edc48d');
    box(0,-h*.247,.089,pw,h*.508,.018,west?green:navy);
    for(let i=0;i<8;i++){
      const x=(i-3.5)*pw/8;
      box(x,h*.058*Math.sin(i*2+n),.111,pw*.112,h*(.14+.043*((n+i)%6)),.018,
        (west?['#678d46','#dca655','#5a7644']:['#4c6284',white,'#6389b2'])[(n+i)%3]);
    }
    place();
  }
  function screen(k,z,y){
    const x=4.5*k;
    box(x,y,z,.245,.89,1.53,slate);
    const titles=['FINAL    73    71','OVERTIME','CHAPEL HILL'];
    const i=z<2?0:z<5?1:2;
    sign(titles[i],x-.129*k,y,z,1.46,.782,-k*Math.PI/2,cream,i===1?'#36658c':navy,
      ['2ND HALF     •     0.8','GAME DAY','FINAL   •   81   73'][i]);
  }
  function shelving(x,w,rows,drinks){
    box(x,1.909,-1.354,w,2.19,.114,wood);
    for(let j=0;j<rows;j++){
      const y=1.07+j*.536;
      box(x,y,-1.161,w,.058,.383,honey);
      const n=Math.floor(w/.177);
      for(let i=0;i<n;i++){
        const X=x+w*((i+.5)/n-.5),c=[green,'#6e4434',navy,'#933a31','#d8a158'][(j+i*i+Math.floor(i/4))%5];
        const h=.234+.026*((3*j+i)%4);
        box(X,y+.028+h*.5,-1.122,.121,h,.144,c);
        box(X,y+.189,-1.042,.11,.115,.021,i%2?cream:blue);
        if(drinks)box(X,y+h+.076,-1.122,.061,.137,.083,c);
      }
    }
  }
  function tapRail(x,n){
    box(x,1.281,-.209,n*.203,.092,.084,steel);
    for(let i=0;i<n;i++){
      const xx=x+.203*(i+.5-n/2);
      round(xx,1.202,-.212,.033,.49,steel,.033,6);
      box(xx,1.528,-.212,.073,.235,.082,[blue,wood,cream,red][i%4]);
      box(xx,1.226,-.122,.046,.049,.191,steel);
    }
  }

  // The interior uses the continuous floor and barriers in boothPlan.
  box(0,-.065,3.168,9.51,.12,9.374,floor);
  box(0,3.941,3.168,9.58,.1,9.41,ceiling);
  box(0,1.973,-1.45,9.58,4,.1,wall);
  if(ny||four){
    const pitch=ny?.47:.237;
    for(let i=0;i<(ny?20:18);i++)for(let j=0;j<(ny?20:39);j++){
      const x=(i-(ny?9.5:8.5))*pitch;
      if((i+j)%2===0||four&&Math.abs(x)<.81)
        add(new T.PlaneGeometry(pitch-.006,pitch-.006).rotateX(-Math.PI/2),x,-.001,j*pitch-1.19,white);
    }
  }else if(!west){
    for(let j=-11;j<=11;j++)box(j*.401,-.002,3.148,.009,.003,9.18,wood);
  }
  for(const k of both){
    box(k*4.75,1.965,3.177,.1,4,9.38,wall);
    box(k*4.638,.139,3.166,.161,.267,9.338,wood);
    if(four||brew||tru){
      place(k*4.678,0,-k*Math.PI/2);
      for(let j=0;j<17;j++){
        add(new T.PlaneGeometry(9.181,.018),k*3.15,1.18+j*.158,0,'#bb9171');
        for(let i=0;i<18;i++)add(new T.PlaneGeometry(.017,.15),k*(i*.488-.97+j%2*.244),1.252+j*.158,0,'#bb9171');
      }
      place();
    }
    if(ip||sup||merritt||ny){
      for(let i=0;i<49;i++)box(k*4.663,.663,-1.239+i*.183,.105,1.321,.18,ny?cream:i%2?'#865334':'#75412c');
      box(k*4.53,1.322,3.134,.272,.085,9.16,wood);
    }
    if(ip||time||merritt){
      box(k*1.79,3.793,3.13,.14,.117,8.93,ip?'#a84430':steel);
      for(let i=0;i<3;i++)box(k*1.79,3.707,.639+i*2.64,.195,.067,1.81,cream);
    }else if(!west){
      for(let i=0;i<4;i++)box(k*2.318,3.754,i*2.501,.134,.284,2.483,wood);
    }
  }
  for(const {x,z,k,j} of plan.tables){
    const booth=ip||time||sup||tru;
    box(x,.762,z,2.023,.106,.895,table);
    box(x,.688,z,1.885,.086,.773,booth?chair:wood);
    for(const s of both){
      box(x+s*.68,.341,z,.079,.68,.151,slate);
      box(x+s*.68,.048,z,.141,.078,.733,slate);
      const cz=z+s*.651;
      if(booth){
        box(x,.238,cz,1.822,.459,.309,wood);
        box(x,.461,cz,1.929,.139,.428,chair);
        if(time){
          for(let n=0;n<6;n++)box(x,.587+.099*n,z+s*.86,1.859,.077,.056,chair);
          for(const a of both)box(x+a*.837,.554,z+s*.88,.052,1.124,.041,slate);
        }else{
          box(x,.819,z+s*.849,1.951,.789,.153,chair);
          box(x,1.203,z+s*.849,1.952,.039,.163,tru?cream:wood);
          if(sup)for(let i=-3;i<=3;i++)box(x+i*.249,.864,z+s*.767,.012,.601,.023,wood);
        }
      }else for(const seat of [2.989,3.847]){
        const px=k*seat;
        box(px,.476,cz,.502,.109,.454,chair);
        for(const a of both){
          box(px+a*.209,.215,cz-s*.178,.039,.432,.044,chair);
          box(px+a*.509/2,.475,cz+s*.201,.048,.962,.052,chair);
        }
        box(px,.971,cz+s*.207,.538,.073,.058,chair);
        if(brew||four)box(px,.781,cz+s*.205,.489,.236,.053,brew?steel:honey);
        else for(let n=-1;n<=1;n++)box(px+n*.121,.741,cz+s*.207,.042,.471,.041,chair);
      }
    }
    if(west||tru){
      round(k*4.139,.92,z,.059,.211,cream,.082,8);
      oval(k*4.139,1.066,z,.028,.047,.029,'#eb8b29',6);
    }else{
      box(k*4.211,.908,z,.159,.189,.204,steel);
      box(k*4.211,.961,z+.107,.123,.076,.014,white);
      if(!ny)for(const d of both){
        round(k*4.106,.924,z+.153*d,.043,.215,d>0?red:'#d69824',.032,7);
        round(k*4.106,1.065,z+.153*d,.026,.073,cream,.009,7);
      }
    }
    if(!time&&!merritt&&!ip&&!west&&!sup&&!four)lamp(x,2.539,z,brew?navy:tru?cream:slate);
  }

  // Labels follow the three physical pickup spots. The surrounding fixtures vary by room.
  const width=ip||time||ny?8.7:brew||tru?7.2:7.8;
  const worktop=west||time||ip?steel:brew||four||tru?wood:ny?slate:sup?honey:white;
  box(0,.46,.249,width,.911,.641,bar);
  box(0,.937,.216,width+.139,.096,.816,worktop);
  box(0,.883,.586,width+.14,.04,.083,slate);
  box(0,.099,.566,width,.15,.049,slate);
  if(!ip&&!ny&&!time)for(let j=0;j<36;j++)box(width*((j+.5)/36-.5),.513,.572,.009,.661,.026,wood);
  const menuY=ip?2.8:ny?2.765:time?2.649:sup?2.355:merritt?2.18:.593;
  for(const s of plan.counters){
    const z=menuY>2?(ny||ip||time?-.751:.079):.659;
    board(s.name,s.x,menuY,z,1.768,.398,ny?red:ip?green:time?navy:slate);
    if(menuY>2&&z>0)for(const k of both)box(s.x+k*.715,(menuY+3.89)/2,z,.022,3.89-menuY,.026,slate);
  }
  if(ip||ny){
    box(0,menuY,-.908,7.874,.571,.211,ip?'#bf9f78':wood);
    for(const k of both)box(2.78*k,3.365,-.908,.043,1.094,.045,slate);
    const oven=ip?-2.775:2.775;
    box(oven,1.171,-.932,2.294,2.221,.842,steel);
    for(let j=0;j<3;j++){
      box(oven,1.055+j*.393,-.488,2.17,.309,.073,'#444a4b');
      box(oven,1.003+j*.393,-.433,1.867,.149,.027,steel);
      box(oven,1.138+j*.393,-.391,1.438,.041,.062,slate);
      round(oven+.976,.944+j*.393,-.423,.039,.061,red);
    }
    for(let j=0;j<5;j++)for(let i=-1;i<=1;i++)box(oven+i*.674,2.283+j*.051,-.935,.603,.045,.591,cream);
    // Clear sightline through the metal pizza display to the player-facing dishes.
    const dir=ip?1:-1;
    box(dir*2.52,1.969,-.254,3.61,.09,.646,steel);
    for(const k of both)box(dir*2.52+k*1.756,1.469,-.089,.052,1.001,.047,steel);
    for(let i=0;i<4;i++){
      const x=dir*(1.149+i*.871);
      round(x,1.049,-.189,.367,.079,steel);
      round(x,1.102,-.19,.331,.066,honey);
      round(x,1.139,-.19,.295,.012,'#e8b153');
      for(let j=0;j<6;j++)round(x+.183*Math.sin(j*1.047),1.153,-.19+.183*Math.cos(j*1.047),.054,.017,i%2?red:green,.053,6);
    }
    worker(ip?7:4,dir*.402,-dir*.353);
    board(name,0,3.464,-1.184,4.34,.635,ip?red:green);
    if(ip){
      shelving(2.491,2.553,2,false);
      for(const k of both){
        for(let i=0;i<5;i++)picture(k,1.333+i*1.325,2.05,1.143,.914,i);
        for(let i=0;i<3;i++){
          const z=1.881+i*2.077;
          box(4.601*k,3.161,z,.147,1.046,1.137,wood);
          sign(String(12+i*7),4.511*k,3.16,z,.95,.916,-k*Math.PI/2,white,i%2?navy:blue);
        }
      }
    }else{
      for(let i=0;i<16;i++){
        const x=(i-7.5)*.518;
        box(x,.483,.584,.497,.657,.026,[navy,blue,cream][i%3]);
        for(let j=0;j<5;j++)box(x+.154*Math.sin(i+j),.25+.107*j,.607,.16,.067,.026,[cream,red,navy][j%3]);
      }
      for(const k of both){
        windowBay(k,6.017,2.72,2.48);
        for(let j=0;j<3;j++){
          const z=1.051+j*1.287;
          picture(k,z,2.482,1.14,1.346,j+1);
          for(let i=0;i<6;i++)box(4.479*k,2.161+.11*Math.cos(i*4+j),z-.383+i*.15,.035,.66+.171*Math.cos(i*4+j),.132,navy);
        }
      }
      box(0,2.24,-.854,8.793,.062,.082,'#6fdc7d');
    }
  }else if(brew){
    // The brewery's small three-vessel demonstration rig behind a wood bar.
    for(let i=0;i<3;i++){
      const x=-3.48+i*1.77;
      round(x,1.911,-.731,.624,1.864,steel,.624,16);
      round(x,2.917,-.731,.646,.168,'#cad3cf',.471,16);
      for(const s of both){
        round(x,1.945+s*.779,-.731,.646,.051,'#d4dce1',.646,16);
        box(x+s*.338,.533,-.584,.061,1.078,.061,steel);
      }
      box(x,1.573,-.085,.221,.228,.138,slate);
      round(x,1.413,-.032,.044,.141,steel);
      rod([x,3.02,-.73],[x,3.409,-.73],.065,steel);
    }
    rod([-3.618,3.413,-.73],[.089,3.413,-.73],.066,steel);
    board(name,2.376,3.246,-1.219,3.527,.663,navy,white,'WEST FRANKLIN');
    tapRail(2.879,5);
    shelving(2.59,2.934,3,true);
    worker(7,1.204,-.34);
    for(const k of both){
      windowBay(k,5.9,2.682,2.366);
      picture(k,2.027,2.362,2.263,1.314,3);
      box(4.45*k,3.538,3,.476,.33,9.312,slate);
    }
    for(let i=0;i<3;i++)lamp(i*1.526-3.189,2.896,.688,navy,.22);
  }else if(west){
    // 411's garden room, overhead skylight and drawn-open red curtain.
    box(0,3.866,3.11,4.149,.061,9.089,'#c8e3ed');
    for(let j=0;j<8;j++)box(0,3.753,-.987+j*1.15,4.31,.174,.113,cream);
    for(const k of both){
      box(k*2.086,3.724,3.12,.179,.31,9.22,cream);
      box(k*3.944,1.83,-.917,.548,3.718,.613,'#d6bd99');
      for(let i=0;i<8;i++)box(k*(2.99-i*.099),2.081,-1.098+.059*(i%2),.128,3.674,.222,i%2?'#661e24':'#942d33');
      for(let j=0;j<3;j++){
        picture(k,1.477+j*2.213,2.298,1.743,1.527,j);
        lamp(k*4.261,2.908,.335+j*2.31,cream);
      }
      for(const x of [1.796,3.101])plant(x*k,.986,.118);
      for(let i=0;i<8;i++)box(k*(2.99-i*.099),2.024,-.935,.108,.095,.061,honey);
    }
    board(name,0,2.98,-1.19,3.524,.679,'#633028',cream,'ITALIAN CAFÉ');
    shelving(0,4.189,3,true);
    worker(4,-.732,.28);
    worker(9,.812,-.34);
  }else if(sup||four){
    shelving(0,7.871,3,true);
    tapRail(sup?1.44:2.863,5);
    worker(4,sup?-.952:1.185,.12);
    worker(3,sup?3.04:-3.011,-.326);
    board(name,0,3.154,-1.019,4.108,.702,sup?navy:blue,sup?cream:navy);
    for(const k of both){
      for(let j=0;j<3;j++)screen(k,1.39+2.378*j,2.731);
      if(sup){
        windowBay(k,5.694,3.02,1.09);
        for(let i=0;i<3;i++){
          const x=k*(1.39+i*1.224);
          sign(i===0?'SUNDAY':i===1?'OVERTIME':'GAME DAY',k*4.52,1.827,Math.abs(x),1.071,.603,-k*Math.PI/2,
            [blue,cream,'#f1c047'][i],slate);
        }
        box(2.994*k,3.159,-1.23,.856,1.384,.133,k>0?'#b63c50':navy);
        sign(k>0?'2020':'2019',2.994*k,3.079,-1.142,.806,.719,0,cream,k>0?'#b63c50':navy);
      }else{
        box(k*4.51,1.318,3.213,.236,.077,8.949,honey);
        for(let i=0;i<5;i++)picture(k,.683+i*1.53,1.82,.773,.698,i);
        box(k*3.11,3.568,3.084,.559,.46,9.31,slate);
        sign(k===1?'GAME DAY':'BASKETBALL',k*4.527,3.324,3.77,2.039,.31,-k*Math.PI/2,blue,navy);
      }
    }
    for(let j=0;j<4;j++)lamp(-2.786+j*1.831,3.368,1.21,sup?'#b94421':slate,.278);
  }else if(time){
    box(0,3.063,-1.132,9.371,1.603,.611,'#bfdbee');
    board(name,0,3.338,-.774,3.023,.623,cream,navy,'EAST FRANKLIN');
    for(let i=-2;i<=2;i++){
      if(i!==0)picture(Math.sign(i),2+Math.abs(i)*1.616,2.588,1.884,1.149,i+3);
      const x=i*1.72;
      box(x,1.012,-.082,1.65,.223,.54,steel);
      box(x,2.041,-.057,1.708,.085,.48,steel);
      box(x,1.987,.102,1.629,.028,.066,'#ffe39c');
      for(const k of both)box(x+.827*k,1.536,.139,.029,1.014,.036,steel);
      for(let j=0;j<4;j++){
        const X=x-.497+j*.349;
        if(i%2)oval(X,1.165,-.108,.139,.097,.168,['#a46539','#e7a45a','#9a572e','#d6a23d'][j],7);
        else{
          round(X,1.164,-.116,.146,.135,steel,.169,8);
          round(X,1.239,-.116,.15,.024,[green,honey,red][i/2+1],.15,8);
        }
      }
    }
    worker(6,1.005,-.38);
    box(0,1.238,-1.261,8.166,2.01,.081,'#77543f');
    for(let i=-4;i<=4;i++)box(i*.903,1.735,-1.19,.059,1.02,.096,steel);
    for(const k of both)board('BISCUITS',k*2.639,3.204,-.764,1.363,.48,navy,cream);
    windowBay(1,1.55,2.375,2.261);
    for(let i=0;i<3;i++)box(0,3.737,i*2.603,.25,.094,1.997,cream);
  }else if(merritt){
    box(0,3.017,-1.202,5.103,1.761,.264,'#594835');
    board(name,0,3.075,-.988,4.312,.579,green);
    shelving(0,4.954,2,false);
    worker(8,-1.049,.41);
    worker(3,1.117,-.396);
    rod([0,3.466,-1.01],[0,3.466,7.4],.225,white,.225,12);
    rod([-4.61,3.424,.502],[4.61,3.424,.502],.273,white,.273,12);
    for(let i=-4;i<=4;i++)round(i*.882,3.187,.561,.073,.241,slate,.057,8);
    box(-3.522,1.308,-.778,1.086,2.615,.762,red);
    box(-3.524,1.411,-.365,.894,1.642,.129,'#472f29');
    for(let i=-2;i<=2;i++)box(-3.524+i*.15,1.84,-.278,.11,.238,.071,[red,green,cream,blue,honey][i+2]);
    box(3.409,1.537,-1.15,1.924,1.618,.36,white);
    box(3.412,1.474,-.917,1.741,1.22,.142,'#846451');
    board('Pick up',3.461,2.635,-.867,1.822,.388,cream,green);
    board('Order here',-3.524,2.975,-.84,1.897,.426);
    for(const k of both){
      windowBay(k,5.524,3.873,2.537);
      picture(k,2.234,2.322,1.934,1.271,3);
      for(let j=0;j<5;j++)box(k*4.457,1.469,.94+j*.562,.123,.306,.344,wood);
    }
    for(let i=0;i<5;i++)box(0,.001+i*.002,3.88,2.189-i*.099,.003,4.942-i*.094,i%2?cream:'#8c3524');
    for(let j=0;j<12;j++)box(0,.011,1.978+j*.342,.328,.002,.328,j%2?honey:cream,.785);
  }else if(tru){
    for(const k of both){
      for(let j=0;j<3;j++)windowBay(k,1.537+j*2.339,2.269,2.46);
      box(k*2.284,3.293,3.02,.218,.264,9.326,wood);
      for(let j=0;j<11;j++){
        const z=-.918+j*.842;
        box(k*2.297,3.06,z,.017,.433,.017,slate);
        oval(k*2.297,2.859,z,.092,.118,.092,'#fff5ab',7);
      }
      plant(3.331*k,.985,.241);
      shelving(k*2.624,2.614,4,true);
      for(let j=0;j<5;j++)box(k*2.622,1.315+.536*j,-1.028,2.61,.013,.028,steel);
    }
    board('TRU',0,2.846,-1.239,2.309,.807,wood,cream,'DELI AND WINE BAR');
    worker(2,1.024,-.398);
    for(let i=0;i<7;i++)box(-.841,1.022+.051*i,-.013,.438,.049,.364,i%2?'#b48144':cream,i*.149);
    for(const k of both)lamp(k*1.973,2.472,.501,cream,.289);
  }else{
    // Original family grill interpretation at the former Graham Street dining room.
    board(name,0,2.975,-1.146,4.86,.747,green,cream,'SOUTH GRAHAM STREET');
    box(0,1.503,-1.174,5.81,1.949,.266,cream);
    box(0,1.491,-.987,5.648,1.709,.165,'#493c36');
    for(let i=-3;i<=3;i++){
      box(i*.74,1.387,-.886,.33,.412,.023,steel);
      box(i*.74,1.881,-.886,.036,.586,.027,steel);
    }
    box(0,2.162,-.811,5.611,.084,.249,honey);
    for(const k of both){
      windowBay(k,4.899,3.936,2.18);
      picture(k,1.547,2.199,1.638,1.438,4);
      for(let j=0;j<3;j++){
        box(k*4.536,1.194,2.29+j*1.83,.286,.113,.657,cream);
        plant(k*4.471,1.251,2.29+j*1.83);
      }
      for(let j=0;j<4;j++){
        box(k*3.719,1.04+j*.367,-.941,1.248,.077,.64,wood);
        for(let i=0;i<3;i++)round(k*3.719,1.109+j*.367+i*.046,-.837,.261,.042,cream,.293,10);
      }
    }
    worker(5,-.849,.26);
    worker(2,.984,-.442);
    for(let j=0;j<5;j++){
      const x=(j-2)*1.204;
      box(x,1.124,-.086,1.073,.165,.559,steel);
      box(x,1.215,-.081,.962,.069,.486,[green,'#d8a04a','#b1653b','#ddc35b','#558a45'][j]);
      oval(x,3.488,.32,.215,.194,.221,cream);
      box(x,3.688,.32,.021,.44,.021,wood);
    }
  }
  if(windows.length)scene.add(new T.Mesh(mergeGeometries(windows),windowLight()));
  finish(scene);
  return grill.geometry();
}
