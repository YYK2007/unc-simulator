import { model } from './morehead.js';

const brick = '#af5e4c', cream = '#f8e7cc', roof = '#686973';
const glass = '#3b596c', shadow = '#392f35';

// Large gridded dining-room lights and glazed entrance doors.
function windowGrid(box,x,y,z,w,h,n,m,frame) {
  box(x,y,z,w+0.17,h+0.17,0.17,frame);
  box(x,y,z+0.09,w,h,0.09,glass);
  for (let i=1;i<n;i++) box(x+w*(i/n-0.5),y,z+0.16,i===n/2?0.105:0.05,h,0.09,frame);
  for (let i=1;i<m;i++) box(x,y+h*(i/m-0.5),z+0.175,w,0.065,0.08,frame);
}

export function davis(ctx) {
  const {box,face,drum,inscription,finish} = model(ctx,0.442);
  const wall='#9c5841', red='#844a37', line='#c99b7f', steel='#94a3a5';
  const H=33.6;
  // The low back wing meets the west entrance at a right angle.
  function block(x,z,w,d,h) {
    box(x,h/2-1.45,z,w,h+2.9,d,wall);
    box(x,h,z,w+0.12,0.18,d+0.12,line);
    box(x,h+0.1,z,w-0.8,0.21,d-0.8,roof);
  }
  block(-4.6,12.4,78.8,31.2,H);
  block(-1.3,-37.1,87.6,12.4,9.8);
  block(-10.8,-17.05,91.2,27.96,10.55);
  block(42,5.75,21.5,23.5,13.2);
  block(44.7,-9.9,8.9,9.1,13.4);
  block(42.5,22.6,20.6,10.8,11.9);
  // Narrow deeply shaded window strips divided by pale concrete fins.
  function slots(x,w,count,rows) {
    for(const y of rows) {
      box(x,y,0.05,w,0.92,0.15,shadow);
      box(x,y+0.51,0.12,w+0.18,0.13,0.35,cream);
      for(let j=0;j<=count;j++) box(x+w*(j/count-0.5),y,0.24,0.13,0.93,0.41,cream);
    }
  }
  const rows=[10.42,14.46,18.5,22.54,26.58,30.62];
  face(-44,12.4,-Math.PI/2,()=>{
    for (const x of [-7.8,7.8]) {
      slots(x,12.8,10,rows);
      for (const y of rows) box(x,y-1.67,0.05,15.56,0.065,0.14,line);
    }
    box(0,21.1,0.15,1.2,24.93,0.52,red);
    windowGrid(box,-8,3.76,0.08,13.8,7.2,7,3,steel);
    windowGrid(box,-8.8,1.47,0.36,3.2,2.8,2,1,cream);
    box(-8.8,0.08,1.06,3.52,0.13,1.86,shadow);
    for(const d of [-.23,.23])box(-8.8+d,1.37,.61,.044,.56,.11,cream);
    box(-8,3.64,1.53,14,.12,3.1,'#c3b7a0');
    for(const x of [-13.3,-9.8,-6.4,-2.8])box(x,3.56,1.65,.28,.067,.28,cream);
    for (let i=0;i<=4;i++) {
      const x=-15.08+i*3.56;
      box(x,6.03,1.53,0.57,3.4,3.06,wall);
      if(i===0 || i===4) box(x,1.04,1.53,0.63,6.71,3.06,wall);
    }
    box(-7.96,4.24,1.59,14.85,0.95,3.15,wall);
    inscription('WALTER ROYAL DAVIS LIBRARY',-7.96,4.24,3.2,0.35,cream);
    box(-7.96,7.97,1.48,14.85,0.82,3.1,wall);
    box(-2,2.69,3.14,0.94,0.61,0.1,'#ae864f');
    windowGrid(box,7.51,3.93,.09,13.8,7.2,8,3,steel);
    for(const x of [1.05,4.45,8,11.55,15.1])box(x,5.98,.9,.59,3.52,1.9,wall);
    box(8,4.09,.9,14.66,.54,1.9,wall);
    box(8,7.96,.9,14.66,1.04,1.9,wall);
    for(const x of [1.05,15.1])box(x,1,.9,.63,6.62,1.9,wall);
    for(const x of [-8,8]){
      box(x,8.52,.3,.91,.42,.4,shadow);
      box(x,8.52,.53,.65,.22,.08,cream);
    }
    for (const x of [-16.2,0.4]) {
      box(x,0.14,7.48,1.43,1.27,7.6,red);
      box(x,0.94,7.46,1.1,0.61,7.36,'#60804f');
    }
  });
  face(-56.4,-17.05,-Math.PI/2,()=>{
    for(let i=-2;i<=2;i++) windowGrid(box,i*5.54,6.95,0.05,4.1,2.13,3,1,cream);
  });
  face(-1.3,-43.3,Math.PI,()=>{
    for (let i=-5;i<=5;i++) windowGrid(box,i*7.57,6.35,0.05,5.2,2.45,4,1,steel);
  });
  face(-4.6,-3.2,Math.PI,()=>{
    for(let i=-2;i<=2;i++) slots(i*15.6,12,8,rows.slice(1));
  });
  face(34.8,12.4,Math.PI/2,()=>slots(0,27.6,18,rows.slice(1)));
  // Seven towers sit on open brick frames. The south arcade runs through
  // all seven, with daylight between towers and the reading rooms inland.
  for (let i=0;i<7;i++) {
    const x=-47.72+i*15.74;
    box(x,20.87,35.13,11.98,25.2,5.56,wall);
    if(i>0)box(x,16.74,30.66,5.6,33.22,5.58,red);
    box(x,3.06,31.97,11.97,10.9,.69,wall);
    windowGrid(box,x,1.53,32.32,9.72,2.34,6,1,steel);
    windowGrid(box,x,5.96,32.32,9.72,2.86,6,1,steel);
    box(x,.33,32.54,9.96,.12,.39,red);
    box(x,3.93,37.53,11.97,.94,.74,wall);
    box(x,7.95,37.53,11.97,.85,.74,wall);
    box(x,-.63,37.69,11.97,1.56,.38,red);
    box(x,8.19,34.8,11.91,.18,4.98,'#c8b49e');
    for(const dx of [-5.53,5.53]){
      box(x+dx,3.11,32.37,.92,10.48,.94,wall);
      box(x+dx,3.11,37.42,.92,10.48,.94,wall);
      box(x+dx,3.93,34.95,.92,.94,5.12,wall);
      box(x+dx,7.95,34.95,.92,.85,5.12,wall);
    }
    for(const dx of [-3.85,0,3.85])drum(x+dx,8.06,35,.16,.12,cream);
    for(const y of [12.68,20.7,28.72]) {
      box(x,y,37.98,9.21,6.14,0.26,cream);
      box(x,y-3.1,38.06,9.38,0.18,0.46,line);
    }
    for(const y of [8.5,16.51,24.52,32.53]) box(x,y,35.12,12.12,0.14,5.75,line);
    box(x,33.6,35.12,12.06,0.22,5.68,roof);
    for (const side of [-1,1]) {
      face(x+side*6,35.14,side*Math.PI/2,()=>{
        for(const y of [12.68,20.7,28.72]) {
          windowGrid(box,0,y,0.05,4.29,5.9,3,2,steel);
          box(0,y+2.95,0.27,4.66,0.27,0.66,red);
        }
      });
    }
  }
  return finish();
}

