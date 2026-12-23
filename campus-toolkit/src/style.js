import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {paint,solidMaterial} from './look.js';

import {choices,outfit,looks,tones,fabrics,bottomColors,hairColors} from './outfit.mjs';
export const skinColor=i=>Object.values(tones)[i];
export const savedLook=()=>outfit(JSON.parse(localStorage.getItem('unc-outfit')||'null'));
function model(small=false){
  const parts=[];
  function add(g,c,x,y,z){
    parts.push(paint((g.index?g.toNonIndexed():g).deleteAttribute('uv').translate(x,y,z),c));
  }
  const box=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d),c,x,y,z);
  const ball=(x,y,z,w,h,d,c)=>add(new T.SphereGeometry(1,small?8:14,small?6:10).scale(w,h,d),c,x,y,z);
  const tube=(x,y,z,r,h,c,top=r)=>add(new T.CylinderGeometry(top,r,h,small?8:16),c,x,y,z);
  return {box,ball,tube,add,done:()=>new T.Mesh(mergeGeometries(parts.splice(0)),solidMaterial(false))};
}
export function character(values,student){
  const [shirt,pants,color,hair,tone,shades,bottom,shoes,hairColor]=outfit(values);
  const {box,ball,tube,add,done}=model(!!student);
  const skin=skinColor(tone),fabric=Object.values(fabrics)[color],trouser=Object.values(fabrics)[bottom];
  const dark=student?.hair||Object.values(hairColors)[hairColor],white='#f8f7f1',navy='#142743';
  const trim=color===3||color===8?navy:white,accent=bottom===3?navy:white;
  const shadow=c=>new T.Color(c).multiplyScalar(.72);
  const group=new T.Group();group.userData.peer=true;
  // Elliptical sections let cloth follow shoulders, hips, knees and cuffs.
  const segments=student?8:20;
  function form(c,rows){
    const points=[],indices=[];
    for(const [y,r,d=r,z=0] of rows){
      const start=points.length/3;
      for(let i=0;i<segments;i++){
        const a=i*2*Math.PI/segments;
        points.push(r*Math.sin(a),y,d*Math.cos(a)+z);
        const j=start+i,k=start+(i+1)%segments;
        if(start)indices.push(j-segments,k-segments,j,j,k-segments,k);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();
    add(g,c,0,0,0);
  }
  function stripe(x,y,z,w,h,d,c,a=0){
    add(new T.BoxGeometry(w,h,d).rotateZ(a),c,x,y,z);
  }
  const sides=[-1,1];
  // Head and neck
  tube(0,1.466,.008,.063,.146,skin,.054);
  form(skin,[[1.496,0,0,-.046],[1.503,.048,.065,-.04],[1.523,.079,.093,-.021],[1.576,.099,.112,-.008],[1.628,.106,.121],[1.679,.105,.114],[1.735,.081,.087],[1.764,0]]);
  for(const s of sides){
    ball(s*.102,1.592,0,.015,.026,.017,skin);
    if(!shades||shades===4){
      ball(s*.04,1.613,-.112,.012,.007,.005,'#2c2120');
      if(!student)ball(s*.04+.002,1.616,-.116,.0022,.002,.0015,white);
    }
    stripe(s*.042,1.635,-.111,.035,.006,.005,shadow(dark),-s*.09);
  }
  ball(0,1.587,-.12,.012,.018,.012,skin);
  const lip=new T.Color(skin).multiply(new T.Color('#ae807b'));
  for(const s of sides)stripe(.011*s,1.55,-.118,.024,.004,.006,lip,.11*s);
  ball(0,1.648,.036,.112,.124,.106,dark);
  ball(0,1.695,.005,.11,hair===6?.065:.085,.121,dark);
  if(hair===0){
    ball(0,1.711,.007,.125,.09,.135,navy);
    ball(0,1.678,-.119,.114,.012,.092,navy);
    ball(0,1.8,.008,.011,.005,.011,navy);
    stripe(0,1.722,-.128,.028,.028,.005,white,Math.PI/4);
    stripe(0,1.722,-.131,.016,.016,.005,'#73bbed',Math.PI/4);
  }
  if(hair===1||hair===5){
    ball(0,1.722,.119,.042,.043,.043,trim);
    ball(0,hair===1?1.615:1.756,.151,.068,hair===1?.14:.063,.065,dark);
    if(hair===1)ball(0,1.505,.17,.049,.101,.044,dark);
  }
  if(hair===2)for(let i=0;i<(student?8:17);i++){
    const a=i*2.4;
    ball(.081*Math.cos(a),1.717+.021*Math.sin(i*5),.098*Math.sin(a),.05,.057,.051,i%4?dark:shadow(dark));
  }
  if(hair===3){
    add(new T.SphereGeometry(1,14,8).scale(.097,.045,.089).rotateZ(.15),dark,-.019,1.734,-.044);
    ball(.075,1.694,-.037,.037,.058,.062,dark);
  }
  if(hair===4){
    ball(0,1.506,.106,.129,.254,.094,dark);
    for(const s of sides){
      ball(s*.101,1.571,.029,.036,.178,.073,dark);
      ball(s*.124,1.41,.079,.039,.139,.057,dark);
    }
  }
  if(shades){
    const round=shades===2||shades===4,sport=shades===3;
    const rim=shades===2?'#c89c54':sport?'#f3f8ff':'#1b1c21';
    const lens=shades===2?'#562e22':sport?'#1676a9':'#1b2837';
    box(0,1.618,-.132,.036,.006,.009,rim);
    for(const s of sides){
      const x=s*.052;
      if(round){
        add(new T.TorusGeometry(.039,.0036,6,24),rim,x,1.607,-.13);
        if(shades!==4)ball(x,1.607,-.13,.038,.038,.007,lens);
      }else{
        const shape=new T.Shape();
        shape.moveTo(-.045,.028);shape.lineTo(.045,.028);shape.quadraticCurveTo(.043,-.033,.018,-.033);
        shape.lineTo(-.018,-.033);shape.quadraticCurveTo(-.043,-.033,-.045,.028);
        const g=new T.ExtrudeGeometry(shape,{depth:.005,bevelEnabled:false,curveSegments:6});
        add(g.clone().rotateY(-s*.13),rim,x,1.608,-.131);
        add(g.scale(.86,.8,.7).rotateY(-s*.13),lens,x,1.608,-.134);
      }
      if(shades!==4)stripe(x+.012,1.623,-.139,.019,.003,.002,sport?'#a6e5f2':'#7b8a92',-.48);
      add(new T.BoxGeometry(.007,.009,.147).rotateY(.182*s),rim,s*.103,1.624,-.055);
    }
  }
  const tank=shirt===1||shirt===2,hood=shirt===3;
  const hem=shirt===1?.963:shirt===4?.861:.905;
  const waist=hood?.211:shirt===1?.158:.183;
  if(tank)form(skin,[[1.317,0],[1.336,.236,.075],[1.398,.236,.068],[1.434,.1,.063],[1.446,0]]);
  form(fabric,[[hem,0],[hem,.193,.143],[hem+.025,hood?.215:.19,.141],[1.068,waist,hood?.153:.126],[1.234,.203,.143],[1.318,.211,.142],[1.382,tank?.168:.237,.121],[1.412,tank?.15:.191,.105],[1.451,.077,.075],[1.452,0]]);
  form(shadow(fabric),[[hem,.194,.145],[hem+.013,hood?.208:.193,.145]]);
  form(shirt===2?trim:shadow(fabric),[[1.425,.143,.102],[1.448,.092,.082],[1.452,.064,.065]]);
  if(shirt===0){
    for(const s of sides)stripe(s*.056,1.392,-.112,.083,.053,.021,fabric,.62*s);
    stripe(0,1.35,-.139,.019,.115,.009,shadow(fabric));
    for(let i=0;i<3;i++)ball(0,1.316+i*.03,-.145,.004,.004,.003,white);
    stripe(-.108,1.292,-.125,.022,.022,.008,trim,.785);
  }
  if(hood){
    ball(0,1.344,.119,.195,.156,.125,fabric);
    for(const s of sides){
      stripe(.039*s,1.312,-.149,.006,.212,.006,trim,s*.075);
      stripe(.047*s,1.208,-.149,.009,.021,.009,navy);
    }
    form(shadow(fabric),[[.905,.201,.154],[.94,.214,.158]]);
    form(shadow(fabric),[[.972,.216,.156],[.985,.216,.156]]);
    for(const s of sides)add(new T.BoxGeometry(.016,.107,.018).rotateZ(.505*s).rotateY(-.48*s),shadow(fabric),s*.123,1.032,-.119);
  }
  if(shirt===2)for(const s of sides){
    // Piped jersey and a stitched 11 on both sides.
    for(const x of [-.035,.035]){
      stripe(x,1.157,s*.14,.026,.138,.017,trim);
      stripe(x+.015,1.211,s*.146,.037,.024,.009,trim,-.58);
      stripe(x,1.094,s*.14,.048,.018,.014,trim);
    }
    for(let i=-2;i<=2;i++)stripe(i*.036,1.286+.004*(2-Math.abs(i)),s*.14,.019,.019,.01,trim,.785);
    for(const side of sides)add(new T.BoxGeometry(.013,.119,.019).rotateZ(.28*side).rotateY(-side*s*.88),trim,side*.157,1.354,s*.072);
  }
  if(shirt===4){
    stripe(-.095,1.285,-.127,.047,.047,.01,shadow(fabric),.785);
    stripe(-.095,1.285,-.132,.03,.03,.01,color===0?white:'#79b9eb',.785);
  }
  if(pants===1){
    form(trouser,[[.621,.247,.195],[.82,.208,.161],[.98,.178,.127],[.983,0]]);
    form(shadow(trouser),[[.643,.247,.196],[.652,.245,.194]]);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      add(new T.BoxGeometry(.008,.203,.009).rotateX(-.176).rotateY(a),shadow(trouser),.228*Math.sin(a),.72,.179*Math.cos(a));
    }
  }else{
    form(trouser,[[.75,0],[.768,.182,.104],[.8,.2,.135],[.844,.197,.139],[.904,.185,.134],[.974,.172,.125],[.978,0]]);
    if(pants===5||pants===0)form('#754837',[[.89,.19,.137],[.917,.189,.135]]);
  }
  if(student?.bag){
    const color=student.bag;
    ball(0,1.178,.19,.197,.263,.128,color);
    box(0,1.094,.286,.291,.19,.047,color);
    box(0,1.16,.313,.284,.011,.008,'#3e3d45');
    box(.097,1.125,.32,.014,.053,.01,trim);
    for(const s of [-1,1]){
      add(new T.BoxGeometry(.046,.327,.032).rotateX(-.12).rotateZ(.144*s),color,.147*s,1.255,-.116);
      ball(.126*s,1.414,0,.031,.036,.15,color);
      box(s*.17,1.115,-.095,.046,.062,.051,'#292a31');
    }
  }
  group.add(done());
  // The background crowd bends each merged limb in its instancing shader.
  // Close-up players have separate lower joints for walking and pedaling.
  function joint(upper,y){
    const lower=done();
    if(!upper)return lower;
    lower.geometry.translate(0,-y,0);
    lower.position.y=y;upper.add(lower);
    return upper;
  }
  for(const s of sides){
    const short=[1,2,5,6].includes(pants),legColor=short?skin:trouser;
    form(legColor,[[-.424,.061,.062,-.006],[-.391,.063,.069,-.011],[-.347,.067,.073,-.007],[-.167,.082,.098],[-.067,.081,.091],[-.017,.063,.07]]);
    ball(0,-.394,-.008,.063,.066,.066,legColor);
    if(short&&pants!==1){
      const end=pants===5?-.31:pants===2?-.246:-.182;
      form(trouser,[[end,0],[end,.102,.119],[end+.02,.103,.117],[-.114,.096,.112],[-.06,.085,.102],[-.015,.06,.071]]);
      form(pants===2?accent:shadow(trouser),[[end+.011,.105,.121],[end+.026,.105,.121]]);
      if(pants===2){
        stripe(s*.099,end*.67,0,.014,-end*.577,.029,accent,-s*.067);
        if(!student)for(let i=0;i<3;i++)add(new T.BoxGeometry(.006,.017,.017).rotateX(.785),'#69addc',s*(.109-.002*i),end+.051+i*.035,0);

      }
    }
    const thigh=student?null:done();
    const ankle=short?.039:pants===4?.052:.066;
    form(legColor,[[-.774,ankle,ankle+.006],[-.684,ankle,ankle+.01],[-.535,.061,.072,.014],[-.474,.065,.069,.006],[-.393,.062,.062,-.009]]);
    if(short){
      const sock=shoes===1||shoes===2?-.581:-.723;
      form(white,[[-.767,.053,.064],[sock,.058,.071,.007]]);
      if(sock>-.6)for(const y of [sock-.013,sock-.034])form(shoes===1?'#669fcb':navy,[[y-.01,.059,.072,.007],[y,.059,.072,.007]]);
    }else form(shadow(trouser),[[-.745,ankle+.004,ankle+.01],[-.713,ankle+.004,ankle+.012]]);
    const upper=[white,white,'#252733','#eedfc4'][shoes],detail=['#acc1ce','#609ccd','#585961','#875637'][shoes];
    form(shoes===3?'#ac7148':white,[[-.859,0,0,-.056],[-.856,.072,.144,-.056],[-.829,.076,.148,-.056],[-.815,.073,.141,-.056]]);
    form(upper,[[-.818,.073,.144,-.055],[-.786,.071,.137,-.049],[-.771,.067,.102,-.023],[-.734,.059,.076], [shoes===1?-.69:-.723,.058,.069],[shoes===1?-.686:-.72,0]]);
    ball(0,-.785,.075,.042,.032,.015,detail);
    if(!student){
      stripe(s*.068,-.79,-.04,.015,.027,.098,detail);
      for(let j=0;j<3;j++)stripe(0,-.768+j*.011,-.124+j*.018,.081,.009,.011,shoes===2?'#bbbcc9':'#d6dce4');
      if(shoes===1)form(detail,[[-.719,.061,.075],[-.692,.061,.073]]);
    }
    const leg=joint(thigh,-.394);
    leg.position.set(s*.099,.859,0);group.add(leg);
    const armColor=hood?fabric:skin;
    form(armColor,[[-.278,.047,.051],[-.232,.053,.058],[-.136,.063,.067],[-.055,.065,.074],[.01,.065,.075]]);
    ball(0,0,0,.067,.062,.074,tank?skin:fabric);
    ball(0,-.263,0,.051,.051,.051,armColor);
    if(hood)form(fabric,[[-.284,.06,.067],[-.136,.077,.081],[-.042,.082,.087],[.021,.074,.078],[.062,.029,.03],[.068,0]]);
    else if(!tank){
      form(fabric,[[-.205,.076,.08],[-.032,.08,.088],[.021,.074,.078],[.061,.04,.048],[.068,0]]);
      form(shirt===0?trim:shadow(fabric),[[-.206,.078,.081],[-.189,.079,.082]]);
    }
    const shoulder=student?null:done();
    form(armColor,[[-.512,.033,.041],[-.456,.035,.044],[-.335,.053,.059],[-.269,.049,.053]]);
    if(hood)form(shadow(fabric),[[-.511,.038,.045],[-.472,.042,.053],[-.312,.061,.067],[-.25,.059,.069]]);
    ball(0,-.555,0,.035,.073,.046,skin);
    if(!student)ball(-s*.019,-.538,-.038,.017,.041,.018,skin);
    if(s===1&&student?.phone){
      box(0,-.553,-.046,.078,.148,.015,'#25272c');
      box(0,-.553,-.054,.065,.131,.006,'#a7d6ed');
    }
    const arm=joint(shoulder,-.263);
    arm.position.set(s*.217,1.351,0);arm.rotation.z=s*.09;group.add(arm);
  }
  return group;
}
export function pose(group,stride,riding,lift=0){
  const [torso,leftLeg,leftArm,rightLeg,rightArm]=group.children;
  torso.rotation.y=-.095*stride;
  for(const s of [-1,1]){
    const leg=s<0?leftLeg:rightLeg,arm=s<0?leftArm:rightArm;
    const swing=s*stride,knee=riding?.98+.52*swing:.58*Math.max(s*lift,0);
    leg.rotation.x=(riding?.65:0)+swing*(riding?.25:.417)+knee*.46;
    leg.children[0].rotation.x=-knee;
    arm.rotation.x=riding?.91:-swing*.405-.075;
    arm.children[0].rotation.x=riding?.284:.201+.22*Math.abs(stride);
  }
}
export function ride(kind,shade='#4e96cb',distant=false){
  const {box,ball,tube,add,done}=model();
  const dark='#151f30',silver='#c2d4dc',glass='#263d54';
  const wheel=(x,y,z,w)=>{
    for(const [r,d,c] of [[.33,w,dark],[.204,w+.019,silver],[.103,w+.028,dark]])add(new T.CylinderGeometry(r,r,d,22).rotateZ(Math.PI/2),c,x,y,z);
  };
  if(kind==='car'){
    // Seen across a block, keep the silhouette without drawing 12 wheel
    // cylinders, door trim and mirrors on every parked car.
    if(distant){
      box(0,.56,0,1.84,.72,4.04,shade);
      box(0,1.16,.27,1.58,.49,2.22,glass);
      box(0,1.43,.28,1.53,.12,1.69,shade);
      for(const z of [-1.31,1.3])box(0,.26,z,1.941,.51,.62,dark);
      return done();
    }
    // Loft the hood, fenders and cabin from transverse sections.
    function shell(rows,color){
      const points=[];
      let prev;
      for(const [z,w,y,h] of rows){
        const ring=[[-w*.85,y,z],[-w,y+.09,z],[-w,h-.08,z],[-w*.88,h,z],[w*.88,h,z],[w,h-.08,z],[w,y+.09,z],[w*.85,y,z]];
        if(prev)for(let j=0;j<8;j++){
          const k=(j+1)%8;
          points.push(...prev[j],...ring[j],...ring[k],...prev[j],...ring[k],...prev[k]);
        }
        if(rows[0][0]===z||rows.at(-1)[0]===z)for(let j=1;j<7;j++){
          points.push(...ring[0],...ring[j],...ring[j+1],...ring[0],...ring[j+1],...ring[j]);
        }
        prev=ring;
      }
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));geometry.computeVertexNormals();
      add(geometry,color,0,0,0);
    }
    shell([[-2.05,.73,.32,.73],[-1.86,.9,.23,.82],[-1.3,.94,.24,.91],[-.85,.93,.25,.96],[.45,.94,.25,1.01],[1.38,.95,.23,1.04],[1.92,.88,.25,.94],[2.05,.8,.32,.86]],shade);
    shell([[-1.02,.846,.78,.94],[-.32,.758,.79,1.45],[.52,.76,.82,1.47],[.87,.773,.83,1.43],[1.58,.822,.85,1.012]],glass);
    shell([[-.413,.696,1.375,1.467],[-.11,.725,1.401,1.52],[.64,.726,1.402,1.513],[.939,.701,1.367,1.46]],shade);
    box(0,.315,2.036,1.52,.121,.084,dark);box(0,.695,2.05,1.47,.09,.023,dark);
    box(0,.857,2.017,1.61,.047,.112,shade);
    box(0,1.413,.987,.65,.032,.044,'#cb1827');
    add(new T.BoxGeometry(.016,.25,.017).rotateX(-.16),dark,0,1.608,.59);
    for(const s of [-1,1]){
      wheel(s*.875,.332,-1.31,.21);wheel(s*.875,.332,1.3,.21);
      for(const [z,rot,tilt,w] of [[-.686,.944,.165,.072],[.183,0,.13,.091],[1.176,-.994,.136,.15]]){
        add(new T.BoxGeometry(.095,.482/Math.cos(rot),w).rotateX(rot).rotateZ(s*tilt),shade,s*.799,1.196,z);
      }
      box(s*.945,.302,0,.022,.081,1.85,dark);
      for(const z of [.013,.761])box(s*.938,.896,z,.024,.038,.16,silver);
      box(s*.532,.684,-2.031,.39,.102,.058,'#fff5b3');box(s*.601,.696,2.043,.419,.133,.055,'#dc2732');
      box(s*.577,.68,2.076,.321,.025,.007,'#ffb58e');
      box(s*.567,.323,2.081,.203,.071,.026,silver);
      ball(s*.961,1.07,-.818,.145,.067,.081,shade);
    }
    box(0,.515,2.055,.372,.145,.022,whitePlate);
    box(0,.553,-2.047,.647,.179,.04,dark);
  }else{
    for(const z of [-.594,.594]){
      add(new T.TorusGeometry(.317,.032,6,30).rotateY(Math.PI/2),dark,0,.35,z);
      for(let i=0;i<9;i++)add(new T.BoxGeometry(.009,.614,.009).rotateX(i*.35),silver,0,.35,z);
      add(new T.BoxGeometry(.038,.632,.038).rotateX(z>0?-1:.21),shade,0,.547,z*.64);
    }
    add(new T.BoxGeometry(.054,.09,.685).rotateX(.59),shade,0,.583,-.243);
    tube(0,.608,.066,.038,.512,shade);box(0,.858,.067,.201,.051,.248,dark);
    tube(0,.777,-.519,.026,.694,silver);box(0,1.089,-.519,.695,.047,.05,dark);
  }
  return done();
}
const whitePlate='#f5f6f2';

