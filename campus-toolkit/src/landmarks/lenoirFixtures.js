import * as T from 'three';
import {parts,labels} from './lenoirModel.js';
import {top} from '../lenoir.mjs';
import {rng} from '../geom.js';

const silver='#c2c4bd',paper='#edece3',black='#282625',wood='#875039',ivory='#efe4ca',blue='#7baccb';
const foods={
  grill:['#995134','#eeb449','#ca732e','#b06338','#d8993d','#f3c164'],
  bowls:['#efe4bd','#a03f20','#864c2c','#f6eee2','#9fab50','#c15a40'],
  greens:['#62843a','#aac654','#c9462b','#e3c978','#984025','#ad6829'],
  pasta:['#f2d35b','#963b25','#80472c','#e9b65c','#dad485','#a5351d'],
  plant:['#cb8235','#72962c','#deac55','#a8ae6a','#c08658','#467735']
};

export function fixtures(parent,f){
  const g=parts(),lit=parts(),glass=parts(),boards=labels(),rand=rng(5443);
  const {box,round,oval,rod}=g;
  const sign=boards.sign;
  // Refill fountain, ice, free-standing drink dispensers, stacked cups.
  box(11.1,.455,-13.41,9.43,.906,1.916,'#4b3a31');
  box(11.1,.927,-13.38,9.495,.064,1.988,'#c9bdac');
  for(let j=0;j<8;j++){
    const x=6.994+j*1.167;
    box(x,.486,-12.433,1.124,.738,.028,'#573d33');
    box(x,.716,-12.401,.24,.023,.031,silver);
    if(!f&&j===5){
      box(x,1.265,-12.943,1.133,.598,.077,wood);
      for(let k=0;k<3;k++){
        const y=1.009+k*.161;
        box(x,y,-12.741,1.124,.022,.521,black);
        for(let i=0;i<6;i++){
          const px=x-.462+i*.185;
          if(k===0)box(px,y+.052,-12.677,.145,.076,.152,'#63351f');
          else {
            for(let n=0;n<3;n++)round(px,y+.029+n*.024,-12.692,.084,.023,k===2?'#e9ac62':'#c88a4b');
            for(let n=0;n<15;n++)round(px+(rand()-.5)*.11,y+.089,-12.692+(rand()-.5)*.11,.006,.01,k===2?'#603d2d':paper,.006,6);
          }
        }
      }
      glass.box(x,1.26,-12.472,1.111,.512,.01,blue);
      for(const side of [-1,1])box(x+side*.559,1.24,-12.717,.027,.559,.504,silver);
      box(x,1.563,-12.741,1.15,.092,.551,black);
      sign('BAKERY',x,1.563,-12.458,.429,.081,0,ivory,black);
      lit.box(x,1.501,-12.607,1.069,.018,.067,'#fff2dd');
      continue;
    }
    if(j%3===2){
      for(let i=0;i<3;i++){
        const u=x+(i-1)*.323;
        round(u,1.371,-12.976,.141,.746,silver);
        round(u,1.52,-12.976,.143,.194,i%2?'#253e4b':'#ad6f36');
        round(u,1.751,-12.976,.15,.047,black);
        box(u,1.164,-12.795,.043,.082,.124,black);
        for(let k=0;k<7;k++)round(u,1.026+k*.025,-12.587,.043,.132,paper,.065,8);
      }
      continue;
    }
    box(x,1.552,-13.344,1.028,1.163,.597,'#191b20');
    box(x,1.944,-13.018,1.03,.49,.341,black);
    lit.box(x,1.964,-12.843,.963,.402,.02,'#fff6de');
    const title=['ICE','Drinks','','Iced Tea','COLD','','Water','Sparkling'][j];
    sign(title,x,1.962,-12.826,.904,.352,0,'#fffef8',['#669db7','#a8392d','#fff','#b3712f','#324978','#fff','#3c8485','#6c8d50'][j]);
    box(x,1.041,-12.91,1.04,.128,.58,silver);
    box(x,1.109,-12.901,.97,.019,.459,black);
    for(let k=0;k<7;k++){
      const u=x-.402+k*.134;
      box(u,1.641,-12.911,.113,.17,.129,['#b73824','#c28a28','#4f8e59','#214f81','#c1c5bb'][k%5]);
      round(u,1.502,-12.892,.023,.118,black);
      box(u,1.371,-12.956,.016,.183,.017,silver);
    }
  }
  if(f){
    // Paired stainless ice hoppers and the displays over the drink machines.
    for(const x of [7.52,11.04]){
      for(const side of [-1,1]){
        box(x+side*.616,2.443,-13.42,1.05,.587,.58,silver);
        box(x+side*.616,2.466,-13.117,.965,.44,.028,'#d5d3c6');
      }
      box(x,2.772,-13.084,1.086,.668,.102,'#17181d');
    }
    sign('BEVERAGES',7.52,2.772,-13.025,1.013,.593,0,ivory,'#274869','TOP OF LENOIR');
    sign('REFILL',11.04,2.772,-13.025,1.013,.593,0,'#284a46','#bcd571','YOUR WATER BOTTLE');
    sign('THE PATIO',13.51,2.72,-14.31,2.44,.872,0,'#e0b781','#342623','LENOIR HALL');
  }else sign('BAKERY  &  FOUNTAIN',11.21,2.685,-14.31,3.61,.497,0,ivory,'#39373c');

  if(f){
    // Fruit bins and the plate cubby on the short end of the island.
    g.place(-4.06,7.54);
    box(0,.448,-.401,2.932,.896,.662,wood);
    box(0,.935,-.37,2.98,.076,.739,ivory);
    box(-.459,.052,-.058,1.985,.104,.04,'#322b26');
    for(const x of [-.941,.035]){
      box(x,.499,-.048,.966,.774,.048,'#6d3f28');
      box(x,.502,-.024,.867,.692,.021,'#985c3d');
      box(x,.76,-.003,.242,.025,.027,silver);
    }
    box(0,.891,-.034,2.916,.031,.06,'#513825');
    box(.976,.451,-.066,.87,.833,.027,'#3f2c20');
    for(let k=0;k<3;k++){
      box(.976,.079+k*.27,-.043,.884,.046,.188,silver);
      for(const x of [.789,1.163])for(let i=0;i<7;i++)round(x,.109+k*.27+i*.032,-.099,.127,.024,paper,.148);
    }
    for(let j=0;j<3;j++){
      const x=-1.021+j*.587;
      box(x,1.356,-.09,.574,.069,.031,'#44372e');
      sign(['APPLES','ORANGES','BANANAS'][j],x-4.06,1.357,7.469,.294,.062,0,'#422e22',paper);
      lit.box(x-4.06,1.322,7.348,.535,.013,.084,'#fff0b9');
      box(x-.289,1.19,-.397,.035,.43,.571,black);
      box(x,1.181,-.69,.589,.413,.041,black);
      for(const y of [.989,1.358]){
        box(x,y,-.395,.592,.031,.575,black);
        for(let k=0;k<18;k++){
          const u=x+(k%5-2)*.103,v=-.231-Math.floor(k/5)*.118;
          if(j===2)g.add(new T.TorusGeometry(.094,.026,6,7,1.3).rotateZ(.95).rotateX(1.57),u,y+.052+rand()*.024,v-.063,'#cebc49');
          else oval(u,y+.055+rand()*.019,v,.057,.056,.057,j?(k%3?'#f09e2f':'#df8a2d'):(k%4?'#bc3721':'#8a992c'),7);
        }
      }
    }
    box(.447,1.19,-.397,.035,.43,.571,black);
    box(.98,1.114,-.411,.789,.277,.41,black);
    for(let i=0;i<16;i++)rod([.659+i*.042,1.216,-.37],[.716+i*.042,1.385,-.417],.012,silver);
    for(const x of [-1.397,1.397])round(x,1.356,-.068,.018,.771,silver);
    box(0,1.729,-.072,2.827,.036,.059,silver);
    lit.box(-4.06,1.704,7.439,2.74,.014,.055,'#fff2cd');
    for(const s of [-1,1])glass.box(-4.06+s*1.39,1.503,7.14,.011,.449,.663,'#c5dbe0');
    glass.box(-4.06,1.5,7.475,2.781,.459,.014,'#c5dbe0');
    sign('Fresh fruit',-4.06,1.91,7.476,1.23,.325);
    box(0,1.91,-.086,1.264,.368,.04,black);
    for(const x of [-.41,.41])round(x,2.511,-.086,.012,.842,black);
    // Other face of the service island and stations along the back wall.
    for(const s of top.slice(3)){
      const wall=s.yaw===0,w=wall?4.6:3.54;
      g.place(s.x,s.z,s.yaw);lit.place(s.x,s.z,s.yaw);glass.place(s.x,s.z,s.yaw);
      if(wall){
        box(0,3.117,-1.18,w,.402,2.38,'#c4a067');
        lit.box(0,2.907,-.716,w-.33,.024,.137,'#fffcdf');
        box(0,1.59,-2.28,w,2.637,.171,'#837969');
        for(let i=0;i<5;i++){
          box(i*.9-1.8,1.14,-2.165,.86,2.22,.123,i%2?silver:'#96928c');
          box(i*.9-2.087,1.18,-2.089,.035,.56,.043,black);
        }
      }else{
        box(0,1.654,-1.17,w,2.53,.078,'#958575');
        for(let i=0;i<12;i++)box(0,1.23+i*.125,-1.11,w-.013,.117,.025,i%2?'#aca090':'#9f927b');
      }
      box(0,.482,-.624,w,.901,.819,wood);
      box(0,.918,-.511,w,.093,1.022,ivory);
      for(let j=0;j<3;j++){
        box((j-1)*.337,.456,-.21,.327,.766,.049,'#855237');
        box(0,.371+j*.229,-.159,.827,.027,.06,j%2?'#643922':'#935637');
      }
      for(let j=0;j<6;j++){
        const u=(j-2.5)*.432;
        if(s.id==='waffle'){
          if(j%2===0){
            // Hinged irons and bronze grids.
            box(u,1.038,-.492,.401,.131,.493,'#404146');
            round(u,1.138,-.49,.18,.063,silver);
            round(u,1.176,-.49,.152,.025,'#cd822c');
            for(let k=-4;k<=4;k++){
              const d=.293*Math.sqrt(1-k*k/20);
              box(u+k*.032,1.194,-.49,.011,.013,d,'#ffbd5b');
              box(u,1.196,-.49+k*.032,d,.014,.011,'#ffbd5b');
            }
            g.add(new T.CylinderGeometry(.176,.179,.057,20).rotateX(1.43),u,1.329,-.671,silver);
            g.add(new T.CylinderGeometry(.155,.155,.02,20).rotateX(1.43),u,1.328,-.639,black);
            box(u,1.529,-.688,.273,.04,.047,black);
            lit.round(u,1.107,-.282,.02,.015,'#8bcc70');
          }else{
            round(u,1.173,-.62,.109,.4,j===5?'#71371b':paper);
            round(u,1.388,-.62,.122,.052,black);
            round(u,1.192,-.62,.113,.092,j===5?'#c78035':'#648ca5');
            rod([u,1.113,-.53],[u,1.113,-.396],.022,black);
            for(let k=0;k<6;k++)round(u,1.019+k*.025,-.278,.046,.093,paper,.056,8);
          }
          continue;
        }
        if(s.id==='greens'&&j>=4||s.id==='pasta'&&j%2===1){
          round(u,1.093,-.521,.186,.236,silver);
          round(u,1.212,-.521,.198,.025,black);
          round(u,1.226,-.521,.165,.012,foods[s.id][j]);
          for(const k of [-1,1])box(u+k*.186,1.141,-.513,.063,.04,.126,black);
          rod([u,1.233,-.514],[u+.115,1.456,-.365],.016,silver);
          continue;
        }
        if(s.id==='grill'&&j%3!==1){
          box(u,.993,-.525,.427,.056,.544,black);
          for(let i=0;i<4;i++){
            const x=u+(i%2-.5)*.203,z=-.641+Math.floor(i/2)*.235;
            round(x,1.048,z,.084,.046,'#db8833');
            round(x,1.079,z,.096,.035,'#622919');
            box(x,1.098,z,.151,.009,.15,'#efb243',.64);
            oval(x,1.124,z,.089,.044,.089,'#d78839');
          }
          continue;
        }
        if(s.id==='bowls'&&j===0){
          for(let i=0;i<15;i++)round(u,1.025+i*.019,-.53,.149,.106,paper,.196);
          continue;
        }
        box(u,.977,-.521,.414,.043,.548,silver);
        box(u,1.004,-.521,.373,.018,.501,'#4c3d2d');
        const color=foods[s.id][j];
        for(let k=0;k<33;k++){
          const x=u+(rand()-.5)*.308,z=-.518+(rand()-.5)*.413;
          if(s.id==='grill')box(x,1.027+rand()*.052,z,.022,.025,.152,color,k*.45);
          else if(s.id==='pasta')g.add(new T.TorusGeometry(.027,.013,5,7,4.8).rotateX(rand()*3),x,1.024+rand()*.059,z,color);
          else if(s.id==='greens'||s.id==='plant')g.add(new T.BoxGeometry(.075,.031,.104).rotateX(rand()).rotateY(rand()*3),x,1.03+rand()*.068,z,k%4===0?'#8a9a4b':color);
          else oval(x,1.02+rand()*.039,z,.043,.03,.037,color,6);
        }
        rod([u-.01,1.077,-.479],[u+.11,1.134,-.102],.009,silver);
      }
      if(s.id==='grill'){
        for(const x of [-.83,.83]){
          round(x,2.329,-.636,.015,1.17,black);
          round(x,1.796,-.636,.198,.192,'#86462f',.041);
          lit.round(x,1.694,-.636,.182,.018,'#fff5c6');
        }
      }
      if(s.id==='greens'||s.id==='bowls'){
        for(let j=0;j<7;j++){
          const x=-.982+j*.259;
          round(x,1.236,-.921,.067,.522,[paper,'#be4b23','#d2a349','#6a3a23'][j%4]);
          round(x,1.53,-.921,.071,.078,black,.014);
          round(x,1.177,-.921,.069,.133,'#f4e5cc');
        }
      }
      for(const side of [-1,1]){
        const x=side*(w/2-.17);
        round(x,1.276,-.177,.021,.646,silver);
        rod([x,1.574,-.181],[x,1.574,-.76],.018,silver);
        for(let j=0;j<10;j++)round(side*1.458,.983+j*.031,-.611,.13,.024,paper,.146);
      }
      box(0,1.571,-.662,w-.18,.046,.116,black);
      lit.box(0,1.545,-.657,w-.242,.025,.081,'#ffffd8');
      glass.box(0,1.385,-.166,w-.36,.363,.011,'#dae7ee');
      const y=2.328;
      for(const x of [-.582,.582])round(x,2.705,-.381,.011,.462,black);
      box(0,y,-.375,1.693,.668,.1,black);
      sign(s.name,s.x-.316*Math.sin(s.yaw),y,s.z-.316*Math.cos(s.yaw),1.612,.598,s.yaw,'#fff4df','#2a343b',s.menu.join('    /    '));
    }
    g.place();lit.place();glass.place();
    // One Card desk
    box(-10.7,.471,9.44,2.37,.923,2.161,wood);
    box(-10.7,.978,9.44,2.42,.083,2.208,ivory);
    for(const x of [-11.28,-10.18]){
      box(x,1.08,9.41,.118,.184,.14,black);
      box(x,1.258,9.42,.359,.267,.041,black);
      sign('ONE CARD',x,1.26,9.446,.325,.216,0,paper,'#236083');
    }
  }else{
    // Fridge with fruit, wrapped lunch and salad boxes.
    box(-3.9,.804,-2.11,3.977,1.602,1.366,'#25282c');
    for(const side of [-1,1]){
      box(-3.9,1.024,-2.11+side*.684,3.909,1.191,.046,'#505359');
      for(let j=0;j<3;j++)for(let k=0;k<13;k++){
        const x=-5.671+k*.292,y=.507+j*.347,z=-2.11+side*.895;
        box(x,y,z,.29,.043,.47,silver);
        if(rand()<.107)continue;
        if(j===1){
          box(x,y+.087,z,.216,.132,.203,'#bd956a');
          for(const k of [-1,1])box(x,y+.119+k*.015,z+side*.103,.169,.023,.009,k>0?'#e8cc96':'#658034');
          box(x,y+.112,z,.054,.191,.223,paper);
        }else{
          const r=j===0?.077:.117;
          round(x,y+.084,z,r*.609,.121,j?'#51713b':'#dd8238',r);
          for(let i=0;i<8;i++){
            const a=i*.792;
            oval(x+r*.619*Math.sin(a),y+.151+rand()*.014,z+r*.619*Math.cos(a),r*.302,.021,r*.289,
              (j?['#6a8b3e','#65874c','#b83e1f','#d1c66b']:['#e59b31','#b5321e','#86a24e','#e4ce7a'])[i%4],6);
          }
          glass.round(x,y+.19,z,r,.039,blue,r*.97);
          round(x,y+.143,z,r*1.038,.008,paper);
          box(x,y+.081,z+side*r*.827,.076,.042,.014,paper);
        }
        lit.box(x,y-.033,z+.007,.284,.016,.069,'#fefbdb');
      }
      glass.box(-3.9,.996,-2.11+side*1.131,3.944,1.051,.011,blue);
      box(-3.9,1.642,-2.11+side*.83,3.985,.247,.639,black);
      sign('Grab & Go',-3.9,1.644,-2.11+side*1.153,1.619,.223,side>0?0:Math.PI,ivory,black);
    }
    for(const x of [-5.89,-1.91])box(x,.773,-2.11,.046,1.537,2.255,'#394047');
    // Three stations, each with a touchscreen, reader and bagging surface.
    for(const x of [-5.77,-4.3,-2.83]){
      box(x,.459,7.188,1.399,.913,.698,'#70675e');
      box(x,.062,7.539,1.393,.124,.037,'#363230');
      for(const side of [-1,1]){
        box(x+side*.341,.507,7.549,.668,.754,.021,'#845738');
        box(x+side*.341,.507,7.562,.604,.681,.008,'#9a6f4e');
      }
      box(x,.874,7.561,1.355,.038,.019,silver);
      box(x,.964,7.184,1.462,.092,.777,ivory);
      box(x,1.237,7.36,.083,.492,.09,black);
      box(x,1.422,7.237,.539,.401,.061,black);
      for(let j=0;j<4;j++)box(x,1.499+j*.018,7.269,.37,.009,.006,'#575450');
      lit.box(x+.218,1.282,7.27,.042,.011,.005,'#8be99a');
      sign('Check out',x,1.422,7.201,.487,.349,Math.PI,'#194263','#d7eaf0','Tap One Card');
      box(x+.391,1.074,7.061,.168,.123,.258,black);
      lit.box(x+.391,1.138,7.061,.139,.01,.188,'#a8dfcf');
      box(x-.351,1.016,7.142,.342,.013,.298,black);
      lit.box(x-.351,1.024,7.142,.285,.004,.008,'#ef655a');
    }
    box(-4.3,2.538,7.309,2.089,.376,.065,black);
    sign('SELF-CHECKOUT',-4.3,2.538,7.268,2.007,.342,Math.PI);
    sign('SELF-CHECKOUT',-4.3,2.538,7.35,2.007,.342);
    for(const x of [-5.11,-3.49])round(x,3.112,7.311,.013,.755,black);
    for(let j=0;j<3;j++){
      const x=-10.12+j*.923,c=['#85932b','#5e93b7','#404245'][j];
      box(x,.518,10.034,.903,1.036,.677,c);
      box(x,1.018,10.034,.907,.067,.688,paper);
      box(x,1.054,10.034,.348,.013,.296,black);
      box(x,1.489,9.721,.912,.921,.089,c);
      sign(['COMPOST','RECYCLE','LANDFILL'][j],x,1.638,9.772,.883,.228,0,paper,c);
      sign(['Food scraps','Bottles & cans','Other waste'][j],x,.703,10.377,.856,.194,0,paper,c);
      // Mounted sample packaging on the sorting boards.
      if(j===1){
        for(const side of [-1,0,1]){
          const u=x+side*.22;
          round(u,1.312,9.829,.055,.154,side?blue:silver);
          round(u,1.312,9.829,.057,.077,side?paper:'#c4463e');
          if(side)round(u,1.405,9.829,.032,.045,blue);
        }
        continue;
      }
      box(x-.211,1.315,9.79,.214,.149,.073,ivory);
      box(x-.211,1.315,9.829,.176,.115,.015,paper);
      g.add(new T.CylinderGeometry(.089,.077,.05,14).rotateX(Math.PI/2),x+.021,1.315,9.79,j?silver:ivory);
      round(x+.225,1.318,9.826,.05,.166,j?'#ac5541':paper,.075);
      round(x+.225,1.397,9.826,.079,.012,ivory);
    }
  }
  g.finish(parent,new T.MeshPhongMaterial({vertexColors:true,specular:0x38352e,shininess:29}));
  lit.finish(parent,new T.MeshBasicMaterial({vertexColors:true}));
  glass.finish(parent,new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.144,depthWrite:false}));
  boards.finish(parent);
}
