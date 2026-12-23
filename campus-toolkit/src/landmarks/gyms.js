// Front elevations face local +Z. The first two survey points define each
// entrance line, so the steps follow the ground at the doors, not the rear wall.
const brick = '#9f5944', base = '#804836', limestone = '#d0bfaa', ivory = '#f4eadd';
const slate = '#59626b', iron = '#343534', glass = '#32495c', dark = '#223340';

function facade({ THREE, building, heightAt, material, mergeGeometries, paint }, edge) {
  const [a,b] = building.rings[0].slice(edge,edge+2);
  const x0 = (a[0]+b[0])/2, z0 = (a[1]+b[1])/2;
  const parts = [], group = new THREE.Group();
  group.rotation.y = Math.atan2(b[1]-a[1],a[0]-b[0]);
  group.position.set(x0,heightAt(x0,z0),z0);
  function add(g,x,y,z,color) {
    parts.push(paint((g.index ? g.toNonIndexed() : g).deleteAttribute('uv').translate(x,y,z),color));
  }
  function box(x,y,z,w,h,d,color,tilt=0,pitch=0) {
    add(new THREE.BoxGeometry(w,h,d).rotateZ(tilt).rotateX(pitch),x,y,z,color);
  }
  function sign(text,x,y,z,w,h) {
    const c = document.createElement('canvas');
    c.width = 1536; c.height = Math.round(c.width*h/w);
    const pen = c.getContext('2d');
    pen.fillStyle = '#fff';
    pen.textAlign = 'center'; pen.textBaseline = 'middle';
    pen.font = 'bold '+Math.floor(.87*c.height)+'px Georgia,serif';
    pen.fillText(text.split('').join(' '),c.width/2,c.height*.54,c.width*.98);
    const map = new THREE.CanvasTexture(c);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(w,h),
      new THREE.MeshBasicMaterial({alphaMap: map, color: '#645447', transparent:true, depthWrite:false}));
    label.position.set(x,y,z);
    label.userData.noShadow = true;
    group.add(label);
  }
  function gable(x,y,z,w,rise,depth,color,trim) {
    const path = new THREE.Shape();
    path.moveTo(-w/2,0); path.lineTo(w/2,0); path.lineTo(0,rise); path.closePath();
    add(new THREE.ExtrudeGeometry(path,{depth,bevelEnabled:false}),x,y,z-depth,color);
    const angle = Math.atan2(rise,w/2), length = Math.hypot(w/2,rise);
    for (const side of [-1,1]) {
      box(x+side*w/4,y+rise/2,z-depth/2,length+.28,.15,depth+.48,slate,-side*angle);
      box(x+side*w/4,y+rise/2-.09,z+.19,length+.18,.19,.18,trim,-side*angle);
    }
  }
  function sash(x,y,z,w,h,nx,ny,trim=ivory) {
    box(x,y,z+.045,w+.18,h+.2,.19,trim);
    box(x,y,z+.16,w,h,.07,glass);
    box(x,y-h/2-.13,z+.15,w+.39,.14,.39,limestone);
    for (let j=1;j<nx;j++) box(x+w*(j/nx-.5),y,z+.21,.042,h,.045,trim);
    for (let j=1;j<ny;j++) box(x,y+h*(j/ny-.5),z+.22,w,j===ny/2?.075:.036,.047,trim);
  }
  function doors(x,y,z,panes) {
    box(x,y+1.26,z,2.2,2.56,.17,ivory);
    for (const side of [-1,1]) {
      const u = x+side*.51;
      box(u,y+1.26,z+.08,.98,2.46,.085,limestone);
      box(u,y+1.26,z+.125,.95,2.42,.06,ivory);
      const h = panes ? 2.02 : 1.31, v = y+2.32-h/2;
      box(u,v,z+.16,.78,h,.05,dark);
      if (panes) {
        box(u,v,z+.192,.039,h,.04,ivory);
        for (let j=-2;j<=2;j++) box(u,v+j*h/6,z+.2,.78,.043,.03,ivory);
      }
      box(x+side*.13,y+1.05,z+.24,.043,.37,.065,iron);
    }
  }
  function sideBays(x,z,count,step,y,h) {
    const s = Math.sign(x);
    for (let j=0;j<count;j++) {
      const v = z-j*step;
      box(x,y,v,.34,h+.38,step*.69,limestone);
      box(x+s*.15,y,v,.12,h,step*.62,glass);
      for (const k of [-1,0,1]) box(x+s*.22,y,v+k*step*.155,.065,h,.062,limestone);
      box(x+s*.23,y,v,.08,.09,step*.62,limestone);
      box(x+s*.14,y-2,v-step*.49,.56,h+7,.78,brick);
    }
  }
  function finish() {
    group.add(new THREE.Mesh(mergeGeometries(parts),material));
    return group;
  }
  return { add, box, gable, sash, doors, sign, sideBays, finish };
}

