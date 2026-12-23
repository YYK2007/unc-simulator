// Outdoor sites placed from the map, not mapped buildings. See research/McCorkle.md.
import * as T from 'three';
import { site } from './athleticsKit.js';
import { solidMaterial } from '../look.js';
import { foliageAtlas, treeMaterial } from '../trees.js';

const pi=Math.PI, up=new T.Vector3(0,1,0);
const sin=Math.sin, cos=Math.cos;
const stone='#c4b69e', dark='#393534', gold='#aa915b';
function beam(b,a,end,r,r2,color,n=6) {
  const p=new T.Vector3(...a), q=new T.Vector3(...end), dir=q.clone().sub(p);
  const g=new T.CylinderGeometry(r2,r,dir.length(),n,1,true);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
  b.add(g,...p.lerp(q,.5).toArray(),color);
}
function rock(b,x,y,z,w,h,d,c,a=0) {
  b.add(new T.IcosahedronGeometry(1,0).scale(w,h,d).rotateY(a),x,y,z,c);
}
function caldwell(b) {
  for(const [y,h,w,c] of [[-.16,.54,3.88,'#995542'],[.26,.32,2.6,'#a45941'],
    [.68,.54,1.98,'#988b7b'],[1.01,.14,1.75,stone],[1.22,.3,1.52,'#b9ad9d'],
    [1.4,.12,1.62,'#918475'],[1.51,.1,1.44,stone],[1.97,.84,1.34,'#aa9c89'],
    [2.45,.14,1.27,stone],[2.6,.17,1.05,'#aa9c89']])b.box(0,y,0,w,h,w,c);
  const spire=(bottom,top,h,y)=>{
    const g=new T.CylinderGeometry(top,bottom,h,4).rotateY(pi/4).toNonIndexed();
    g.computeVertexNormals();
    b.add(g,0,y,0,stone);
  };
  // The broad base carries the inscription. The relief is high on the shaft.
  spire(.63,.425,4.58,4.94);
  spire(.426,0,.46,7.46);
  b.sign('JOSEPH CALDWELL',0,2.14,.676,1.12,.105,dark);
  for(let i=0;i<4;i++)b.box(0,1.99-i*.064,.674,.7+.17*cos(i*3),.016,.008,'#74695b');
  for(const [r,z,c] of [[.245,.364,dark],[.21,.383,gold],[.175,.399,'#615138']])
    b.add(new T.CylinderGeometry(r,r,.04,20).rotateX(pi/2),0,5.94,z,c);
  for(const k of [-1,1])b.add(new T.BoxGeometry(.096,.092,.012).rotateZ(k*.095),k*.052,5.984,.434,gold);
  b.add(new T.RingGeometry(.048,.061,13),0,5.858,.433,gold);
  for(const k of [-1,1])for(let i=0;i<8;i++)
    rock(b,k*(.22+.068*sin(i*.48)),5.71+i*.06,.385,.048,.071,.034,gold,i);
}

