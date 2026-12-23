// Addresses, reference photographs, map alignment and limits in research/Greek.md.
// Each entry starts with the map edge facing the street or shared courtyard.
// The remaining dimensions are local meters, with +z facing the viewer.
import * as T from 'three';
import { site } from './athleticsKit.js';

const pi=Math.PI, white='#faf4e7', cream='#e8dcc4', stone='#b6aa98', slate='#52525b';
const brick='#985140', red='#a55e48', timber='#59342c', iron='#22282d', glass='#334854';
const blue='#2e4a5b', butter='#f5e0a2', pale='#ede8da';
const plans={
  // Street edge, Greek letters, front of main wall, width, depth, floor, finish.
  w44343018:[5,'ΣΧ',-2.59,25.75,13.89,.89,red],
  w44343118:[13,'ΠΚΑ',-1.33,16.357,10.118,.689,brick],
  w44343398:[9,'ΑΕΠ',-3.399,18.55,11.194,1.061,brick],
  w44343324:[6,'ΣΝ',-2.969,15.976,9.587,.83,red],
  w44343349:[1,'ΣΑΕ',-.275,14.259,10.435,.729,brick],
  w44342824:[12,'ΒΘΠ',-3.068,17.213,11.187,.634,'#885041'],
  w44343524:[12,'ΔΚΕ',-3.862,18.973,11.496,.899,brick],
  w44343580:[7,'ΦΓΔ',0,17.541,10.749,1.614,red],
  w44343616:[9,'ΖΨ',-3.728,16.44,10.147,1.091,brick],
  w44343797:[2,'ΚΣ',-.122,24.528,13.38,.796,'#9b8976'],
  w44341036:[17,'ΑΧΩ',-2.872,14.405,12.578,.865,pale],
  w44341084:[17,'ΧΩ',-3.476,15.739,17.787,.707,butter],
  w44340930:[21,'ΔΔΔ',-2.341,12.77,12.801,1.017,white],
  w44340964:[10,'ΠΒΦ',-2.553,15.169,14.995,.936,'#b9b5ac'],
  w44341232:[20,'ΚΔ',-2.44,12.384,9.536,1.103,pale],
  w44341124:[12,'ΦΜ',-.132,13.292,11.004,.672,pale],
  w44341202:[3,'ΖΤΑ',-2.376,13.015,18.119,1.014,'#ebd9ad'],
};
export const greekLandmarks=Object.fromEntries(Object.entries(plans).map(([id,params])=>
  [id,ctx=>house(ctx,...params)]));

