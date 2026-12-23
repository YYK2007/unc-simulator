// Public storefronts. Local +Z points out along the selected mapped edge.
// Reference dates, closed businesses and estimated details in research/LocalShops.md.
import * as T from 'three';
import {foodSites} from '../sites.js';
import {site} from './athleticsKit.js';

const white='#faf7eb',cream='#ded6bd',brick='#a75843',dark='#282c30',iron='#47484c';
const oak='#955637',sky='#5689b3',sage='#506a44',wine='#8b2f37',navy='#243957';
const pi=Math.PI;
const shops={
  ...Object.fromEntries(Object.entries(foodSites).map(([id,[edge,offset]])=>
    [id,[edge,(b,rec)=>outlying(b,rec,edge,offset)]])),
  w44343469:[1,brandweins], w44346860:[0,merritts], w44343527:[5,heavenly],
  w44341292:[5,tru], w44343155:[1,chipotle], w44343153:[1,panera],
  w44343330:[5,mule], w44342123:[4,pantana], w44341407:[0,imbibe], w44343001:[11,mama],
};
export const localShopLandmarks=Object.fromEntries(Object.entries(shops).map(([id,[edge,draw]])=>
  [id,ctx=>{
    const ring=ctx.building.rings[0], [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
    const X=(x+u)/2,Z=(z+v)/2,a=Math.atan2(v-z,x-u),s=Math.sin(a),c=Math.cos(a);
    const b=site(ctx,X,Z,a);
    b.foot=Math.min(...ring.map(p=>ctx.heightAt(...p)))-ctx.heightAt(X,Z)-.64;
    b.ring=ring.map(([p,q])=>[c*(p-X)-s*(q-Z),s*(p-X)+c*(q-Z)]);
    draw(b,ctx.building);
    return b.finish();
  }]));

function shell(b,y,c){
  const shape=new T.Shape(b.ring.map(([x,z])=>new T.Vector2(x,-z)));
  b.add(new T.ExtrudeGeometry(shape,{depth:y-b.foot,bevelEnabled:false}).rotateX(-pi/2),0,b.foot,0,c);
}
function block(b,x,z,w,d,h,c){
  b.box(x,(b.foot+h)/2,z-d/2,w,h-b.foot,d,c);
}
function label(f,text,x,y,z,w,h,c=white){
  f.sign(text,x,y,z,w*12/Math.max(2,Math.min(12,text.length*.677)),h,c);
}
function disk(f,x,y,z,r,c){
  f.add(new T.CircleGeometry(r,28),x,y,z,c);
}
function glass(f,x,y,z,w,h,n=1,m=1,trim=white){
  f.box(x,y,z+.051,w+.107,h+.118,.142,trim);
  f.box(x,y,z+.114,w,h,.052,'#354958');
  f.box(x,y+h*.296,z+.147,w,.346*h,.012,'#526976');
  for(let j=1;j<n;j++)f.box(x+w*(j/n-.5),y,z+.162,j===n/2?.052:.03,h,.044,trim);
  for(let j=1;j<m;j++)f.box(x,y+h*(j/m-.5),z+.162,w,j===m/2?.052:.03,.045,trim);
}
function door(f,x,y,z,w=1.213,c=dark,num=1){
  f.box(x,y+1.167,z+.084,w+.186,2.429,.169,c);
  for(let j=0;j<num;j++){
    const a=x+w*((j+.5)/num-.5),k=j?-1:1;
    glass(f,a,y+1.223,z+.119,w/num-.133,1.991,1,1,c);
    f.box(a+k*(.5*w/num-.154),y+1.076,z+.353,.051,.639,.12,'#c6bba9');
    f.box(a,y+1.076,z+.313,w/num-.135,.087,.07,c);
  }
  f.box(x,y+.021,z+.159,w+.312,.092,.431,cream);
}
function awning(b,x,y,z,w,d,c,pitch=.235){
  const fall=d*Math.tan(pitch);
  b.box(x,y-fall/2,z+d/2,w,.087,d/Math.cos(pitch),c,pitch);
  b.box(x,y-fall-.096,z+d,w,.235,.091,c);
  for(const k of [-1,1]){
    const u=x+k*(w/2-.115);
    b.box(u,y-.514-fall,z+d/2,.048,.049,Math.hypot(d,.912),iron,-Math.atan2(.912,d));
  }
}
function shade(b,x,y,z,r,c){
  b.add(new T.CylinderGeometry(.043,.051,2.592,8),x,y+1.296,z,iron);
  b.add(new T.ConeGeometry(r,.563,8),x,y+2.735,z,c);
  b.add(new T.CylinderGeometry(r,r,.145,8),x,y+2.401,z,c);
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    b.face(x,z,a).box(0,y+2.716,r/2,.032,.027,Math.hypot(r,.541),iron,Math.atan2(.541,r));
  }
}
function cafe(b,x,y,z,c){
  b.add(new T.CylinderGeometry(.417,.417,.061,14),x,y+.76,z,c);
  b.add(new T.CylinderGeometry(.044,.06,.737,8),x,y+.376,z,iron);
  b.add(new T.CylinderGeometry(.235,.265,.067,8),x,y+.034,z,iron);
  for(const k of [-1,1]){
    const f=b.face(x+k*.821,z,k*pi/2);
    f.box(0,y+.461,0,.44,.051,.456,c);
    for(const v of [-.178,.178]){
      f.box(v,y+.438,.211,.031,.869,.044,c);
      f.box(v,y+.221,-.169,.031,.447,.032,c);
    }
    f.box(0,y+.82,.209,.441,.124,.041,c);
  }
}
function fence(f,x,y,z,w,h,c=iron){
  const n=Math.ceil(w/.173);
  for(let j=0;j<=n;j++)f.box(x+w*(j/n-.5),y+h/2,z,.042,h,.049,c);
  for(const t of [.12,h])f.box(x,y+t,z,w+.124,.081,.081,c);
}
function planter(b,x,y,z,c=cream){
  b.add(new T.CylinderGeometry(.321,.22,.53,8),x,y+.265,z,c);
  for(let i=0;i<5;i++)b.add(new T.IcosahedronGeometry(.224,0),x+.156*Math.cos(i*1.257),y+.641+.063*(i%2),z+.156*Math.sin(i*1.257),i%2?sage:'#647d44');
}
function bench(f,x,y,z,w,c){
  for(const t of [0,.145,.29])f.box(x,y+.423,z+t,w,.053,.137,c);
  for(const t of [.579,.719,.859])f.box(x,y+t,z,w,.127,.059,c);
  for(const k of [-1,1])for(const t of [0,.29])f.box(x+k*(w/2-.19),y+(t?.192:.457),z+t,.068,t?.396:.907,.069,iron);
}
function gable(f,x,y,z,w,h,d,c,roof=iron,trim=white){
  const shape=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,h)]);
  f.add(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),x,y,z-d,c);
  for(const k of [-1,1]){
    const a=-k*Math.atan2(h,w/2),l=Math.hypot(w/2,h)+.321;
    f.add(new T.BoxGeometry(l,.128,d+.26).rotateZ(a),x+k*w/4,y+h/2+.076,z-d/2,roof);
    f.add(new T.BoxGeometry(l,.153,.139).rotateZ(a),x+k*w/4,y+h/2,z+.168,trim);
  }
}
function boards(f,x,z,w,h,c){
  for(let y=.246;y<h-.206;y+=.18)f.box(x,y,z,w,.016,.029,c);
}