// Original interpretive marker. The history prompt describes the real sculpture.
function founders(b) {
  const granite='#373a3d',bronze='#84673d',gold='#e2cb8c';
  b.box(0,.033,0,3.15,.34,1.53,granite);
  b.box(0,.241,0,2.99,.083,1.32,stone);
  b.box(0,.845,0,2.7,1.23,.58,granite);
  b.box(0,.889,.315,2.42,.88,.071,bronze);
  b.box(0,.89,.359,2.36,.819,.026,'#292d31');
  b.sign('UNSUNG FOUNDERS',0,1.057,.38,2.03,.153,gold);
  b.box(0,.921,.38,1.76,.012,.01,gold);
  b.sign('McCorkle Place',0,.771,.38,1.21,.108,stone);
  b.box(0,1.489,0,2.88,.116,.72,stone);
  for(const side of [-1,1]){
    const x=side*2.4,y=b.grade(x,0);
    b.box(x,y+.18,0,.58,.54,1.89,granite);
    b.box(x,y+.462,0,.65,.098,1.98,stone);
    for(let i=0;i<5;i++)b.box(x+i*.113-.226,y+.519,0,.1,.027,1.93,'#895c3f');
  }
}
const leaves=['#4d7834','#70993f','#90b35a','#538347','#618f33'];
// Mapped woodland and these hand placed plants share the same leaf sprays.
function planting(b,material,depth) {
  const cards=[], obj=new T.Object3D();
  b.spray=(x,y,z,w,h,angle,tilt)=>{
    obj.position.set(x,y,z);
    obj.scale.set(w,h,1);
    obj.rotation.set(tilt,angle,sin(cards.length*8)*.54,'YXZ');
    obj.updateMatrix();
    cards.push(obj.matrix.clone());
  };
  return group=>{
    if(!cards.length)return;
    const g=new T.PlaneGeometry(), uv=g.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,.015+.47*uv.getX(i),.515+.47*uv.getY(i));
    g.setAttribute('leaf',new T.Float32BufferAttribute([1.1,1,.95,.86],1));
    const mesh=new T.InstancedMesh(g,material,cards.length);
    cards.forEach((m,i)=>{
      mesh.setMatrixAt(i,m);
      mesh.setColorAt(i,new T.Color(leaves[i%5]));
    });
    mesh.userData.depthMaterial=depth;
    group.add(mesh);
  };
}
function poplar(b,j) {
  const h=[27,23,13][j],r=[1.02,.57,.22][j], bark='#75614c';
  const path=[[0,-.24,0],[0,.096*h,0],[r*.7,.344*h,-.32],[r*.54,.475*h,.34],[0,.724*h,.51]];
  for(let i=0;i<4;i++){
    const radius=r*[1.22,.98,.8,.66][i];
    beam(b,path[i],path[i+1],radius,r*[.94,.78,.64,.24][i],bark,12);
    if(i)b.add(new T.IcosahedronGeometry(radius*1.035,1),...path[i],bark);
  }
  for(let i=0;i<14;i++){
    const a=i*2*pi/14,x=sin(a),z=cos(a);
    const span=(1.69+.36*sin(i*7))*r;
    beam(b,[x*span,b.grade(x*span,z*span)-.06,z*span],[x*.85*r,(1.34+.65*sin(i*4))*r,z*.85*r],.12*r,.22*r,'#634e3e');
    beam(b,[x*.94*r,.092*h,z*.94*r],[x*r*.78+r*.7,.344*h,-.32+z*r*.78],.058*r,.038*r,i%2?'#655140':'#836d59');
  }
  for(let i=0;i<13;i++){
    const a=i*2.4+.22,l=h*(.293-.014*i), p=path[i<5?2:i<10?3:4];
    const mid=[p[0]+sin(a)*l*.59,p[1]+h*.106,p[2]+cos(a)*l*.56];
    const tip=[p[0]+sin(a)*l,p[1]+h*.234,p[2]+cos(a)*l];
    beam(b,p,mid,r*.48,r*.25,bark,7);
    beam(b,mid,tip,r*.27,.054,bark);
    for(let k=0;k<7;k++){
      const t=a+k*2.4, f=k===0?0:h*.087;
      const x=tip[0]+sin(t)*f, y=tip[1]+sin(k*4+i)*h*.073, z=tip[2]+cos(t)*f;
      if(k%3===1)beam(b,mid,[x,y,z],r*.115,.03,bark);
      for(let n=0;n<15;n++){
        const theta=n*2.4+t, offset=.084*h;
        b.spray(x+offset*sin(theta),y+offset*cos(n*4.37),z+offset*cos(theta),
          .182*h,.159*h,theta,.98*sin(n*4.76));
      }
    }
  }
  if(j===0){
    const mid=[5.7,8.26,-1.04];
    beam(b,path[2],mid,.028,.028,dark);
    beam(b,mid,[10.78,b.grade(10.4,-1.8)+9.2,-2.08],.028,.028,dark);
    beam(b,[-3.31,12.15,.893],[2.928,12.15,-3.978],.023,.023,dark);
    // Bench on the north side, facing out towards the Caldwell Monument.
    const f=b.face(-.8,-1.8,pi+.43), y=b.grade(-.8,-1.8);
    for(let i=0;i<5;i++){
      f.box(0,y+.46,i*.097-.18,1.91,.05,.085,bark);
      f.box(0,y+.575+i*.087,-.23-.016*i,1.91,.072,.045,bark,-.18);
    }
    for(const x of [-.76,.76]){
      for(const z of [-.19,.19])f.box(x,y+.19,z,.08,.51,.08,dark);
      f.box(x,y+.675,-.295,.062,.61,.064,dark,-.18);
      f.box(x,y+.66,0,.076,.055,.54,dark);
      f.box(x,y+.54,.19,.061,.25,.06,dark);
    }
  } else {
    rock(b,.28,.132,.85,.44,.27,.29,'#978366');
    b.box(.28,.289,.92,.335,.026,.195,'#4a4337',.52);
  }
}

