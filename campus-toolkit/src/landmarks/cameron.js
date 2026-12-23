// Indices select the public-facing edge in the map footprint.
// Local x runs right as seen from the approach. Local +z faces the viewer.
import * as T from 'three';
import { site } from './athleticsKit.js';

const pi=Math.PI, linen='#f9f0d9', stone='#ccbeaa', shade='#9a8877', slate='#4f555d';
const iron='#34383b', wood='#543831', glass='#354752', brick='#a45c48';
const plans={
  w44342900:[4,bynum],w44342004:[0,howell],w44342661:[3,caldwell],
  w44342437:[8,jackson],w44342812:[6,smith],w44342840:[0,hamilton],
  w44341765:[1,battle],w43379484:[1,battle],w43379485:[1,battle],
  r324639:[1,chapel],w44342299:[2,porthole],
};
export const cameronLandmarks=Object.fromEntries(Object.entries(plans).map(([id,[i,draw]])=>
  [id, ctx=>{
    const r=ctx.building.rings[0], [x,z]=r[i],[x1,z1]=r[(i+1)%r.length];
    const X=(x+x1)/2,Z=(z+z1)/2,a=Math.atan2(z1-z,x-x1),s=Math.sin(a),c=Math.cos(a);
    const b=site(ctx,X,Z,a);
    b.local=([u,v])=>[(u-X)*c-(v-Z)*s,(u-X)*s+(v-Z)*c];
    b.ring=r.map(b.local);
    b.edge=i=>{
      const [p,q]=b.ring[i],[u,v]=b.ring[(i+1)%r.length];
      return {...b.face((p+u)/2,(q+v)/2,Math.atan2(v-q,p-u)),width:Math.hypot(p-u,q-v)};
    };
    b.foot=Math.min(...b.ring.map(p=>b.grade(...p)))-.83;
    draw(b,id);
    return b.finish();
  }]));

function slab(b,r,y,h,c){
  const outline=new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z)));
  b.add(new T.ExtrudeGeometry(outline,{depth:h,bevelEnabled:false}).rotateX(-pi/2),0,y,0,c);
}
function shell(b,y,h,c){
  slab(b,b.ring,b.foot,y-b.foot,shade);
  slab(b,b.ring,y,h,c);
  slab(b,b.ring,y+h,.18,slate);
  for(let i=0;i<b.ring.length;i++){
    const f=b.edge(i);
    f.box(0,y,.02,f.width+.1,.23,.25,stone);
    f.box(0,y+h-.26,.07,f.width+.29,.21,.42,stone);
    f.box(0,y+h+.03,.04,f.width+.48,.16,.58,linen);
  }
}
function pane(f,x,y,z,w,h,c){f.add(new T.PlaneGeometry(w,h),x,y,z,c);}
function sash(f,x,y,w=1.35,h=2.32,rows=2,cols=2,trim=linen,z=0){
  f.box(x,y,z+.06,w+.164,h+.174,.159,trim);
  pane(f,x,y,z+.146,w,h,glass);
  for(let j=1;j<rows;j++)pane(f,x,y+h*(j/rows-.5),z+.161,w,j*2===rows?.087:.036,trim);
  for(let j=1;j<cols;j++)pane(f,x+w*(j/cols-.5),y,z+.162,.044,h,trim);
  f.box(x,y-h/2-.122,z+.116,w+.34,.135,.351,stone);
}
function arch(f,x,y,z,r,c,trim){
  f.add(new T.CircleGeometry(r,16,0,pi),x,y,z,c);
  f.add(new T.RingGeometry(r,r+.129,16,1,0,pi),x,y,z+.012,trim);
}
function pediment(f,x,y,z,w,h,d,c,trim=linen,roof=slate){
  const tri=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,h)]);
  f.add(new T.ExtrudeGeometry(tri,{depth:d,bevelEnabled:false}),x,y,z-d,c);
  f.box(x,y,z,w+.38,.184,.35,trim);
  for(const k of [-1,1]){
    const len=Math.hypot(w/2,h)+.28,angle=-k*Math.atan2(h,w/2);
    f.add(new T.BoxGeometry(len,.133,d+.27).rotateZ(angle),x+k*w*.25,y+h*.5+.092,z-d/2,roof);
    f.add(new T.BoxGeometry(len,.151,.16).rotateZ(angle),x+k*w*.25,y+h*.5,z+.14,trim);
  }
}
function steps(f,x,y,z,w,n,base,rails=[]){
  const run=.321*n;
  n=Math.max(n,Math.ceil((y-base)/.195));
  const rise=(y-base)/n;
  f.steps(x,y,z+.9,w,n,rise,run/n,.9,rails);
  f.box(x,y-1,z+.45,w,2,.906,stone);
  for(let i=0;i<n;i++)f.box(x,y-.93-rise*i,z+.9+run*(i+.5)/n,w,1.86,run/n+.002,i%2?stone:'#baac9b');
  for(const k of rails){
    for(let i=0;i<=n;i+=2)f.box(x+k,y+.495-rise*i,z+.91+i*run/n,.047,1.04,.049,iron);
    f.box(x+k,y+1-rise*n/2,z+.91+run/2,.062,.067,Math.hypot(run,y-base),iron,Math.atan2(y-base,run));
  }
}
function portal(f,x,y,z,w=1.97,h=2.87,trim=linen){
  f.box(x,y+h/2,z+.117,w+.501,h+.381,.264,trim);
  f.box(x,y+h/2,z+.264,w,h,.074,wood);
  for(const k of [-1,1]){
    pane(f,x+k*w*.25,y+h*.593,z+.31,w*.396,h*.72,glass);
    f.box(x+k*.115,y+1.22,z+.36,.047,.376,.069,'#be9661');
    for(let j=0;j<3;j++)pane(f,x+k*w*.25,y+h*(.426+.187*j),z+.331,w*.405,.046,trim);
  }
  f.box(x,y+h+.247,z+.174,w+.81,.178,.511,trim);
}

