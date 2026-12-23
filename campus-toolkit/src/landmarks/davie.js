import * as T from 'three';
import { site } from './athleticsKit.js';

// Two generations of Davie. The main origin is the midpoint of the Cameron
// Avenue edge. The annex uses the midpoint of its west elevation. See Davie.md.
export const davieLandmarks={ w30756092:davie, w30756093:annex };

const concrete='#d9d4c9', shade='#a0988b', edge='#efebdf', stone='#c9bba7';
const buff='#bc9278', base='#9d7962', sill='#e5e0d8', metal='#66665f';
const glass='#374451', iron='#2b3034', brick='#9f5644', blue='#6497c2';
const plane=(f,x,y,z,w,h,tint)=>f.add(new T.PlaneGeometry(w,h),x,y,z,tint);

function davie(ctx) {
  const ring=ctx.building.rings[0], [x,z]=ring[0], [a,b]=ring[3];
  const len=Math.hypot(a-x,b-z), depth=Math.hypot(ring[1][0]-x,ring[1][1]-z);
  const model=site(ctx,(x+a)/2,(z+b)/2,Math.atan2(z-b,a-x));
  const {face,box,sign,add,grade,finish}=model;
  const door=7.31, level=grade(13,2.9)+.67;
  const foot=Math.min(...ring.map(p=>ctx.heightAt(...p)))-ctx.heightAt((x+a)/2,(z+b)/2)-1.1;
  const floor=4.465, roof=level+13.432;

  // The first floor steps back from all four elevations. Above the brick
  // knee walls the upper glass continues around the corners.
  box(0,(foot+level+3.213)/2,-depth/2,len-4.3,level+3.213-foot,depth-4.3,base);
  box(0,level+3.589,-depth/2,len,.819,depth,concrete);
  box(0,level+3.185,-depth/2,len-.027,.044,depth-.027,'#beb3a4');
  for(let j=0;j<2;j++) {
    const y=level+4+j*floor;
    box(0,y+2.044,-depth/2,len-.23,4.099,depth-.23,buff);
    box(0,y+1.325,-depth/2,len-.108,.091,depth-.108,stone);
    box(0,y+2.293,-depth/2,len-.092,1.838,depth-.092,glass);
    box(0,y+3.567,-depth/2,len-.092,.817,depth-.092,'#59636c');
    box(0,y+4.221,-depth/2,len+.056,.452,depth+.056,concrete);
    box(0,y+.037,-depth/2,len+.089,.079,depth+.089,shade);
  }
  box(0,roof-.191,-depth/2,len+.114,.752,depth+.114,concrete);
  box(0,roof+.216,-depth/2,len+.229,.114,depth+.229,edge);
  box(0,roof+.301,-depth/2,len-.485,.105,depth-.485,'#969893');

  function elevation(f,width,count,front=false) {
    const bay=width/count;
    // The extra fin at each structural joint is visible above the main doors.
    for(let j=0;j<2;j++) {
      const y=level+4+j*floor;
      for(let i=0;i<count;i++) {
        const u=(i+.5-count/2)*bay;
        const corner=i===0||i===count-1;
        const tint=['#37414c','#303a42','#526271','#3e515d','#565e63'][(i*3+j)%5];
        plane(f,u,y+2.253,-.017,bay-.087,1.696,tint);
        if(corner)continue;
        plane(f,u,y+3.631,-.016,bay-.156,.702,'#646866');
        plane(f,u,y+3.154,.044,bay,.23,'#353c3a');
        plane(f,u,y+1.377,.033,bay,.071,edge);
        f.box(u,y+3.201,.153,bay-.068,.125,.502,shade);
        if((i*3+j)%7===3||(i+j)%9===6) {
          const h=(i%4+1)*.372;
          plane(f,u,y+3.078-h/2,.012,bay-.243,h,'#a79f93');
          for(let k=0;k<5;k++)plane(f,u,y+3.057-h*(k+.5)/5,.032,bay-.251,.022,'#807d78');
        }
      }
      for(let i=1;i<count;i++) {
        const u=(i-count/2)*bay;
        const joint=i%5===3;
        f.box(u,y+2.05,.215,joint?.24:.158,4.069,.58,concrete);
        plane(f,u+.033,y+2.05,.523,joint?.118:.084,4.031,'#c1baab');
        if(joint)plane(f,u,y+2.054,.542,.049,4.071,'#787a74');
        plane(f,u,y+4.272,.069,.111,.38,'#b5afa2');
      }
    }
    // Shaded clerestory under the cantilever and columns on the inner line.
    const span=width-4.3, n=Math.round(span/1.38);
    f.box(0,level+2.744,-2.125,span,.89,.145,'#41403a');
    for(let j=0;j<n;j++) {
      const x=((j+.5)/n-.5)*span;
      plane(f,x,level+2.741,-2.037,span/n-.067,.729,j%4?'#434645':'#666861');
      plane(f,x-span/n*.5,level+2.738,-2.003,.043,.843,stone);
    }
    const bays=front?9:Math.round(span/7.33);
    for(let j=0;j<=bays;j++) {
      const u=(j/bays-.5)*(span-.456);
      f.box(u,(foot+level+3.144)/2,-2.087,.455,level+3.205-foot,.413,'#baaf9c');
    }
    for(let j=0;j<n;j+=3) {
      const u=((j+.5)/n-.5)*span;
      f.add(new T.CylinderGeometry(.184,.147,.085,8),u,level+3.125,-.78,metal);
      plane(f,u,level+3.604,.016,.042,.784,'#a3a19a');
    }
  }
  elevation(model,len,46,true);
  elevation(face(0,-depth,Math.PI),len,46);
  for(const k of [-1,1])elevation(face(k*len/2,-depth/2,k*Math.PI/2),depth,17);

  // Entrance from Cameron. A fixed picture window divides two door pairs.
  box(door,level+1.535,-1.953,7.313,3.138,.197,'#372e24');
  plane(model,door,level+1.669,-1.838,3.19,2.965,'#463e33');
  for(let j=0;j<7;j++)plane(model,door-.256,level+1.21+j*.157,-1.814,2.19,.048,'#716155');
  for(let j=-2;j<=2;j++)plane(model,door+j*1.426,level+2.838,-1.794,.391,.072,'#f9e4ac');
  box(door,level+.802,-1.77,3.169,.159,.104,sill);
  box(door,level+.089,-1.77,3.23,.093,.137,metal);
  for(const k of [-1,1]) {
    const center=door+k*2.564;
    box(center,level+1.17,-1.766,2.021,2.388,.134,sill);
    for(const d of [-1,1]) {
      const dx=center+d*.493;
      for(const y of [.571,1.692])plane(model,dx,level+y,-1.674,.797,.963,k===d?'#354044':'#4c4940');
      box(center+d*.079,level+1.08,-1.649,.042,.376,.109,metal);
      plane(model,center+d*.078,level+1.12,-1.588,.018,.069,iron);
    }
    box(door+k*3.832,level+1.54,-1.944,.518,3.206,.454,stone);
    box(center,level+.047,-1.091,2.378,.041,1.173,iron);
  }
  sign('DAVIE HALL',door,level+3.594,.05,1.525,.207,iron);
  box(door+3.846,level+1.716,-1.671,.539,.491,.058,'#16212a');
  sign('Psychology',door+3.846,level+1.795,-1.627,.462,.083,edge);
  sign('Neuroscience',door+3.846,level+1.626,-1.627,.48,.069,edge);
  box(door-4.897,level+1.694,-2.021,.726,.493,.281,'#624d3b');
  for(let j=0;j<5;j++)plane(model,door-4.897,level+1.804-j*.066,-1.865,.536,.016,'#cfb48b');
  // Terrace, staggered brick steps, retaining walls and steel cycle loops.
  box(10.99,(foot+level)/2,-.982,44.824,level-foot,2.593,brick);
  for(let j=0;j<5;j++) {
    const y=level-.126*j, z=.495+.35*j;
    box(door,(foot+y)/2,z,12.016,y-foot,.352,j%2?'#915645':brick);
    box(door,y-.023,z+.173,12.021,.057,.062,'#cc826c');
    for(let k=-40;k<=40;k++)plane(model,door+.147*k,y-.049,z+.211,.01,.084,stone);
  }
  for(const [x,w] of [[-4.128,10.64],[22.714,18.749]]) {
    box(x,(foot+level+.389)/2,.473,w,level+.389-foot,.43,base);
    box(x,level+.589,.473,w+.051,.196,.584,shade);
    for(let k=-w/2+.36;k<w/2;k+=1.54)box(x+k,level+.427,.473,.131,.136,.364,stone);
  }
  for(let j=0;j<8;j++) {
    const x=-8.25+j*.908;
    add(new T.TorusGeometry(.319,.036,5,10,Math.PI).rotateY(Math.PI/2),x,level+.46,-.673,iron);
    for(const k of [-1,1]) box(x,level+.246,-.673+k*.319,.071,.599,.069,iron);
  }
  box(14.877,level+1.38,.227,.059,2.874,.059,iron);
  box(15.254,level+2.463,.227,.728,.582,.073,'#1c2834');
  sign('DAVIE',15.254,level+2.56,.284,.479,.127,edge);
  sign('HALL',15.254,level+2.366,.284,.451,.133,edge);
  box(.357,level+.093,1.066,.599,1.243,.479,blue);
  box(.357,level+.434,1.32,.481,.288,.065,iron);
  sign('DTH',.357,level+.127,1.326,.377,.133,edge);
  // Parapet and mechanical well seen from above.
  for(const k of [-1,1]) {
    box(0,roof+.393,-depth/2+k*(depth/2-.18),len,.411,.278,stone);
    box(k*(len/2-.196),roof+.393,-depth/2,.291,.411,depth,stone);
  }
  box(7.414,roof+1.388,-21.728,8.314,2.148,6.878,concrete);
  for(let k=0;k<5;k++)box(3.954+k*1.659,roof+2.493,-21.728,1.246,.178,6.654,metal);
  return finish();
}