function arbor(b) {
  const timber='#704e35', vine='#564a2c', step=91/26;
  for(let i=0;i<=26;i++){
    const x=-45.5+i*step,y=b.grade(x,0);
    for(const k of [-1,1]){
      const z=k*1.565;
      beam(b,[x,b.grade(x,z)-.1,z],[x,y+2.79,z],.145,.12,timber,8);
      if(i<26)beam(b,[x-.15,y+2.8,z],[x+step+.15,b.grade(x+step,0)+2.8,z],.14,.139,'#7b5737',8);
      if(i%2===0||i%3===1||i===1){
        let p=[x,y,z];
        for(let j=1;j<=11;j++){
          const q=[x+.167*sin(j*1.3),y+j*.269,z+.168*cos(j*1.3)];
          beam(b,p,q,.03,.03,vine,4);
          if(j>3)b.spray(...q,.87,1.08,1.49*j,.54*cos(j));
          p=q;
        }
        for(let j=0;j<27;j++){
          const t=j*2.4;
          b.spray(x+sin(t)*1.32,y+2.98+.19*sin(j*3),z-k*(j%9)*.212,1.67,1.61,t,1.42+.54*sin(j));
          if(j%3===0)b.spray(x+sin(t)*1.44,y+2.66+.21*cos(j*7),z,.89,1.29,t,.18);
        }
      }
      if(i%3!==2)for(let j=0;j<18;j++){
        const xx=x+.136*j, zz=z+(1.01+.34*sin(j*1.33))*k;
        b.spray(xx,b.grade(xx,zz)+.32+.21*sin(3.54*j),zz,1.26,1.42,j*2.41,sin(j));
      }
    }
    for(let j=0;j<(i===26?1:6);j++){
      const xx=x+j*step/6,h=b.grade(xx,0)+2.97;
      beam(b,[xx,h,-1.93],[xx,h,1.93],.086,.084,timber);
      for(const z of [-1.93,1.93])b.add(new T.CircleGeometry(.085,6).rotateY(z<0?pi:0),xx,h,z,'#b98d5d');
    }
  }
}