// South Road. https://www.tarheeltimes.com/photos/unc_basketball_photos/photos/Woollen_Gym_Exterior.jpg
// https://commons.wikimedia.org/wiki/File:Woollen_Gymnasium.jpg
export function woollen(ctx) {
  const { THREE } = ctx;
  const { add,box,gable,sash,doors,sign,sideBays,finish } = facade(ctx,6);
  box(-2.95,3.75,-56.2,48.55,21.5,76.35,brick);
  box(-2.95,14.52,-56.2,49.13,.47,76.9,limestone);
  gable(-2.95,14.72,-18,49,3.86,76.6,brick,slate);
  for (const x of [-27.225,21.325]) sideBays(x,-23,12,6.15,10,5.6);
  for (let j=-4;j<=4;j++) {
    box(-2.95+5*j,8.5,-94.42,3.32,6,.18,limestone);
    box(-2.95+5*j,8.5,-94.54,3.02,5.7,.15,glass);
  }
  // Low wings and the projecting center with a limestone inscription band.
  box(-1.25,3.25,-10.08,54.7,13.5,16.55,brick);
  box(-1.25,-1.14,-10.08,54.88,5,16.65,base);
  box(-1.25,1.44,-10.08,55,.18,16.98,limestone);
  box(-1.25,9.98,-10.08,55.6,.33,17.25,ivory);
  box(-1.25,11.45,-5.84,55.5,.24,9.4,slate,0,.302);
  box(-1.25,11.45,-14.26,55.5,.24,9.4,slate,0,-.302);
  for (const s of [-1,1]) {
    for (let i=0;i<5;i++) for (const y of [3.55,7.73]) sash(s*(10.6+i*3.27),y,-1.8,1.25,2.14,3,4);
    gable(s*21.95,10.17,-1.72,8.55,1.9,8.1,brick,limestone);
  }
  box(0,4.4,-1.55,16.55,12.8,3.1,brick);
  box(0,10.52,-1.5,16.75,1.08,3.28,limestone);
  for (const y of [10,11.05,11.38]) box(0,y,-1.54,16.96,.145,3.56,ivory);
  sign('WOOLLEN GYMNASIUM',0,10.54,.178,13.5,.84);
  gable(0,11.43,.12,17.25,3.12,10,brick,ivory);
  for (let i=-30;i<=30;i++) box(i*.273,11.22,.15,.134,.2,.2,limestone);
  add(new THREE.CircleGeometry(.52,24),0,12.69,.18,glass);
  add(new THREE.TorusGeometry(.55,.073,5,24),0,12.69,.22,ivory);
  for (const k of [-1,0,1]) {
    box(0,12.69+k*.23,.24,.98,.035,.04,ivory);
    box(k*.23,12.69,.24,.035,.98,.04,ivory);
  }
  // White divided-light doors, miniature pediments and three arched fanlights.
  for (const x of [-5.13,0,5.13]) {
    box(x,4.14,.042,3.42,5.49,.16,limestone);
    doors(x,1.46,.14,true);
    sash(x,4.39,.137,2,.44,6,1);
    for (const s of [-1,1]) {
      box(x+s*1.29,3.24,.22,.32,3.57,.39,ivory);
      box(x+s*1.29,4.95,.24,.46,.24,.47,limestone);
    }
    box(x,5.16,.28,3.23,.2,.66,ivory);
    gable(x,5.27,.49,3.04,.61,.36,limestone,ivory);
    add(new THREE.CircleGeometry(1.51,24,0,Math.PI),x,6.96,.123,glass);
    add(new THREE.TorusGeometry(1.603,.146,6,22,Math.PI),x,6.96,.16,limestone);
    box(x,6.74,.13,2.99,.46,.11,glass);
    box(x,6.47,.19,3.36,.16,.29,ivory);
    for (let i=-3;i<=3;i++) {
      const dx = i*.378, h = Math.sqrt(1.51**2-dx*dx)+.43;
      box(x+dx,6.53+h/2,.207,Math.abs(i)===2?.116:.04,h,.062,ivory);
    }
    for (let j=0;j<4;j++) box(x,6.96+j*.382,.205,2*Math.sqrt(1.51**2-(j*.382)**2),.04,.056,ivory);
  }
  for (const s of [-1,1]) {
    box(s*2.57,5.23,.14,.25,.52,.29,iron);
    box(s*2.57,5.23,.26,.18,.34,.13,'#fce7aa');
    box(s*8.63,.32,1.43,.7,2.26,4.1,limestone);
    box(s*8.63,1.48,1.43,.79,.15,4.18,ivory);
  }
  box(0,.38,.88,16.69,2.16,1.8,limestone);
  for (let j=0;j<8;j++) box(0,.12-j*.16,1.96+j*.34,16.7+j*.13,2.38,.35,j%2?limestone:'#dbd3c9');
  for (const x of [-7.47,-2.58,2.58,7.47]) {
    box(x,1.68,3.06,.054,.056,3.18,iron,0,.44);
    for (let j=0;j<3;j++) box(x,1.86-j*.63,1.68+j*1.35,.055,1.07,.055,iron);
  }
  return finish();
}

