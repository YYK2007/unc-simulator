import {dial,westPortico,eastWing,readers} from '../moreheadGrounds.js';
// Local axes follow the long edges of the two mapped footprints. A façade faces +Z.
const stone = '#f0dfc1', trim = '#fff6df', brick = '#ad5643', dark = '#293745';
const slate = '#556575', copper = '#81afaa', brass = '#d8a14e', pi = Math.PI;

export function model({ THREE, building, paint, mergeGeometries, material }, angle) {
  const [x0, z0, x1, z1] = building.box, cx = (x0+x1)/2, cz = (z0+z1)/2;
  const parts = [];
  function add(g, color, x, y, z) {
    parts.push(paint(g.translate(x,y,z), color));
  }
  function box(x,y,z,w,h,d,color,roll=0) {
    add(new THREE.BoxGeometry(w,h,d).rotateZ(roll), color,x,y,z);
  }
  function drum(x,y,z,r,h,color,top=r,n=16) {
    add(new THREE.CylinderGeometry(top,r,h,n), color,x,y,z);
  }
  function face(x,z,yaw,build,dy=0) {
    const first = parts.length;
    build();
    for (let i=first; i<parts.length; i++) parts[i].rotateY(yaw).translate(x,dy,z);
  }
  // Raised lettering on each lintel. Paths use pairs of digits on a 4 × 6 grid.
  function inscription(text,x,y,z,size,color) {
    const paths = {
      A:'002640 1333', B:'00063645443303 3342413000', C:'4536160501103041',
      D:'00062645412000', E:'46060040 0333', H:'0006 0343 4046', I:'1030 2026 1636',
      L:'060040', M:'0006234640', N:'00064046', O:'103041453616050110',
      P:'00063645443303', R:'00063645443303 2340', S:'46160504133342413000', T:'0646 2620', U:'060110304146',
      V:'062046', W:'0610233046', Y:'062346 2320', '-':'0333',
    };
    const unit=size/6;
    [...text].forEach((char,i) => {
      if(char===' ') return;
      const left=x+(i-text.length/2)*size+unit;
      for(const path of paths[char].split(' ')) {
        for(let j=2;j<path.length;j+=2) {
          const dx=path[j]-path[j-2], dy=path[j+1]-path[j-1];
          const strip = new THREE.PlaneGeometry(unit*(Math.hypot(dx,dy)+0.38),unit*0.56);
          add(strip.rotateZ(Math.atan2(dy,dx)),color,left+(path[j]-dx/2)*unit,y+(path[j+1]-dy/2-3)*unit,z);
        }
      }
    });
  }
  function finish() {
    const geo = mergeGeometries(parts.map(g => (g.index ? g.toNonIndexed() : g).deleteAttribute('uv')));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo,material);
    mesh.rotation.y = angle;
    mesh.position.set(cx,building.base,cz);
    return mesh;
  }
  return {add,box,drum,face,inscription,finish};
}

