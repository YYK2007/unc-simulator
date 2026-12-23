// Al's and Cat Tales each have a second space off the service room.
// The openings match indoor.mjs. No artwork or photographs are embedded.
import * as T from 'three';
import {parts,texture} from './lenoirModel.js';
import {windowLight} from './lenoirSurfaces.js';

const blue='#679fca',iron='#303031',oak='#ab6b3f',milk='#fff2d9';
export function patio(g,signs,plan){
  const {box,round,rod,add}=g;
  // Looking out from the kitchen toward the picnic area on the street.
  for(const [z,d] of [[1.005,4.63],[6.927,1.811]]){
    box(-3.72,1.767,z,.127,3.551,d,milk);
    for(let i=0;i<20;i++)box(-3.72,.081+i*.166,z,.159,.014,d,'#d8b991');
  }
  for(const z of [3.33,6.03])box(-3.74,1.78,z,.206,3.56,.113,blue);
  box(-3.74,3.167,4.68,.192,.769,2.716,blue);
  signs.sign('PATIO',-3.631,3.163,4.68,1.631,.489,Math.PI/2,milk,'#3e6b7d');
  box(-6.244,-.044,4.145,4.909,.088,7.399,'#999485');
  box(-6.219,1.746,.535,4.969,3.499,.161,'#956845');
  for(let j=0;j<19;j++)box(-6.219,.107+j*.182,.625,4.969,.025,.03,oak);
  for(let i=0;i<5;i++){
    const z=.685+i*1.775;
    box(-8.49,1.515,z,.133,3.03,.133,'#5a3b27');
    box(-8.49,.979,z,.169,.049,.184,iron);
    if(i%2===0)box(-6.149,3.028,z,4.833,.139,.162,oak);
  }
  box(-8.47,3.052,4.246,.168,.194,7.274,oak);
  for(let i=0;i<18;i++)box(-7.859+i*.226,3.173,4.236,.126,.131,7.266,oak);
  box(-8.458,.953,4.239,.059,.052,7.179,iron);
  box(-8.458,.071,4.239,.059,.05,7.179,iron);
  for(let i=0;i<34;i++)box(-8.46,.509,.736+.211*i,.031,.9,.028,iron);
  for(let i=0;i<5;i++){
    const z=-5+5*i;
    box(-16,2.641,z,6,5.29,4.965,i%2?'#a3523e':'#7a473c');
    box(-12.91,1.804,z,.374,2.93,4.181,'#41555c');
    round(-10.572,1.961,z,.165,3.98,'#543725',.104,8);
    for(let j=0;j<7;j++)g.oval(-10.739+1.34*Math.sin(j*2.326),4.95+j%2,-.652+z+1.6*Math.cos(j*2.326),1.391,1.46,1.77,j%2?'#618338':'#7a9649',6);
  }
  box(-10.98,-.084,4.01,4.97,.137,22.41,'#b2a58f');
  for(const {x,z} of plan.tables){
    // Long picnic planks, A-frame supports and the original blue fabric color.
    for(let j=-3;j<=3;j++)box(x,.774,z+j*.129,1.986,.08,.125,j%2?'#bc8150':oak);
    for(const k of [-1,1]){
      box(x,.486,z+k*.65,1.986,.091,.332,'#77b1dc');
      box(x+k*.707,.392,z,.099,.09,1.61,oak);
      for(const d of [-1,1])rod([x+k*.708,.037,z+d*.592],[x+k*.708,.718,z+d*.299],.094,oak,.094,4);
    }
    round(x,1.753,z,.028,2.06,iron,.028,8);
    add(new T.CylinderGeometry(.085,1.569,.57,8,1,true),x,2.708,z,'#277cbc');
    add(new T.CylinderGeometry(1.57,1.57,.148,8,1,true),x,2.352,z,'#2668a9');
    add(new T.CylinderGeometry(.085,1.561,.565,8,1,true).scale(1,1,-1),x,2.698,z,blue);
    for(let i=0;i<8;i++)rod([x,2.655,z],[x+Math.sin(i*.7854)*1.544,2.384,z+Math.cos(i*.7854)*1.544],.014,milk,.014,4);
    for(const d of [-1,1]){
      round(x+.04,.937,z+d*.076,.048,.221,d>0?'#c63724':'#e49b2a',.041,7);
      round(x+.04,1.084,z+d*.076,.031,.087,milk,.009,6);
    }
  }
}