function brandweins(b){
  const blue='#15629d',grout='#dfdbd4';
  shell(b,3.832,white);
  for(const y of [.117,3.482,3.756])b.box(0,y,.05,18.217,.135,.193,y>3.63?iron:grout);
  for(let j=1;j<34;j++)b.box(0,j*.102,.016,18.019,.008,.015,grout);
  glass(b,-2.45,1.665,0,5.366,2.787,4,2,grout);
  glass(b,-7.864,1.69,0,1.426,2.628,1,1,grout);
  door(b,4.68,.042,0,1.22,'#a89f8f');
  glass(b,4.68,2.672,0,1.315,.476,1,1,grout);
  glass(b,5.923,1.502,0,1.065,2.697,1,1,grout);
  label(b,'505  ROSEMARY',4.68,2.668,.206,1.102,.139,white);
  b.box(2.065,1.699,.062,3.202,.765,.027,white);
  b.box(2.065,1.411,.088,3.048,.046,.022,blue);
  label(b,"Brandwein’s",2.065,1.747,.108,3.352,.594,blue);
  for(const [s,y] of [['NEW YORK BAGELS',2.399],['BOILED & BAKED',.969]]){
    b.box(2.065,y,.066,2.547,.328,.031,white);
    label(b,s,2.065,y,.094,2.53,.291,blue);
  }
  label(b,'PICK UP  →',7.504,1.514,.096,1.544,.242,blue);
  b.box(.051,3.344,.693,18.375,.117,1.557,white);
  b.box(.051,3.438,1.432,18.423,.179,.104,iron);
  for(const x of [-7.412,-4.13,-.295,3.184,5.919,8.146])b.add(new T.CylinderGeometry(.136,.145,.154,10),x,3.232,.828,cream);
  const f=b.face(9.084,0,1.855);
  label(f,'Brandwein’s Bagels',5.883,2.031,.118,5.797,.56,blue);
  label(f,'BOILED & BAKED IN CHAPEL HILL',5.883,1.483,.117,4.705,.229,blue);
  door(f,1.744,.096,0,1.232,'#a89f8f');
  for(const [x,z,c] of [[-5.454,1.484,'#fad25f'],[-2.322,1.461,'#80d3b3'],[1.241,1.646,'#63b6ce'],[7.737,1.461,'#d95562']])cafe(b,x,b.grade(x,z),z,c);
  bench(b,6.97,b.grade(6.97,3.168),3.168,2.137,blue);
  planter(b,-7.974,b.grade(-7.974,.563),.563,blue);
  for(const x of [-3.73,1.394])b.box(x,4.118,-3.75,1.675,.63,1.534,grout);
}