function bynum(b){
  const y=1.52,h=10.95,wall='#c5ac93',r=b.ring.map(p=>p.slice());
  // The two central map vertices reach the columns, with a recessed door behind.
  r[4][1]=-4.08;r[5][1]=-4.08;
  slab(b,r,b.foot,y-b.foot,stone);slab(b,r,y,h,wall);slab(b,r,y+h,.173,slate);
  const f=b.face(0,-3.68);
  f.box(0,y+5.032,-.371,11.527,10.331,.721,wall);
  for(let i=0;i<12;i++){
    if([3,4,5].includes(i))continue;
    const edge=b.edge(i);
    edge.box(0,y,.051,edge.width+.19,.25,.32,stone);
    edge.box(0,y+h-.12,.12,edge.width+.52,.366,.632,linen);
    if(edge.width>6&&i!==2&&i!==6){
      const n=Math.round(edge.width/4.97);
      for(let j=0;j<n;j++){
        const x=(j-(n-1)/2)*edge.width/n;
        sash(edge,x,y+3.663,2.02,6.27,4,2,wood);
        arch(edge,x,y+6.794,.178,1.105,glass,shade);
        edge.box(x,y+4.47,.199,2.25,1.428,.116,wall);
      }
    }
  }
  f.box(0,y+10.891,0,29.32,.46,.85,linen);
  for(let j=-25;j<=25;j++)f.box(j*.567,y+10.494,.214,.215,.298,.47,stone);
  for(const x of [-12.24,-8.26,-3.71,0,3.71,8.26,12.24]){
    if(x!==0)sash(f,x,y+2.633,1.765,3.033,2,2,wood);
    sash(f,x,y+7.641,1.549,2.126,2,1,wood);
    if(Math.abs(x)<5)arch(f,x,y+4.372,.167,1.133,wall,stone);
    else f.box(x,y+4.482,.23,2.48,.284,.51,linen);
    f.box(x,y+8.977,.127,2.228,.185,.438,stone);
    if(Math.abs(x)>5)sash(f,x,y-.755,1.341,.68,1,2,wood);
  }
  for(const k of [-1,1])for(let j=0;j<18;j++)
    f.box(k*13.999,y+.35+j*.543,.156,.716+(j%2)*.26,.503,.35,wall);
  portal(f,0,y,0,1.981,3.61,stone);
  for(const x of [-4.76,-1.585,1.585,4.76]){
    b.box(x,y+.658,-.446,1.572,1.35,1.551,wall);
    b.box(x,y+1.375,-.446,1.641,.18,1.66,linen);
    b.add(new T.CylinderGeometry(.501,.605,8.579,16),x,y+5.86,-.446,stone);
    for(const [dy,r,t] of [[1.53,.709,.214],[1.74,.647,.143],[9.931,.592,.24],[10.23,.72,.323]])
      b.add(new T.CylinderGeometry(r,r,t,16),x,y+dy,-.446,linen);
    for(let j=0;j<12;j++)b.add(new T.OctahedronGeometry(.194).scale(.85,1.58,.85),x+.563*Math.sin(j*pi/6),y+10.13,-.446+.563*Math.cos(j*pi/6),stone);
    b.box(x,y+10.518,-.446,1.579,.235,1.593,linen);
  }
  b.box(0,y-.681,-1.69,11.43,1.36,4.713,stone);
  b.box(0,y+11.16,-1.86,11.776,1.238,4.899,wall);
  b.box(0,y+10.69,-1.861,12.102,.198,5.015,linen);
  b.sign('BYNUM HALL',0,y+11.22,.617,4.487,.414,wood);
  for(const k of [-1,1])for(const x of [4.626,5.329])
    b.add(new T.CircleGeometry(.188,12),x*k,y+11.209,.616,linen);
  for(let i=-10;i<=10;i++)b.box(i*.56,y+11.77,.55,.247,.239,.358,linen);
  pediment(b,0,y+11.995,.806,12.325,2.631,7.15,wall);
  steps(b,0,y,0,7.77,8,b.grade(0,3.47),[-.51,.51]);

  const [x,z]=b.local([-671.6,715.2]),a=b.grade(x,z);
  b.add(new T.CylinderGeometry(3.117,3.176,.61,48),x,a+.089,z,shade);
  b.add(new T.CylinderGeometry(2.879,2.876,.121,48),x,a+.363,z,'#37a1cd');
  b.add(new T.RingGeometry(2.956,3.107,56).rotateX(-pi/2),x,a+.399,z,stone);
  b.add(new T.TorusGeometry(1.899,.045,6,48).rotateX(pi/2),x,a+.5,z,iron);
  for(let j=0;j<56;j++){
    const t=2*pi*j/56;
    const p=(r,h)=>new T.Vector3(x+Math.sin(t)*r,a+h,z+Math.cos(t)*r);
    const arc=new T.QuadraticBezierCurve3(p(1.89,.466),p(1.86,2.702),p(2.584,.421));
    b.add(new T.TubeGeometry(arc,7,.011,3,false),0,0,0,j%2?'#9ad8ea':'#d9f1f7');
  }
}

