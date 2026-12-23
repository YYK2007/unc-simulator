import { stoneLetters } from './polk.js';

// Outer-ring edge numbers. Gallery pairs meet inside each X-shaped courtyard.
// Photos, ground checks and entrance assumptions are in research/Dorms.md.
const halls={
  w44344714:{name:'HINTON JAMES',entry:9,back:25,galleries:[1,2,14,15],levels:10},
  w44343798:{name:'MORRISON',entry:13,back:27,galleries:[4,5,20,21],levels:10},
  w44344621:{name:'CRAIGE',entry:12,back:1,galleries:[6,7,19,20],levels:6},
  w44343880:{name:'EHRINGHAUS',entry:6,back:16,galleries:[11,12,21,22],levels:6},
  w44344375:{name:'KOURY',entry:17,back:19,tower:3,pergola:7,levels:4},
  w44344547:{name:'HORTON',entry:34,back:16,tower:32,pergola:34,levels:4},
  w44344232:{name:'HARDIN',entry:4,back:20,tower:21,pergola:17,levels:4},
  w44344457:{name:'CRAIGE NORTH',entry:6,back:18,tower:2,pergola:6,levels:4},
  w44342528:{name:'COBB',entry:6,levels:4},
};
export const dormLandmarks=Object.fromEntries(Object.entries(halls).map(([id,h])=>
  [id,ctx=>residence(ctx,h)]));