function merritts(b){
  const red='#bf3442',tile='#c5673c',y=.163;
  shell(b,3.682,white);
  b.box(0,3.954,-.78,14.996,.141,1.896,tile,.433);
  for(let i=0;i<79;i++)b.add(new T.CylinderGeometry(.076,.074,1.944,6).rotateX(pi/2+.433),-7.416+i*.19,4.021,-.787,i%3?tile:'#df8652');
  b.box(0,3.254,.091,15.19,.517,.207,white);
  b.box(0,3.585,.11,15.244,.139,.296,cream);
  for(const x of [-7.219,-3.373,7.201]){
    block(b,x,.219,.646,.497,4.224,white);
    b.box(x,4.298,.02,.442,.357,.354,white);
    disk(b,x,4.46,.19,.223,white);
  }
  for(const x of [-1.178,4.765]){
    b.box(x,.431,.055,3.926,.745,.174,brick);
    glass(b,x,1.661,0,3.895,1.957,7,4,'#d3cfc4');
    bench(b,x,y,.49,2.667,'#6b4035');
  }
  glass(b,-5.328,1.534,0,2.646,2.038,5,4,cream);
  door(b,1.62,y,0,1.25,'#cfc8b8');
  for(let i=0;i<4;i++)label(b,'1009'[i],.846,2.369-i*.206,.217,.156,.219,dark);
  label(b,"MERRITT’S",1.782,3.295,.229,4.673,.565,iron);
  label(b,'OPEN',-1.473,1.905,.226,.861,.243,'#ff5848');
  for(const [x,w] of [[1.899,10.028],[-5.298,3.124]]){
    awning(b,x,2.934,.145,w,1.139,white,.233);
    for(let u=x-w/2+.128;u<x+w/2;u+=.172)b.box(u,2.849,.709,.035,.036,1.177,cream,.233);
  }
  for(const x of [.286,2.733])planter(b,x,.11,.917);
  for(const x of [-5.958,-2.462,5.231]){
    const z=4.53,g=b.grade(x,z);
    cafe(b,x,g,z,iron);shade(b,x,g,z,1.674,red);
    cafe(b,x,b.grade(x,7.851),7.851,iron);
  }
  const f=b.face(7.504,-5.496,pi/2);
  glass(f,-2.437,1.61,0,3.078,1.668,6,3);
  label(f,"MERRITT’S GRILL",1.934,2.373,.061,4.021,.42,wine);
  for(const x of [1.913,3.519])b.add(new T.CylinderGeometry(.326,.317,.807,10),x,4.02,-6.413,iron);
}

function heavenly(b){
  const orange='#ef8a38',blue='#167fa8',lime='#d4da43',y=.187;
  shell(b,3.811,orange);
  block(b,0,0,4.135,2.14,4.213,blue);
  for(const x of [-4.041,4.033]){
    const f=b.face(x,-1.662);
    boards(f,0,.039,3.748,3.774,'#cd7133');
    glass(f,0,1.625,.093,3.329,2.494,4,2,'#c6c3ab');
    f.box(0,3.907,-2.467,3.976,.31,5.069,orange);
  }
  door(b,1.13,y,0,1.19,navy);
  glass(b,-.964,1.439,0,1.719,2.5,2,2);
  b.box(0,3.44,.11,4.036,.999,.253,orange);
  label(b,'Heavenly',0,3.671,.249,3.606,.47,dark);
  label(b,'Buffaloes',0,3.242,.249,3.639,.458,dark);
  b.box(-.013,2.899,-.056,12.25,.125,3.77,lime);
  b.box(-.013,2.771,1.811,12.267,.399,.11,lime);
  label(b,'WINGS   •   FRIES   •   SAUCES',-.013,2.78,1.89,6.417,.365,navy);
  for(const x of [-5.871,-2.09,2.069,5.816])b.box(x,1.474,1.602,.179,2.822,.188,blue);
  for(const x of [-3.703,4.287]){
    for(const z of [3.764,6.608]){
      const g=b.grade(x,z);
      b.box(x,g+.721,z,2.944,.104,.767,lime);
      for(const k of [-1,1]){
        b.box(x,g+.401,z+.71*k,2.944,.098,.313,dark);
        b.box(x+k*1.119,g+.351,z,.126,.718,1.537,iron);
      }
    }
    fence(b.face(x<0?-6.232:6.196,4.536,pi/2),0,.141,0,7.311,1.022);
  }
  const f=b.face(-8.103,-13.824,-pi/2);
  for(const x of [-4.64,0,4.64])glass(f,x,1.883,.111,3.247,1.996,4,2,blue);
  const right=b.face(5.953,-9.34,pi/2);
  boards(right,0,.049,16.509,3.725,'#c96a34');
  glass(right,-4.275,1.985,.094,4.153,2.337,4,2);
  label(right,'Heavenly Buffaloes',.354,2.117,.157,3.662,.388,dark);
  for(const x of [-5.983,5.983])b.box(x,1.882,7.829,.069,3.897,.078,dark);
  for(let j=0;j<22;j++){
    const u=(j+.5)/22-.5,h=3.154+u*u*2.419;
    b.add(new T.BoxGeometry(.561,.028,.028).rotateZ(u*.398),11.943*u,h,7.829,dark);
    if(j%2)b.add(new T.IcosahedronGeometry(.072,1),11.943*u,h-.071,7.828,'#ffeca9');
  }
}