export function planetarium(ctx) {
  const T = ctx.THREE, angle = 0.439;
  const {add,box,drum,face,inscription,finish} = model(ctx,angle);
  function block(x,z,w,d,h) {
    box(x,-0.75,z,w+0.16,3.9,d+0.16,stone);
    box(x,h/2+0.55,z,w,h-1.1,d,brick);
    box(x,h-0.63,z,w+0.25,0.86,d+0.25,stone);
    box(x,h-0.1,z,w+0.58,0.24,d+0.58,trim);
    box(x,h+0.1,z,w+0.65,0.17,d+0.65,slate);
  }
  function window(x) {
    for (const [y,h] of [[4.24,3.8],[8.94,2.25]]) {
      box(x,y,0.045,1.64,h+0.24,0.16,trim);
      box(x,y,0.14,1.4,h,0.06,'#385167');
      box(x,y,0.19,0.07,h,0.05,stone);
      for (const dy of (h>3 ? [-1,0,1] : [-0.4,0.4])) box(x,y+dy,0.2,1.42,0.065,0.06,stone);
      box(x,y-h/2-0.12,0.11,1.88,0.14,0.36,stone);
    }
  }
  function door(y) {
    box(0,y+1.85,0.12,3.12,3.85,0.42,stone);
    box(0,y+1.42,0.37,2.5,2.9,0.14,dark);
    for (const x of [-0.59,0.59]) {
      box(x,y+1.82,0.45,0.94,1.66,0.04,'#597583');
      box(x/3,y+1.1,0.51,0.09,0.44,0.08,brass);
    }
    box(0,y+3.76,0.21,3.55,0.25,0.58,trim);
  }
  // The two cross wings flank the central Franklin Street façade.
  block(-3,1,23.5,23.5,12.4);
  block(0,0.92,40,14.8,11.76);
  block(-26.2,0.7,15,41.7,12.12);
  block(26,1,14.3,45.8,12.06);
  block(-36,0.66,7,15.65,12.37);
  block(39.7,1.1,13.35,14.9,12.17);
  for (const x of [-26.2,26]) {
    const east = x>0;
    for (const side of [-1,1]) {
      face(x,east ? 1+side*22.9 : 0.7+side*20.85,side>0 ? 0 : pi, () => {
        for (let i=-2;i<=2;i++) window(i*2.72);
      });
      for (const z of [-1,1]) {
        face(x+side*(east?7.15:7.5),0.8+z*(east?15.2:14.5),side*pi/2, () => {
          for (const a of [-4,0,4]) window(a);
        });
      }
      face(east ? 39.7 : -36,east ? 1.1+side*7.45 : 0.66+side*7.825,side>0 ? 0 : pi, () => {
        for (const a of (east ? [-4,0,4] : [-1.6,1.6])) window(a);
      });
    }
  }
  face(-3,12.75,0,() => { for(let i=-3;i<=3;i++) window(i*3.21); });
  face(-3,-10.75,pi,() => {
    box(0,8.25,0.11,16.2,1.25,0.27,stone);
    inscription('MOREHEAD PLANETARIUM',0,8.25,0.29,0.62,'#815c43');
    box(0,3.5,1.3,23.8,0.25,2.9,slate);
    box(0,3.32,1.43,23.81,.13,2.64,stone);
    for(let i=-3;i<=3;i++) box(3.8*i,1.55,2.52,0.22,3.76,0.22,trim);
    for(let i=-5;i<=5;i++){
      box(1.83*i,1.73,.09,1.77,2.91,.19,dark);
      for(const dx of [-.413,.413])box(1.83*i+dx,1.79,.19,.752,2.42,.038,'#4e6876');
      box(1.83*i,2.64,.22,1.79,.076,.06,stone);
    }
  });
  // Distinct foundation entrance at the eastern tip, below the observatory.
  face(46.375,1.1,pi/2,() => {
    for (const x of [-5.6,-3,3,5.6]) window(x);
    const landing=ctx.heightAt(...eastWing.world(0,5.82))+2.12-ctx.building.base;
    door(landing);
    box(0,5.9,0.12,3.8,0.95,0.2,brass);
    box(0,5.9,0.26,3.65,0.84,0.11,dark);
    inscription('MOREHEAD-CAIN',0,5.9,0.34,0.25,stone);
    box(0,landing-.4,.225,4.5,.8,.45,stone);
    for(let i=0;i<14;i++)
      box(0,landing-i*.15-.324,.43+(i+.5)*.385,4.5,.648,.386,stone);
  });
  // McCorkle Place portico, six columns and a deep triangular pediment.
  const west=ctx.heightAt(...westPortico.world(0,12.73))+1.82-ctx.building.base;
  face(-39.5,0.66,-pi/2,() => {
    box(0,-.18,3.72,15.7,3.76,7.56,stone);
    for(let i=0;i<12;i++){
      const y=1.7-i*.15;
      box(0,y-.41,7.5+(i+.5)*5.23/12,15,.82,.437,'#d6d0c5');
      box(0,y-.035,7.54+i*5.23/12,15,.07,.1,'#ebe6de');
    }
    for(const s of [-1,1]){
      box(8.26*s,.63,8.71,1.5,2.28,2.47,stone);
      box(9.98*s,.1,10.45,2.22,1.65,2.51,stone);
      box(11.8*s,-.17,11.48,1.69,1.38,2.05,stone);
    }
    door(1.7);
    add(new T.CircleGeometry(2.14,18,0,pi),dark,0,7.76,0.11);
    add(new T.TorusGeometry(2.14,0.18,5,18,pi),trim,0,7.76,0.12);
    for (let i=1;i<8;i++) box(Math.cos(i*pi/8),7.76+Math.sin(i*pi/8),0.17,2,0.06,0.07,stone,i*pi/8);
    box(0,7.61,0.17,4.7,0.25,0.28,trim);
    face(0,2.45,0,()=>{
      for (let i=0;i<6;i++) {
        const x = (i-2.5)*2.72;
        box(x,1.86,4.08,1.32,0.35,1.32,trim);
        drum(x,6,4.08,0.51,8.05,stone,0.43,12);
        drum(x,10.05,4.08,0.44,0.34,trim,0.68,12);
        box(x,10.32,4.08,1.3,0.26,1.25,trim);
        for(const dx of [-0.44,0.44]) add(new T.CircleGeometry(0.19,10),'#dbbe97',x+dx,10.16,4.72);
      }
      for (let i=-2;i<=2;i++) {
        const h=2.55+Math.abs(i)*0.85;
        box(i*2.72,10.35-h/2,3.84,1.69,h,0.09,i%2 ? '#82a9be':'#365e83');
        add(new T.CircleGeometry(0.55,16),i===0 ? brass:i%2?'#9bd4de':'#d4685a',i*2.72,9.21,3.9);
        box(i*2.72,9.21,3.93,1.53,0.09,0.04,trim,0.48);
        box(i*2.72,10.37-h,3.89,1.7,0.19,0.05,brass);
      }
      box(0,11.12,1.18,15.5,1.42,7.55,stone);
      inscription('MOREHEAD',0,11.12,4.99,0.69,'#866953');
      box(0,11.91,1.13,16,0.27,7.95,trim);
      const gable = new T.Shape();
      gable.moveTo(-8,12); gable.lineTo(8,12); gable.lineTo(0,14.65);
      add(new T.ExtrudeGeometry(gable,{depth:7.62,bevelEnabled:false}),stone,0,0,-2.45);
      for(const s of [-1,1]) box(4*s,13.4,1.305,8.66,0.3,8.14,slate,-s*0.32);
      add(new T.CircleGeometry(0.61,18),'#d0b993',0,13.1,5.2);
    });
  },west-1.7);
  // Broad planetarium cap and smaller ribbed observatory dome.
  for (const [x,z,r,h] of [[-28,0.7,10.8,5.55],[26,1,5.5,5.12]]) {
    drum(x,12.62,z,r+0.25,1.73,brick,r+0.25,32);
    drum(x,13.6,z,r+0.45,0.48,stone,r+0.45,32);
    add(new T.SphereGeometry(1,32,10,0,2*pi,0,pi/2).scale(r,h,r),copper,x,13.83,z);
    for(let i=0;i<10;i++) add(new T.TorusGeometry(1,0.008,4,16,pi).scale(r,h,r).rotateY(i*pi/10),'#598989',x,13.83,z);
  }
  // Morehead sundial, OSM node 543538826. Gnomon points true north.
  const dy=ctx.heightAt(-762.9,446.9)-ctx.building.base;
  const [x0,z0,x1,z1]=ctx.building.box;
  const x=-762.9-(x0+x1)/2,z=446.9-(z0+z1)/2;
  const u=x*Math.cos(angle)-z*Math.sin(angle),v=x*Math.sin(angle)+z*Math.cos(angle);
  face(u,v,-angle,() => {
    drum(0,dy-0.38,0,6.25,1.08,'#b99280',6.25,40);
    drum(0,dy+0.21,0,5.84,0.14,stone,5.84,40);
    for(let i=0;i<24;i++) face(0,0,i*pi/12,()=>box(0,dy+0.3,5,0.105,0.07,1,slate));
    const needle = new T.Shape();
    needle.moveTo(-1,0); needle.lineTo(5.3,4.55); needle.lineTo(1.35,0);
    add(new T.ExtrudeGeometry(needle,{depth:0.29,bevelEnabled:false}).rotateY(pi/2),brass,-0.145,dy+0.26,0);
  });
  face(u,v,.442-angle,()=>{
    for(const [a,b] of readers){
      const base=ctx.heightAt(...dial.world(a,b))-ctx.building.base;
      add(new T.BoxGeometry(.074,2.93,.074).rotateZ(-.088),trim,a+.128,base+2.64,b-.73);
      for(let k=0;k<6;k++)box(a+.032+k*.04,base+1.57+k*.46,b-.73,.088,.144,.09,'#c4412a');
    }
  });
  return finish();
}