function theatre(b) {
  const colors=['#88816e','#837862','#998f7a','#8c8068','#887961','#938975'];
  // Curved risers follow the height field independently along each bank.
  const bow=(x,z)=>z-x*x*.0095;
  const course=(x0,x1,z,d,h,top,c)=>{
    const g=new T.BoxGeometry(1,1,1).toNonIndexed(), p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)<0?x0:x1;
      p.setXYZ(i,x,top(x)+(p.getY(i)-.5)*h,bow(x,z)+d*p.getZ(i));
    }
    g.computeVertexNormals();
    b.add(g,0,0,0,c);
  };
  for(let i=0;i<20;i++){
    const z=9.83+i*1.305,w=10.7+i*.205;
    const top=x=>b.grade(x,bow(x,z+.63))+.192;
    for(const k of [-1,1]){
      const step=(w-.62)/12;
      for(let j=0;j<12;j++){
        const x=k*(.62+step*(j+.5));
        course(x-step/2,x+step/2,z+.114,.31,.66,top,colors[(j*5+i*3)%6]);
      }
      for(let j=0;j<5;j++){
        const x=k*(.62+step*2.4*(j+.5));
        course(x-step*1.2,x+step*1.2,z+.778,1.105,.56,t=>top(t)-.026,
          ['#967f59','#9c845f','#99825d','#907e5d','#94805d'][i%5]);
      }
      const edge=bow(w,z), y=b.grade(k*w,edge);
      b.box(k*(w+.46),y+.11,edge,.94,.71,1.4,'#8b816c');
    }
  }
  // Sand stage, enclosing rear wall and the two openings into the wings.
  b.add(new T.CylinderGeometry(1,1,.53,40).scale(8.92,1,10.65),0,-.109,-2.34,'#d7c6a1');
  for(let i=0;i<3;i++)course(-7.7,7.7,8.26+i*.45,.47,.45,()=>.158+i*.149,colors[i]);
  const wall=(x,z,a,w,h)=>{
    const f=b.face(x,z,a),y=b.grade(x,z);
    f.box(0,y+h*.5-.19,0,w,h+.38,.54,'#685f4f');
    f.box(0,y+h+.046,0,w+.08,.134,.65,'#a59c85');
    const m=Math.round(w/.66),n=Math.round(h/.4);
    for(let j=0;j<n;j++)for(let i=0;i<m;i++)
      f.box((i+.5-m/2)*w/m,y+(j+.5)*h/n,.26,w/m-.022,h/n-.02,.088+.046*sin(i*7+j),colors[Math.floor(3+2.88*sin(i*12.74+j*6.06))]);
  };
  wall(1.13,-20.8,0,17.53,2.66);
  wall(-7.47,-16.75,pi/2,8.2,2.56);
  wall(9.76,-16.6,-pi/2,8.56,2.56);
  for(let i=-3;i<=3;i++){
    const a=i*.421;
    wall(9.54*sin(a),-2.68-10.45*cos(a),-a,4.4,3.49);
  }
  for(const k of [-1,1]){
    wall(8.68*k,1.3,-.6*k,3.15,3.36);
    wall(10*k,5.4,-1.22*k,5.75,1.07);
    // Tapered lighting towers with a deep rectangular opening above the bank.
    const x=16.14*k,z=21.9,y=b.grade(x,z),f=b.face(x,z,-k*1.2);
    const g=new T.CylinderGeometry(1.53,2.16,5.18,4).rotateY(pi*.25).toNonIndexed();
    g.computeVertexNormals();
    f.add(g,0,y+2.37,0,'#766d59');
    f.box(0,y+5.62,0,2.16,1.45,2.16,'#34312a');
    for(const s of [-1,1])for(const t of [-1,1])f.box(.91*s,y+5.62,.91*t,.4,1.67,.39,'#877960');
    f.box(0,y+6.5,0,2.3,.37,2.3,'#91836a');
    for(let j=0;j<12;j++)for(let i=0;i<5;i++){
      const w=3.02-j*.076;
      f.box((i-2)*w/5,y+.202+j*.409,w/2-.032,w/5-.022,.39,.115,colors[Math.floor(3+2.88*sin(i*19.64+j*8.96))]);
    }
    wall(k*7.32,37,pi,9.72,1.1);
    const Y=b.grade(3.1*k,37);
    b.box(k*3.1,Y+1.37,37,1.51,3.03,1.86,'#827767');
    b.box(k*3.1,Y+2.94,37,1.66,.17,2.05,stone);
  }
  b.box(0,b.grade(0,37)+2.82,37,5.06,.34,1.53,'#604c36');
}
function wolfe(b) {
  // The reading garden faces Murphey.
  const patina='#576554', bronze='#857d57', highlight='#a6996f';
  b.box(0,1.22,0,3.15,3.12,.432,'#954b3c');
  b.box(0,2.807,0,3.24,.12,.536,stone);
  b.box(0,.25,0,3.3,.212,.633,stone);
  const back=b.face(0,0,pi);
  back.box(0,1.561,.236,1.59,1.18,.075,'#423c32');
  back.sign('THOMAS WOLFE',0,1.878,.282,1.188,.127,'#c2a96d');
  for(let i=0;i<6;i++)back.box(0,1.64-.08*i,.28,.91+.13*sin(i*8),.019,.01,gold);

  // An original open-book plaque marks the writer's reading garden.
  b.box(0,1.599,.219,2.12,1.94,.112,patina);
  for(const k of [-1,1]){
    const page=(x,y,z,w,h,d,c)=>b.add(new T.BoxGeometry(w,h,d).rotateY(-k*.12),k*x,y,z,c);
    page(.46,1.79,.316,.92,1.09,.072,bronze);
    page(.442,1.81,.376,.854,1.01,.042,highlight);
    for(let i=0;i<8;i++)page(.428,2.144-i*.093,.409,.597+.071*cos(i+3*k),.019,.016,patina);
  }
  b.sign('THOMAS WOLFE',0,.969,.29,1.65,.134,'#f0e1b6');
  for(const k of [-1,1])for(const z of [1.74,4.627]){
    const f=b.face(k*2.97,z,-k*pi/2), y=b.grade(k*2.97,z);
    for(let i=0;i<5;i++){
      f.box(0,y+.45,i*.095-.192,1.92,.047,.084,'#8d5e3e');
      f.box(0,y+.57+i*.087,-.22-.017*i,1.92,.075,.049,'#936344',-.18);
    }
    for(const x of [-.758,.758]){
      f.box(x,y+.371,-.211,.077,1.073,.069,dark,-.142);
      f.box(x,y+.26,.174,.077,.788,.07,dark);
      f.box(x,y+.65,0,.063,.053,.505,dark);
    }
  }
}
export function mccorkle(records,heightAt) {
  const ctx={heightAt,material:solidMaterial(false)}, masonry=solidMaterial(), group=new T.Group();
  const atlas=foliageAtlas(), leaves=treeMaterial(atlas);
  const depth=new T.MeshDepthMaterial({map:atlas,alphaTest:.34,side:T.DoubleSide});
  function outdoor(name,x,z,a,make){
    const b=site(make===wolfe||make===caldwell||make===theatre?{heightAt,material:masonry}:ctx,x,z,a);
    const plants=planting(b,leaves,depth);
    make(b);
    const obj=b.finish();
    plants(obj);
    obj.name=name;
    group.add(obj);
  }
  outdoor('Caldwell Monument',-841.3,594.8,.43,caldwell);
  outdoor('Unsung Founders Memorial',-837.7,568.3,.43,founders);
  outdoor('Davie Poplar',-827.5,624.9,0,b=>poplar(b,0));
  outdoor('Davie Poplar Jr.',-817.1,623.1,0,b=>poplar(b,1));
  outdoor('Davie Poplar III',-797.2,615.9,0,b=>poplar(b,2));
  outdoor('Coker Arboretum arbor',-543.8,605.85,.454,arbor);
  outdoor('Forest Theatre',-217.3,553.2,.2054,theatre);
  outdoor('Thomas Wolfe Memorial',-625.7,864.5,-2.71,wolfe);
  return group;
}