function residence({THREE:T,building,material,heightAt},hall) {
  const {entry,back,levels,galleries,tower,name}=hall;
  const cobb=name==='COBB', tall=levels===10;
  const ring=building.rings[0];
  const stone='#dbd1bd',white='#f9f5ec',iron='#272f38',glass='#364f65',slate='#5d6067';
  const brick=cobb?'#b76d60':name==='HINTON JAMES'?'#a66a50':galleries?'#ad6048':'#a35747';
  const floor=building.h/levels, eave=building.h;
  const positions=[],normals=[],colors=[],indices=[],color=new T.Color();
  const cube=new T.BoxGeometry(), plane=new T.PlaneGeometry();
  const cylinder=new T.CylinderGeometry(1,1,1,16);
  let cx,cz,ux,uz,width;
  function face(i) {
    const [x,z]=ring[i], [a,b]=ring[(i+1)%ring.length];
    cx=(x+a)/2; cz=(z+b)/2;
    width=Math.hypot(x-a,z-b);
    ux=(x-a)/width; uz=(z-b)/width;
  }
  const ground=(x,z)=>heightAt(cx+x*ux-z*uz,cz+x*uz+z*ux)-level;
  face(entry);
  const level=heightAt(cx,cz)+(cobb?0.29:galleries?0.16:0.41);
  const foot=Math.min(...ring.map(p=>heightAt(...p)))-level-0.96;
  // Append wall-local primitives directly to a single indexed batch.
  function part(g,x,y,z,w,h,d,c,angle=0) {
    const start=positions.length/3, {position:p,normal:n}=g.attributes;
    const co=Math.cos(angle), si=Math.sin(angle);
    color.set(c);
    for(let i=0;i<p.count;i++) {
      const a=x+w*p.getX(i)*co-h*p.getY(i)*si, b=z+d*p.getZ(i);
      const r=n.getX(i)*co-n.getY(i)*si, s=n.getZ(i);
      positions.push(cx+a*ux-b*uz,y+w*p.getX(i)*si+h*p.getY(i)*co,cz+a*uz+b*ux);
      normals.push(r*ux-s*uz,n.getX(i)*si+n.getY(i)*co,r*uz+s*ux);
      colors.push(color.r,color.g,color.b);
    }
    for(const v of g.index.array)indices.push(start+v);
  }
  const box=(x,y,z,w,h,d,c,a)=>part(cube,x,y,z,w,h,d,c,a);
  const panel=(x,y,z,w,h,c,a)=>part(plane,x,y,z,w,h,1,c,a);
  const drum=(x,y,z,r,h,c)=>part(cylinder,x,y,z,r,h,r,c);
  const sign=stoneLetters(panel,iron);
  function window(x,y,w=1.17,h=1.76,z=0,grille=false) {
    const shade=['#445971','#53718a','#364659','#73909d','#354b5d'][Math.round(Math.abs(x*5+y*3))%5];
    panel(x,y,z+0.046,w,h,white);
    panel(x,y,z+0.084,w-0.122,h-0.124,shade);
    panel(x,y,z+0.114,w,0.078,white);
    if(grille) {
      panel(x,y,z+0.134,0.056,h,white);
      for(const s of [-1,1])panel(x,y+s*h/4,z+0.153,w,0.035,stone);
      box(x,y-h/2,z+0.091,w+0.099,0.094,0.263,stone);
    }
  }
  function doorway(x,y,z=0,pairs=2) {
    box(x,y+1.42,z+0.041,pairs*1.07+0.28,2.89,0.213,stone);
    for(let i=0;i<pairs;i++) {
      const a=x+(i-(pairs-1)/2)*1.07;
      panel(a,y+1.46,z+0.167,0.934,2.56,glass);
      for(const k of [1.03,2.31]) panel(a,y+k,z+0.205,0.967,0.09,white);
      box(a+(i%2?-0.387:0.387),y+1.163,z+0.231,0.052,0.535,0.087,iron);
    }
    const count=Math.max(1,Math.ceil((y-ground(x,1.42))/0.181));
    for(let j=0;j<count;j++) {
      const top=y-j*0.181;
      box(x,(foot+top)/2,z+0.563+j*0.345,pairs+1.24,top-foot,1.09,stone);
    }
  }
  function lobby() {
    const w=Math.min(width-0.22,8.59), d=tall?2.97:1.53;
    box(0,1.83,0.039,w,4.16,0.192,tall?'#58362c':'#575454');
    for(let j=-3;j<=3;j++) {
      const x=j*(w-0.48)/7;
      if(Math.abs(j)>1) window(x,1.85,w/7-0.125,3.66,0.146);
      panel(x,3.465,0.22,w/7-0.11,0.821,glass);
    }
    doorway(0,0,0.177,tall?2:3);
    box(0,0.005,d/2,w,0.097,d,brick);
    for(const s of [-1,1]) {
      for(const dx of [w/2-0.24,w/6]) box(dx*s,(foot+3.99)/2,d-0.26,tall?0.485:0.265,3.99-foot,0.55,tall?brick:stone);
      if(!tall) {
        box(s*1.67,eave/2+2,0.171,1.39,eave-4,0.393,stone);
        for(let j=1;j<levels;j++)window(s*1.67,(j+0.52)*floor,1.27,2.16,0.387);
        for(let j=0;j<18;j++) box(s*(width/2-0.73),5.22+j*0.95,0.079,0.96,0.167,0.24,'#944b3b');
      }
    }
    box(0,4.22,d/2,w+0.08,0.729,d+0.08,stone);
    box(0,4.62,d/2,w+0.27,0.126,d+0.24,tall?iron:white);
    box(0,4.22,d+0.067,4.05,0.46,0.112,white);
    sign(name,0,4.22,d+0.15,0.243);
    if(tall) {
      box(0,eave+1.56,-3.62,width-0.114,3.14,7.25,brick);
      box(0,eave+3.19,-3.62,width+0.231,0.23,7.55,stone);
      window(0,eave+1.54,1.55,1.42,0.1,true);
    }
  }
  function gallery(i) {
    const offset=galleries.indexOf(i)%2?2:0;
    const span=width-offset, mid=-offset/2;
    const count=Math.floor(span/4.01);
    for(let j=0;j<=6;j++)box(mid+span*(j/6-0.5),(foot+eave)/2,1.895,0.112,eave-foot,0.111,iron);
    for(let j=0;j<levels;j++) {
      const y=j*floor;
      if(j) {
        box(mid,y,0.987,span,0.212,2.061,stone);
        box(mid,y+1.18,1.902,span,0.087,0.106,iron);
        panel(mid,y+0.184,1.965,span,0.062,iron);
        // End-to-end vertical bars remain visible edge-on as a dark cadence.
        const bars=tall?58:86;
        for(let k=0;k<bars;k++)panel(mid+span*((k+0.5)/bars-0.5),y+0.677,1.959,0.057,0.989,iron);
      }
      for(let k=0;k<count;k++) {
        const x=mid+span*((k+0.5)/count-0.5);
        if(!offset&&!k) {
          panel(x,y+floor/2,0.091,span/count-0.16,floor-0.129,'#392d2f');
          if(j<levels-1) {
            for(const s of [-1,1]) {
              box(x,y+floor*(s===1?0.25:0.75),0.26,3.46,0.173,0.33,'#90847b',s*0.576);
              panel(x,y+floor*(s===1?0.25:0.75)+0.63,0.471,3.44,0.061,iron,s*0.576);
            }
          }
          continue;
        }
        if(k%3===1)box(x,y+floor-(j===levels-1?0.35:0.13),1.02,0.306,0.053,0.306,'#ffefd0');
        if(k%3===1) {
          panel(x,y+1.311,0.056,1.35,2.644,stone);
          panel(x,y+1.265,0.091,1.198,2.51,j%3?'#915a49':'#506672');
          panel(x,y+1.862,0.124,0.537,0.64,glass);
          panel(x+0.43,y+1.04,0.156,0.159,0.083,white);
        } else {
          window(x,y+1.882);
          if(k%3===0)panel(x,y+1.237,0.147,0.86,0.327,stone);
        }
      }
    }
    box(mid,eave-0.193,1.07,span,0.27,2.185,stone);
    box(mid,eave,1.07,span,0.127,2.211,iron);
  }
  function suites(i) {
    box(0,3.94,0,width+0.132,0.185,0.193,stone);
    box(0,eave-3.05,0,width+0.145,0.13,0.178,stone);
    if(i===entry)lobby();
    else if(galleries.includes(i))gallery(i);
    else if(i===back)doorway(name==='EHRINGHAUS'?-width/2+1.27:0,Math.max(-1.6,ground(0,0)+0.16));
    if((width<7.8&&i!==entry)||galleries.includes(i))return;
    const count=i===entry?1:Math.max(1,Math.round(width/(tall?3.48:3.79)));
    for(let j=0;j<levels;j++) {
      for(let k=0;k<count;k++) {
        const x=((k+0.5)/count-0.5)*width;
        if(i===entry&&(!tall||!j))continue;
        if(i===back&&!j&&Math.abs(x)<2.5)continue;
        const y=(j+0.574)*floor;
        window(x,y,1.241,1.64);
        if((j+k)%3===1) {
          box(x,y-0.667,0.234,0.831,0.334,0.411,'#c7c4b6');
          panel(x,y-0.667,0.456,0.697,0.228,'#656868');
        }
      }
    }
  }

  function manning(i) {
    const raised=i===tower;
    const podium=ground(0,0)<-2.76;
    const bays=raised?2:Math.max(1,Math.floor(width/3.53));
    for(const y of [3.92,11.96])box(0,y,0,width+0.084,0.151,0.167,stone);
    if(width<3.91)return;
    if(raised) {
      box(0,eave+0.263,-2.85,width+0.054,0.61,5.8,stone);
      box(0,eave+1.087,-2.85,width-1.44,1.073,4.11,'#c7b391');
      box(0,eave+1.696,-2.85,width-1.03,0.198,4.68,iron);
      for(const s of [-1,1])window(s*0.67,eave+1.026,0.955,0.582,-0.754);
      panel(0,1.864,0.142,3.063,3.412,'#301d1a');
      for(const s of [-1,1])panel(s*2.47,1.861,0.131,0.329,2.64,'#48261e');
      for(const y of [0.21,0.69,1.154])box(0,y,0.446,3.22,0.068,0.081,stone);
      for(const x of [-1.61,0,1.61])box(x,0.592,0.446,0.074,1.196,0.072,iron);
      for(const s of [-1,1])box(s*2.066,1.812,0.243,0.69,3.609,0.504,brick);
    }
    if(i===entry||i===back) {
      const y=i===entry?0:ground(0,0)+0.125;
      const w=Math.min(5.29,width-0.251);
      box(0,(3.18+y)/2,0.051,w,3.28-y,0.29,'#482923');
      doorway(0,y,0.264);
      box(0,3.32,0.597,w+0.163,0.283,1.27,brick);
      if(i===entry||name==='HARDIN') {
        box(0,3.31,1.24,Math.min(w,3.97),0.37,0.08,stone);
        sign(name,0,3.31,1.309,0.189);
      }
    }
    if(i===hall.pergola) {
      for(let j=-3;j<=3;j++)if(j||i!==entry) {
        box(j*3.92,(3.31+foot)/2,2.79,0.653,3.31-foot,0.732,brick);
        box(j*3.92,3.188,2.79,0.807,0.22,0.889,'#7c4437');
      }
      box(0,3.354,2.79,24.57,0.222,0.282,'#67584a');
      for(let j=-21;j<=21;j++)box(j*0.579,3.541,1.68,0.146,0.302,3.597,'#87735f');
    }
    if(width>15)for(const s of [-1,1])box(s*(width/2-0.69),(foot+eave)/2,0.12,0.139,eave-foot,0.184,'#483934');
    if(podium) for(let j=0;j<8;j++)box(0,-0.5-j*0.412,0,width+0.062,0.076,0.155,'#8a4835');
    for(let k=0;k<bays;k++) {
      const x=raised?(k?0.845:-0.845):width*((k+0.5)/bays-0.5);
      for(let j=podium?-1:0;j<levels;j++) {
        if(j<=0&&(raised||((i===entry||i===back)&&Math.abs(x)<3.45)))continue;
        if(!raised&&k%3===1&&width>16)window(x,j*floor+2.09,0.35,0.964);
        else window(x,j*floor+1.946,1.18,1.919,0,true);
      }
    }
  }

  function cobbPorch() {
    drum(0,foot/2,0,2.39,-foot+0.161,stone);
    drum(0,0.094,0,2.077,0.059,brick);
    for(const s of [-1,1]) {
      box(s*2.031,1.944,0.121,0.336,3.874,0.354,white);
      drum(s*1.162,0.208,1.508,0.367,0.224,stone);
      drum(s*1.162,1.989,1.508,0.239,3.455,white);
      drum(s*1.162,3.717,1.508,0.319,0.165,stone);
      box(s*1.162,3.834,1.508,0.721,0.114,0.69,white);
    }
    for(const [y,r,h,c] of [[3.978,2.261,0.258,white],[4.299,2.188,0.411,stone],
      [4.527,2.38,0.139,white],[4.92,2.123,0.68,'#c7bcac'],[5.302,2.21,0.126,white]])drum(0,y,0,r,h,c);
    drum(0,3.813,1.128,0.189,0.136,'#ffdb8b');
    box(0,1.976,0.042,3.75,3.784,0.16,stone);
    doorway(0,0.163,0.162);
    sign('COBB',0,3.374,0.19,0.186);
  }
  function gable(d) {
    const peak=4.96, size=width/2;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([-size,0,0,size,0,0,0,peak,0],3));
    g.setIndex([0,1,2]);g.computeVertexNormals();
    part(g,0,eave-0.06,0.313,1,1,1,brick);
    panel(0,eave+1.918,0.354,0.568,1.436,stone);
    for(let k=0;k<8;k++)panel(0,eave+1.355+k*0.159,0.389,0.432,0.092,iron);
    for(const s of [-1,1]) {
      const a=-s*Math.atan2(peak,size), length=Math.hypot(size,peak)+0.421;
      box(s*size/2,eave+peak/2,0.352,length,0.239,0.365,stone,a);
      if(d) box(s*size/2,eave+peak/2+0.076,0.18-d/2,length,0.247,d,slate,a);
      box(s*(size-0.357),eave/2,0.218,0.7,eave+0.18,0.251,'#a35a4b');
      for(let k=0;k<22;k++)box(s*(size-0.373),k*0.718+0.367,0.367,0.809,0.577,0.229,brick);
    }
    box(0,eave+peak,0.234,1.29,0.324,0.619,stone);
  }
  function cobbWing(i) {
    const end=[0,6,12,14,18].includes(i);
    if(end) {
      gable(i===entry?12.35:i===0||i===12?55.78:0);
      for(const s of [-1,1])for(let j=0;j<4;j++)window(s*4.52,2.23+j*3.811,1.407,2.1,0,true);
      if(i===entry) {
        box(0,1.46,0.025,6.116,3.34,0.187,'#432b29');
        doorway(0,0,0.163,3);
        for(const s of [-1,1]) {
          box(s*2.881,1.57,0.359,0.679,3.293,0.842,brick);
          box(s*2.881,2.04,0.803,0.153,1.209,0.144,'#f6e1b8');
        }
        box(0,3.297,0.419,6.739,0.296,1.019,brick);
        box(0,7.327,0.157,5.247,5.739,0.307,stone);
        for(const x of [-1.641,0,1.641])for(let j=0;j<3;j++)window(x,5.518+j*1.792,1.55,1.593,0.343,true);
        for(const h of [4.481,10.281])box(0,h,0.295,5.577,0.261,0.808,stone);
        sign('COBB',0,4.465,0.732,0.167);
      } else {
        if(i===14||i===18) doorway(0,0);
        else cobbPorch();
        for(const y of [6.613,9.891])window(0,y,1.543,2.216,0,true);
      }
      for(const x of [-1.711,0,1.711])window(x,13.121,1.357,2.198,0,true);
      for(const y of [11.741,14.432])box(0,y,0.167,6.267,0.287,0.54,'#995041');
      return;
    }
    if(i===16) {
      // Transverse roof joining both long wings.
      for(const s of [-1,1]) {
        const roof=new T.BoxGeometry(34.61,0.28,10.539).rotateX(s*0.592);
        part(roof,0,eave+1.464,-11.42+s*4.139,1,1,1,slate);
      }
    }
    if(width<4.6)return;
    const lateral=i===16, bays=lateral?9:Math.floor(width/3.44);
    if(lateral)cobbPorch();
    for(let j=0;j<bays;j++) {
      const x=width*((j+0.5)/bays-0.5);
      for(let k=0;k<4;k++) {
        if(lateral&&k<2&&Math.abs(x)<2.433)continue;
        window(x,2.179+k*3.793,1.403,2.06,0,true);
      }
      if(!lateral && width>17 && j%2===0) {
        box(x,eave+1.348,-1.932,2.063,2.231,1.978,stone);
        window(x,eave+1.328,1.557,1.753,-0.929,true);
        box(x,eave+2.544,-1.927,2.311,0.169,2.345,slate);
      }
    }
    if(width>50)for(const s of [-1,1]) {
      box(s*14.23,eave+3.129,-6.219,1.68,6.224,1.41,brick);
      box(s*14.23,eave+6.302,-6.219,1.903,0.203,1.616,stone);
    }
  }

  // Triangulate the real outline, including the deep re-entrant corners.
  for(const tri of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])) {
    const start=positions.length/3;
    color.set(slate);
    for(const i of tri) {
      positions.push(ring[i][0],eave-0.031,ring[i][1]);
      normals.push(0,1,0);
      colors.push(color.r,color.g,color.b);
    }
    indices.push(start,start+2,start+1);
  }
  for(let i=0;i<ring.length;i++) {
    face(i);
    box(0,(foot+eave)/2,-0.109,width,eave-foot,0.218,brick);
    if(!cobb||![0,6,12,14,18].includes(i)) {
      box(0,eave-0.282,0,width+0.214,0.569,0.227,stone);
      box(0,eave-0.026,0,width+0.348,0.115,0.341,cobb?white:iron);
    }
    if(galleries)suites(i);
    else if(cobb)cobbWing(i);
    else manning(i);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  const mesh=new T.Mesh(geometry,material);
  mesh.position.y=level;
  return mesh;
}