function howell(b){
  const y=1.839,h=10.31;
  shell(b,y,h,'#c7b597');
  function large(f,x){
    sash(f,x,y+3.525,2.428,6.691,2,2,wood);
    arch(f,x,y+6.878,.211,1.276,glass,wood);
    f.box(x,y+4.185,.168,2.62,1.15,.157,'#754a3b');
    f.box(x,y+4.824,.207,2.688,.123,.225,wood);
    f.add(new T.RingGeometry(.263,.347,14),x,y+4.17,.26,wood);
    f.add(new T.RingGeometry(.305,.406,14),x,y+7.516,.255,wood);
    f.box(x,y+5.848,.257,.128,2.38,.105,wood);
    for(const k of [-1,1])sash(f,x+k*.74,y-1.033,1.021,1.262,2,2,wood);
  }
  for(const i of [0,1,3,4,5,7]){
    const f=b.edge(i),n=i===0?5:i===1||i===7?3:2;
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*(f.width-6.41)/n;
      if(i!==0||j!==2)large(f,x);
    }
    for(const k of [-1,1]){
      const x=k*(f.width/2-1.896);
      sash(f,x,y+2.634,1.465,5.007,2,1,wood);
      arch(f,x,y+5.14,.176,.824,glass,wood);
      f.add(new T.RingGeometry(1.039,1.238,20,1,0,pi),x,y+5.139,.197,stone);
      for(let m=-1;m<=1;m++){
        pane(f,x+m*.724,y+7.637,.097,.514,1.37,wood);
        arch(f,x+m*.724,y+8.316,.107,.257,wood,stone);
      }
    }
    for(let j=0;j<Math.floor(f.width/.644);j++)f.box(j*.644-f.width/2+.34,y+h-.592,.096,.24,.249,.363,linen);
    f.box(0,y+h-1.05,.011,f.width+.123,.24,.284,stone);
  }
  sash(b,0,y+5.831,2.428,2.096,1,2,wood);
  arch(b,0,y+6.878,.211,1.276,glass,wood);
  b.add(new T.RingGeometry(.305,.406,14),0,y+7.516,.255,wood);
  portal(b,0,y,0,2.016,3.283,stone);
  pediment(b,0,y+3.793,.848,3.721,.939,1.144,slate);
  steps(b,0,y,0,4.77,11,b.grade(0,4.42),[-2.225,2.225]);
  for(const k of [-1,1])b.box(k*2.797,y-.78,1.263,.769,2.49,2.676,stone);
}

