import * as T from 'three';
import { site,iron,stone,white,brick,navy } from './athleticsKit.js';

// One coordinate frame across the plaza and both Union wings. See research/Pit.md.
const angle=.443, c=Math.cos(angle), s=Math.sin(angle);
const glass='#364d62', concrete='#c9bdab', linen='#ece3d3', slate='#475766';
const blue='#59a8d6', green='#87b738', copper='#568e85', wood='#89563a';
export const pitFronts={
  w30677763:ctx=>exterior(ctx,'library'),
  w30684026:ctx=>exterior(ctx,'stores'),
  r324644_1:ctx=>exterior(ctx,'union'),
  r324644:ctx=>exterior(ctx,'south'),
};

function exterior(ctx,type) {
  const {face,grade,add,box,finish}=site(ctx,-509.5,902.8,angle);
  const ring=ctx.building.rings[0].map(([x,z])=>[c*(x+509.5)-s*(z-902.8),s*(x+509.5)+c*(z-902.8)]);
  const library=type==='library', stores=type==='stores', main=type==='union';
  const y=library?grade(-99.7,-4.8):stores?grade(-42.6,20.2)+.47:grade(0,25.5);
  const h=library?11.83:stores?14.28:main?10.09:10.79;
  const base=Math.min(...ring.map(p=>grade(...p)))-1.34;
  const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
  const extrusion=(a,b,tint)=>add(new T.ExtrudeGeometry(shape,{depth:b-a,bevelEnabled:false})
    .rotateX(-Math.PI/2),0,a,0,tint);
  extrusion(base,y+h,library||main?concrete:stores?'#afa697':brick);
  extrusion(y+h,y+h+.18,slate);
  const edge=i=>{
    const [x,z]=ring[i], [a,b]=ring[(i+1)%ring.length];
    return {...face((x+a)/2,(z+b)/2,Math.atan2(b-z,x-a)),w:Math.hypot(x-a,z-b)};
  };
  // Front planes are deliberately offset from the masonry for the shallow
  // side views along the alley and across the Pit.
  function glazing(f,x,bottom,z,w,height,n,rows=1) {
    const mid=bottom+height/2;
    f.box(x,mid,z,w,height,.103,glass);
    for(let j=0;j<=n;j++) f.box(x+w*(j/n-.5),mid,z+.077,.071,height,.087,concrete);
    for(let j=0;j<=rows;j++) f.box(x,bottom+height*j/rows,z+.087,w,.079,.091,linen);
  }
  function light(f,x,y,z) {
    f.add(new T.CylinderGeometry(.118,.096,.047,8),x,y,z,'#fff2c9');
  }
  function bench(x,z,yaw=0) {
    const f=face(x,z,yaw), a=grade(x,z);
    for(let j=-2;j<=2;j++)f.box(0,a+.478,j*.111,2.18,.063,.099,wood);
    for(let j=0;j<4;j++)f.box(0,a+.674+j*.09,-.259,2.18,.079,.077,wood);
    for(const k of [-1,1]) {
      f.box(k*.82,a+.197,.021,.118,.511,.442,iron);
      f.box(k*.82,a+.691,-.248,.089,.685,.092,iron);
      f.box(k*.82,a+.672,.034,.093,.067,.625,iron);
    }
  }
  function patio(x,z,shade) {
    const a=grade(x,z);
    function disc(y,r1,r2,h,c) {
      add(new T.CylinderGeometry(r1,r2,h,10),x,a+y,z,c);
    }
    disc(.78,.85,.85,.083,wood);
    disc(.42,.094,.12,.83,iron);
    for(const k of [-1,1]) {
      const f=face(x,z,k*Math.PI/2);
      for(let j=-1;j<=1;j++)f.box(0,a+.453,1.12+j*.13,1.79,.081,.121,wood);
      for(const u of [-.61,.61])f.box(u,a+.147,1.12,.101,.593,.339,iron);
    }
    if(shade) {
      disc(1.42,.04,.04,2.86,iron);
      disc(2.65,.12,1.75,.55,shade);
      disc(2.351,1.75,1.75,.117,shade);
      disc(2.976,.061,.061,.16,iron);
    }
  }

  // House and the original Union use narrow vertical lights set deep between
  // concrete panels. Student Stores has a much wider center window.
  function screen(f,start,end,count,lower,upper,narrow=true) {
    const w=(end-start)/count, height=upper-lower, mid=(lower+upper)/2;
    for(let i=0;i<count;i++) {
      const x=start+(i+.5)*w;
      f.box(x,mid,.17,w-.078,height,.364,linen);
      f.box(x,mid,.36,w-.227,height-.261,.142,library?'#9d9994':'#b8afa2');
      if(narrow) {
        f.box(x-w*.417,mid,.473,w*.189,height-.192,.117,glass);
        f.box(x-w*.417,mid,.551,w*.2,.063,.074,stone);
        for(const dx of [-.522,-.319]) f.box(x+w*dx,mid,.533,.092,height,.279,linen);
      } else f.box(x-w/2,mid,.436,.108,height,.146,stone);
    }
  }
  function colonnade(f,width,bays) {
    glazing(f,0,y+.115,.101,width,3.455,bays*2,2);
    for(let j=0;j<=bays;j++) {
      const x=width*(j/bays-.5);
      f.box(x,y+1.53,.332,.497,4.133,.558,stone);
      f.box(x,y+3.524,.272,.662,.284,.698,linen);
    }
    f.box(0,y+3.817,.377,width+.476,.371,.729,concrete);
  }
  function house() {
    // UL entries split the first OSM wall into two segments.
    const front={...face(-99.61,-4.945,Math.PI),w:44.25};
    for(const f of [front,edge(1),edge(2),edge(3)]) {
      colonnade(f,f.w,6);
      screen(f,-f.w/2,f.w/2,Math.round(f.w/2.75),y+3.981,y+10.613);
      f.box(0,y+11.12,.274,f.w+.536,.994,.662,'#8d8a80');
      f.box(0,y+11.724,.319,f.w+.887,.239,.973,linen);
      for(let j=-f.w/2;j<f.w/2;j+=.245)f.box(j,y+11.186,.694,.073,1.015,.212,stone);
    }
    front.box(0,y+1.841,.67,8.963,3.706,.395,concrete);
    for(const k of [-1,1]) {
      front.doors(k*1.463,y,.865,2,stone);
      front.box(k*3.868,y+1.726,.936,.795,2.51,.133,glass);
      for(const d of [2.432,7.39]) {
        front.box(k*3.114,y+1.815,d,.347,3.816,.377,stone);
        front.add(new T.CylinderGeometry(.457,.221,.411,4).rotateY(Math.PI/4),k*3.114,y+3.538,d,stone);
      }
      front.box(k*3.426,y+3.931,4.639,6.733,.419,8.746,'#cec0ab');
      front.box(k*3.426,y+4.136,4.639,6.778,.115,8.798,stone);
      front.box(k*3.426,y+3.692,4.639,.217,.199,8.731,stone);
      for(const z of [2.13,5.81,8.037])light(front,k*1.92,y+3.698,z);
      front.box(k*13.1,y+.235,1.176,14.16,.491,1.173,'#867764');
      front.box(k*13.1,y+.518,1.176,14.21,.113,1.269,stone);
      bench(-99.6+k*12.36,-7.54,Math.PI);
    }
    front.sign('ROBERT B. HOUSE UNDERGRADUATE LIBRARY',0,y+3.898,9.052,10.44,.295,iron);
    for(let j=-2;j<=2;j++)box(-99.6+j*4.96,y+h+.54,16,3.775,.847,6.4,'#8a918c');
  }

  function studentStores() {
    const f=edge(1);
    for(const i of [0,2,3]) {
      const side=edge(i);
      colonnade(side,side.w,6);
      screen(side,-side.w/2,side.w/2,Math.round(side.w/2.64),y+3.981,y+h-.44,false);
      side.box(0,y+h-.143,.467,side.w+.921,.458,1.298,linen);
    }
    const south=edge(3);
    const low=grade(-42.46,66.41);
    south.box(0,low+2.395,.66,7.24,4.806,.424,glass);
    south.doors(0,low,.989,4,linen);
    south.box(0,low+3.538,1.16,8.37,.347,2.714,stone);
    south.sign('STUDENT STORES',0,low+3.543,2.546,5.07,.286,navy);
    glazing(f,0,y,.173,f.w,3.343,24,1);
    for(const k of [-1,1]) {
      screen(f,k<0?-f.w/2:7.467,k<0?-7.467:f.w/2,8,y+3.464,y+h-.841,false);
      f.box(k*13.431,y+1.731,.383,11.401,3.064,.079,k===1?'#20618d':'#6599b7');
      f.sign(k===1?'TEXTBOOKS':'CHAPEL HILL',k*13.431,y+1.986,.447,8.78,.884,white);
      f.sign(k===1?'NEW & USED':'THE STUDENT STORE',k*13.431,y+.957,.449,5.61,.416,linen);
      for(let j=0;j<6;j++)f.box(k*(8.21+j*1.896),y+1.644,.509,.079,3.19,.088,stone);
      f.doors(k*1.18,y,.473,2,stone);
      f.box(k*7.54,y+1.587,2.216,.153,3.344,.182,iron);
      for(let j=0;j<4;j++)light(f,k*(.8+j*1.864),y+3.11,1.468);
    }
    glazing(f,0,y+3.21,.269,14.912,h-4.026,8,2);
    for(const k of [-1,1]) f.box(k*7.477,y+8.65,.451,.349,10.444,.633,linen);
    f.box(0,y+h-.36,.513,f.w+.87,.851,1.63,linen);
    f.box(0,y+3.351,1.553,16.085,.409,3.084,stone);
    f.box(0,y+3.558,1.553,16.14,.103,3.165,white);
    f.sign('STUDENT STORES',0,y+3.944,3.154,10.38,.774,navy);
    f.box(0,y+3.609,3.019,10.791,.106,.159,iron);
    // The plaza falls away from the store. Keep the raised walk on dry land
    // outside the five existing courses of seating around the Pit.
    f.box(0,(base+y)/2,1.717,f.w,y-base,3.46,brick);
    for(let j=0;j<6;j++) {
      const top=y-.177*j, z=3.648+j*.352;
      f.box(0,(base+top)/2,z,29.183,top-base,.361,brick);
      f.box(0,top+.018,z+.131,29.222,.068,.165,concrete);
    }
    for(const k of [-1,1]) {
      f.box(k*11.957,y+.996,3.346,8.392,.051,.065,iron);
      for(let j=0;j<6;j++)f.box(k*(7.808+j*1.642),y+.487,3.346,.05,1.047,.061,iron);
    }
  }

  function union() {
    const f=face(0,0,-Math.PI/2);
    glazing(f,18.1,y+.048,.111,36.19,3.896,23,2);
    f.box(18.1,y+4.043,.316,36.441,.278,1.04,linen);
    for(const x of [.28,6.84,13.372,19.854,30.634,35.932]) {
      f.box(x,y+4.701,.363,.501,10.362,.692,stone);
      f.box(x,y+4.006,.471,.685,.282,.785,white);
    }
    const letters='MEETHERE';
    for(const [i,x] of [1.99,5.18,8.404,11.613,14.931,18.123,31.902,34.514].entries()) {
      const tint=[green,'#3673ad',blue,'#448bac','#6eb5de','#70b6de','#2672a4',green][i];
      f.box(x,y+6.946,.283,2.455,5.359,.321,stone);
      f.box(x,y+6.929,.459,2.221,5.051,.139,tint);
      f.sign(letters[i],x,y+5.548,.563,1.808,2.201,white);
      f.sign(['Music','Events','Explore','Theatre','Hang out','Exhibits','Relax','Eat'][i],
        x,y+8.067,.564,1.859,.396,white);
      for(const k of [-1,1]) {
        f.box(x+k*1.344,y+6.941,.174,.342,5.396,.272,glass);
        f.box(x+k*1.209,y+6.941,.498,.088,5.418,.268,linen);
      }
    }
    glazing(f,25.196,y+4.165,.334,10.279,5.573,6,4);
    f.box(25.547,y+1.949,.339,8.976,4.132,.469,'#263344');
    f.doors(25.5,y,.58,4,stone);
    for(const k of [-1,1]) {
      glazing(f,25.5+k*3.28,y+.071,.65,2.045,3.649,2,2);
      for(let j=0;j<3;j++)light(f,25.5+k*(.928+j*1.66),y+3.781,2.517);
    }
    f.box(25.5,y+4.073,2.033,10.239,.519,3.974,linen);
    f.box(25.5,y+4.359,2.033,10.309,.084,4.077,iron);
    f.sign('FRANK PORTER GRAHAM STUDENT UNION',25.5,y+4.072,4.061,9.693,.414,iron);
    for(const i of [0,31]) {
      const side=edge(i);
      colonnade(side,side.w,9);
      screen(side,-side.w/2,side.w/2,19,y+3.988,y+9.745);
    }
    // Turned copper fascia, raised ribs and projecting white soffit.
    for(const i of [32,31,0]) {
      const side=edge(i);
      side.box(0,y+9.87,.611,side.w+1.591,.387,1.713,linen);
      side.box(0,y+10.647,.683,side.w+1.957,1.252,.811,copper,-.241);
      for(let x=-side.w/2;x<side.w/2;x+=.595)side.box(x,y+10.757,1.107,.089,1.519,.147,'#366460',-.241);
      for(let x=-side.w/2+1;x<side.w/2;x+=4)light(side,x,y+9.646,1.091);
    }
    // Irregular east addition. Original footprint, estimated treatment of
    // secondary windows and spandrels where the plaza photos don't reach.
    for(let i=1;i<31;i++) {
      const side=edge(i);
      side.box(0,y+4.65,.029,side.w,11.28,.142,brick);
      side.box(0,y+10.327,0,side.w+.282,.238,.281,slate);
      if(side.w>4.6) {
        for(const level of [0,1])glazing(side,0,y+.381+4.861*level,.173,side.w-2.104,3.887,Math.ceil(side.w/2.17),2);
      }
    }
    for(const x of [14.233,49.998])for(const z of [9.336,25.022]) {
      box(x,y+10.628,z,9.965,.972,4.992,'#a5a299');
      for(let j=-4;j<=4;j++)box(x+j,y+11.128,z,.247,.074,4.703,slate);
    }
    // Café tables on the west terrace and benches beside the doors.
    patio(-5.776,7.63,blue);
    patio(-5.852,13.302,blue);
    patio(-3.069,17.666,null);
    bench(-2.136,32.366,-Math.PI/2);
    for(let j=0;j<5;j++) {
      const x=-7.962-j*1.611,z=-.521;
      const a=grade(x,z);
      add(new T.TorusGeometry(.447,.042,6,12,Math.PI),x,a+.415,z,iron);
      for(const k of [-1,1])box(x+k*.447,a+.18,z,.084,.531,.087,iron);
    }
  }

  function southWing() {
    // Brick gable with a glazed corner bay, facing the Union's west plaza.
    const west=edge(5);
    const peak=3.844;
    const gable=new T.Shape([new T.Vector2(-6.52,0),new T.Vector2(6.52,0),new T.Vector2(0,peak)]);
    west.add(new T.ExtrudeGeometry(gable,{depth:45.981,bevelEnabled:false}),0,y+h,-45.964,brick);
    for(const k of [-1,1]) {
      west.add(new T.BoxGeometry(7.962,.199,46.709).rotateZ(-k*.533),k*3.282,y+h+peak/2+.13,-22.891,slate);
      west.box(k*4.778,y+8.329,.098,.55,3.36,.135,glass);
    }
    west.box(0,y+5.203,.097,.627,10.811,.191,concrete);
    for(const i of [1,2]) {
      const side=edge(i);
      if(side.w<3.82)continue;
      const n=Math.max(1,Math.round(side.w/6.07));
      for(let j=0;j<n;j++) {
        const x=(j-(n-1)/2)*side.w/n;
        for(const floor of [0,1]) glazing(side,x,y-1.031+floor*5.986,.113,side.w/n-.929,5.017,3,2);
      }
      side.box(0,y+h,.17,side.w+.682,.521,.734,slate);
    }
    // South Road drops below the courtyard. The southern entry stays on
    // the lower grade while the overhead walkway meets the plaza level.
    const door=face(1.5,59.74,0), a=grade(1.5,59.74);
    const road=edge(4), grey='#808a91', frame='#a5aeb0';
    road.box(0,y+h,.14,road.w+.67,.27,.69,slate);
    road.box(0,y+1.994,.305,road.w,.313,.728,stone);
    // Projecting dormers interrupt the shallow slope of the metal roof.
    for(let i=-2;i<=2;i++){
      const x=i*7.82;
      road.box(x,y+9.478,-1.87,2.242,5.67,4.473,grey);
      road.box(x,y+12.344,-1.966,2.57,.199,4.935,slate);
      road.box(x,y+6.599,.202,2.416,.162,.614,frame);
      glazing(road,x,y+6.792,.415,1.967,5.333,2,3);
    }
    for(let i=-3;i<=2;i++){
      const x=(i+.5)*7.82;
      const w=Math.min(6.912,road.w-2*Math.abs(x)-.77);
      // Continue the plaza curtain-wall spacing between mapped roof projections.
      glazing(road,x,y+6.759,.119,w*.623,2.389,3,2);
      road.box(x,y+6.661,.169,w*.656,.149,.314,stone);
      glazing(road,x,y+2.289,.118,w,3.549,3,2);
      road.box(x,y+5.846,.13,w+.177,.142,.269,stone);
      if(i===-2)continue;
      const bottom=grade(x+11.65,59.73);
      road.box(x,y+.086,.157,w,3.588,.239,'#2e3333');
      glazing(road,x,bottom+.376,.36,w-.388,y+1.46-bottom,4,2);
    }
    for(let j=-2;j<=2;j++)road.box(j*7.82,y-.126,.446,.827,4.006,.845,brick);
    door.box(0,a+2.386,.483,8.749,4.959,.344,glass);
    door.doors(0,a,.811,4,linen);
    door.box(0,a+3.676,1.528,9.232,.441,3.026,linen);
    door.sign('CAROLINA UNION',0,a+3.671,3.096,5.922,.371,navy);
    for(const k of [-1,1])door.box(k*4.206,a+1.543,2.467,.25,3.854,.261,stone);

    const alley=face(0,46.647,Math.PI);
    for(let j=0;j<10;j++) {
      const x=7.884-j*7.191;
      for(const level of [0,1])glazing(alley,x,y+.088+level*5.352,.137,6.197,4.755,3,2);
      alley.box(x,y+5.164,.156,6.315,.649,.392,concrete);
    }
    for(const x of [3.161,-11.139,-36.229]) {
      alley.box(x,y+8.049,.946,3.761,6.44,2.021,linen);
      glazing(alley,x,y+5.192,2.014,3.468,5.873,2,2);
      for(const k of [-1,1]) {
        const side=face(-x+k*1.893,45.699,k*Math.PI/2);
        glazing(side,0,y+5.157,.052,1.621,5.89,1,2);
      }
      alley.box(x,y+11.289,.895,3.956,.177,2.332,slate);
    }
    alley.doors(-9.375,y,.318,2,stone);
    alley.box(-9.375,y+3.623,1.381,6.492,.356,2.948,stone);
    // Glass bridge between the two separately colliding objects, above a
    // clear passage. No ground mesh or collision across the lane.
    box(24.7,y+4.983,41.006,5.809,.684,11.834,stone);
    box(24.7,y+7.239,41.006,5.366,3.943,11.834,glass);
    box(24.7,y+9.269,41.006,5.836,.483,11.858,linen);
    for(const k of [-1,1]) {
      const bridge=face(24.7+k*2.702,41.455,k*Math.PI/2);
      glazing(bridge,0,y+5.362,.047,10.531,3.623,7,2);
    }
    for(const z of [37.231,41.157,44.964]) light(face(),24.7,y+4.612,z);
    patio(1.349,43.396,null);
    patio(15.543,43.717,green);
  }

  if(library)house();
  else if(stores)studentStores();
  else if(main)union();
  else southWing();
  return finish();
}