export function lounge(scene,g,signs,plan){
  const {box,round}=g;
  const part=3.278,wall=9.142;
  box(6.209,3.92,4.387,5.947,.122,6.97,milk);
  box(6.209,1.96,.687,5.947,3.92,.11,'#7fa48b');
  box(6.209,1.96,7.797,5.947,3.92,.108,'#a8bcb3');
  const light=new T.Mesh(new T.PlaneGeometry(4.611,2.17),windowLight());
  light.rotation.y=Math.PI;light.position.set(6.23,2.101,7.729);scene.add(light);
  for(const x of [3.919,5.457,6.993,8.526])box(x,2.1,7.69,.057,2.231,.048,iron);
  // One original floral pattern, in the sage and ivory of the lounge photographs.
  const flowers=texture(1024,512,c=>{
    c.fillStyle='#799c88';c.fillRect(0,0,1024,512);
    for(let j=-1;j<3;j++)for(let i=0;i<5;i++){
      const x=i*262+j*109,y=j*219+121;
      for(let k=0;k<9;k++){
        const a=.698*k+i*.4;
        c.beginPath();c.ellipse(x+45*Math.sin(a),y+45*Math.cos(a),31,57,-a,0,6.29);
        c.fillStyle=k%2?'#e9e4d4':'#fff8ef';c.fill();c.strokeStyle='#999888';c.stroke();
      }
      c.beginPath();c.arc(x,y,18,0,6.29);c.fillStyle='#b8a78d';c.fill();
    }
  });
  const floral=new T.Mesh(new T.PlaneGeometry(7.18,3.94),new T.MeshLambertMaterial({map:flowers}));
  floral.position.set(wall,1.962,4.24);floral.rotation.y=-Math.PI/2;scene.add(floral);
  const glass=new T.MeshBasicMaterial({color:0xcbe6fd,transparent:true,opacity:.114,depthWrite:false});
  for(const [z,depth] of [[2.26,3.26],[6.641,2.351]]){
    const pane=new T.Mesh(new T.BoxGeometry(.036,3.11,depth),glass);
    pane.position.set(part,1.56,z);scene.add(pane);
    for(const s of [-1,1])box(part,1.56,z+s*(depth*.5-.031),.096,3.146,.067,iron);
    box(part,.27,z,.112,.554,depth,iron);
    box(part,1.087,z,.069,.063,depth,iron);
  }
  box(part,3.405,4.221,.128,.966,7.221,'#68917f');
  signs.sign('CAT LOUNGE',part-.074,3.289,4.688,2.417,.572,Math.PI/2,milk,'#4a685e');
  box(5.996,.017,4.482,3.776,.034,3.33,'#c3b099');
  for(let i=0;i<4;i++)box(5.996,.035,3.143+i*.898,3.771,.005,.055,'#e0d3bb');
  for(const chair of plan.chairs.filter(c=>c.x>8)){
    const z=chair.z;
    box(8.6,.358,z,.952,.672,1.898,'#58464b');
    box(8.91,.825,z,.357,.789,1.921,'#797277');
    box(8.429,.45,z,.856,.146,1.904,'#a69d99');
    for(const k of [-1,1]){
      box(8.571,.771,z+.662*k,.242,.493,.486,k===1?'#d38d9e':'#efc1b8',k*.202);
      box(8.35,.528,z+k*.73,.739,.028,.461,'#c8ada8');
    }
    round(7.832,.79,z,.35,.058,blue,.357,18);
    for(let j=0;j<3;j++)round(7.832+.249*Math.cos(j*2.094),.384,z+.249*Math.sin(j*2.094),.025,.774,iron,.019,6);
  }
  for(let i=0;i<4;i++){
    const x=4.08+i*.771,h=[.562,1.22,1.78,.53][i];
    round(x,h/2,1.379,.098,h,'#b7895d',.091,8);
    box(x,h,1.379,.739,.075,.738,'#ded1be');
  }
  round(5.29,.193,7.031,.533,.383,'#b37959',.464,14);
  round(5.29,.416,7.031,.447,.112,'#e6c39c',.437,14);
  function cat(x,y,z,angle,c,nap){
    const a=parts();
    a.oval(0,.136,0,.183,nap?.109:.161,.235,c);
    a.oval(0,nap?.15:.289,.155,.138,.122,.128,c);
    const h=nap?.146:.281;
    for(const s of [-1,1]){
      a.round(s*.081,h+.109,.143,.058,.134,c,.004,5);
      a.oval(s*.064,h+.018,.268,.014,nap?.004:.023,.011,'#222321',7);
      a.oval(s*.078,.036,.149,.049,.031,.091,milk,7);
      for(let i=0;i<3;i++)a.rod([s*.048,h-.025,.269],[s*.172,h-.05+.021*i,.249],.0022,milk,.0014,4);
    }
    a.oval(0,h-.019,.293,.014,.01,.009,'#d58f99',7);
    for(let k=0;k<8;k++)a.oval(Math.sin(k*.29)*.192,.043,-.145-k*.022,.054,.04,.048,c,6);
    g.add(a.geometry().rotateY(angle),x,y,z);
  }
  cat(4.859,1.271,1.336,-.633,'#d38a46',false);
  cat(5.614,1.819,1.483,.33,'#353438',true);
  cat(8.337,.549,5.445,-1.37,'#906654',true);
  cat(5.299,.477,6.944,2.842,'#686875',false);
  // A black-and-white cat trails visitors a few steps across the rug.
  const pet=parts();
  pet.oval(0,.192,0,.103,.118,.233,'#302a2b',10);
  pet.oval(0,.301,.176,.116,.112,.114,'#353030',11);
  pet.oval(0,.268,.263,.069,.052,.044,milk);
  for(const k of [-1,1]){
    pet.round(k*.073,.398,.166,.05,.119,'#302a2b',.002,5);
    pet.oval(k*.048,.332,.271,.016,.019,.01,'#9cba47',8);
    for(const z of [-.14,.153]){
      pet.round(k*.071,.109,z,.033,.165,'#302a2b',.029,7);
      pet.oval(k*.071,.048,z+.021,.037,.026,.064,milk,7);
    }
  }
  pet.rod([0,.205,-.189],[.087,.483,-.265],.027,'#302a2b',.019);
  pet.rod([.087,.478,-.265],[.135,.517,-.195],.022,'#302a2b',.013);
  const follower=pet.finish(scene);
  follower.position.set(5.948,.014,4.129);
  plan.update=(dt,camera,p)=>{
    const dx=p.x-follower.position.x,dz=p.z-follower.position.z;
    const d=Math.hypot(dx,dz),visit=p.x>3.88&&d>.86;
    const f=1-Math.exp(-dt*.844);
    if(visit||p.x<3.44){
      follower.position.x+=f*((visit?T.MathUtils.clamp(p.x,4.49,6.984):5.948)-follower.position.x);
      follower.position.z+=f*((visit?T.MathUtils.clamp(p.z,2.584,5.813):4.129)-follower.position.z);
    }
    if(d>.08)follower.rotation.y=Math.atan2(dx,dz);
    if(visit)follower.position.y=.016+.008*Math.sin(performance.now()*.017);
  };
}