function caldwell(b){
  const y=1.596,h=10.55;
  shell(b,y,h,'#b9987a');
  for(let i=0;i<8;i++){
    const f=b.edge(i),n=i===3?9:Math.max(2,Math.round(f.width/4.1));
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*(f.width-1.329)/n;
      for(const dy of [2.15,6.759]){
        if(i===3&&j===4&&dy<3)continue;
        sash(f,x,y+dy,2.495,3.385,6,3,wood);
        f.box(x,y+dy+1.33,.187,2.612,.763,.099,'#635048');
      }
      if(i===3&&j===4)continue;
      f.box(x,y+4.446,.056,2.626,.689,.064,'#aa896e');
      for(const k of [-1,1])f.box(x,y+4.446+k*.352,.083,2.625,.052,.064,stone);
      sash(f,x,y-.829,.996,.965,3,2,iron);
    }
    if(i!==3)continue;
    for(let j=0;j<=n;j++){
      const x=(j-n/2)*(f.width-1.329)/n;
      f.box(x,y+4.353,.176,.92,8.617,.467,'#b9987a');
      f.box(x,y+8.769,.247,1.1,.27,.616,linen);
    }
    for(let j=-25;j<=25;j++)f.box(j*.699,y+h-.597,.157,.236,.306,.307,stone);
    f.box(0,y+9.04,.182,f.width+.308,.37,.53,stone);
  }
  const f=b.face(0,.32);
  portal(f,0,y,0,2.619,3.213,wood);
  for(const k of [-1,1]){
    f.box(k*1.681,y+1.87,.134,.514,3.889,.456,linen);
    for(let i=0;i<5;i++)f.add(new T.RingGeometry(.071,.113,12),k*1.678,y+.563+i*.678,.374,shade);
  }
  f.box(0,y+3.991,.135,4.01,.786,.713,linen);
  f.box(0,y+4.43,.126,4.212,.214,.847,stone);
  f.sign('CALDWELL HALL',0,y+4.048,.51,3.439,.331,iron);
  f.box(0,y+2.846,.351,2.542,.573,.127,wood);
  for(let j=-4;j<=4;j++)pane(f,j*.269,y+2.83,.43,.226,.312,glass);
  for(const k of [-1,1]){
    f.box(k*.652,y+.568,.336,1.26,1.058,.101,wood);
    for(let j=-1;j<=1;j++)pane(f,k*.652,y+1.776+j*.33,.401,1.236,.047,wood);
    f.box(k*2.434,y+2.644,.103,.116,.246,.184,'#ffeeaf');
  }
  f.box(2.5,y+1.408,.021,.682,.556,.119,iron);
  steps(b,0,y,.32,4.581,10,b.grade(0,4.46),[-2.139,0,2.139]);
  for(const k of [-1,1])b.box(2.56*k,y-.783,1.587,.62,2.117,3.218,stone);
  portal(b.edge(0),0,y-1.437,0);
}

function jackson(b){
  const y=1.026,h=6.591;
  // Three crossing roof ridges over the low admissions building.
  const r=b.ring.map(p=>p.slice());
  r[8][1]=r[9][1]=-2.615;
  slab(b,r,b.foot,y-b.foot,brick);
  slab(b,r,y,h,brick);
  pediment(b.face(0,0,pi/2),8.6,y+h,20.54,11.269,3.984,41.172,brick,linen,'#777578');
  pediment(b.face(0,0,pi),-.86,y+h,29.65,21.69,4.369,17.691,brick,linen,'#777578');
  for(const i of [0,1,2,4,5,6,7,10,12,13,14,15]){
    const f=b.edge(i),n=Math.max(1,Math.floor(f.width/3));
    f.box(0,y+h-.163,.014,f.width+.184,.34,.424,linen);
    for(let j=0;j<n;j++){
      let x=(j-(n-1)/2)*f.width/n;
      if(i===0&&j===2){portal(f,x,y,0);continue;}
      sash(f,x,y+2.968,1.637,4.339,8,4,linen);
      f.box(x,y+5.416,.083,1.824,.279,.205,stone);
    }
  }
  const f=b.face(0,-2.562);
  portal(f,0,y,0,1.817,3.389);
  for(const k of [-1,1]){
    for(let i=1;i<5;i++)pane(f,k*.445,y+.733+i*.458,.351,.824,.056,linen);
    pane(f,k*.445,y+1.981,.351,.049,2.496,linen);
  }
  f.sign('JACKSON HALL',0,y+3.638,.462,1.824,.153,wood);
  for(const k of [-1,1])sash(f,k*2.261,y+1.967,1.146,2.934,6,3);
  pediment(f,0,y+3.885,.567,2.94,.884,.771,linen);
  for(const x of [-3.473,-1.158,1.158,3.473]){
    b.box(x,y+3.111,.028,.311,6.236,.356,linen);
    b.box(x,y+5.99,.037,.504,.28,.486,stone);
  }
  b.box(0,y+6.25,-1.29,7.466,.59,3.949,linen);
  pediment(b,0,y+h,.711,7.96,2.289,8.493,linen);
  b.box(0,y-.565,-1.062,7.168,1.136,3.651,brick);
  b.box(-7.27,y+6.363,-3.45,7.95,.44,2.316,linen);
  b.box(7.21,y+6.363,-4.31,7.426,.44,1.454,linen);
  for(const x of [-10.128,11.409])b.box(x,y+9.122,-9.13,1.255,5.84,.974,brick);
  steps(b,0,y,0,8.37,8,b.grade(0,3.5),[-3.99,-1.294,1.294,3.99]);
  b.box(6.67,b.grade(6.67,6)+.922,6,3.022,1.37,.126,'#303540');
  b.sign('JACKSON HALL',6.67,b.grade(6.67,6)+1.227,6.084,2.43,.217);
  b.sign('Undergraduate Admissions',6.67,b.grade(6.67,6)+.746,6.084,2.74,.177);
  for(const k of [-1,1])b.box(6.67+k*1.444,b.grade(6.67,6)+.746,6,.108,1.919,.175,iron);
}