function tru(b){
  const y=.977,h=4.241,c='#a55c44',oakBoard='#a9947a';
  block(b,-6.696,.017,10.694,6.948,h,c);
  block(b,5.342,0,13.431,8.735,h+.201,c);
  const street=b.face(-12.043,-3.46,-pi/2);
  gable(street,0,h,0,6.948,3.799,10.719,c);
  glass(street,0,5.506,0,.926,1.45,3,4);
  glass(street,0,6.923,0,.347,.391,1,5);
  door(street,0,y,0,1.68,white,2);
  glass(street,0,y+2.544,0,1.782,.336,6);
  street.box(0,y+2.797,.116,2.188,.137,.333,white);
  for(const k of [-1,1]){
    street.box(k*2.011,y+.053,.46,1.849,.499,.706,c);
    for(let j=0;j<6;j++)street.add(new T.IcosahedronGeometry(.134,0),k*2.012+.258*(j-2.5),y+.318,.456,sage);
    glass(street,k*2.053,2.621,0,.998,1.48,3,4);
  }
  const north=b.face(-6.696,-6.931,pi),east=b.face(5.342,-8.735,pi);
  gable(b.face(12.057,-5.103,pi/2),0,h+.201,0,7.248,3.418,13.431,c);
  for(const f of [b.face(-6.696,.017),north,east]){
    const isEast=f===east,n=isEast?5:3,w=isEast?2.537:3.109,t=isEast?h+.201:h;
    f.box(0,t-.069,.115,isEast?13.528:10.702,.173,.339,white);
    const lintel=isEast?.14:y;
    for(let j=-2;j<=2;j++){
      const u=j*(isEast?2.587:2.046);
      if(!j&&isEast)door(f,0,.18,0,1.418,white);
      else {
        glass(f,u,lintel+1.549,0,.953,1.541,3,4);
        for(const k of [-1,1])f.box(u+k*.711,lintel+1.549,.131,.337,1.641,.116,dark);
      }
      if(f!==north&&f!==east)continue;
      glass(f,u,lintel-.473,0,.883,.658,3,2,cream);
    }
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*w;
      f.box(u,t+.761,-1.876,1.304,1.611,2.198,cream);
      glass(f,u,t+.771,-.777,.918,1.283,3,4);
      gable(f,u,t+1.569,-.777,1.312,.629,2.294,cream);
    }
  }
  for(const x of [-1.371,12.066])for(let j=0;j<9;j++)b.box(x,4.476+j*.387,-5.103,.31,.403,7.556-j*.797,c);
  b.box(-5.792,6.798,-3.637,1.034,3.267,.759,c);
  b.box(-5.792,8.464,-3.637,1.121,.212,.825,cream);
  b.box(-8.627,3.55,.212,3.161,.615,.151,oakBoard);
  label(b,'TRU',-8.969,3.548,.299,1.373,.602,dark);
  label(b,'+ DELI',-7.772,3.657,.299,.741,.16,dark);
  label(b,'+ WINE',-7.772,3.439,.299,.781,.16,dark);
  b.box(-12.461,4.023,-1.275,1.345,.044,.056,dark);
  for(const k of [-1,1])b.box(-12.566+k*.396,3.864,-1.275,.029,.36,.031,dark);
  b.box(-12.566,3.397,-1.275,1.139,.711,.073,oakBoard);
  label(b,'TRU',-12.566,3.392,-1.228,1.082,.445,dark);
  // Keep the stepped entrance patio clear of the public walk on Henderson.
  const g=.967;
  block(b,-5.616,6.346,12.746,6.355,g,c);
  b.box(-5.616,g,3.134,12.771,.094,6.423,cream);
  for(const x of [-10.315,-6.48,-2.457])for(const z of [1.711,4.586])cafe(b,x,g+.046,z,oak);
  for(const [x,z] of [[-11.735,.446],[-11.735,2.237],[-11.735,5.926],[-7.528,5.926],[-3.273,5.926],[.564,5.926]]){
    b.box(x,g+.701,z,.579,1.402,.581,c);
    b.box(x,g+1.418,z,.704,.115,.708,cream);
    b.add(new T.CylinderGeometry(.205,.117,.407,6),x,g+1.683,z,'#fcd178');
    b.add(new T.ConeGeometry(.245,.213,6),x,g+1.996,z,dark);
    for(const k of [-1,1])b.box(x+k*.128,g+1.673,z+.106,.029,.424,.033,dark);
  }
  fence(b,-5.6,g,5.926,12.119,1.227);
  fence(b.face(-11.735,1.331,-pi/2),0,g,0,1.841,1.227);
  for(let i=0;i<14;i++)b.box(-5.373+i*.289,g+.146+i*.177,.776,.314,.204,1.323,'#59332a');
  b.add(new T.BoxGeometry(4.832,.048,.05).rotateZ(.552),-3.447,3.209,1.422,iron);
  for(let i=0;i<14;i++)b.box(-5.373+i*.289,g+.529+i*.177,1.421,.041,.928,.047,iron);
  b.box(5.298,3.605,-.746,13.624,.165,2.638,cream);
  fence(b,5.342,3.667,.536,13.347,.962);
  for(let j=0;j<6;j++)glass(b,1.146+1.935*j,1.637,0,1.503,1.924,3,4);
}