function annex(ctx) {
  const [[x,z],[a,b],[u,v]]=ctx.building.rings[0];
  const w=Math.hypot(x-a,z-b), d=Math.hypot(u-a,v-b);
  const model=site(ctx,(x+a)/2,(z+b)/2,Math.atan2(b-z,x-a));
  const {box,face,grade,add,finish}=model;
  const foot=Math.min(grade(-w/2,-d),grade(-w/2,0),grade(w/2,-d),grade(w/2,0))-1;
  const wall='#bd9169', eave=12.531;
  box(0,(foot+eave)/2,-d/2,w,eave-foot,d,wall);
  for(const [height,span,h,tint] of [[.413,.199,.193,stone],[4.364,.354,.352,wall],
    [4.606,.517,.143,stone],[11.929,.281,.25,wall],[12.276,.561,.31,concrete],[12.501,.769,.21,sill]]) {
    box(0,height,-d/2,w+span,h,d+span,tint);
  }

  // Seven bays on the surviving west facade, paired sashes behind pilasters.
  function historic(f,span,n,west=false,north=false) {
    const step=span/n;
    for(let j=0;j<=n;j++) {
      const x=(j-n/2)*(span-.502)/n;
      f.box(x,8.294,.098,.489,7.323,.21,wall);
      for(const y of [4.864,11.762])f.box(x,y,.16,.625,.245,.275,stone);
      if(!j||j===n)for(let k=0;k<10;k++)f.box(x,.422+.386*k,.107,.676,.32,.227,'#ae835d');
    }
    for(let j=0;j<n;j++) {
      const x=(j-(n-1)/2)*step;
      for(const y of [2.33,5.854,9.926]) {
        if((west&&y===2.33||north&&y>3)&&j===(n-1)/2) {
          f.box(x,y-.323,.086,1.835,2.807,.221,stone);
          f.box(x,y-.426,.243,1.39,2.465,.14,'#5d4236');
          plane(f,x,y+.017,.351,1.159,1.219,glass);
          if(west) {
            for(const k of [-1,1]) {
              f.add(new T.BoxGeometry(1.287,.16,.349).rotateZ(-k*.427),x+k*.544,y+1.486,.252,stone);
              f.box(x+k*.921,y-.344,.263,.248,2.942,.272,concrete);
            }
            f.box(x,y+1.15,.219,2.371,.24,.469,edge);
            for(let k=0;k<4;k++)f.box(x,foot/2+.263-k*.087,.451+k*.325,2.932,.526-foot-k*.174,.693,stone);
          }
        } else {
          f.box(x,y,.058,2.051,2.197,.124,edge);
          for(const k of [-1,1])plane(f,x+k*.486,y,.146,.876,2.069,glass);
          plane(f,x,y,.17,2.068,.093,edge);
          f.box(x,y-1.099,.125,2.197,.131,.253,stone);
        }
      }
      f.add(new T.CircleGeometry(1.107,10,0,Math.PI).scale(1,.608,1),x,7.007,.095,'#976d52');
      for(let k=0;k<9;k++) {
        const angle=(k+.5)*Math.PI/9;
        f.add(new T.BoxGeometry(.357,.255,.154).rotateZ(angle-Math.PI/2),
          x+1.126*Math.cos(angle),7.057+.759*Math.sin(angle),.164,k===4?stone:wall);
      }
    }
    for(let x=-span/2+.166;x<span/2;x+=.331)f.box(x,12.091,.197,.17,.147,.214,wall);
  }
  historic(model,w,7,true);
  historic(face(0,-d,Math.PI),w,7);
  const north=face(-w/2,-d/2,-Math.PI/2);
  historic(north,d,3,false,true);
  historic(face(w/2,-d/2,Math.PI/2),d,3);

  // North fire stair, with return landings on two floors.
  north.box(-3.804,4.392,1.179,4.979,.128,1.279,iron);
  north.box(-3.804,5.348,1.806,4.979,.072,.073,iron);
  for(let k=0;k<14;k++)north.box(-1.571-.35*k,4.857,1.808,.043,.961,.043,iron);
  north.box(-6.198,(4.392+foot)/2,1.688,.107,4.392-foot,.107,iron);
  for(let j=0;j<2;j++) {
    const y=4.392+j*4.066, rise=y-(j?4.392:grade(-w/2-2,-d/2-4.62));
    north.box(0,y,.911,3.162,.144,1.974,iron);
    for(let s=-1;s<=1;s+=2) {
      if(j===1)north.box(1.408*s,(foot+y)/2,1.691,.107,y-foot,.107,iron);
      north.box(1.408*s,y+.957,.916,.074,.087,1.716,iron);
    }
    north.box(0,y+.974,1.808,3.109,.093,.069,iron);
    for(let k=0;k<20;k++) {
      const x=-1.438-k*.228, h=y-k*rise/20;
      north.box(x,h,1.221,.247,.089,1.016,metal);
      north.box(x,h+.464,1.726,.047,.988,.039,iron);
    }
    north.add(new T.BoxGeometry(Math.hypot(4.567,rise),.079,.079).rotateZ(Math.atan2(rise,4.567)),
      -3.693,y+.987-rise/2,1.731,iron);
  }
  // The connecting passage is overhead, leaving the grade between wings clear.
  box(w/2+1.624,7.393,-d/2,3.424,6.347,4.736,wall);
  for(const k of [-1,1])for(const y of [5.997,9.068])box(w/2+1.614,y,-d/2+k*2.398,2.413,1.846,.11,glass);

  // Standing-seam hipped roof with the ridge along the long axis.
  const half=(w-d)/2, top=eave+3.496, tint='#46515d';
  const roof=new T.BufferGeometry();
  roof.setAttribute('position',new T.Float32BufferAttribute([
    -w/2-.388,eave,.387,w/2+.388,eave,.387,w/2+.388,eave,-d-.387,-w/2-.388,eave,-d-.387,
    -half,top,-d/2,half,top,-d/2],3));
  roof.setIndex([0,1,4,1,5,4,1,2,5,2,3,5,3,4,5,3,0,4]);
  roof.computeVertexNormals();
  add(roof,0,0,0,tint);
  box(0,top,-d/2,half*2+.146,.136,.158,metal);
  for(let x=-half;x<=half;x+=.519)for(const k of [-1,1]) {
    box(x,eave+1.773,-d/2+k*(d/4+.188),.039,.076,Math.hypot(d/2+.38,3.49),tint,k*Math.atan2(3.49,d/2+.38));
  }
  return finish();
}