function hamilton(b){
  const wall='#ba9c7d', concrete='#d6d0c6', y=1.267,h=21.27;
  slab(b,b.ring,b.foot,y+2.548-b.foot,concrete);
  slab(b,b.ring,y+2.548,h-2.548,wall);
  slab(b,b.ring,y+h,.235,slate);
  for(let i=0;i<b.ring.length;i++){
    const f=b.edge(i);
    f.box(0,y+h,.064,f.width+.237,.236,.319,concrete);
    if(f.width<8)continue;
    const n=Math.max(1,Math.floor(f.width/4.4));
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*(f.width-1.38)/n;
      sash(f,x,y+.365,3.459,1.108,1,2,linen);
      f.box(x,y+1.106,.135,3.795,.339,.521,concrete);
      for(const k of [-1,1])f.box(x+k*1.874,y+.435,.131,.261,1.433,.494,concrete);
    }
    for(let j=0;j<5;j++){
      const h=y+3.551+j*3.769;
      f.box(0,h,.082,f.width,.081,.176,'#9a7f66');
      f.box(0,h+1.257,.04,f.width,2.343,.114,concrete);
      for(let k=0;k<n;k++){
        const x=(k-(n-1)/2)*(f.width-1.279)/n;
        sash(f,x,h+1.166,(f.width-1.28)/n-.528,j<1?1.459:2.141,1,3,linen,.09);
      }
    }
  }
  for(const i of [2,8]){
    const f=b.edge(i);
    f.doors(0,y,.204,3,linen);
    f.box(0,y+3.294,.594,f.width+.219,.278,1.674,concrete);
    f.sign('HAMILTON HALL',0,y+3.269,1.443,3.043,.255,iron);
  }
  const ramp=b.face(-18.01,-15.21), length=12.757, rise=y-b.grade(-18.01,-2.45);
  ramp.box(0,y-rise/2-1.17,length/2,4.078,2.213,Math.hypot(length,rise),shade,Math.atan2(rise,length));
  ramp.box(0,y-rise/2-.129,length/2,4.216,.256,Math.hypot(length,rise),'#9f604f',Math.atan2(rise,length));
  for(const k of [-1,1]){
    for(let j=0;j<=10;j++)ramp.box(1.983*k,y+.41-rise*j/10,j*length/10,.056,.974,.06,iron);
    ramp.box(1.983*k,y+.897-rise/2,length/2,.067,.064,Math.hypot(length,rise),iron,Math.atan2(rise,length));
  }
  for(const z of [1.55,4.05])ramp.box(0,y+.014-rise*z/length,z,3.78,.029,.429,'#d0b454',Math.atan2(rise,length));
}

