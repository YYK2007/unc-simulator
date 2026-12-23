// References and limits of the three interiors in research/RestaurantInteriors.md.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {parts,texture} from './lenoirModel.js';
import {person} from './lenoirSeating.js';

// Keep the navigation plan, seats and food coordinates shared with the other shops.
// Booth surfaces finish at .815 m and the serving counter at .985 m.
export function franklinDining(scene,plan,name){
  const sutton=/Sutton/.test(name),waffle=name==='Waffle House';
  const books=name==='Epilogue';
  const {box,round,add,geometry}=parts();
  const ivory='#f5eed9',steel='#adb5b6',dark='#232528',walnut='#6a3925',oak='#bd854a';
  const panels=[];
  // One atlas for printed surfaces, menu cards and the store's distinctive wall treatment.
  let ctx;
  const map=texture(1024,1024,c=>{ctx=c;});
  function panel(x,y,z,w,h,yaw,l,t,a,b){
    const face=new T.PlaneGeometry(w,h).rotateY(yaw).translate(x,y,z);
    const uv=face.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,(l+1+(a-2)*uv.getX(i))/1024,1-(t+1+(b-2)*(1-uv.getY(i)))/1024);
    panels.push(face);
  }
  function rect(x,y,w,h,c){
    ctx.fillStyle=c;ctx.fillRect(x,y,w,h);
  }
  function caption(message,x,y,w,h,ink,bg,font='Georgia'){
    rect(x,y,w,h,bg);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=ink;ctx.font='bold '+Math.round(h*.65)+'px '+font;
    ctx.fillText(message,x+w/2,y+h*.52,w*.94);
  }
  const trim=books?'#3e251a':sutton?'#587682':'#252725';
  const wall=books?'#9d6042':waffle?'#e7e6de':'#e9dec2';
  box(0,2,-1.45,9.6,4,.1,wall);
  box(0,3.94,3,9.6,.1,10,books?dark:sutton?'#bbb79b':'#e1ded6');
  box(0,-.06,3.1,9.6,.12,9.6,books?'#9d9990':waffle?'#988c7f':'#a5ac99');
  for(const k of [-1,1]){
    box(k*4.75,2,3,.1,4,10,wall);
    box(k*4.65,.16,3,.12,.32,9.4,trim);
  }
  const width=books?6.43:sutton?8.19:7.36;
  box(0,.43,.214,width,.86,.732,books?walnut:sutton?'#75412b':'#323437');
  box(0,.915,.212,width+.16,.14,.846,books?oak:sutton?ivory:steel);
  box(0,.873,.646,width+.17,.039,.028,books?walnut:dark);
  box(0,.091,.587,width,.182,.028,dark);
  if(!waffle)for(let x=.09-width/2;x<width/2;x+=.174)box(x,.52,.586,.014,.66,.016,books?dark:'#522f24');
  const team=[];
  function server(i,x,z,yaw){
    const staff=parts();
    person(staff,i,false,true);
    team.push(staff.geometry().rotateY(yaw).translate(x,.037,z));
  }
  // Placards on the bookshop counter, diner order strips and suspended soda fountain signs.
  for(const [i,s] of plan.counters.entries()){
    caption(s.name,i*340,0,340,84,waffle?dark:ivory,waffle?'#ffcd36':trim);
    const y=books?.621:waffle?2.317:1.927;
    const z=books?.679:waffle?-.218:.09;
    box(s.x,y,z,1.57,.397,.062,books?oak:steel);
    panel(s.x,y,z+.039,1.533,.364,0,i*340,0,340,84);
    if(sutton)for(const side of [-1,1])box(s.x+side*.629,2.97,z,.013,1.88,.013,dark);
    const lamp=new T.PointLight(books?0xffc786:0xffefd7,2.7,4.3);
    lamp.position.set(s.x,2.9,1.04);scene.add(lamp);
  }

  function globe(x,z,y,r){
    box(x,(3.9+y)/2,z,.019,3.9-y,.019,dark);
    round(x,y+r*.82,z,.085,.102,dark,.05,8);
    add(new T.SphereGeometry(r,10,7),x,y,z,'#ffedb2');
  }
  function condiments(x,z){
    box(x,.84,z,.51,.04,.229,steel);
    box(x,.955,z,.154,.224,.168,steel);
    box(x,.975,z+.087,.12,.081,.01,ivory);
    for(const s of [-1,1]){
      round(x+s*.163,.946,z,.049,.21,s>0?'#dc3830':'#f6bb33',.04,7);
      round(x+s*.163,1.093,z,.033,.086,ivory,.009,7);
    }
  }
  for(const {x,k,z,j} of plan.tables){
    box(x,.765,z,2.04,.1,.87,books?walnut:waffle?ivory:oak);
    if(waffle)box(x,.813,z,1.87,.008,.78,'#665046');
    for(const d of [-1,1]){
      box(x+d*.677,.355,z,.079,.716,.11,dark);
      box(x+d*.677,.041,z,.11,.076,.64,dark);
      const seatZ=z+d*.645;
      if(books||sutton&&k===-1){
        // Individual chairs and stools remain aligned with the shared seat coordinates.
        for(const a of [2.99,3.88]){
          const px=k*a;
          if(sutton){
            round(px,.45,seatZ,.228,.122,dark,.216,10);
            round(px,.243,seatZ,.046,.413,steel,.046,8);
            round(px,.039,seatZ,.207,.068,steel,.096,10);
            add(new T.TorusGeometry(.165,.015,4,10).rotateX(1.57),px,.177,seatZ,steel);
          }else{
            box(px,.444,seatZ,.486,.084,.412,walnut);
            box(px,.788,seatZ+d*.195,.485,.292,.047,oak);
            for(const s of [-1,1]){
              box(px+s*.198,.447,seatZ+d*.195,.034,.896,.04,dark);
              box(px+s*.198,.216,seatZ-d*.164,.033,.431,.041,dark);
            }
          }
        }
      }else{
        const vinyl=waffle?'#4f89b5':'#eab232';
        box(x,.284,seatZ,1.73,.534,.362,waffle?dark:walnut);
        box(x,.466,seatZ,1.92,.114,.473,waffle?ivory:vinyl);
        box(x,.632,z+d*.868,1.929,1.12,.082,waffle?ivory:walnut);
        box(x,.946,z+d*.792,1.811,.323,.135,vinyl);
        box(x,1.106,z+d*.792,1.801,.024,.124,waffle?'#87b5db':'#ffca4d');
      }
    }
    if(!books)condiments(4.226*k,z+.164);
    if(waffle)globe(x,z,2.47,.228);
    if(books){
      globe(x,z,2.493,.144);
      for(let i=0;i<3;i++){
        box(4.1*k,.832+.057*i,z+.098,.249,.044,.318,ivory,i*.14);
        box(4.1*k,.854+.057*i,z+.098,.259,.009,.321,[walnut,'#42715d',dark][i],i*.14);
      }
    }
  }

  // The cooking line occupies the back of the counter. Keep its front edge clear for meals.
  function grill(x){
    box(x,1.76,-1.296,2.741,1.718,.152,steel);
    box(x,2.489,-.879,2.927,.365,1.013,'#899197');
    box(x,2.321,-.868,2.801,.083,.979,dark);
    box(x,2.27,-.498,2.499,.044,.122,ivory);
    for(let j=0;j<18;j++)box(x-1.29+j*.152,2.511,-.351,.073,.167,.013,'#516069');
    box(x,.61,-.784,2.82,1.16,1.041,steel);
    box(x,1.217,-.718,2.802,.085,.922,dark);
    for(let i=-3;i<=3;i++)box(x+i*.363,1.103,-.242,.102,.101,.071,i%2?dark:'#91342c');
    for(let j=0;j<5;j++)round(x-.91+.433*j,1.282,-.548,.136,.066,j%2?'#9a4f32':'#c9833f',.128,9);
    for(const s of [-1,1]){
      box(x+s*1.308,1.843,-1.171,.091,.593,.067,dark);
      box(x+s*1.308,1.51,-1.141,.182,.24,.06,ivory);
    }
  }
  if(sutton){
    server(3,-.23,-.506,.16);
    server(6,2.95,-.471,-.312);
    grill(-2.04);
    // Original crowd vignettes for the pinboards and the strings of snapshots.
    // The wall, hanging strips and framed shirts share regions of one texture.
    const color=['#729fca','#dde7e5','#a5503e','#264369','#dfb667','#1a2530'];
    const skins=['#b97c53','#f2c296','#804431','#ecd2ae'];
    for(let j=0;j<14;j++)for(let i=0;i<10;i++){
      const x=i*102,y=256+j*54,n=i+13*j;
      rect(x,y,102,54,ivory);
      rect(x+2,y+2,98,50,['#513e39','#75999f','#473f34','#b08d68'][n%4]);
      for(let k=0;k<5;k++){
        const px=x+11+k*19,py=y+24+5*Math.cos((n+1)*(k+5));
        const face=skins[(n+k*3)%4];
        rect(px-9,py+7,18,45-(py-y),color[(n*7+k*(1+j))%6]);
        rect(px-5,py-7,10,14,face);
        rect(px-6,py-9,12,4,dark);
        rect(px-6,py-6,2,7,dark);
        rect(px-3,py-1,1,1,dark);rect(px+2,py-1,1,1,dark);
      }
    }
    for(const k of [-1,1]){
      const yaw=-k*Math.PI/2;
      box(4.569*k,2.133,3.15,.23,2.337,8.94,walnut);
      box(4.399*k,2.786,3.15,.266,.192,8.94,oak);
      box(4.393*k,2.68,3.15,.24,.04,8.94,ivory);
      for(let j=0;j<4;j++){
        panel(4.435*k,1.932,.01+2.145*j,2.132,1.453,yaw,j*102,256,612,432);
        const n=4+j+(k+1)*3;
        caption(String(n),j*124,96,120,128,ivory,j%2?'#699ccb':'#20304a','Arial');
        box(4.526*k,3.372,j*2.14+.17,.327,.934,.824,dark);
        panel(4.348*k,3.372,j*2.14+.17,.688,.806,yaw,j*124,96,120,128);
      }
      box(1.19*k,3.766,3.13,.144,.112,8.621,ivory);
      for(let j=0;j<6;j++){
        const z=.827+j*1.097,rows=4+(j+1)%3;
        box(k*2.169,3.85,z,.036,.142,.042,steel);
        for(const s of [-1,1])panel(k*2.169,3.801-rows*.103,z+s*.012,.735,rows*.206,s===1?0:Math.PI,
          (j+(k+1))*102,256+54*(5-j),204,rows*54);
      }
    }
    // Former prescription counter with a pediment, shelves and amber bottles.
    box(1.79,1.74,-1.226,3.69,1.89,.32,'#4e4c41');
    for(let j=0;j<4;j++){
      const y=1.13+j*.359;
      box(1.79,y,-.981,3.64,.071,.488,ivory);
      for(let i=0;i<17;i++){
        const x=.154+.204*i;
        box(x,y+.153,-.872,.143,.255,.154,[ivory,'#85613d','#95b8a7'][(j+i)%3]);
        box(x,y+.16,-.787,.136,.083,.012,i%3?'#a2b4ad':ivory);
      }
    }
    box(1.79,2.629,-1,3.939,.439,.712,ivory);
    caption('PRESCRIPTIONS',502,97,515,62,dark,ivory);
    panel(1.79,2.636,-.633,3.697,.369,0,502,97,515,62);
    for(const s of [-1,1])add(new T.BoxGeometry(2.17,.106,.292).rotateZ(-s*.359),1.79+s*.992,3.244,-.93,ivory);
    caption('Rx',502,166,96,80,dark,ivory);
    panel(1.79,3.049,-.827,.477,.415,0,502,166,96,80);
    caption('Sutton’s Drug Store',604,166,414,80,ivory,'#8f3429');
    panel(-2.04,3.142,-1.31,3.692,.643,0,604,166,414,80);
    for(let j=0;j<4;j++){
      const x=-3.83+j*.044;
      box(x,1.312,-.182,.094,.615,.116,'#a43c38');
      box(x,1.636,-.179,.106,.04,.118,steel);
    }
  }else if(waffle){
    server(4,1.349,-.68,-.394);
    box(0,2.316,-.277,6.48,.291,.12,dark);
    for(const x of [-3.19,3.19])box(x,3.078,-.277,.04,1.632,.04,steel);
    for(let j=0;j<11;j++)box(-3.062+j*.157,2.1,-.262,.115,.231,.016,j%2?ivory:'#e4b2a4');
    // Grouted tile and the coloured diamond course wrap all three walls.
    rect(0,252,1024,768,'#deddd4');
    for(let i=0;i<48;i++){
      rect(i*22,252,2,768,'#908f87');
      rect(0,252+i*22,1024,2,'#908f87');
    }
    for(let j=0;j<2;j++){
      const y=320+486*j;
      rect(0,y,1024,49,'#f2b735');
      rect(0,y,1024,3,dark);rect(0,y+46,1024,3,dark);
      for(let i=0;i<23;i++)for(let r=0;r<20;r++)rect(i*44+2+r,y+24-r,41-2*r,1+2*r,dark);
    }
    panel(0,1.948,-1.381,9.41,3.881,0,0,252,1012,418);
    for(const k of [-1,1])panel(k*4.691,1.948,3.171,9.099,3.881,-k*Math.PI/2,0,252,990,418);
    for(let j=-14;j<=14;j++){
      box(j*.322,.002,3.1,.016,.003,9.2,'#574d44');
      box(0,.002,3.1+j*.322,9.4,.003,.016,'#574d44');
    }
    for(let j=-4;j<=4;j++){
      box(j*1.04,3.868,3.15,.023,.05,9.49,steel);
      box(0,3.864,3.15+j,9.46,.05,.024,steel);
    }
    for(const x of [-1.53,1.53])for(let i=0;i<3;i++)box(x,3.823,.65+i*2.84,.827,.062,1.634,'#fff4d4');
    grill(-.41);
    caption('Waffle House',0,96,488,118,'#ffcf4f',dark,'Arial');
    panel(-.41,3.244,-1.332,3.416,.674,0,0,96,488,118);
    caption('Scattered   •   Smothered   •   Covered',500,96,512,96,ivory,'#a7392c');
    panel(4.653,2.013,3.191,3.608,.615,-Math.PI/2,500,96,512,96);
    box(2.895,.743,-.821,2.446,1.483,.688,steel);
    for(let i=0;i<4;i++){
      box(2.895,1.473+i*.242,-.841,2.49,.061,.694,dark);
      for(let j=0;j<10;j++)round(1.887+j*.223,1.601+i*.242,-.661,.092,.177,ivory,.099,8);
    }
    box(-2.767,1.323,-.868,2.163,1.553,.719,steel);
    box(-2.767,1.698,-.468,2.034,.611,.077,dark);
    for(let i=0;i<3;i++){
      const x=-3.407+i*.632;
      round(x,1.448,-.322,.189,.269,'#51332b',.135,10);
      box(x,1.637,-.335,.305,.088,.256,'#dc7c36');
      box(x,1.906,-.343,.266,.088,.228,steel);
    }
  }else{
    server(9,-1.521,-.599,.1);
    server(2,1.214,-.544,-.28);
    // Freestanding displays occupy the blocked ends of the service line.
    for(const s of [-1,1]){
      box(3.969*s,.507,.046,1.383,1.005,1.073,walnut);
      for(let j=0;j<4;j++)box(3.969*s,.121+.323*j,.584,1.373,.037,.411,oak);
      for(let j=0;j<3;j++)for(let k=0;k<9;k++)box(3.969*s+(k-4)*.14,.28+j*.323,.618,.121,.266,.234,
        ['#cb764a',ivory,'#437571',dark,oak][(2*k+j)%5]);
    }
    // The bookstore's exposed brick and changing spines are painted once.
    const spines=['#63382d','#b6563f','#b47672','#5d8b9b','#274747','#ddd2b2','#b99242','#494235','#ddd1a1'];
    rect(0,256,1024,491,'#c9a483');
    for(let j=0;j<26;j++)for(let i=0;i<19;i++)rect(i*58-29*(j%2),256+j*19,56,17,['#985638','#995738','#9b6749','#b36d45'][(j+3*i+i*j)%4]);
    for(let j=0;j<5;j++)for(let i=0;i<73;i++){
      const x=i*14,h=51+(i*23+j*17)%28,y=350+j*96-h;
      rect(x,y,13,h,spines[(i*23+j*(i%5+3)+Math.floor(i/3))%9]);
      rect(x+1,y+7,11,3,ivory);
      rect(x+2,y+h-9,7,4,walnut);
      for(let t=0;t<i%4;t++)rect(x+3,y+19+t*4,7,2,dark);
    }
    const sections=['Fiction','Poetry','Essays','Carolina','New arrivals','Staff picks'];
    for(const [i,t] of sections.entries())caption(t,(i%3)*216,110+Math.floor(i/3)*60,214,58,ivory,dark);
    for(const k of [-1,1]){
      const yaw=-k*Math.PI/2;
      for(let j=0;j<3;j++){
        const z=1.43+j*2.348;
        panel(k*4.681,2.12,z,2.34,2.417,yaw,(3-j)*126,256,499,482);
        box(k*4.6,2.03,z-1.18,.176,2.661,.092,walnut);
        for(let r=0;r<6;r++)box(k*4.497,.904+r*.485,z,.39,.061,2.369,oak);
        const idx=(k===1?j:5-j);
        panel(k*4.28,3.473,z,1.053,.231,yaw,(idx%3)*216,110+Math.floor(idx/3)*60,214,58);
        // Forward-facing stacks break up the profile of the open shelves.
        for(let r=0;r<5;r++){
          const q=z-.89+(j*7+r*3)%9*.214;
          box(4.44*k,1.121+r*.485,q,.199,.365,.248,spines[(r+2*j)%9]);
          box(4.33*k,1.16+r*.485,q,.027,.092,.189,ivory);
        }
      }
      box(k*4.38,1.932,3.215,.33,3.92,.421,walnut);
      for(let n=0;n<18;n++)box(k*4.19,.58+.141*n,3.177+.036*(n%3),.061,.084,.171+n%3*.066,n%3?ivory:'#d2ac62');
    }
    // Blue and white tile rosettes and chalkboard menu behind the espresso bar.
    rect(0,764,1024,260,'#e8ebdd');
    for(let j=0;j<6;j++)for(let i=0;i<22;i++){
      const x=i*47+23,y=787+j*47;
      for(let k=0;k<8;k++){
        ctx.fillStyle=k%2?'#64848a':'#304d55';ctx.beginPath();
        ctx.arc(x+13*Math.cos(k*.785),y+13*Math.sin(k*.785),4.28,0,6.284);ctx.fill();
      }
      rect(x-3,y-3,6,6,walnut);
    }
    panel(0,2.398,-1.375,9.393,2.934,0,0,764,842,258);
    box(0,2.956,-1.218,4.87,1.449,.123,oak);
    caption('Epilogue',662,99,356,74,ivory,dark);
    caption('Books   •   Chocolate   •   Brews',662,173,356,62,ivory,dark);
    panel(0,2.959,-1.138,4.724,1.3,0,662,99,356,136);
    for(const s of [-1,1]){
      const x=s*2.798;
      box(x,3.599,.727,.022,.633,.022,dark);
      round(x,2.904,.727,.39,.714,'#ebb958',.216,12);
      round(x,2.562,.727,.363,.041,ivory,.363,12);
      for(let i=0;i<12;i++)box(x+.318*Math.cos(i*.5236),2.727,.727+.318*Math.sin(i*.5236),.028,.38,.028,oak);
    }
    box(0,1.283,-.614,1.853,.573,.839,steel);
    box(0,1.301,-.18,1.755,.393,.048,dark);
    for(let j=-2;j<=2;j++){
      const x=j*.34;
      round(x,1.12,-.066,.073,.182,ivory,.101,8);
      box(x,1.481,-.138,.136,.079,.179,steel);
    }
    for(let j=0;j<7;j++){
      box(-3.601+j*.212,1.37,-.552,.158,.737,.57,spines[j]);
      box(-3.601+j*.212,1.476,-.257,.111,.166,.032,ivory);
    }
    for(const x of [1.67,2.3]){
      box(x,1.236,-.662,.384,.572,.421,dark);
      round(x,1.758,-.649,.124,.48,'#583624',.263,10);
      round(x,2,-.649,.274,.038,dark,.274,10);
    }
    box(0,3.838,3.09,9.46,.063,9.32,ivory);
    for(let j=-4;j<=4;j++){
      box(j*1.045,3.789,3,.026,.036,9.25,steel);
      box(0,3.787,3.17+j,9.41,.036,.026,steel);
    }
    for(const s of [-1,1])for(let i=0;i<7;i++){
      const x=s*(3.37+.11*i),z=3.17+Math.sin(i*3.43);
      box(x,3.731,z,.021,.26,.029,'#3b5436');
      for(let k=0;k<6;k++)add(new T.SphereGeometry(.127,5,3).scale(.66,.95,.42),x+.072*Math.sin(k*4),3.61-k*.102,z,['#35533a','#627c41','#80985c'][(k+i)%3]);
    }
  }
  scene.add(new T.Mesh(mergeGeometries(panels),new T.MeshBasicMaterial({map})));
  return mergeGeometries([geometry(),...team]);
}