function imbibe(b){
  const purple='#522e72',c='#9c523b',h=6.388;
  shell(b,h,c);
  gable(b,0,h,0,8.446,1.53,22.15,white);
  for(let j=0;j<8;j++)b.box(0,h+.113+j*.168,.054,7.565-.904*j,.022,.047,cream);
  for(const u of [-2.666,0,2.666]){
    glass(b,u,4.891,0,1.789,1.878,2,1,cream);
    b.box(u,3.874,.118,1.981,.114,.292,cream);
    for(let i=-6;i<=6;i++)b.box(u+i*.151,5.997,.058,.137,.219,.123,'#b1684a');
  }
  for(const x of [-3.18,3.18])door(b,x,.086,0,1.1,iron);
  b.box(0,.543,.059,4.827,1.016,.173,purple);
  label(b,'ROUGAROU',0,.646,.163,3.805,.498,cream);
  glass(b,0,1.981,.042,4.631,1.771,4,2,cream);
  awning(b,0,3.611,0,8.602,1.967,purple,.397);
  label(b,'IMBIBE',0,2.686,2.023,1.735,.197,white);
  for(const k of [-1,1])b.box(k*.48,2.662,1.046,.022,.766,.025,dark);
  b.box(0,2.122,1.059,1.361,.739,.082,cream);
  label(b,'IMBIBE',0,1.979,1.106,1.215,.236,dark);
  label(b,'CAJUN KITCHEN',0,2.274,1.106,1.159,.14,purple);
  for(const k of [-1,1]){
    const f=b.face(4.235*k,-11.075,k*pi/2);
    for(let j=-3;j<=3;j++)glass(f,j*3.032,4.842,.058,1.472,1.837,2,1,cream);
    if(k===1)glass(f,-7.01,1.715,.029,4.288,1.896,3,1,cream);
  }
}

function chipotle(b){
  const c='#94513c',maroon='#78392d',y=.174;
  shell(b,4.272,'#d0b798');
  for(const x of [-5.284,-2.702,2.702,5.284])glass(b,x,1.696,.095,2.288,2.65,2,1,dark);
  door(b,0,y,.067,1.99,dark,2);
  for(const x of [-6.658,-4.015,-1.332,1.332,4.015,6.658]){
    block(b,x,.39,.363,.456,3.348,c);
    b.box(x,2.957,.427,.417,.131,.102,cream);
  }
  b.box(0,3.811,.132,14.088,1.024,.686,cream);
  for(const y of [3.281,4.29])b.box(0,y,.197,14.235,.096,.747,white);
  label(b,'CHIPOTLE',0,3.827,.491,5.036,.764,maroon);
  awning(b,0,3.166,0,3.417,1.824,maroon,.194);
  for(const k of [-1,1]){
    const f=b.face(k*6.864,-13.295,k*pi/2);
    for(let j=0;j<4;j++){
      glass(f,k*(-11.074+3.341*j),1.89,.106,2.966,2.376,3,1,dark);
      f.box(k*(-9.446+3.341*j),2.129,.233,.314,4.24,.315,c);
    }
    f.box(-5.864*k,3.764,.351,15.149,1.144,.857,cream);
    label(f,'CHIPOTLE',-6*k,3.751,.801,4.827,.665,maroon);
    for(const x of [2.217,7.921])f.box(k*x,2.599,.16,3.146,1.597,.199,maroon);
  }
  for(const x of [-4.838,4.838]){
    cafe(b,x,b.grade(x,2.623),2.623,iron);
    planter(b,x,b.grade(x,4.124),4.124,c);
  }
  for(const x of [-4.374,-1.558,2.752])b.box(x,4.72,-17.227,2.357,.901,3.775,'#b9b8a9');
}