export function tower(ctx) {
  const T = ctx.THREE;
  const {add,box,drum,face,finish} = model(ctx,0.45);
  const limestone = '#d9bd92';
  function square(y,w,h,color) { box(0,y,0,w,h,w,color); }
  square(-0.6,12.1,1.65,stone);
  square(0.3,11.85,0.22,trim);
  square(17.65,5.16,34.6,brick);
  square(6.44,11.76,0.74,limestone);
  square(6.91,12.1,0.24,stone);
  square(7.13,11.96,0.21,slate);
  square(34.96,5.49,0.31,stone);
  square(40.17,5.5,0.54,limestone);
  square(40.55,5.7,0.22,trim);
  square(40.84,5.16,0.43,brick);
  // Each face has three open round arches below and a central arch in the bell stage.
  for (let i=0;i<4;i++) face(0,0,i*pi/2,()=>{
    function arch(x,y,z,r,rise,h,depth) {
      const outline = new T.Shape();
      outline.moveTo(-r,0);
      for (let a=0;a<=12;a++) outline.lineTo(-r*Math.cos(pi*a/12),rise+r*Math.sin(pi*a/12));
      outline.lineTo(r,0); outline.lineTo(r,h); outline.lineTo(-r,h);
      add(new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false}),brick,x,y,z-depth);
      add(new T.TorusGeometry(r,0.115,5,12,pi),stone,x,y+rise,z);
      for (const s of [-1,1]) box(x+s*r,y+rise/2,z,0.21,rise,0.24,stone);
    }
    for (const x of [-3.61,0,3.61]) {
      arch(x,0.4,5.7,1.23,3.97,5.75,0.61);
      for (const dx of [-1.5,1.5]) {
        box(x+dx,3.26,5.38,0.57,5.74,0.65,brick);
        add(new T.CircleGeometry(0.22,12),limestone,x+dx,5.71,5.74);
      }
      box(x,8.01,5.59,3.62,0.16,0.29,stone);
      for (let n=-4;n<=4;n++) box(x+0.35*n,7.58,5.59,0.12,0.72,0.15,limestone);
    }
    for (const x of [-5.42,-1.8,1.8,5.42]) {
      box(x,3.27,5.51,0.44,5.74,0.57,limestone);
      box(x,7.66,5.53,0.45,0.9,0.48,stone);
    }
    box(0,1.99,2.64,2.05,3.14,0.19,limestone);
    box(0,1.93,2.79,1.73,2.97,0.15,'#614b40');
    for(const x of [-0.84,0.84]) for(const y of [9.05,14.62,20.2,25.77]) {
      box(x,y,2.61,0.62,1.24,0.15,stone);
      box(x,y,2.72,0.39,1.04,0.09,dark);
      box(x,y,2.79,0.46,0.08,0.09,limestone);
      box(x,y+0.67,2.69,0.78,0.19,0.28,limestone);
    }
    // Ivory dials with individually stroked Roman hour marks and minute ticks.
    const cy=31.39;
    add(new T.CircleGeometry(1.57,48),trim,0,cy,2.64);
    add(new T.TorusGeometry(1.58,0.095,5,48),limestone,0,cy,2.642);
    for (let n=0;n<60;n++) {
      const a=n*pi/30;
      box(1.45*Math.sin(a),cy+1.45*Math.cos(a),2.67,0.064,0.11,0.04,dark,-a);
    }
    ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((label,n) => {
      [...label].forEach((char,j) => {
        const a=n*pi/6+(j-(label.length-1)/2)*0.125;
        for (const s of (char==='I' ? [0] : [-1,1])) {
          const b=a+(char==='V'?s*0.061:0);
          box(1.09*Math.sin(b),cy+1.09*Math.cos(b),2.68,0.049,0.54,0.04,dark,-a+s*0.26);
        }
      });
    });
    for (const [a,l] of [[-2.1,0.84],[2.1,1.29]]) box(Math.sin(a)*l/2,cy+Math.cos(a)*l/2,2.74,0.1,l,0.07,dark,-a);
    add(new T.CircleGeometry(0.15,12),dark,0,cy,2.79);
    arch(0,35.16,2.5,1.05,3.33,4.76,0.46);
    for (const x of [-2.32,-1.28,1.28,2.32]) {
      box(x,37.52,2.34,0.44,4.86,0.52,limestone);
      box(x,39.44,2.31,0.63,0.21,0.75,trim);
    }
    box(0,35.93,2.56,5.22,0.12,0.18,stone);
    for(let j=-9;j<=9;j++) box(0.26*j,35.51,2.56,0.09,0.79,0.16,limestone);
    drum(2.37,41.43,2.37,0.14,0.94,brass,0.04,8);
  });
  drum(0,37.44,0,1.17,1.63,'#655038',0.64);
  drum(0,41.78,0,2.49,1.5,brick);
  drum(0,42.58,0,2.57,0.29,stone);
  for(let n=0;n<12;n++) face(0,0,n*pi/6,()=>{
    drum(0,44.68,2.12,0.19,4.04,limestone,0.16,8);
    box(0,46.64,2.12,0.53,0.32,0.52,trim);
  });
  drum(0,46.98,0,2.49,0.46,stone);
  drum(0,49.57,0,2.73,4.85,slate,0.13,24);
  drum(0,52.16,0,0.17,0.51,brass,0.025,8);
  return finish();
}