export function wardrobe(root,player,save){
  root.innerHTML=`<div class="mirror"><canvas id="fitting" aria-label="Drag to turn your character"></canvas>
    <div><button class="turn" aria-label="Turn left">↶</button><button id="detailView">Face view</button><button class="turn" aria-label="Turn right">↷</button></div></div>
    <div class="closet"><h2>Locker</h2><div id="styles"><div id="looks"></div></div><button class="apply">Wear outfit</button></div>`;
  const canvas=root.querySelector('canvas'),panel=root.querySelector('#styles');
  const stage=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,20);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  const look=outfit(player.state.outfit),inputs=[],tilt=root.querySelector('#detailView');
  const light=new T.DirectionalLight(0xfff0d9,2.15),rim=new T.DirectionalLight(0xd2eaff,2.5);
  light.position.set(3,4,-4);rim.position.set(-3,3,2);
  stage.add(light,rim,new T.HemisphereLight(0xf7fbff,0xffead6,1.77));
  let avatar,angle=.19,face=false,lastX;
  function draw(){
    avatar.rotation.y=angle;
    renderer.render(stage,camera);
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w*2,h*2,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
    const y=face?1.54:.91,z=(face?1.12:3.62)*Math.max(1,(face?.83:.43)/camera.aspect);
    camera.position.set(0,y+(face?.06:.17),-z);camera.lookAt(0,y,0);draw();
  }
  function zoom(on){
    face=on;tilt.textContent=face?'Full outfit':'Face view';
    resize();
  }
  tilt.onclick=()=>zoom(!face);
  const observer=new ResizeObserver(resize);
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);lastX=e.clientX};
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return;
    angle+=(e.clientX-lastX)*.017;lastX=e.clientX;draw();
  };
  root.querySelectorAll('.turn').forEach((b,i)=>b.onclick=()=>{angle+=(i?1:-1)*Math.PI/4;draw()});
  function refresh(){
    if(avatar){stage.remove(avatar);disposeAvatar(avatar)}
    avatar=character(look);
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78});
    avatar.traverse(part=>{if(part.isMesh){part.material.dispose();part.material=mat}});
    pose(avatar,0,false);
    avatar.children[3].rotation.z=.045;avatar.children[3].rotation.y=-.125;
    stage.add(avatar);
    inputs.forEach((s,i)=>s.selectedIndex=look[i]);
    root.querySelectorAll('[data-slot]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.value)===look[b.dataset.slot])));
    resize();
  }
  for(const [label,values] of Object.entries(looks)){
    const b=document.createElement('button');b.textContent=label;b.className='soft';
    b.onclick=()=>{
      [look[0],look[1],look[2],look[3],look[5],look[6],look[7]]=values;
      angle=.19;zoom(false);refresh();
    };
    root.querySelector('#looks').append(b);
  }
  for(const i of [0,2,1,6,5,7,3,8,4]){
    const [name,options]=choices[i];
    const swatches=i===4?tones:i===2||i===6?fabrics:i===8?hairColors:null;
    if(swatches){
      const line=document.createElement('div');line.className='swatches';
      line.setAttribute('role','group');line.setAttribute('aria-label',name);
      if(i===4){line.id='tones';line.innerHTML='<strong>Skin tone</strong>'}
      for(const index of i===4?[4,0,1,5,6,2,3,7]:Object.keys(options)){
        const b=document.createElement('button'),color=options[index];
        b.setAttribute('aria-label',color+' '+name.toLowerCase());b.title=color;
        b.value=index;b.style.background=swatches[color];b.dataset.slot=i;
        b.onclick=()=>{look[i]=Number(index);if(i===2||i===6)zoom(false);refresh()};
        line.append(b);
      }
      panel.append(line);
    }else{
      const line=document.createElement('label');line.textContent=name;
      const select=document.createElement('select');
      for(const text of options)select.add(new Option(text));
      inputs[i]=select;
      select.onchange=()=>{
        look[i]=select.selectedIndex;
        if(i===1)look[6]=bottomColors[look[1]];
        if(i===5)angle=.08;
        zoom(i===3||i===5);refresh();
      };
      line.append(select);panel.append(line);
    }
  }
  root.querySelector('.apply').onclick=()=>save(look);
  refresh();observer.observe(canvas);
  return ()=>{observer.disconnect();disposeAvatar(avatar);renderer.dispose()};
}
export function disposeAvatar(a){a.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}