function panera(b){
  const c='#b08b62',green='#465b2b',trim='#634e39';
  shell(b,4.873,c);
  for(const [x,w] of [[-4.798,1.562],[-.139,2.026],[2.322,2.191],[4.698,1.858]])glass(b,x,1.772,0,w,2.411,2,2,trim);
  door(b,-2.72,.092,0,1.98,trim,2);
  for(const x of [-5.897,-3.883,-1.542,1.059,3.563,5.872])block(b,x,.266,.277,.379,3.301,cream);
  awning(b,1.829,3.408,0,7.892,1.381,green,.298);
  b.box(0,4.764,.069,12.558,.246,.438,cream);
  b.box(-.297,4.055,.182,6.613,1.047,.233,green);
  label(b,'Panera Bread',-.297,4.078,.308,6.161,.677,white);
  for(const k of [-1,1]){
    const f=b.face(6.067*k,-14.408,k*pi/2);
    for(let j=0;j<5;j++){
      const x=k*(j*3.822-12.413);
      glass(f,x,1.748,.059,3.165,2.327,3,2,trim);
      awning(f,x,3.321,.064,3.374,.934,green,.356);
    }
    f.box(0,4.753,.114,29.043,.233,.344,cream);
    for(let j=0;j<3;j++)f.box(k*(6.585+j*3.09),2.414,.215,.296,4.764,.372,cream);
    f.box(-k*1.552,4.025,.115,5.211,.979,.168,green);
    label(f,'Panera Bread',-k*1.552,4.025,.211,4.852,.623);
  }
  const y=b.grade(3.124,2.743);
  for(const x of [1.296,4.411])cafe(b,x,y,2.743,green);
  shade(b,4.411,y,2.743,1.406,green);
  fence(b,2.821,y,4.264,6.103,.928);
  for(const x of [-5.377,-.532])planter(b,x,b.grade(x,.864),.864,'#69533e');
  for(const [x,z] of [[-3,-12],[3,-9],[3,-21]])b.box(x,5.241,z,1.205,.821,1.619,'#bdbdb2');
}

function mule(b){
  const y=.351,plank='#92513d',red='#962938';
  shell(b,3.413,white);
  gable(b,0,3.413,.013,4.791,2.107,9.123,white);
  gable(b.face(6.932,-5.573,pi/2),0,3.413,0,6.702,1.753,7.21,white);
  boards(b,0,.041,4.713,3.443,'#c3beae');
  for(let j=0;j<9;j++)b.box(0,3.603+j*.195,.032,4.298-j*.445,.019,.034,'#c3beae');
  disk(b,-.468,4.063,.085,.572,dark);
  label(b,'DEAD',-.472,4.201,.121,.806,.229);
  label(b,'MULE',-.468,3.957,.121,.826,.227);
  b.box(.67,1.551,.067,1.456,2.496,.143,cream);
  b.box(.67,1.553,.151,1.079,2.384,.087,red);
  glass(b,.67,2.201,.189,.762,.518,2,1,red);
  b.add(new T.CircleGeometry(.548,16,0,pi),.67,2.724,.222,dark);
  for(let j=0;j<5;j++)b.add(new T.BoxGeometry(.558,.033,.044).rotateZ(j*pi/4),.67+.266*Math.cos(j*pi/4),2.729+.266*Math.sin(j*pi/4),.237,white);
  glass(b,-1.011,1.919,.025,1.291,1.759,4,4);
  b.box(1.859,1.802,.116,.814,1.572,.069,dark);
  label(b,'MULE',1.859,2.348,.162,.674,.174);
  for(let j=0;j<7;j++)b.box(1.826,2.102-j*.123,.158,.428+.051*(j%3),.02,.017,cream);
  for(const x of [3.775,5.821])glass(b,x,1.886,-2.123,1.248,1.643,4,4);
  boards(b,4.684,-2.107,4.293,3.48,cream);
  const side=b.face(-2.498,-7.147,-pi/2);
  for(const x of [-5.373,-1.741,1.834,5.314])glass(side,x,1.938,.144,1.286,1.818,4,4);
  block(b,1.438,4.197,11.129,4.219,y,plank);
  for(let j=0;j<20;j++)b.box(1.443,y+.018,.109+.209*j,11.148,.022,.024,oak);
  fence(b,-2.309,y,4.136,3.545,1.131,plank);
  fence(b,4.454,y,4.136,4.954,1.131,plank);
  for(const x of [-4.056,6.921])fence(b.face(x,2.094,pi/2),0,y,0,4.024,1.13,plank);
  for(let j=0;j<3;j++)block(b,.67,4.533+.357*j,2.491,.366,y-.129*j,plank);
  for(const x of [-2.371,3.864]){
    cafe(b,x,y,2.275,iron);
    b.add(new T.CylinderGeometry(.048,.048,3.256,7),x,y+1.638,2.275,iron);
    b.add(new T.ConeGeometry(.426,1.982,8),x,y+2.116,2.275,red);
  }
  planter(b,-.773,b.grade(-.773,4.614),4.614,oak);
  for(const x of [-2.976,4.314])cafe(b,x,b.grade(x,6.25),6.25,iron);
}