function smith(b){
  const y=.984,h=8.781,rose='#ae6958';
  shell(b,y,h,rose);
  pediment(b.face(0,0,pi/2),7.15,y+h,16.716,12.56,4.68,35.16,rose,stone);
  for(const [f,w] of [[b,25.74],[b.edge(2),22.36],[b.edge(3),8.964],[b.edge(9),6.12]]){
    const n=Math.round(w/2.769);
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*(w-1.332)/n;
      if(f!==b||Math.abs(x)>2)sash(f,x,y+1.951,1.286,2.578,2,1,stone,.124);
      sash(f,x,y+6.433,1.314,2.656,2,1,stone,.124);
      for(const t of [3.455,7.983])f.box(x,y+t,.196,1.643,.323,.26,stone);
    }
    for(let j=0;j<w/.428;j++)f.box(j*.428-w/2+.083,y+8.266,.18,.165,.254,.301,stone);
    f.box(0,y+4.05,.024,w,.176,.243,'#ca9a80');
    const count=f===b?6:w>10?4:1;
    for(let j=0;j<count;j++){
      const x=(j-(count-1)/2)*(w-1.663)/count;
      f.box(x,y+9.675,-1.82,2.938,2.899,4.179,rose);
      for(const k of [-1,1])sash(f,x+k*.531,y+9.66,.768,1.784,4,2,shade,.301);
      pediment(f,x,y+10.956,.324,3.152,1.643,4.627,rose,rose);
      f.box(x,y+12.612,.249,.411,.503,.377,rose);
    }
  }
  for(const k of [-1,1])b.box(k*2.784,y+4.152,.212,.418,8.441,.312,rose);
  portal(b,0,y,.149,2.71,2.976,linen);
  b.box(0,y+3.473,.35,3.686,.697,.443,stone);
  b.sign('MARY ANN SMITH',0,y+3.47,.59,3.009,.224,shade);
  steps(b,0,y,.184,3.872,6,b.grade(0,3),[]);
}

function battle(b,id){
  const name=id==='w44341765'?'BATTLE':id==='w43379484'?'VANCE':'PETTIGREW';
  const y=1.654,h=10.8,tan='#b78063',coped='#bfa487',z=name==='BATTLE'?-11.45:-12.14;
  shell(b,y,h,tan);
  pediment(b.face(0,0,pi/2),-z/2,y+h,9.721,-z,4.337,19.601,tan,coped,'#774e43');
  for(const j of [-3,-2,-1,1,2,3]){
    const x=j*2.683;
    for(let i=0;i<3;i++){
      const pair=Math.abs(j)===1;
      for(let k=0;k<(pair?2:1);k++){
        const X=x+(pair?k*1.29-.642:0),v=y+1.911+i*3.419;
        sash(b,X,v,pair?1.009:1.22,2.335,2,1,wood);
        b.box(X,v+1.312,.126,pair?1.364:1.718,.191,.22,coped);
      }
    }
    if(Math.abs(j)>1)sash(b,x,y-.913,.879,.721,2,1,wood);
  }
  for(let i=0;i<19;i++)b.box((i-9)*1.027,y+h+.418,.044,.568,.751,.395,tan);
  // Raised central gable over a dark projecting three-sided window bay.
  b.box(0,y+h+.378,-.457,4.551,1.387,1.538,tan);
  pediment(b,0,y+h+.964,.385,4.503,2.506,5.452,tan,coped);
  b.box(0,y+h+3.464,.308,.448,.739,.381,tan);
  for(const k of [-1,1])b.box(k*2.193,y+h+1.005,.23,.375,.735,.543,stone);
  for(const level of [4.993,8.514]){
    b.box(0,y+level,.533,2.579,3.03,1.168,stone);
    sash(b,0,y+level,2.383,2.459,2,3,wood,1.118);
    b.box(0,y+level+1.49,.732,2.906,.248,1.419,linen);
  }
  portal(b,0,y,0,1.771,2.652,stone);
  steps(b,0,y,.053,3.17,9,b.grade(0,3.886),[-1.451,1.451]);
  // Fine diamond panes in the oriel windows, visible at the eastern walk.
  for(const v of [4.993,8.514])for(const k of [-1,1])for(let j=-6;j<=6;j++){
    const t=j*.366, length=(2.373-Math.abs(t))*Math.SQRT2;
    b.add(new T.PlaneGeometry(.026,length).rotateZ(k*pi/4),t/2,y+v+k*t/2,1.291,shade);
  }
  for(const i of [0,2,3]){
    if((i===0&&name!=='BATTLE')||(i===2&&name==='VANCE'))continue;
    const f=b.edge(i),n=i===3?6:2;
    for(let j=0;j<n;j++)for(let level=0;level<3;level++){
      const x=(j-(n-1)/2)*f.width/n;
      sash(f,x,y+1.841+level*3.439,1.235,2.272,2,1,wood);
      f.box(x,y+3.127+level*3.439,.142,1.723,.162,.185,coped);
    }
  }
  if(name==='VANCE'){
    const corner=b.face(10.305,-1.179);
    corner.box(0,y+3.983,-1.814,2.014,9.924,3.711,tan);
    arch(corner,0,y+1.796,.072,.774,wood,stone);
    corner.box(0,y+.782,.032,1.552,2.053,.091,wood);
  }
  b.sign(name+' HALL',0,y+3.152,.457,2.113,.181,iron);
  b.box(4.32,1.575,2.217,.099,3.256,.104,iron);
  b.box(5.066,2.603,2.217,1.484,.964,.089,'#213449');
  b.sign(name+' HALL',5.066,2.603,2.278,1.253,.185);
}