function house(ctx,index,letters,front,w,d,y,tint) {
  const ring=ctx.building.rings[0],a=ring[index],p=ring[(index+1)%ring.length];
  const yaw=Math.atan2(p[1]-a[1],a[0]-p[0]);
  const cx=(a[0]+p[0])/2,cz=(a[1]+p[1])/2;
  const entranceOffset=letters==='ΧΩ'?15.42:letters==='ΔΔΔ'?3.08:0;
  const X=cx+entranceOffset*Math.cos(yaw),Z=cz-entranceOffset*Math.sin(yaw);
  const b=site(ctx,X,Z,yaw), {face,box,add,grade,sign}=b;
  const foot=Math.min(...ring.map(q=>ctx.heightAt(...q)))-ctx.heightAt(X,Z)-.67;
  const three=letters==='ΣΝ', h=three?10.32:letters==='ΦΜ'?4.061:7.336;
  const eave=y+h, darkRoof=letters==='ΠΒΦ'?'#69594e':slate;
  const painted=[white,pale,butter,'#b9b5ac','#ebd9ad'].includes(tint);
  const railWhite=letters==='ΚΔ'?iron:white;
  function pane(f,x,Y,z,W,H,c) { f.add(new T.PlaneGeometry(W,H),x,Y,z,c); }
  function arch(f,x,Y,z,r,c) {
    f.add(new T.CircleGeometry(r,15,0,pi),x,Y,z,c);
    f.add(new T.RingGeometry(r,r+.088,16,1,0,pi),x,Y,z+.013,cream);
    f.box(x,Y+r+.057,z,.183,.211,.127,cream);
  }
  function sash(f,x,Y,z,W=1.069,H=1.94,shutters=false,arched=false) {
    f.box(x,Y,z+.052,W+.157,H+.155,.153,white);
    pane(f,x,Y,z+.139,W,H,glass);
    for(let i=1;i<6;i++)pane(f,x,Y+H*(i/6-.5),z+.158,W,i===3?.074:.032,cream);
    for(let i=-1;i<=1;i+=2){
      pane(f,x+i*W/6,Y,z+.16,.037,H,cream);
      if(shutters){
        const dx=x+i*(W*.5+.297);
        f.box(dx,Y,z+.085,.431,H+.115,.14,iron);
        for(const s of [-1,1])pane(f,dx,Y+s*H*.254,z+.163,.315,.389*H,'#333738');
      }
    }
    f.box(x,Y-H/2-.113,z+.082,W+.327,.111,.312,cream);
    if(arched)arch(f,x,Y+H/2+.074,z+.126,W/2+.048,glass);
  }
  function door(f,x,z,color=timber,fan=false) {
    f.box(x,y+1.399,z+.087,2.002,2.882,.19,white);
    f.box(x,y+1.219,z+.204,1.121,2.435,.09,color);
    for(const k of [-1,1]){
      pane(f,x+k*.752,y+1.39,z+.199,.275,1.884,glass);
      for(const yy of [.511,1.181,1.881]){
        f.box(x+k*.256,y+yy,z+.258,.403,.521,.032,'#292628');
        pane(f,x+k*.256,y+yy,z+.282,.345,.439,color);
      }
    }
    for(let j=-2;j<=2;j++)pane(f,x+j*.344,y+2.641,z+.201,.282,.237,glass);
    f.box(x+.376,y+1.204,z+.324,.078,.163,.076,'#c1a263');
    f.box(x,y+2.926,z+.159,2.291,.155,.433,white);
    if(fan)arch(f,x,y+2.997,z+.174,.709,glass);
    for(const k of [-1,1]){
      f.box(x+k*1.246,y+1.99,z+.173,.188,.413,.216,iron);
      f.box(x+k*1.246,y+1.99,z+.202,.172,.308,.205,'#f6db95');
    }
  }
  function col(f,x,z,Y,H,r,round=true) {
    if(round)f.add(new T.CylinderGeometry(r*.816,r,H,12),x,Y+H/2,z,white);
    else f.box(x,Y+H/2,z,r*1.8,H,r*1.8,white);
    for(const t of [.106,H-.11])f.box(x,Y+t,z,2.61*r,.215,2.61*r,cream);
    if(round)for(const t of [.247,H-.278])
      f.add(new T.CylinderGeometry(1.12*r,1.189*r,.101,12),x,Y+t,z,white);
  }
  function rail(f,x,Y,z,W,c=white) {
    const n=Math.ceil(W/.183);
    for(let i=0;i<=n;i++){
      const r=i%9===0||i===n?.088:.041;
      f.box(x+W*(i/n-.5),Y+.425,z,r,.87,r,c);
    }
    for(const h of [.092,.838])f.box(x,Y+h,z,W+.094,.072,.091,c);
  }
  function gable(f,x,Y,z,W,H,D,c=white) {
    const tri=new T.Shape([new T.Vector2(-W/2,0),new T.Vector2(W/2,0),new T.Vector2(0,H)]);
    f.add(new T.ExtrudeGeometry(tri,{depth:D,bevelEnabled:false}),x,Y,z-D,c);
    const len=Math.hypot(W/2,H)+.273;
    for(const k of [-1,1]){
      const angle=-k*Math.atan2(H,W*.5);
      f.add(new T.BoxGeometry(len,.132,D+.336).rotateZ(angle),x+k*W*.25,Y+H*.5+.057,z-D*.5,darkRoof);
      f.add(new T.BoxGeometry(len,.167,.129).rotateZ(angle),x+k*W*.25,Y+H*.5,z+.177,white);
    }
    f.box(x,Y,z+.094,W+.272,.147,.234,cream);
  }
  function roof(x,z,W,D,Y,H,hip=false) {
    if(!hip)gable(face(x,z,pi/2),D/2,Y,W/2,D,H,W,tint);
    else{
      const g=new T.BoxGeometry().toNonIndexed(), pos=g.attributes.position;
      for(let i=0;i<pos.count;i++){
        const ridge=pos.getY(i)>0;
        pos.setXYZ(i,pos.getX(i)*(ridge?Math.max(.21,W-D*.714):W+.527),ridge?H:0,
          pos.getZ(i)*(ridge?.133:D+.534));
      }
      g.computeVertexNormals();add(g,x,Y,z-D*.5,darkRoof);
    }
    box(x,Y-.083,z-D/2,W+.406,.203,D+.481,white);
  }
  function dormer(x,z,Y,style='gable',wide=false) {
    const W=wide?2.305:1.502,H=1.495;
    box(x,Y+.527,z-1.833,W,2.05,3.664,white);
    if(style==='barrel'){
      add(new T.CylinderGeometry(.778,.778,3.701,18).rotateX(pi/2),x,Y+1.455,z-1.824,white);
    }else if(style==='hip')roof(x,z,W,3.273,Y+H,.624,true);
    else gable(b,x,Y+H,z+.129,W+.124,.716,3.751);
    for(const i of wide?[-.532,.532]:[0])sash(b,x+i,Y+.714,z+.04,wide?.828:.94,1.208,false,style==='barrel');
  }
  function volume(x,z,W,D,H,c=tint) {
    box(x,(foot+H)/2,z-D/2,W,H-foot,D,c);
    box(x,y-.117,z-D/2,W+.114,.196,D+.112,stone);
  }
  // Flanking bays and deeper wings retain independent roof lines.
  function wing(x,z,W,D,H,stories,hip=false,c=tint,frontBays=null) {
    volume(x,z,W,D,H,c);
    if(hip)roof(x,z,W,D,H,Math.min(2.404,W*.315),true);
    else box(x,H,z-D/2,W+.144,.165,D+.194,slate);
    const n=Math.max(1,Math.floor(W/2.581));
    for(let s=0;s<stories;s++){
      const Y=y+1.904+s*3.357;
      if(frontBays)for(const t of frontBays)sash(b,t,Y,z,1.22,1.85);
      else for(let j=0;j<n;j++)sash(b,x+W*((j+.5)/n-.5),Y,z,1.048,1.818);
      for(const k of [-1,1]){
        const side=face(x+W*.5*k,z-D/2,k*pi/2);
        const m=Math.floor(D/3.081);
        for(let j=0;j<m;j++)sash(side,D*((j+.5)/m-.5),Y,0,.943,1.721);
      }
    }
  }
  let landing=front+.414,stepW=3.513;
  function porch(W,D,H,n,round=true,balcony=false,c=white) {
    landing=front+D;
    box(0,y-.665,front+D/2,W,1.34,D,stone);
    box(0,y+H,front+D/2,W+.293,.432,D+.236,white);
    box(0,y+H+.234,front+D/2,W+.457,.105,D+.361,cream);
    for(let j=0;j<n;j++){
      const x=(W-.679)*(j/(n-1)-.5);
      col(b,x,landing-.388,y,H-.158,H>5?.274:.159,round);
    }
    if(balcony){
      rail(b,0,y+H+.295,landing,W,c);
      for(const k of [-1,1])rail(face(k*W/2,front+D/2,k*pi/2),0,y+H+.286,0,D,c);
    }
  }

  volume(0,front,w,d,eave);
  if(painted){
    for(let i=1;i<h/.158;i++)pane(b,0,y+i*.158,front+.011,w,.012,stone);
  }
  const hipped=['ΣΧ','ΑΕΠ','ΣΝ','ΚΣ','ΑΧΩ','ΚΔ','ΧΩ'].includes(letters);
  roof(0,front,w,d,eave,three?2.595:Math.min(d*.404,4.682),hipped);
  box(0,eave-.304,front+.068,w+.275,.208,.337,cream);
  for(let j=0;j<w/.59;j++)box(j*.59-w/2+.216,eave-.495,front+.154,.172,.225,.301,white);
  const levels=three?3:letters==='ΦΜ'?1:2;
  for(const k of [-1,1]){
    const side=face(k*w/2,front-d/2,k*pi/2);
    for(let i=0;i<levels;i++)for(let j=-1;j<=1;j++)
      sash(side,j*d*.296,y+1.869+i*3.272,.014,1.086,1.829);
    if(!painted&&letters!=='ΚΣ'){
      box(k*(w/2-.442),eave+1.659,front-d*.47,1.116,5.971,.976,brick);
      box(k*(w/2-.442),eave+4.602,front-d*.47,1.266,.176,1.102,red);
    }
  }
  const rear=face(0,front-d,pi);
  for(let i=0;i<levels;i++)for(let j=-2;j<=2;j++)sash(rear,j*w*.177,y+1.961+i*3.217,.018);

  const lower=y+1.942, upper=y+5.369;
  function paired(x,Y,z=front){
    for(const k of [-1,1])sash(b,x+k*.653,Y,z,1.081,1.789);
  }
  function triplet(x,Y,z=front){
    for(const k of [-1,0,1])sash(b,x+k*1.239,Y,z,k===0?1.371:.831,2.097);
  }
  function dormers(count,pitch,z,style='gable',wide=false){
    for(let i=0;i<count;i++)dormer((i-(count-1)/2)*pitch,z,eave+.096,style,wide);
  }
  switch(letters){
    case 'ΣΧ':
      for(const k of [-1,1]){
        triplet(k*9.574,lower);
        for(const j of [1.998,4.289,7.544,10.502])sash(b,k*j,upper,front);
        for(const j of [1.892,4.264])sash(b,k*j,lower,front);
      }
      paired(0,upper);
      door(b,0,front,white);
      porch(11.177,2.797,h,4);
      stepW=6.817;
      dormers(3,3.236,front-1.324,'barrel');
      break;
    case 'ΠΚΑ':
      wing(.327,-11.454,12.617,6.313,eave-.499,2);
      wing(-9.975,-1.391,3.561,8.651,y+3.678,1,false,pale);
      for(const k of [-1,1]){
        for(const t of [3.171,6.06])sash(b,k*t,lower,front,1.299,2.014,false,true);
        box(k*9.967,y+3.742,-5.372,3.915,.312,8.484,white);
        rail(b,k*9.967,y+3.841,-1.172,3.817,iron);
      }
      box(0,y-.354,-.888,23.931,.695,1.247,brick);
      box(10.041,y-.448,-5.45,3.713,.891,8.453,stone);
      for(const x of [8.624,8.989,11.313,11.715])col(b,x,-1.567,y,3.711,.142);
      for(let i=-2;i<=2;i++)sash(b,i*3.129,upper,front);
      dormers(3,4.202,front-.965);
      door(b,0,front,'#395442');
      for(const [Y,r,c] of [[y-.141,2.244,stone],[y+3.539,2.375,white],[y+3.736,2.447,cream]])
        add(new T.CylinderGeometry(r,r,.274,26,1,false,-pi/2,pi),0,Y,front,c);
      for(const i of [-1.368,-.721,.721,1.368])col(b,1.979*Math.sin(i),front+1.979*Math.cos(i),y,3.499,.169);
      landing=front+2.198;
      break;
    case 'ΑΕΠ':
      wing(.01,-14.495,12.557,9.296,eave-.43,2,true);
      wing(10.641,-5.452,3.557,6.199,eave+2.153,3);
      wing(-9.668,-18.478,3.384,5.458,y+3.286,1,false,pale);
      for(let i=-2;i<=2;i++){
        paired(i*3.524,upper);
        if(i!==0)paired(i*3.524,lower);
      }
      dormers(3,5.343,front-1.272,'hip',true);
      porch(17.799,1.763,3.596,8);
      porch(4.588,3.42,3.917,4);
      door(b,0,front,white);
      stepW=4.014;
      break;
    case 'ΣΝ':
      for(const k of [-1,1]){
        wing(k*10.271,-3.276,4.428,9.219,y+6.987,2,false,white);
        for(const j of [-1,1])col(b,k*10.271+j*1.844,-3.018,y,6.969,.14,false);
        rail(b,k*10.271,y+7.079,-3.113,4.321,iron);
        for(const t of [3.187,6.199])sash(b,k*t,y+1.445,front,1.523,2.653,false,true);
      }
      wing(-21.487,3.45,10.176,20.314,y+3.146,1,true);
      gable(face(-14.448,-6.156,pi/2),0,y+3.023,2.267,3.727,1.206,4.534);
      for(const x of [-15.956,-12.773])col(b,x,-4.737,y,3.089,.114,false);
      for(const v of [upper,y+8.529])for(let i=-2;i<=2;i++)sash(b,i*3.096,v,front);
      door(b,0,front,'#243530',true);
      porch(15.693,3.253,6.913,6,true,true);
      stepW=6.566;
      break;
    case 'ΣΑΕ':
      wing(.134,-10.637,15.202,6.811,eave-.651,2,true);
      for(const k of [-1,1]){
        triplet(k*4.582,lower);
        paired(k*4.582,upper);
        for(const dx of [-1.802,1.802])box(4.582*k+dx,lower,front+.093,.386,2.292,.124,iron);
      }
      sash(b,0,upper,front,1.438,2.381,true);
      dormers(2,7.788,front-1.12,'hip');
      door(b,0,front,timber,true);
      porch(4.337,1.917,3.748,2,true,true);
      break;
    case 'ΒΘΠ':
    case 'ΔΚΕ':
    case 'ΦΓΔ':
    case 'ΖΨ': {
      const beta=letters==='ΒΘΠ', deke=letters==='ΔΚΕ', phi=letters==='ΦΓΔ';
      const zeta=letters==='ΖΨ';
      if(zeta)box(0,y+h/2,front+.028,7.066,h,.101,pale);
      for(let k=zeta?-3:-2;k<=(zeta?3:2);k++){
        const x=k*w*(zeta?.14:.201);
        const shutter=phi||(zeta&&Math.abs(k)>1);
        if(deke&&Math.abs(k)===2)triplet(x*.948,lower);
        else if(k)sash(b,x,beta?y+1.543:lower,front,beta?1.677:1.254,beta?2.757:2.071,shutter);
        sash(b,x,upper,front,1.18,1.98,shutter);
      }
      door(b,0,front,phi?'#4a2c29':timber,deke);
      for(const k of [-1,1]){
        const W=beta?4.689:phi?4.518:3.164,x=k*(w/2+W/2);
        const wingTop=beta||phi?eave-.64:y+3.353,z=phi?-2.692:front-.602;
        if(phi||beta||k===1)wing(x,z,W,8.148,wingTop,beta||phi?2:1,true);
        if(beta||phi)dormer(x,z-.762,wingTop+.086);
        if(!beta){
          box(x,y-.586,z+.911,W+.07,1.156,2.342,brick);
          box(x,y+3.509,z+.985,W+.164,.305,2.428,white);
          for(const s of [-1,1])col(b,x+s*(W*.5-.284),z+1.956,y,3.46,.151);
          if(!phi&&k<0){
            box(x,y+3.509,z-3.992,W+.129,.294,8.143,white);
            box(x,y-.702,z-3.992,W+.069,1.395,8.143,brick);
            for(const dx of [-1,1])for(const offset of [.224,7.851])
              col(b,x+dx*(W/2-.267),z-offset,y,3.417,.142);
          }
        }
      }
      if(phi){
        dormers(3,4.744,front-1.087);
        gable(b,0,y+3.179,.662,3.612,1.083,.851);
      }else if(beta){
        dormers(5,3.231,front-1.077);
        porch(17.231,3.224,h,6,true,true);
      }else{
        const W=deke?8.19:9.293;
        porch(W,3.899,h,4);
        gable(b,0,eave+.364,.493,W+.407,1.981,7.365);
        if(deke){
          for(const x of [-7.784,-5.449,5.449,7.784])dormer(x,front-1.079,eave+.056);
          wing(-1.752,-15.246,15.2,17.236,y+5.457,1);
        }else wing(-2.12,-13.733,16.284,3.331,eave-.12,2);
      }
      if(!phi){
        box(0,y+4.171,front+.616,2.429,.127,1.259,white);
        rail(b,0,y+4.23,front+1.173,2.394,iron);
      }
      break;
    }
    case 'ΚΣ':
      for(const k of [-1,1]){
        for(const v of [lower,upper]){
          sash(b,k*9.45,v,front,1.885,1.91,false,v===lower);
          for(const t of [7.832,11.012])sash(b,k*t,v,front,.651,1.756);
        }
        door(b,k*3.982,front,iron);
      }
      box(0,y+5.396,.171,12.821,3.161,.621,white);
      for(let j=-2;j<=2;j++)sash(b,j*2.34,upper,.49,1.23,1.862);
      for(let j=-1;j<=1;j++)sash(b,j*1.744,lower,front,1.232,1.998);
      porch(13.496,1.006,h,6,false);
      break;
    case 'ΔΔΔ':
    case 'ΚΔ':
    case 'ΠΒΦ':
    case 'ΑΧΩ':
    case 'ΖΤΑ': {
      const tri=letters==='ΔΔΔ',kd=letters==='ΚΔ',piBeta=letters==='ΠΒΦ';
      const second=kd||letters==='ΖΤΑ';
      if(tri){
        wing(.926,-15.05,14.072,13.996,eave-.616,2,true);
        wing(3.61,-28.961,17.967,13.403,eave-.168,2,true);
        gable(b,-3.047,eave-.031,front+.323,6.794,2.863,6.77);
      }else if(piBeta){
        wing(-2.214,-17.545,12.449,19.463,eave-.461,2);
        dormers(3,4.011,front-.778);
        gable(b,0,y+3.808,.323,5.119,1.013,3.711);
      }else if(kd){
        wing(-1.78,-11.951,15.336,11.44,eave-.282,2,true);
        wing(-1.117,-23.396,6.571,24.361,eave-.515,2);
        wing(2.24,-47.706,14.644,9.271,eave-.702,2);
        gable(b,0,eave+.012,front-.564,4.485,1.591,6.112);
      }else if(letters==='ΑΧΩ'){
        wing(-1.719,-15.357,16.273,22.585,eave-.247,2,true);
        wing(8.282,-3.55,3.952,11.65,eave-.68,2,true);
      }else{
        wing(-.888,-20.495,11.168,17.13,eave-.209,2,true);
        gable(b,0,eave+.197,.323,6.246,1.863,5.621);
        const side=face(6.487,-12.183,pi/2);
        for(const v of [y,y+3.65]){
          side.box(0,v+.011,1.26,23.594,.14,2.781,white);
          rail(side,0,v+.088,2.581,23.199);
          for(let i=-4;i<=4;i++)col(side,2.807*i,2.523,v,3.581,.131,false);
        }
        side.box(0,eave,1.214,23.599,.249,2.891,white);
      }
      for(const k of [-1,1]){
        const x=k*w*.314;
        for(const v of [lower,upper])sash(b,x,v,front,1.467,1.956,true);
        if(!tri&&!kd)sash(b,k*w*.162,upper,front,.912,1.914);
      }
      sash(b,0,upper,front,1.416,2.044,kd);
      door(b,0,front,tri?timber:iron);
      porch(w-.297,-front+.127,3.635,tri?6:4,piBeta,tri||second,railWhite);
      if(second){
        box(0,eave,front/2,w+.347,.367,-front+.537,white);
        for(const i of [-1.5,-.5,.5,1.5])col(b,i*(w-.976)/3,-.242,y+3.866,3.385,.117,false);
      }
      if(tri)for(const k of [-1,1]){
        const x=k*(w/2-.302);
        for(const v of [y,y+3.637])add(new T.CylinderGeometry(2.531,2.531,.223,28),x,v-.123,-2.392,white);
        for(const t of [.4,.96,1.49])col(b,x+k*2.284*Math.sin(t),-2.392+2.284*Math.cos(t),y,3.489,.142);
      }
      break;
    }
    case 'ΧΩ':
      wing(-15.501,0,15.788,22.268,eave-.12,2,true,butter,[-21.24,-18.323,-15.357,-12.32,-9.189]);
      wing(14.415,1.511,13.35,20.091,eave-.286,2,true,butter,[9.856,12.962,15.842,18.763]);
      for(const x of [-5.822,-3.213,0,3.213,5.822])paired(x,upper);
      door(b,0,front,white);
      for(const k of [-1,1])triplet(k*4.433,lower);
      porch(15.879,3.418,3.528,6);
      box(0,y+3.907,front+1.706,16.281,.214,3.91,'#9a9278',-.16);
      gable(b,-15.31,eave+.084,.254,6.827,2.076,8.871,butter);
      break;
    case 'ΦΜ':
      wing(-.278,-11.101,13.04,23.473,eave+2.423,2,true);
      wing(12.717,.4,12.871,10.017,eave+.544,1,true);
      box(0,eave+.811,front-1.384,10.486,2.893,3.115,white);
      for(const x of [-3.424,0,3.424])sash(b,x,eave+.742,front+.222,1.188,1.754,true);
      for(const k of [-1,1])sash(b,k*4.115,lower,front,1.667,1.962,true);
      door(b,0,front,iron,true);
      porch(3.027,2.029,3.059,2);
      gable(b,0,y+3.296,landing+.17,3.338,1.176,2.17);
      break;
  }
  const rise=y-grade(0,landing+2.324);
  const n=Math.max(2,Math.ceil(rise/.164));
  b.steps(0,y,landing-.033,stepW,n,rise/n,.331,landing-front-.033);
  for(let i=0;i<n;i++)box(0,y-.925-i*rise/n,landing+.132+i*.331,stepW,1.856,.337,i%2?stone:'#c9bca8');
  if(landing===front+.414)box(0,y-.644,front+.231,stepW,1.292,.478,stone);
  // Keep lettering attached to the porch fascia or entry lintel.
  const upperSign=['ΣΧ','ΔΚΕ','ΖΨ','ΒΘΠ','ΚΣ'].includes(letters);
  const noPorch=letters==='ΦΓΔ';
  const signY=noPorch?y+2.933:upperSign?eave:
    y+({'ΣΝ':6.913,'ΣΑΕ':3.748,'ΑΕΠ':3.917,'ΠΚΑ':3.543,'ΦΜ':3.059,'ΧΩ':3.52}[letters]||3.635);
  const signZ=noPorch?front+.399:landing+(letters==='ΠΚΑ'?.244:.153);
  // The shared sign canvas spans 1024×96 regardless of how many letters it holds.
  sign(letters,0,signY,signZ,5.376,.504,blue);
  return b.finish();
}