function pantana(b){
  const blue='#5696bb',c='#a28165',y=.1;
  block(b,-.934,-2.154,10.911,19.989,4.067,white);
  block(b,-3.866,0,4.984,9.386,3.524,white);
  block(b,-7.229,-15.286,1.953,6.791,3.882,cream);
  b.box(0,3.241,-1.868,12.981,.155,4.54,white);
  // Striped metal fascia, then the scalloped canvas canopy at the window wall.
  for(const f of [b,b.face(6.257,-6.261,pi/2)]){
    for(let j=0;j<32;j++){
      const u=(j-15.5)*.406;
      f.box(u,3.756,-.477,.409,.109,1.855,j%2?white:blue,.784);
      f.box(u-.191,3.817,-.472,.045,.066,1.858,sky,.784);
    }
    f.box(0,4.453,-1.113,13.102,.107,.136,sky);
  }
  b.box(-3.924,1.563,.109,4.633,2.847,.125,'#eedcb9');
  b.box(-3.972,1.143,.189,4.589,.941,.039,'#7fad80');
  for(const x of [-5.355,-3.941,-2.511]){
    b.box(x,1.308,.263,.445,.719,.043,sky);
    b.add(new T.CircleGeometry(.273,12),x,1.863,.282,blue);
    for(const k of [-1,1])b.add(new T.BoxGeometry(.101,.551,.039).rotateZ(-k*.743),x+k*.399,1.551,.26,white);
  }
  glass(b,.322,1.466,-2.123,3.157,2.033,3,1,iron);
  door(b,3.94,y,-2.123,1.46,iron);
  block(b,2.376,.093,7.839,2.287,y,c);
  b.box(2.476,2.861,.429,7.851,.124,1.132,'#2a406c',.221);
  for(let j=0;j<32;j++)disk(b,-1.285+j*.244,2.743,1.012,.127,'#2a406c');
  label(b,"PANTANA BOB’S",2.397,2.737,1.029,2.921,.247);
  for(const x of [-1.374,1.821,6.135])b.box(x,1.565,.062,.091,3.091,.116,white);
  const f=b.face(4.685,-8.275,pi/2);
  for(const x of [-3.551,0,3.571])glass(f,x,1.576,.013,3.113,1.943,3,1,dark);
  for(const z of [-2.417,-5.692,-8.922,-12.133])cafe(b,8.634,b.grade(8.634,z),z,oak);
  const side=b.face(10.834,-6.523,pi/2);
  for(let j=0;j<88;j++)side.box(-7.381+j*.168,.389,0,.159,1.652,.117,j%3?c:'#926949');
  side.box(0,1.245,0,14.941,.159,.19,oak);
  block(b,8.914,-.065,5.658,.183,1.338,c);
  b.box(8.914,1.649,.018,4.021,1.151,.206,white);
  label(b,"PANTANA BOB’S",8.914,1.649,.132,3.758,.398,navy);
}

function mama(b){
  const trim='#856149',c='#ae9e88',y=.45;
  block(b,0,-2.725,16.945,17.233,4.15,c);
  block(b,2.027,-11.493,14.965,17.708,4.214,c);
  gable(b,0,4.147,-2.725,16.945,2.059,17.233,white,'#887c6e');
  boards(b,0,-2.708,16.931,4.159,'#8e806d');
  block(b,0,0,17.014,2.727,y,trim);
  b.box(0,3.682,-1.333,17.436,.192,3.529,cream,.286);
  b.box(0,3.209,.239,17.543,.248,.284,white);
  for(const x of [-4.761,-1.643,1.643,4.761])b.box(x,3.021,-1.633,1.463,.057,.095,dark);
  door(b,0,y,-2.725,1.87,white,2);
  for(const k of [-1,1]){
    for(const x of [2.448,4.783,7.116])glass(b,k*x,y+1.485,-2.725,1.542,1.843,3,4);
    fence(b,k*4.876,y,-.162,6.754,.923,trim);
    for(const x of [1.444,3.657,5.925,8.259]){
      b.box(x*k,1.789,-.162,.23,2.762,.236,trim);
      b.box(x*k,3.002,-.162,.346,.206,.32,cream);
    }
    const f=b.face(k*8.473,-7.182,k*pi/2);
    for(const x of [-2.961,.07,3.135])glass(f,x,1.845,0,1.662,1.924,3,4);
    bench(b,k*5.482,y,-2.301,3.367,trim);
    planter(b,k*1.904,b.grade(k*1.904,.664),.664,oak);
  }
  for(let j=0;j<3;j++)block(b,0,.351+j*.347,2.596,.369,y-.151*j,trim);
  const x=5.975,z=4.312,h=b.grade(x,z);
  b.box(x+1.365,h+1.737,z,.189,3.534,.178,trim);
  b.box(x+.234,h+3.246,z,3.141,.192,.198,trim);
  for(const k of [-1,1])b.box(x+k*.536,h+2.764,z,.034,.771,.038,dark);
  b.add(new T.CircleGeometry(1.042,32),x,h+1.835,z+.068,dark);
  label(b,"MAMA DIP’S",x,h+2.009,z+.109,1.912,.333,cream);
  label(b,'KITCHEN',x,h+1.635,z+.109,1.266,.211);
  b.box(x,h+.735,z,2.796,.482,.107,iron);
  label(b,'HISTORIC LOCATION',x,h+.735,z+.072,2.584,.254,cream);
}