// The recreation entrance on the plaza is distinct from the dining hall.
// https://calendar.unc.edu/rams_head_recreation_center
// https://ayerssaintgross.com/work/project/unc-chapel-hill-rams-head-center/
export function rams(ctx) {
  const { add,box,gable,sash,doors,sign,sideBays,finish } = facade(ctx,0);
  box(-2.2,5,-32.95,55.5,18.5,31.65,brick);
  box(-2.2,14.15,-32.95,56,.4,32,limestone);
  gable(-2.2,14.37,-16.98,56,3.17,32,brick,slate);
  for (const x of [-29.95,25.55]) sideBays(x,-20,6,5.15,9.51,5.5);
  for (let j=-4;j<=4;j++) {
    box(-2.2+j*5.74,9.8,-48.8,4.57,5.55,.29,limestone);
    box(-2.2+j*5.74,9.8,-49,4.21,5.24,.17,glass);
    box(-2.2+j*5.74,9.8,-49.11,.11,5.24,.14,ivory);
  }
  box(0,2.56,-9.16,51.06,11.4,16.14,brick);
  box(0,.82,-9.12,51.32,.31,16.39,limestone);
  box(0,8.12,-9.1,51.64,.34,16.79,limestone);
  box(0,9.29,-4.85,51.83,.19,8.62,slate,0,.24);
  for (let j=-34;j<=34;j++) box(j*.74,9.41,-4.85,.046,.064,8.62,'#434b55',0,.24);
  // The east gable and recessed window bays face Chase and the Morrison walk.
  // https://www.notchdesign.us/unc-chase-dining-hall-addition
  const {THREE}=ctx;
  const end=new THREE.Shape();
  end.moveTo(-8.13,0);end.lineTo(8.13,0);end.lineTo(0,2.13);end.closePath();
  const cap=new THREE.ExtrudeGeometry(end,{depth:51.06,bevelEnabled:false}).rotateY(-Math.PI/2);
  add(cap,25.53,8.22,-9.08,brick);
  box(0,9.29,-13.31,51.83,.19,8.62,slate,0,-.24);
  for(const sign of [-1,1])box(-25.68,9.25,-9.08+sign*4.15,.19,.16,8.62,limestone,0,.24*sign);
  const bay=(v,y,w,h,n)=>{
    box(-25.62,y,v,.2,h+.23,w+.25,limestone);
    box(-25.73,y,v,.063,h,w,glass);
    for(let j=0;j<=n;j++)box(-25.86,y,v+(j/n-.5)*w,.236,h+.06,.106,ivory);
    for(const k of [-1,1])box(-25.87,y+k*(h/2+.066),v,.281,.14,w+.32,limestone);
    if(h>1)box(-25.79,y+h*.177,v,.074,.071,w,ivory);
  };
  bay(-9.08,7.4,10.82,.61,8);
  for(const side of [-1,1]){
    for(const [z,w,n] of [[5.94,1.02,1],[2.36,4.13,3]]){
      const v=-9.08+side*z;
      bay(v,2.19,w,2.37,n);
      bay(v,5.34,w,2.43,n);
      box(-25.73,3.754,v,.332,.77,w+.25,limestone);
    }
  }
  for (const s of [-1,1]) {
    for (let j=0;j<5;j++) {
      const u = s*(5.57+j*4.35);
      for (const dx of [-.71,.71]) {
        sash(u+dx,5.87,-1.09,1.22,2.03,3,3,limestone);
        sash(u+dx,2.38,-1.09,1.22,1.69,2,2,limestone);
      }
      box(u+s*2.1,4.43,-1.05,.42,7.13,.34,base);
    }
  }
  box(0,2.89,-1.01,7.58,12.37,2.02,brick);
  box(0,8.95,-1.02,7.67,.3,2.22,brick);
  gable(0,9.09,.08,7.66,1.86,10.4,brick,limestone);
  box(0,4.12,.07,4.57,7.83,.25,limestone);
  for (const x of [-1.1,1.1]) {
    doors(x,.21,.25,false);
    sash(x,5.61,.2,1.79,2.16,4,3);
  }
  box(0,3.01,.21,4.67,.17,.38,ivory);
  box(0,7.96,.19,4.73,.12,.36,ivory);
  box(0,-.42,.58,5.1,1.26,1.39,limestone);
  box(0,-.55,1.53,5.39,1.2,.53,limestone);
  sign('RAMS HEAD',0,7.28,.227,4.21,.54);
  // Dark inverted-U cycle stands at the edges of the entry, clear of the doors.
  for (const s of [-1,1]) for (let i=0;i<4;i++) {
    const x = s*(5.39+i*.96);
    for (const z of [.45,1.58]) box(x,.23,z,.062,1.93,.062,iron);
    box(x,1.21,1.01,.066,.066,1.21,iron);
  }
  return finish();
}