function porthole(b){
  const h=7.572;
  slab(b,b.ring,b.foot,h-b.foot,brick);
  pediment(b,0,h,.023,9.548,2.319,23.861,brick,stone);
  // Stepped parapet partly hides the roof gable on the alley side.
  for(const [w,y] of [[9.304,8.575],[5.278,9.081],[3.912,9.513]]){
    b.box(0,(y+h)/2,.116,w,y-h,.332,brick);
    b.box(0,y,.131,w+.111,.109,.39,shade);
  }
  b.box(0,8.013,.317,1.098,1.31,.133,stone);
  for(let j=0;j<8;j++)b.box(0,7.486+j*.149,.401,.893,.098,.102,slate);
  for(const x of [-2.476,0,2.476])sash(b,x,5.665,.897,1.668,2,1,stone);
  for(const x of [-2.476,2.476])sash(b,x,1.95,1.342,2.192,4,2,linen);
  portal(b,0,.19,0,1.118,2.484,stone);
  for(let i=0;i<10;i++)b.add(new T.SphereGeometry(1.334,3,6,i*pi/10,pi/10,0,pi/2),0,2.976,.363,i%2?'#7db1d4':linen);
  for(let i=0;i<16;i++){
    const t=i*pi/15;
    b.add(new T.SphereGeometry(.134,5,4),1.243*Math.cos(t),2.956,.363+1.243*Math.sin(t),i%2?'#7db1d4':linen);
  }
  const back=b.edge(0);
  portal(back,0,4.752,0,1.124,2.026);
  back.box(0,7.212,.568,1.852,.239,1.367,'#416d5c');
  for(const j of [1,3]){
    const f=b.edge(j);
    for(let i=-2;i<=2;i++)sash(f,i*3.804,5.821,.884,1.61,2,1,wood);
  }
  const f=b.edge(3);
  portal(f,3.796,4.679,0,1.144,2.142);
  f.box(3.798,7.11,.51,1.791,.256,1.114,'#416d5c');
  f.box(3.621,4.571,1.018,2.777,.204,1.936,iron);
  for(let i=0;i<21;i++){
    const x=2.086-i*.263, y=4.478-i*.181;
    f.box(x,y,1.087,.266,.069,1.377,iron);
    for(const z of [.483,1.69])f.box(x,y+.414,z,.032,.945,.032,iron);
  }
  for(const z of [.483,1.69])f.add(new T.BoxGeometry(6.73,.065,.056).rotateZ(.603),-.544,3.583,z,iron);
}

