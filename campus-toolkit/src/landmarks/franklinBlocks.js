// Franklin's downtown block is mostly one and two story retail. OSM often
// groups several roofs behind one perimeter. See research/FranklinArchitecture.md.
import {retailBase} from '../franklin.mjs';
const brick='#a55b42', russet='#904a38', tan='#b48463', ivory='#efe5cd', white='#fff5dc';
const dark='#272d31', gray='#746856', slate='#484950', silver='#b9b3a8', glass='#3f5a65';
const shops={
  44344004:[4.6,ivory],44343773:[5.2,russet],44343334:[6.7,brick],44343778:[5.4,russet],
  44343592:[6.75,tan],44343004:[5.55,brick],44343404:[5.7,brick],44342562:[6.23,russet],
  520644281:[23.1,russet],520644285:[23.1,brick],44342149:[7.32,brick],44342011:[8.62,brick],
  44341983:[8.54,'#955037'],44342023:[5.51,brick],44341972:[7.9,'#e8c89f'],
  245090433:[9.14,'#f3ebdf'],245090435:[5.06,tan],246447307:[8.17,ivory],
  324952842:[8.18,russet],324952843:[8.42,brick],324952845:[7.82,tan],324952847:[8.7,tan],
  324952848:[4.93,brick],324952849:[8.77,russet],324952850:[7.7,ivory],
  324952851:[5.23,brick],324952852:[5.47,russet],324952853:[7.79,russet],324952854:[5.52,brick],
  324952855:[6.4,ivory],324952856:[5.4,dark],324952857:[5.25,tan],324952858:[5.1,brick],
  324952859:[5.36,ivory],324952861:[5.55,tan],324952863:[5.42,brick],324952864:[8.23,tan],
  44341455:[8.71,brick],44341467:[8.13,'#934c39'],44341942:[12.87,brick],44342432:[12.67,'#d8b38c'],
};
function block({THREE:T,building,material,mergeGeometries,paint,heightAt}){
  const id=+building.id.slice(1), [h,tint]=shops[id], ring=building.rings[0], parts=[];
  let visitorsSign;
  const pose=new T.Matrix4();
  function edge(i,j){
    const a=ring[i],b=ring[j];
    pose.makeRotationY(Math.atan2(a[1]-b[1],b[0]-a[0]))
      .setPosition((a[0]+b[0])/2,0,(a[1]+b[1])/2);
    return Math.hypot(a[0]-b[0],a[1]-b[1]);
  }
  function add(geo,x,y,z,c){
    const g=geo.index?geo.toNonIndexed():geo;
    parts.push(paint(g.deleteAttribute('uv').translate(x,y,z).applyMatrix4(pose),c));
  }
  function box(x,y,z,w,a,d,c,tilt=0){
    add((d?new T.BoxGeometry(w,a,d):new T.PlaneGeometry(w,a)).rotateZ(tilt),x,y,z,c);
  }
  function slab(points,y,height,color){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    add(new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false}).rotateX(-Math.PI/2),0,y,0,color);
  }
  function window(x,y,z,w,a,c=dark,n=2){
    box(x,y,z+.061,w+.15,a+.18,.18,c);
    box(x,y,z+.183,w,a,0,glass);
    for(let i=1;i<n;i++)box(x+w*(i/n-.5),y,z+.211,.071,a,0,c);
    box(x,y+a*.22,z+.22,w,.066,0,c);
    box(x,y-a/2-.11,z+.13,w+.27,.13,.31,c);
  }
  slab(ring,-4,h+4,tint);
  slab(ring,h,.135,slate);
  const square=id===520644281||id===520644285;
  for(let i=0;i<ring.length;i++){
    const len=edge((i+1)%ring.length,i);
    if(len<3.22)continue;
    const main=pose.elements[10]*.904+pose.elements[8]*.428;
    // The tall east corner at 134 has its own cornice above the alley.
    const inset=id===44342023&&i===5?19.38:0;
    box(-inset/2,h-.093,.052,len-inset,.19,.19,id===44341983?dark:ivory);
    if(id===44342023 || id===44341467 || id===44341942)continue;
    if(id===44342432){
      if(len>6&&i!==3)for(let j=0;j<Math.floor(len/4);j++) {
        const x=len*((j+.5)/Math.floor(len/4)-.5);
        window(x,6.81,0,1.51,5.91,white,3);
        box(x,1.09,.12,1.36,.95,.17,glass);
      }
      continue;
    }
    if(square){
      box(0,2.31,.06,len,5.76,.158,'#ccbaa8');
      box(0,h-2,.13,len,4,.16,silver);
      const count=Math.ceil(len/6.15);
      for(let j=0;j<count;j++){
        const pitch=len/count,x=(j+.5)*pitch-len/2;
        box(x,2.14,.16,pitch-.8,4.22,.08,dark);
        box(x,2.14,.224,pitch-1,4,0,glass);
        for(let k=-1;k<=1;k++)box(x+k*pitch*.212,2.14,.242,.085,4.17,0,dark);
        if(j%2===0)box(x,12.61,.12,pitch-.24,14.95,.22,'#9f9281');
        for(let m=0;m<5;m++){
          const y=7.05+3.493*m;
          box(x,y,.27,pitch-.84,2.41,0,white);
          box(x,y,.304,pitch-1.02,2.26,0,m%2?glass:'#617986');
          for(const k of [-1,1])box(x+k*(pitch-1)/6,y,.338,.066,2.26,0,white);
          box(x,y+.39,.334,pitch-1,.059,0,white);
        }
        if(j%4===0)box(x,h+.12,.34,pitch+.6,.26,1.26,dark);
      }
      continue;
    }
    const street=Math.abs(main)>.82;
    if(id===246447307&&main>.82){
      for(const x of [-5.18,-.75,4.49]){
        box(x,6.08,.05,4.04,3.91,.16,tan);
        window(x,6.14,.12,2.72,2.05,'#766554',3);
      }
      continue;
    }
    if(h>7.2){
      const count=id===245090433 && street?4:Math.max(1,Math.floor(len/3.32));
      for(let j=0;j<count;j++){
        const x=id===245090433&&street?[-4.51,-.99,.99,4.51][j]:((j+.5)/count-.5)*len;
        const size=id===44342011?2.44:1.32;
        window(x,6.24,0,size,1.92,id===245090433?white:dark,size>2?3:2);
      }
    }
    box(0,h-.52,.024,len,.145,.146,id===44341983?russet:gray);
    if(!street && len>6 && id!==44341983)for(let x=-len/2+3;x<len/2-1;x+=5.4)window(x,1.79,0,2.42,2.38);
    if(street && len>4){
      for(let x=-len/2+2.1;x<len/2-1.1;x+=4.1)window(x,1.56,0,3.52,2.56,dark,3);
    }
  }
  if(id===245090433){
    edge(1,0);
    for(let j=-18;j<=18;j++)box(j*.333,8.64,.18,.333,.79,.23,j%2?'#2a5278':white);
    for(const y of [8.16,9.09])box(0,y,.16,12.84,.14,.32,'#96372e');
  }
  if(id===44341983){
    edge(1,0);
    box(2.71,3.98,.85,8.16,.23,1.9,dark);
    window(2.71,1.78,0,4.5,3.18,dark,3);
    window(2.71,5.93,.21,4.58,2.76,dark,3);
    edge(0,4);
    box(-2.2,3.98,.79,11.33,.23,1.76,dark);
    for(const x of [-7.36,0,7.34])box(x,3.92,.21,.46,7.79,.36,brick);
  }
  if(id===44344004){
    edge(0,3);
    const shape=new T.Shape([[-3.44,0],[3.44,0],[0,2.36]].map(p=>new T.Vector2(...p)));
    add(new T.ExtrudeGeometry(shape,{depth:9.51,bevelEnabled:false}),0,4.6,-9.48,white);
    for(const k of [-1,1])box(k*1.81,5.78,-4.69,4.67,.19,10.39,dark,-k*.596);
    box(2.04,5.68,-6.83,.74,2.31,.99,brick);
  }
  if(id===44342023){
    // The OSM outline spans 105 m. Only the corner rises into TOPO's open
    // restaurant. Its chamfer faces diagonally across the intersection.
    const lerp=(a,b,t)=>ring[a].map((v,i)=>v+(ring[b][i]-v)*t);
    const east=lerp(4,5,.164), south=lerp(3,2,.405);
    const corner=[ring[3],ring[4],east,east.map((v,i)=>v+(ring[2][i]-ring[3][i])*.572),south];
    pose.identity();
    slab(corner,h+.13,3.19,brick);
    slab(corner,8.83,.36,ivory);
    slab(corner,9.19,.08,dark);
    slab(corner,12.45,.34,dark);
    slab(corner,12.79,.14,white);
    const wrap=(x,z,w)=>{
      window(x,6.57,z,w-.27,2.76,silver,5);
      box(x,8.91,z+.29,w,.43,.67,stone);
      box(x,9.92,z+.43,w,.18,.26,white);
      box(x,9.31,z+.43,w,.17,.26,stone);
      for(let k=0;k<w-.18;k+=.29)box(x-w/2+k+.14,9.62,z+.43,.112,.58,.17,white);
      const count=Math.ceil(w/4);
      for(let j=0;j<=count;j++)box(x+w*(j/count-.5),10.86,z-.27,.33,3.39,.35,ivory);
      box(x,12.16,z-.15,w,.66,.49,'#16191d');
      box(x,12.83,z+.16,w,.17,.65,white);
      box(x,10.91,z-3.92,w,3.22,.11,'#322d2b');
      for(let j=0;j<count;j++){
        const px=x+w*((j+.5)/count-.5);
        box(px,10.07,z-1.3,1.46,.114,.88,'#87684a');
        box(px,9.69,z-1.3,.115,.79,.11,dark);
        const tone=j%2?'#b77753':'#835034';
        box(px-.45,10.23,z-1.97,.42,.59,.34,j%2?'#79b3da':'#ede5cd');
        add(new T.SphereGeometry(.171,8,5),px-.45,10.67,z-1.96,tone);
      }
    };
    const stone='#c8bca6';
    edge(4,3);
    wrap(0,0,8.21);
    window(0,2.21,0,7.79,4.23,ivory,7);
    box(0,4.33,.97,8.43,.2,2.52,dark);
    for(const k of [-1,1]){
      box(k*2.55,2.13,.26,2.69,1.34,.059,'#91b6a6');
      box(k*.68,1.63,.28,1.26,3.01,.09,'#263337');
      box(k*.68,1.91,.35,1.08,2.04,.04,'#475753');
      box(k*.18,1.37,.396,.055,.57,.056,ivory);
    }
    box(0,15.72,.21,.085,11.89,.085,silver);
    for(let j=0;j<13;j++)box(-1.26,20.89-j*.094,.21,2.44,.095,.04,j%2?white:'#bd333e');
    box(-.56,20.63,.26,1.01,.59,.03,'#214574');
    for(const [y,col] of [[18.77,'#bb3543'],[16.67,'#75b2db']]){
      box(-1.26,y,.21,2.44,1.26,.045,col);
      if(y>18){
        box(-1.26,y-.32,.25,2.44,.62,.042,white);
        box(-.44,y,.31,.84,1.26,.044,'#25466e');
      } else add(new T.CircleGeometry(.34,10),-1.19,y,.28,ivory);
    }
    const length=edge(5,4);
    wrap(41.64,0,16.32);
    box(41.64,6.42,-.255,16.4,4.24,.43,brick);
    for(let j=0;j<4;j++){
      const x=35.76+3.94*j;
      window(x,2.2,0,3.54,3.52,ivory,3);
      box(x,2.22,.26,3.54,1.43,.055,'#9bbfb1');
      for(const dx of [-.58,.58])box(x+dx,2.22,.31,.067,1.46,.047,ivory);
    }
    box(41.52,4.16,.61,16.47,.19,1.58,dark);
    box(19.58,6.82,-10.1,26.9,3.37,20.33,russet);
    // Close both ends of the dormer wing as seen coming west from Varsity.
    const end=new T.Shape([[0,0],[5.12,4.22],[10.28,0]].map(([x,y])=>new T.Vector2(x,y)));
    add(new T.ExtrudeGeometry(end,{depth:26.87,bevelEnabled:false}).rotateY(Math.PI/2),
      6.14,8.49,.114,russet);
    add(new T.BoxGeometry(27.47,.25,6.94).rotateX(.69),19.55,10.65,-2.35,slate);
    add(new T.BoxGeometry(27.47,.25,6.94).rotateX(-.69),19.55,10.65,-7.65,slate);
    for(let j=0;j<6;j++){
      const x=8.6+j*4.39;
      window(x,2.12,0,3.11,3.48,dark,3);
      box(x,4.12,.2,3.41,.246,.54,ivory);
      window(x,6.48,.11,1.56,2.57,white,3);
      box(x,10.38,-.541,1.75,2.31,1.35,ivory);
      window(x,10.4,.152,1.11,1.47,ivory,3);
      for(const k of [-1,1])box(x+k*.53,11.65,-.48,1.25,.146,1.69,slate,-k*.47);
    }
    for(let j=-2;j<5;j++){
      const x=-22+j*5.18;
      window(x,1.73,0,4.96,2.98,dark,4);
      box(x,4.66,.12,5.12,.74,.27,j%3?tan:ivory);
    }
    // The eastern 14.8 m at Porthole Alley belong to the Visitors Center.
    // Its threshold follows the lower sidewalk at this end of the long parcel.
    const center=-length/2+7.39;
    const threshold=new T.Vector3(center,0,.3).applyMatrix4(pose);
    const y=heightAt(threshold.x,threshold.z)-building.base+.063, navy='#17334e';
    box(center,y+4.576,-9.6,14.791,9.36,19.559,russet);
    box(center,y+9.226,-9.61,14.988,.173,19.731,slate);
    box(center,y+8.971,.189,14.997,.261,.522,white);
    for(let i=-21;i<=21;i++)box(center+i*.338,y+8.712,.208,.131,.231,.245,ivory);
    for(const k of [-1,1]){
      const x=center+k*3.901;
      window(x,y+2.225,.211,3.957,3.062,white,7);
      for(const i of [1,2,3,5])box(x,y+.695+i*.509,.436,3.949,.049,0,white);
      box(x,y+4.021,.316,4.459,.298,.577,white);
      box(x,y+4.237,.366,4.662,.131,.612,ivory);
      box(center+k*1.514,y+2.625,.313,.252,.701,.272,dark);
      box(center+k*1.514,y+2.625,.46,.142,.562,.042,'#f5cd8c');
    }
    for(let i=-2;i<=2;i++){
      const x=center+i*2.842;
      window(x,y+6.478,.211,1.179,2.315,white,3);
      for(const j of [1,2,3,5])box(x,y+5.324+j*.384,.436,1.163,.044,0,white);
      for(const k of [-1,1])box(x+.893*k,y+6.477,.294,.459,2.445,.185,dark);
    }
    box(center,y+1.557,.205,2.035,3.389,.128,'#181c22');
    add(new T.CircleGeometry(1.017,24,0,Math.PI),center,y+3.25,.279,'#181c22');
    add(new T.RingGeometry(1.021,1.272,24,1,0,Math.PI),center,y+3.249,.29,brick);
    for(let j=-6;j<=6;j++)box(center+.15*j,y+1.389,.348,.031,2.789,.039,dark);
    for(const level of [.194,2.241,2.497])box(center,y+level,.356,2.049,.044,.047,dark);
    // Projecting sign above the brick arch, readable from either direction.
    box(center+1.19,y+4.924,1.078,.073,.073,1.921,dark);
    box(center+1.19,y+4.229,1.167,.115,1.032,1.616,navy);
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=320;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=navy;ctx.fillRect(0,0,512,320);ctx.textAlign='center';
    ctx.fillStyle=white;ctx.font='118px Georgia';ctx.fillText('134',256,154);
    ctx.font='bold 41px Arial';ctx.fillText('VISITORS CENTER',256,241,468);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const signs=[-1,1].map(k=>new T.PlaneGeometry(1.6,1.015).rotateY(k*Math.PI/2)
      .translate(center+1.19+k*.066,y+4.229,1.167).applyMatrix4(pose));
    visitorsSign=new T.Mesh(mergeGeometries(signs),new T.MeshBasicMaterial({map}));
    visitorsSign.userData.noShadow=true;
    const side=edge(6,5);
    for(let j=0;j<4;j++)for(const dy of [2.22,6.478]){
      const x=side/2-2.023-j*4.272;
      window(x,y+dy,.257,1.061,1.891,white,3);
      for(const i of [1,2,3])box(x,y+dy-.945+i*.379,.486,1.04,.042,0,white);
    }
    edge(3,2);
    wrap(-10.21,0,13.82);
    for(let i=0;i<8;i++){
      const x=-14.88+4.21*i;
      window(x,2.26,0,3.57,3.45,white,3);
      if(i<3)box(x,2.13,.26,3.57,1.37,.058,'#99bdaf');
    }
    box(-10.16,4.16,.63,13.58,.19,1.65,dark);
    box(7.42,8.33,-6.64,19.9,7.77,13.38,brick);
    for(const y of [6.45,10.23])for(let i=0;i<5;i++)window(-.84+i*3.68,y,.19,2.39,2.68,white);
  }
  if(id===44341467||id===44341942||id===44342432){
    const postal=id===44341467,baptist=id===44342432;
    const w=postal?edge(0,9):baptist?edge(4,3):edge(6,5);
    const top=postal?6.13:11.69;
    const step=postal ? .67 : 1.42;
    const bays=baptist?5:3;
    for(let j=0;j<=bays;j++){
      const x=(j-bays/2)*(w-1.53)/bays;
      if(postal)box(x,top/2,2.37,.93,top,.92,ivory);
      else add(new T.CylinderGeometry(.56,.71,top,12),x,top/2,2.41,white);
      box(x,top,2.37,1.43,.33,1.39,ivory);
      if(j<bays){
        const mid=x+(w-1.53)/(2*bays);
        box(mid,1.95,0,2.12,3.54,.48,white);
        window(mid,postal?4.43:7.24,.13,1.76,postal?1.86:4.24,white,3);
        box(mid,2.59,.27,1.19,1.13,.13,glass);
      }
    }
    box(0,top+.35,1.31,w+.74,.84,3.74,ivory);
    for(let j=0;j<10;j++)box(0,top+.85+j*.248,1.33,(w+.48)*(1-j/10),.272,3.14,ivory);
    for(const k of [-1,1])box(k*w/4,top+2.18,2.91,Math.hypot(w/2,2.49)+.73,.26,.52,white,-k*Math.atan2(2.49,w/2));
    for(let j=0;j<6;j++)box(0,step-j*step/6-1.1,3.29+j*.32,w+.84,2.2,.38,ivory);
    box(0,step-1.1,1.61,w+.83,2.19,3.23,ivory);
    if(!baptist){
      const base=postal?8.36:19.28, z=postal?-5.7:-6;
      if(!postal) box(0,15.91,z,6.49,6.85,6.56,russet);
      for(let j=0;j<3;j++){
        const span=(postal?5.77:6.36)-j*1.18,dy=postal?2.26:4.42,y=base+j*dy;
        box(0,y+dy/2,z,span,dy,span,ivory);
        box(0,y,z,span+.61,.38,span+.61,white);
        for(const side of [-1,1]){
          box(0,y+dy*.54,z+side*(span*.5+.05),span*.44,dy*.62,.12,glass);
          box(side*(span*.5+.05),y+dy*.54,z,.12,dy*.62,span*.44,glass);
        }
      }
      if(!postal)add(new T.ConeGeometry(2.53,11.7,8),0,38.35,z,slate);
      else for(const x of [-8.88,8.88])window(x,3.6,x<0?-2.47:-2.12,2.58,4.42,white,4);
    }
  }
  const mesh=new T.Mesh(mergeGeometries(parts),material);
  if(visitorsSign)mesh.add(visitorsSign);
  mesh.position.y=retailBase(building,heightAt);
  return mesh;
}

export const franklinLandmarks=Object.fromEntries(Object.keys(shops).map(id=>['w'+id,block]));