export function lenoir(ctx) {
  const T=ctx.THREE,angle=.442,c=Math.cos(angle),s=Math.sin(angle);
  const {box,face,drum,add,inscription,finish} = model(ctx,angle);
  const [x0,z0,x1,z1]=ctx.building.box;
  const grade=(x,z)=>ctx.heightAt((x0+x1)/2+x*c+(z+28.83)*s,(z0+z1)/2-x*s+(z+28.83)*c)-ctx.building.base;
  const limestone='#dbc7a9';
  box(0.25,4.8,-0.6,37.96,15.5,58.87,brick);
  box(0.25,-0.61,-0.6,38.2,2.94,59.04,limestone);
  box(0.25,10.84,-0.6,38.58,0.72,59.52,cream);
  box(0.25,11.34,-0.6,38.95,0.36,59.79,limestone);
  box(0.25,12.64,-0.6,38.19,0.19,59.09,cream);
  box(0.25,12.76,-0.6,37.22,0.14,58.15,roof);
  function sash(x) {
    windowGrid(box,x,3.11,0.05,1.54,4.07,3,6,cream);
    windowGrid(box,x,8.32,0.05,1.54,2.23,3,3,cream);
    box(x,6.23,0.12,1.54,0.61,0.23,limestone);
    box(x,5.55,0.15,0.36,0.6,0.26,cream);
  }
  function tall(x) {
    windowGrid(box,x,5.5,0.05,3.58,8.06,6,10,cream);
    box(x,8.19,0.26,3.73,0.25,0.15,cream);
    box(x,1.34,0.15,3.96,0.23,0.55,cream);
    box(x,9.86,0.15,0.61,0.87,0.23,cream);
  }
  for(const side of [-1,1]) {
    face(0.25+side*18.98,-0.6,side*Math.PI/2,()=>{
      for(let i=-4;i<=4;i++) {
        if(Math.abs(i)===4) sash(i*6.51); else tall(i*6.51);
      }
      for(const x of [-22.7,22.7]) box(x,5.61,0.26,1.04,10.4,0.65,brick);
    });
  }
  function lantern(x,y,z){
    const iron='#273034';
    box(x,y-.49,z-.41,.083,.088,.86,iron);
    box(x,y-.42,z-.678,.172,.606,.135,iron);
    drum(x,y-.5,z,.076,.311,iron,.066,6);
    drum(x,y,z,.165,.62,'#c4c0a8',.232,6);
    drum(x,y+.35,z,.317,.143,'#3d6356',.075,6);
    drum(x,y+.488,z,.043,.126,iron,.029,6);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      drum(x+.2*Math.cos(a),y,z+.2*Math.sin(a),.016,.638,iron);
    }
    for(const dy of [-.302,.306])drum(x,y+dy,z,dy>0?.264:.196,.04,iron,dy>0?.264:.196,6);
  }
  function leaf(x,y,z,side,w=1.237){
    box(x,y+1.381,z,w,2.76,.093,cream);
    windowGrid(box,x,y+1.902,z+.067,w-.32,1.035,2,2,cream);
    box(x,y+.646,z+.056,w-.196,.967,.055,limestone);
    box(x,y+.646,z+.089,w-.265,.895,.045,cream);
    box(x+side*(w/2-.083),y+1.214,z+.11,.092,.415,.051,'#81745e');
    box(x+side*(w/2-.083),y+1.219,z+.164,.049,.337,.073,'#c2b399');
  }
  // North gable, transoms, lanterns and limestone blocks.
  // https://commons.wikimedia.org/wiki/File:2008-07-21_Lenoir_Hall.jpg
  face(-8.9,-30.04,Math.PI,()=>{
    const base=grade(-8.9,-58.87)+.082;
    const tri=new T.Shape();
    tri.moveTo(-6.15,11.4);tri.lineTo(6.15,11.4);tri.lineTo(0,14.13);
    add(new T.ExtrudeGeometry(tri,{depth:1.09,bevelEnabled:false}),brick,0,0,-.47);
    for(const side of [-1,1]){
      for(const [dy,h,d] of [[0,.25,1.14],[.24,.209,1.49],[-.198,.114,.986]])
        box(side*3.16,12.815+dy,.34,7.12,h,d,dy?cream:limestone,-side*.416);
      for(let j=0;j<29;j++)box(side*(j+.5)*.217,13.844-j*.096,.778,.109,.101,.164,cream,-side*.416);
      sash(side*7.39);
      lantern(side*2.079,base+4.154,.841);
      box(side*5.776,5.58,.099,.749,10.12,.276,brick);
      box(side*5.776,10.163,.195,.864,.248,.493,limestone);
    }
    for(const x of [-3.31,0,3.31]){
      const w=x?1.246:2.532;
      box(x,base+1.918,.078,w+.175,3.861,.183,shadow);
      if(x)leaf(x,base,.167,-Math.sign(x));
      else for(const side of [-1,1])leaf(side*.633,base,.167,-side);
      box(x,base+2.82,.197,w+.042,.103,.117,cream);
      box(x,base+3.36,.17,w,.982,.056,'#23313a');
      const n=x?13:23;
      for(let j=0;j<n;j++)box(x+(j-(n-1)*.5)*.117,base+4.119,.124,.11,.434,.181,j%3?'#9f4935':'#8c4132');
      windowGrid(box,x,8.03,.107,x?1.268:1.616,2.133,3,4,cream);
      for(const v of [6.876,9.18])box(x,v,.198,x?1.61:1.97,.168,.324,limestone);
      box(x,5.994,.137,x?1.362:1.64,.668,.298,limestone);
    }
    for(const x of [-24,-18,-12])tall(x);
    box(0,10.95,.436,12.39,.847,.789,cream);
    box(0,11.433,.486,12.99,.159,1.027,limestone);
    box(0,11.594,.547,13.26,.183,1.197,cream);
    for(let j=-29;j<=29;j++)box(.216*j,11.305,.941,.115,.129,.169,cream);
    inscription('LENOIR HALL',0,10.95,.844,.363,shadow);
  });
  face(0,28.83,0,()=>{
    for(const x of [-16.41,-2.4]) sash(x);
    for(const x of [3.45,9.68,15.86]) tall(x);
    // Secondary Mainstreet entrance at the east end of the terrace.
    const sill=grade(3.45,.39);
    box(3.45,sill+1.45,.326,3.1,3.2,.173,limestone);
    box(3.45,sill+1.393,.415,2.616,2.802,.091,shadow);
    for(const side of [-1,1])leaf(3.45+side*.631,sill,.462,-side);
    box(3.45,sill+2.935,.533,3.316,.248,.454,cream);
    for(const x of [.49,6.58,12.77])box(x,5.51,.079,1.13,9.86,.21,brick);
    box(-9,5.49,1.95,8.54,14.9,4.12,brick);
    box(-9,11.22,2.05,8.63,3.33,4.17,cream);
    box(-9,12.98,2.12,9.23,0.56,4.58,limestone);
    box(-9,13.36,2.12,9.59,0.22,4.99,roof);
    box(-9,9.46,2.13,8.95,0.39,4.3,cream);
    // Pit-facing entry. The stone piers flank two single leaves and a double door.
    // https://cdn10.localdatacdn.com/nc/chapel-hill/3515283/original/CvjEjGnEQT.jpg
    const iron='#28292b',base=grade(-9,4.21);
    for(const x of [-12.92,-10.79,-7.21,-5.08]){
      box(x,base+.218,4.17,.77,.59,.37,limestone);
      box(x,base+2.13,4.142,.78,.851,.36,limestone);
      box(x,11.28,4.46,.408,3.25,.608,cream);
      for(const y of [9.79,12.61])box(x,y,4.49,.65,.17,.67,limestone);
    }
    for(const x of [-11.86,-9,-6.14]){
      const middle=x===-9,w=middle?2.69:1.306;
      windowGrid(box,x,5.981,4.065,w,5.85,middle?6:3,6,cream);
      windowGrid(box,x,11.244,4.19,w+.257,2.3,middle?8:4,4,cream);
      box(x,2.66,4.27,w+.25,.516,.466,cream);
      box(x,2.634,4.501,w+.11,.361,.018,limestone);
      box(x,base+1.52,4.126,w+.092,3.18,.212,iron);
    }
    inscription('LENOIR HALL',-9,2.662,4.518,.219,shadow);
    for(const x of [-11.86,-9.644,-8.356,-6.14]){
      const side=x<-9?1:-1,y=grade(x,4.222);
      leaf(x,y,4.241,side,1.252);
      box(x,y+2.922,4.249,1.249,.262,.093,cream);
      box(x-.207,y+1.876,4.474,.277,.394,.018,x<-10?'#f6f6e9':'#83aabe');
      for(let j=0;j<5;j++)box(x-.207,y+1.987-j*.039,4.487,.197,.011,.008,shadow);
    }
    for(const x of [-10.79,-7.21]) {
      lantern(x,4.638,4.87);
      for(let j=0;j<12;j++){
        const z=4.58+j*.232,y=grade(x,z);
        drum(x,y+.485,z,.018,.996,iron,.018,5);
        box(x,y+.98,z,.058,.043,.236,iron);
        box(x,y+.246,z,.04,.036,.236,iron);
      }
    }
    const u=-11.086,v=8.113,y=grade(u,v);
    box(u,y+.567,v,.723,1.144,.572,'#4195c5');
    box(u,y+.837,v+.289,.579,.437,.017,shadow);
    box(u,y+.837,v+.306,.476,.364,.024,'#dedfcf');
    inscription('DTH',u,y+.903,v+.327,.11,shadow);
    inscription('THE DAILY',u,y+.426,v+.31,.065,cream);
    inscription('TAR HEEL',u,y+.321,v+.31,.071,cream);
    for(let i=0;i<5;i++)box(u,y+.809-i*.027,v+.321,.368,.008,.005,shadow);
    for(const x of [-4.068,17.719]){
      const y=grade(x,4.751);
      box(x,y+.504,4.751,.722,1.013,.729,iron);
      box(x,y+1.053,4.751,.755,.174,.757,shadow);
      box(x,y+.926,5.131,.511,.112,.035,'#171d23');
    }
    for(const x of [.55,8.43,14.65]) {
      const y=grade(x,4.09);
      drum(x,y+1.345,4.09,.043,2.71,iron,.037,8);
      drum(x,y+2.472,4.09,2.06,.481,iron,.218,8);
      drum(x,y+.784,4.09,.94,.047,iron,.94,14);
      drum(x,y+.381,4.09,.074,.768,iron,.077,8);
      for(let i=0;i<4;i++) {
        const a=i*Math.PI/2;
        const u=x+1.39*Math.cos(a),v=4.09+1.39*Math.sin(a),ground=grade(u,v);
        drum(u,ground+.44,v,.287,.067,iron,.287,8);
        drum(u,ground+.189,v,.059,.474,iron,.049,6);
      }
    }
  });
  return finish();
}