function chapel(b){
  // Franklin lies along the negative z edge here. Keep the central cloister open.
  const y=-.744, masonry='#958477', stucco='#e0c698';
  function block(x,z,w,d,h,c){
    b.box(x,(b.foot+y+h)/2,z,w,y+h-b.foot,d,c);
    b.box(x,y+h,z,w+.31,.311,d+.326,stone);
  }
  function lancet(f,x,h,w,d){
    const top=h+d;
    f.box(x,y+h+d/2,.042,w+.33,d+.21,.223,stone);
    pane(f,x,y+h+d/2,.175,w,d,'#302f32');
    const arch=new T.Shape();
    arch.moveTo(-w/2,0);
    arch.quadraticCurveTo(-w*.42,w*.37,0,w*.717);
    arch.quadraticCurveTo(w*.42,w*.37,w/2,0);
    const shape=new T.ShapeGeometry(arch);
    f.add(shape.clone().scale(1.18,1.19,1),x,y+top,.143,stone);
    f.add(shape,x,y+top,.177,'#302f32');
    f.box(x,y+h-.12,.121,w+.514,.217,.48,stone);
    for(const k of [-1,0,1])pane(f,x+k*w*.237,y+h+d/2+.1,.199,.064,d+.2,shade);
    for(let j=1;j<5;j++)pane(f,x,y+h+j*d/5,.196,w,.056,shade);
  }
  function tower(x,z,w,h,c){
    block(x,z,w,w,h,c);
    for(let j=0;j<4;j++){
      const a=j*pi/2,f=b.face(x+w/2*Math.sin(a),z+w/2*Math.cos(a),a);
      f.box(0,y+h-5.511,0,w+.358,.189,.362,stone);
      f.box(0,y+h-.235,.102,w+.359,.178,.361,shade);
      f.box(0,y+h-5.098,.097,w+.244,.174,.303,shade);
      if(c===masonry){
        for(let m=0;m<45;m++)for(let n=0;n<6;n++){
          const u=Math.sin(m*9.75+n*7.51);
          const dx=(n-2.5)*(w-.828)/6;
          pane(f,dx,y+.163+m*.338,.028,(w-.858)/6-.017,.316,
            u>.45?'#a59382':u<-.362?'#998a7d':'#ab9c8c');
        }
        f.box(0,y+11.515,.083,.58,1.956,.142,stone);
        pane(f,0,y+11.515,.163,.273,1.703,iron);
      }
      for(let i=-2;i<=2;i++)f.box(i*w*.204,y+h+.51,0,w*.098,.973,.49,c);
      for(const k of [-1,1]){
        lancet(f,k*w*.194,h-4.735,w*.249,2.891);
        for(let m=0;m<6;m++)f.box(k*w*.194,y+h-4.557+m*.476,.213,w*.254,.116,.184,shade);
        f.box(k*(w/2-.207),y+h/2,.147,.549,h+.75,.569,stone);
        f.box(k*(w/2-.207),y+h+.476,.169,.587,1.253,.604,c);
        f.box(k*(w/2-.207),y+h+.909,.149,.653,.168,.657,shade);
      }
    }
  }
  block(41.121,-41.16,14.176,26.768,12.619,masonry);
  const nave=b.face(41.121,-54.55,pi);
  pediment(nave,0,y+12.629,.255,14.512,7.395,26.945,masonry);
  lancet(nave,0,4.852,5.109,6.861);
  portal(nave,0,y+.193,.031,2.238,3.393,stone);
  for(const k of [-1,1]){
    const side=b.face(41.121+k*7.089,-41.16,k*pi/2);
    for(let j=-2;j<=2;j++){
      lancet(side,j*4.796,3.257,2.341,6.22);
      side.box(j*4.796+2.398,y+4.43,.326,.733,8.93,1.095,masonry);
    }
  }
  tower(31.541,-51.516,6.211,21.823,masonry);
  const west=b.face(13.46,-47.994,pi);
  block(13.46,-39.753,9.531,16.48,7.866,stucco);
  pediment(west,0,y+7.866,.177,9.659,3.475,16.911,stucco);
  tower(10.914,-46.158,4.374,13.31,stucco);
  const westDoor=b.face(10.914,-48.345,pi);
  lancet(westDoor,0,3.996,1.786,2.461);
  portal(westDoor,0,y+.13,.036,1.731,2.415,stone);
  arch(westDoor,0,y+2.697,.24,.917,wood,stone);
  for(const k of [-1,1]){
    const side=b.face(13.46+k*4.781,-39.753,k*pi/2);
    for(let i=-1;i<=1;i++){
      lancet(side,i*4.629,1.519,1.924,3.009);
      side.box(i*4.629+2.234,y+2.726,.299,.667,5.67,1.12,stucco);
      side.box(i*4.629+2.234,y+5.622,.339,.78,.208,1.25,stone);
    }
  }
  // Low cloister between both sanctuaries.
  for(let j=0;j<5;j++){
    const x=18.348+j*3.962;
    b.box(x,y+1.936,-46.619,.42,4.084,.498,stone);
    if(j<4){
      const f=b.face(x+1.981,-46.743,pi);
      f.add(new T.RingGeometry(1.734,1.945,16,1,0,pi),0,y+2.111,.156,stone);
    }
  }
  b.box(26.017,y+4.092,-46.581,16.7,.456,2.703,slate);
  block(-4.769,-16.889,26.874,33.741,10.695,brick);
  block(28.195,-13.596,39.26,27.243,10.545,brick);
  const hall=b.face(-4.764,-33.782,pi);
  for(let i=-3;i<=3;i++)lancet(hall,3.374*i,1.672,2.154,4.593);
  const side=b.face(-18.192,-16.884,-pi/2);
  for(let j=-2;j<=2;j++){
    const x=j*6.04;
    lancet(side,x,1.077,2.479,4.018);
    side.box(x,y+9.433,-1.49,3.509,3.405,3.344,brick);
    sash(side,x,y+9.693,1.935,1.967,4,3,shade,.247);
    pediment(side,x,y+11.119,.374,3.586,1.892,4.693,brick,stone);
  }
  for(let j=0;j<17;j++)for(let k=0;k<2;k++)sash(b,j*3.589-14.666,y+2.69+4.38*k,1.76,2.728,4,2,stone,.049);
  for(let j=0;j<7;j++)for(let i=0;i<4;i++)b.box(14.714+j*4.465,y+10.852,-4.871-i*4.83,4.374,.249,4.583,slate,.056);
}