function alumni(ctx) {
  // Local +z faces McCorkle Place. Map includes the colonnade projection.
  const b=site(ctx,-766,585.7,-1.145);
  const buff='#d3ba92', trim='#e9dac2', shade='#afa086', sand='#f5e9d4', pane='#38464d';
  const y=b.grade(0,17.4)+1.74;
  // Long hipped roof, visible from above the surrounding trees.
  const roof=new T.BoxGeometry(1,1,1).toNonIndexed(), p=roof.attributes.position;
  for(let i=0;i<p.count;i++){
    const ridge=p.getY(i)>0;
    p.setXYZ(i,p.getX(i)*(ridge?16.3:37),ridge?3.14:0,p.getZ(i)*(ridge?.24:21.2));
  }
  roof.computeVertexNormals();
  b.add(roof,0,y+13.49,0,'#757a80');
  for(const [x,w,front] of [[-13.15,10.9,10.87],[.01,15.45,12.16],[13.07,10.86,10.07]]){
    const d=front+10.52;
    b.box(x,y+5.7,front-d/2,w,15,d,buff);
    b.box(x,y-1.32,front-d/2,w+.09,3.02,d+.1,shade);
    for(const [h,t,p,c] of [[.19,.24,.21,stone],[5.98,.28,.2,trim],[10.82,.21,.22,trim],
      [11.05,.17,.28,shade],[11.25,.26,.52,trim],[13.14,.27,.45,trim],[13.39,.13,.58,sand]])
      b.box(x,y+h,front-d/2,w+p,t,d+p,c);
    b.box(x,y+13.46,front-d/2,w-.04,.15,d,'#66645e');
  }
  function bay(f,x,door=false){
    for(const h of [0,5.11]){
      const doorHere=h===0&&door, w=doorHere?2.14:1.54, v=y+h+2.24;
      f.box(x,v,0,w+.46,3.48,.33,trim);
      f.box(x,v,.185,w+.24,3.21,.12,shade);
      if(doorHere){
        f.doors(x,y,.244,2,'#42302a');
        f.box(x,y+3.35,.23,2.47,.5,.2,trim);
        f.sign('ALUMNI BUILDING',x,y+3.35,.34,2.2,.181,dark);
        f.box(x,y+4.02,.018,2.13,.72,.29,pane);
        for(let i=-3;i<=3;i++)for(const k of [-1,1])
          f.add(new T.BoxGeometry(.034,.79,.061).rotateZ(k*.52),x+i*.276,y+4.02,.192,shade);
      }else{
        f.box(x,v,.254,w,2.92,.056,pane);
        for(const k of [-1,1])f.box(x+k*.746,v,.29,.069,2.98,.08,trim);
        for(const j of [-.146,.76])f.box(x,v+j,.31,w,.106,.068,trim);
      }
      f.box(x,v+1.82,.197,w+.75,.145,.49,sand);
      f.box(x,v-1.816,.197,w+.61,.155,.44,trim);
      if(h>0){
        f.add(new T.RingGeometry(.97,1.145,16,1,0,pi).scale(1,.67,1),x,v+1.93,.212,trim);
        rock(f,x,v+2.27,.2,.41,.33,.24,trim);
      }
    }
    f.box(x,y+12.18,.04,1.1,1.18,.2,trim);
    f.add(new T.CircleGeometry(.455,18),x,y+12.18,.154,pane);
    f.add(new T.RingGeometry(.46,.561,18),x,y+12.18,.158,sand);
  }
  for(const x of [-16,-12.45,-9.29,-6.14,-3.07,0,3.07,6.14,9.27,12.51,15.95]){
    bay(b.face(0,x<-7.7?10.87:x>7.7?10.07:12.16),x,x===0);
    bay(b.face(0,-10.52,pi),x,x===0);
  }
  for(const k of [-1,1]){
    const f=b.face(k*18.5,0,k*pi/2);
    for(let x=-2;x<=2;x++)bay(f,x*3.56,x===0);
    f.box(0,y-.18,.75,4.11,.36,1.48,stone);
    for(let i=0;i<12;i++)f.box(0,y-.36-i*.193,1.61+i*.301,4.11,.34,.305,stone);
  }
  b.box(0,y-1.04,13.4,9.7,2.07,2.49,stone);
  for(let i=0;i<10;i++){
    b.box(0,y-.276-i*.174,14.794+i*.297,7.95,.301,.306,stone);
    b.box(0,y-.154-i*.174,14.951+i*.297,7.95,.056,.058,sand);
  }
  for(const k of [-1,1]){
    b.box(k*4.35,y-1.03,16.12,.73,2.31,3.21,shade);
    b.box(k*4.35,y+.125,16.12,.86,.19,3.3,trim);
    for(let j=0;j<13;j++)b.box(k*3.812,y+.36-.14*j,14.63+j*.239,.045,.927,.044,dark);
    b.box(k*3.812,y-.026,16.07,.078,.065,3.37,dark,.529);
  }
  for(const x of [-4.16,-1.384,1.384,4.16]){
    b.box(x,y+.627,14.01,1.29,1.25,1.29,trim);
    b.box(x,y+1.252,14.01,1.44,.17,1.44,sand);
    b.add(new T.CylinderGeometry(.48,.572,8.62,16),x,y+5.77,14.01,'#e6ceaa');
    for(const [h,r,t] of [[1.39,.692,.14],[1.56,.64,.12],[9.81,.523,.085],[10.08,.573,.29],[10.35,.67,.241]])
      b.add(new T.CylinderGeometry(r,r,t,16),x,y+h,14.01,trim);
    for(let i=0;i<12;i++)rock(b,x+.536*sin(i*pi/6),y+10.153,14.01+.536*cos(i*pi/6),.158,.304,.149,shade,i);
    b.box(x,y+10.52,14.01,1.412,.165,1.412,sand);
  }
  for(const [h,w,t,d,c] of [[10.71,10.46,.26,3.13,trim],[11.13,10.04,.72,3.04,buff],
    [11.57,10.49,.2,3.27,trim],[11.91,10.63,.16,3.4,sand],[12.06,10.96,.17,3.63,trim]])
    b.box(0,y+h,13.62,w,t,d,c);
  b.sign('ALUMNI BUILDING',0,y+11.12,15.16,6.03,.393,'#785e42');
  for(let i=-15;i<=15;i++)b.box(i*.331,y+11.72,15.179,.17,.219,.27,trim);
  const gable=new T.Shape();
  gable.moveTo(-5.47,0);gable.lineTo(5.47,0);gable.lineTo(0,2.1);
  b.add(new T.ExtrudeGeometry(gable,{depth:3.12,bevelEnabled:false}),0,y+12.11,11.95,buff);
  for(const k of [-1,1]){
    b.add(new T.BoxGeometry(6.07,.187,3.68).rotateZ(-k*.361),2.74*k,y+13.19,13.67,sand);
    for(let i=0;i<8;i++)b.box(k*(.362+i*.633),y+12.25,15.12,.159,.23,.25,trim);
  }
  b.box(0,y+7.97,13.6,.056,5.34,.055,dark);
  b.box(0,y+5.21,13.6,.4,.597,.401,dark);
  b.box(0,y+5.21,13.6,.336,.5,.42,'#f5d598');
  return b.finish();
}
export const mccorkleLandmarks={w44342131:alumni};