// At the edge of the map, keep the actual footprint and a lower roofline.
// Materials, windows and canopies are interpretations, not signed tenant plans.
function outlying(b,rec,edge,offset){
  const cafe=rec.id==='w44345621',willie=rec.id==='w44341836';
  const sunrise=rec.id==='w44322832',driade=rec.id==='w44324354';
  const name=willie?'Welcome to Willie’s':rec.name;
  const [tint,body,h]=({
    w44345621:[navy,'#dcc7af',4.78],w44341836:[wine,cream,3.87],w44322507:[dark,brick,4.76],
    w44322832:['#c3382a',white,3.69],w44324354:[sage,'#957050',3.74],w44326200:[sky,oak,5.12],
    w44323385:[wine,brick,4.54],w44323788:[navy,'#ae8f69',4.87],w44324072:[sage,cream,5.19],
    w44324144:['#cf7e2c',brick,5.03],w44324762:[sage,'#926142',5.11],w44318881:[dark,cream,4.86],
  })[rec.id];
  shell(b,h,body);
  const width=Math.abs(b.ring[edge][0])*2;
  for(let i=0;i<b.ring.length;i++){
    const [x,z]=b.ring[i],[u,v]=b.ring[(i+1)%b.ring.length],w=Math.hypot(u-x,v-z);
    const f=b.face((x+u)/2,(z+v)/2,Math.atan2(v-z,x-u));
    f.box(0,h-.083,0,w+.24,.226,.354,dark);
    if(driade||willie||sunrise)boards(f,0,.021,w,h-.043,cream);
    if(w<3.1||i===edge)continue;
    const n=Math.floor(w/3.1),y=b.grade((x+u)/2,(z+v)/2);
    for(let j=0;j<n;j++){
      const a=w*((j+.5)/n-.5);
      glass(f,a,y+1.636,.016,Math.min(2.69,w/n-.43),1.639,2,2,tint);
      f.box(a,y+.769,.132,Math.min(2.8,w/n-.36),.106,.33,cream);
    }
  }
  const y=b.grade(offset,0);
  if(sunrise){
    glass(b,0,1.713,.02,2.69,1.59,3,1,dark);
    b.box(0,.976,.415,3.01,.107,.877,iron);
    b.box(2.59,1.759,.091,1.33,1.541,.14,tint);
    label(b,'PICKUP',2.59,1.945,.169,1.161,.34);
    label(b,'←',2.59,1.536,.176,1.11,.366);
  }else{
    door(b,offset,y+.01,.021,1.68,dark,2);
    for(const s of [-1,1]){
      const span=width/2-s*offset-1.32;
      if(span<.9)continue;
      const n=Math.ceil(span/3.48);
      for(let j=0;j<n;j++){
        const x=offset+s*(1.1+span*(j+.5)/n);
        glass(b,x,y+1.558,0,span/n-.22,1.985,2,2,cafe?white:tint);
      }
    }
  }
  const w=Math.min(width-.16,8.41);
  const color=rec.id==='w44323385'?'#6b231d':tint;
  const u=offset>2?2.49:0;
  if(cafe||driade||willie||sunrise){
    awning(b,0,y+2.616,.128,w,1.056,tint,.164);
  }else{
    b.box(u,y+2.697,.548,w+.411,.146,1.27,iron);
    for(const k of [-1,1])b.box(u+k*(w/2-.42),y+2.463,.57,.057,.07,1.171,iron,-.35);
  }
  const signWidth=Math.min(w,name.length*.428+1.49);
  b.box(u,y+3.171,.202,signWidth,.746,.33,color);
  label(b,name,u,y+3.188,.385,Math.min(signWidth-.209,name.length*.373),driade?.277:.524,white);
  if(rec.id==='w44326200'||rec.id==='w44323788'){
    gable(b,0,h,.23,Math.min(width,10.69),1.89,5.71,body,tint,cream);
    for(let j=0;j<4;j++)b.box(0,h+.463+j*.123,.29,1.04-.137*j,.07,.072,iron);
  }
  if(rec.id==='w44322507'||rec.id==='w44324762'){
    for(let j=-4;j<=4;j++){
      const x=j*2.41;
      b.box(x,2,.29,.133,4,.29,j%2?oak:iron);
      b.box(x,3.96,.493,2.43,.173,1.31,dark,.224);
    }
  }
  if(cafe||willie){
    const a=cafe?1.113:2.021;
    for(const k of [-1,1]){
      const x=offset+k*a;
      for(let i=0;i<4;i++)b.box(x,y+1.816+i*.094,.242,cafe?.22:1.89,.022,.022,cream);
    }
  }
  if(willie)label(b,'111',0,y+2.187,.365,.82,.208);
  if(driade||willie||cafe){
    for(const k of [-1,1]){
      const u=k*(width/2-.169);
      if(!driade)planter(b,u,b.grade(u,.72),.72,sage);
      b.box(u,y+1.662,.177,.125,.34,.267,iron);
      b.box(u,y+1.669,.261,.174,.234,.16,'#ffefb6');
    }
  }
}
