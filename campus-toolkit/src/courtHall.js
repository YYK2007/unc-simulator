import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from './geom.js';

const pi=Math.PI,blue='#7bafd4',white='#fffdf4',navy='#13294b',sides=[-1,1];
function canvas(width,height){
  const el=document.createElement('canvas');
  el.width=width;el.height=height;
  const texture=new T.CanvasTexture(el);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

// Court coordinates match the shared simulation. Paint the boards and lines in
// one continuous sheet so they stay flush when viewed at a grazing angle.
function hardwood(gym,rams){
  const tex=canvas(2048,1024),ctx=tex.image.getContext('2d'),random=rng(12);
  tex.anisotropy=8;
  ctx.translate(1024,512);ctx.scale(2048/720,1024/360);
  const boards=gym?['#edc789','#f3ce98','#f6d8a3','#eaca98']:['#ecbb7a','#f8ca85','#eebe77','#f4c580'];
  ctx.fillStyle=boards[0];ctx.fillRect(-360,-180,720,360);
  for(let row=-50;row<50;row++){
    for(let x=-360-random()*48;x<360;){
      const w=32+random()*51,y=row*3.6;
      ctx.fillStyle=boards[Math.floor(random()*4)];
      ctx.fillRect(x,y,w,3.64);
      ctx.fillStyle='rgba(118,67,29,.25)';ctx.fillRect(x,y,w,.14);ctx.fillRect(x,y,.13,3.6);
      for(let j=0;j<5;j++){
        ctx.fillStyle='rgba(119,69,20,'+random()*.17+')';
        ctx.fillRect(x+random()*w*.35,y+random()*3.6,random()*w*.6,.19);
      }
      x+=w;
    }
  }
  const ink=gym?'#303842':white;
  const stroke=(x,y,w,h,color=ink,size=1.6)=>{
    ctx.strokeStyle=color;ctx.lineWidth=size;ctx.strokeRect(x,y,w,h);
  };
  const circle=(x,r,start=0,end=2*pi)=>{
    ctx.beginPath();ctx.arc(x,0,r,start,end);ctx.stroke();
  };
  if(!gym){
    stroke(-309,-159,618,318,blue,21);
  }else if(rams){
    stroke(-158,-83,316,166,'#6596b9',1.3);
    stroke(-57,-83,114,166,'#6596b9',1.3);
  }
  stroke(-298,-148,596,296);
  ctx.fillStyle=ink;ctx.fillRect(-.8,-148,1.6,296);
  for(const s of sides){
    ctx.save();ctx.scale(s,s);
    if(!gym){
      ctx.fillStyle=blue;ctx.fillRect(184,-47,113,94);
      ctx.save();ctx.translate(309,0);ctx.rotate(pi/2);
      ctx.font='900 21px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle=white;ctx.fillText('CHAPEL HILL',0,0,242);
      ctx.restore();
    }
    stroke(184,-47,114,94);ctx.fillStyle=ink;
    for(const k of sides){
      ctx.fillRect(262,145*k-.8,36,1.6);
      for(let i=0;i<4;i++)ctx.fillRect(204+i*20,k*50-3,1.65,6);
    }
    circle(262,145,pi/2,1.5*pi);circle(262,26,pi/2,1.5*pi);
    circle(184,46,pi/2,1.5*pi);
    ctx.setLineDash([6,5]);circle(184,46,-pi/2,pi/2);ctx.restore();
  }
  circle(0,38);
  ctx.fillStyle=gym?(rams?'#eed6a2':'#f4e6bd'):blue;ctx.fill();ctx.stroke();
  // Painted basketball with the seams following the center circle.
  ctx.rotate(-pi/6);
  ctx.strokeStyle=navy;ctx.lineWidth=2.1;circle(0,22);
  ctx.beginPath();
  ctx.moveTo(-22,0);ctx.lineTo(22,0);ctx.moveTo(0,-22);ctx.lineTo(0,22);
  for(const s of sides){ctx.moveTo(s*15,-16);ctx.quadraticCurveTo(0,0,s*15,16)}
  ctx.stroke();
  return tex;
}

// The lower bowl's tread edges also define the fan rows and the sloped aisles.
function rim(i){
  const x=346+11*i,z=191+11*i,c=41+6.4*i;
  return [[x,z-c],[x-c,z],[-x+c,z],[-x,z-c],[-x,-z+c],[-x+c,-z],[x-c,-z],[x,-z+c]];
}
export function basketballSeats(fan,small){
  for(let i=0;i<(small?12:15);i++){
    const row=rim(i);
    row.forEach(([x,z],j)=>{
      const [u,v]=row[(j+1)%8],count=j%4===1?68:j%4===3?30:Math.round(5+i*.85);
      for(let k=0;k<count;k++){
        if(k%10===0)continue;
        const t=k/count;
        fan(x+(u-x)*t,3+i*7,z+(v-z)*t);
      }
    });
  }
}

export function courtHall(scene,name,gym,{box,add,merge}){
  const rams=name.includes('Ram'),woollen=name.includes('Woollen'),small=name.includes('Carmichael');
  const parquet=hardwood(gym,rams),display=canvas(640,224),signs=canvas(1024,512);
  const tiles=[],screens=[],labels=[],ctx=signs.image.getContext('2d');
  const neighbors=rams||woollen?[-360,0,360]:[0];
  for(const z of neighbors)tiles.push(new T.PlaneGeometry(720,360).rotateX(-pi/2).translate(0,0,z));
  const floor=new T.Mesh(mergeGeometries(tiles),new T.MeshPhongMaterial({map:parquet,specular:0x706157,shininess:38}));
  floor.receiveShadow=true;scene.add(floor);
  const beam=(x,y,z,u,v,w,size,color)=>{
    const dir=new T.Vector3(u-x,v-y,w-z);
    const bar=new T.BoxGeometry(size,dir.length(),size);
    bar.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
    add(bar,color,(x+u)/2,(y+v)/2,(z+w)/2);
  };
  function screen(x,y,z,yaw,width,height){
    screens.push(new T.PlaneGeometry(width,height).rotateY(yaw).translate(x,y,z));
    add(new T.BoxGeometry(width+6,height+6,5).rotateY(yaw),navy,x-3*Math.sin(yaw),y,z-3*Math.cos(yaw));
  }
  // All static signs, ribbon lights and championship banners use a single atlas.
  function label(x,y,z,yaw,width,height,left,top,w,h){
    const panel=new T.PlaneGeometry(width,height).rotateY(yaw).translate(x,y,z),uv=panel.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,(left+uv.getX(i)*w)/1024,1-(top+(1-uv.getY(i))*h)/512);
    labels.push(panel);
  }
  const title=rams?'RAMS HEAD':woollen?'WOOLLEN GYM':gym?name.toUpperCase():small?'CARMICHAEL ARENA':'SMITH CENTER';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=navy;ctx.fillRect(0,0,1024,512);
  ctx.font='bold 76px Georgia, serif';ctx.fillStyle=white;ctx.fillText(title,512,62,950);
  ctx.fillStyle=blue;ctx.fillRect(0,122,1024,8);
  for(const y of [31,69,107])for(const x of [31,993]){
    ctx.save();ctx.translate(x,y);ctx.rotate(pi/4);ctx.fillRect(-12,-12,24,24);ctx.restore();
  }
  const sign=(x,y,z,a,w,h)=>label(x,y,z,a,w,h,1,1,1022,129);
  const depth=neighbors.length*180,top=gym?208:small?248:327;
  const steel=gym?'#e5e1d7':small?'#263442':'#72869a';
  const shade=gym?rams?'#9caeba':'#eae1cc':small?'#ad9073':'#536276';
  const lamp=new T.Color(2.7,2.65,2.45);
  // The suspended gym goals brace against the lower chords of the trusses.
  if(gym){
    box(0,top,0,754,5,depth*2,shade);
    for(let j=-6;j<=6;j++)box(j*56,top-6,0,2,7,depth*2,steel);
    for(const s of sides){
      for(const x of [281,336])box(s*x,176,0,3,3,depth*2,steel);
      add(new T.CylinderGeometry(9,9,depth*2,10).rotateX(pi/2),rams?'#bfc2c6':'#fbefd4',s*154,191,0);
    }
    for(let j=-neighbors.length;j<=neighbors.length;j++){
      const z=j*162;
      box(0,top-32,z,738,3,3,steel);
      for(let k=-6;k<6;k++)beam(k*61,top-(k%2?5:32),z,(k+1)*61,top-(k%2?32:5),z,2.3,steel);
      for(let k=-2;k<=2;k++){
        box(k*134,172,z,1.1,17,1.1,steel);
        add(new T.CylinderGeometry(4,9,6,8),steel,k*134,162,z);
        add(new T.CylinderGeometry(8,8,2,8),lamp,k*134,158,z);
      }
    }
  }else{
    const rx=small?537:644,rz=small?384:489;
    box(0,top+2,0,rx*2,5,rz*2,shade);
    for(let i=0;i<32;i++){
      const a=i*pi/16,x=rx*Math.sin(a),z=rz*Math.cos(a);
      beam(x,top-72,z,x*.23,top-12,z*.23,5,steel);
      beam(x,top-70,z,x,top,z,4,steel);
      for(const t of [.45,.73]){
        box(x*t,top-76*t-7,z*t,15,5,15,navy);
        box(x*t,top-76*t-10,z*t,13,2,13,lamp);
      }
    }
    for(const t of [.22,.47,.74,1]){
      const ring=new T.TorusGeometry(1,.008,5,32).rotateX(pi/2).scale(rx*t,420,rz*t);
      add(ring,steel,0,top-76*t,0);
    }
    if(small){
      box(0,154,0,117,73,117,navy);
      box(0,119,0,119,4,119,blue);
      add(new T.BoxGeometry(55,2,55).rotateY(pi/4),blue,0,116,0);
      add(new T.BoxGeometry(37,2,37).rotateY(pi/4),white,0,114,0);
      for(const s of sides){
        screen(s*60,154,0,s*pi/2,108,54);
        screen(0,154,s*60,s<0?pi:0,108,54);
        box(s*38,219,0,3,59,3,steel);
      }
    }else{
      // Lattice girders run diagonally above the long corner boards.
      for(const s of sides)for(const k of sides){
        beam(0,311,0,s*470,249,k*352,6,steel);
        beam(0,323,0,s*470,273,k*352,5,steel);
        for(let j=0;j<14;j++){
          const t=j/14,u=(j+1)/14;
          beam(s*470*t,311-62*t,k*352*t,s*470*u,323-50*u,k*352*u,3,steel);
        }
      }
    }
  }
  const roof=merge();scene.add(roof);
  if(gym){
    const brick='#a2634e',wall=rams?'#f3dfc0':'#faf7ee',pad=rams?'#625f75':'#25629d';
    const post=rams?'#263341':white;
    for(const s of sides){
      const yaw=-s*pi/2;
      box(0,104,s*(depth+4),736,214,8,wall);
      box(0,4,s*(depth-1),720,8,3,navy);
      box(s*364,104,0,8,214,depth*2,woollen?brick:wall);
      box(s*358,33,0,6,66,depth*2,wall);
      box(s*354,2,0,3,4,depth*2,navy);
      if(rams){
        // A two-lane, open-sided perimeter track above the padded wall.
        box(s*331,81,0,58,8,depth*2,wall);
        box(0,81,s*(depth-29),606,8,58,wall);
        box(s*333,85,0,17,1,depth*2,blue);
        box(0,85,s*(depth-27),647,1,17,blue);
        for(const y of [91,99,107]){
          box(s*302,y,0,2,1.4,depth*2-114,white);
          box(0,y,s*(depth-58),605,1.4,2,white);
        }
        for(let j=-15;j<=15;j++)box(s*302,96,j*32,2,23,2,white);
        for(let j=-9;j<=9;j++)box(j*33,96,s*(depth-58),2,23,2,white);
        for(let j=-2;j<=2;j++){
          box(j*120,130,s*(depth-1),49,67,2,white);
          box(j*120,130,s*(depth-3),43,61,2,'#d5edff');
          box(j*120,130,s*(depth-5),2,62,2,white);
        }
      }else{
        box(0,22,s*(depth-3),613,44,6,pad);
        box(s*355,68,0,11,4,depth*2,white);
      }
      for(let j=0;j<neighbors.length*4;j++){
        const z=-depth+45+90*j;
        if(woollen){
          box(s*356,137,z-43,11,141,9,'#844a39');
          box(s*353,192,z-43,18,9,16,'#e9d5ba');
          const glass=s>0?'#b8d7e9':'#b56e51';
          box(s*358,104,z,4,64,49,glass);
          add(new T.CircleGeometry(24.5,12,0,pi).rotateY(yaw),glass,s*355,136,z);
          add(new T.TorusGeometry(26.1,2.6,4,12,pi).rotateY(yaw),'#724435',s*354,136,z);
          for(const k of sides)box(s*354,103,z+26*k,4,67,5,'#724435');
          if(s>0){
            for(let k=-2;k<=2;k++)box(353,114,z+k*8,2,85-4*k*k,1.4,'#596470');
            for(let k=0;k<=4;k++)box(352,79+k*17,z,2,1.8,k===4?46:49,'#596470');
            for(let k=-1;k<=1;k++)box(354,39,z+11*k,3,31,9,'#dff3ff');
          }
        }else if(!rams||s>0){
          box(s*358,132,z,4,73,51,white);
          box(s*355,132,z,3,66,46,'#d5edff');
          box(s*353,132,z,2,66,2,white);
          box(s*353,145,z,2,2,47,white);
        }
        if(j%4===0||j%4===3){
          box(s*354,23,z,4,46,36,'#afa695');
          for(const k of sides){
            box(s*351,22,z+k*8,2,44,15,wall);
            box(s*349,21,z+k*8,1,1.5,11,'#716e67');
          }
          box(s*352,51,z,3,4,10,'#b84530');
        }
      }
      for(const z of neighbors){
        for(let j=-3;j<=3;j++)box(s*352,22,z+j*16,5,41,15.6,pad);
        // Fold-up goal supports. The interactive rim and net stay in venue.js.
        box(s*281,125,z,4,110,4,post);
        for(const k of sides)beam(s*281,95,z,s*281,176,z+k*35,2.1,post);
        beam(s*281,82,z,s*336,175,z,2,post);
        box(s*278,67,z,7,6,16,post);
        if(z){
          box(s*275,67,z,2,26,48,'#9cb9c8');
          box(s*275,54,z,4,3,49,pad);
          add(new T.TorusGeometry(9.5,1,4,16).rotateX(pi/2),'#df4923',s*262,58,z);
          add(new T.CylinderGeometry(8,5.5,12,8),white,s*262,51,z);
        }
      }
      const x=rams?298:349;
      screen(s*x,rams?96:109,s*111,yaw,83,29);
      sign(s*(x-1),rams?96:109,-s*114,yaw,115,15);
    }
  }else{
    // A continuous eight-sided bowl with real tread edges and a brighter gallery.
    const steps=small?12:15;
    function band(a,b,y,h,color){
      const va=rim(a),vb=rim(b);
      for(let j=0;j<8;j++){
        const k=(j+1)%8;
        const p=(v,t)=>new T.Vector3(v[0],t,v[1]);
        const g=new T.BufferGeometry().setFromPoints([p(va[j],y),p(vb[j],h),p(vb[k],h),p(va[j],y),p(vb[k],h),p(va[k],y)]);
        g.computeVertexNormals();add(g,color,0,0,0);
      }
    }
    band(-4,-.5,-.7,-.7,'#b08c63');
    for(let i=0;i<steps;i++){
      band(i-.5,i-.5,7*i-4,7*i+3,'#5a7491');
      band(i-.5,i+.5,7*i+3,7*i+3,'#847e72');
    }
    const lip=steps*7+16;
    band(steps-.5,steps-.5,lip-21,lip+17,'#354971');
    band(steps-.55,steps-.55,lip+1,lip+13,blue);
    band(steps-.57,steps-.57,lip+13,lip+15,white);
    band(steps-.5,steps+1,lip+17,lip+17,'#4b647e');
    const upper=small?4:10;
    // A painted seat strip on each high riser avoids another crowd draw.
    const random=rng(18);
    ctx.fillStyle='#243d5a';ctx.fillRect(0,464,1024,48);
    for(let j=0;j<64;j++){
      if(j%10===0){ctx.fillStyle='#928b81';ctx.fillRect(j*16,464,16,48);continue}
      ctx.fillStyle=['#e1ebee','#537bb3','#a3c7df','#5794b9'][Math.floor(random()*4)];
      ctx.fillRect(j*16+1,480,14,27);
      ctx.fillStyle=random()>.5?'#c68759':'#503626';ctx.fillRect(j*16+4,468,8,11);
    }
    for(let i=0;i<upper;i++){
      const level=lip+17+8*i,row=steps+i+1;
      const rowEdge=rim(row);
      rowEdge.forEach(([x,z],j)=>{
        const [u,v]=rowEdge[(j+1)%8],width=Math.hypot(u-x,v-z);
        label((x+u)/2,level+4,(z+v)/2,Math.atan2(z-v,u-x),width,8,1,466,Math.min(1022,width*1.3),44);
      });
      band(row,row+1,level+8,level+8,'#243d5a');
    }
    const outer=steps+upper+1;
    band(outer,outer,lip+17+upper*8,top+1,small?'#303744':'#233853');
    const edge=346+11*(steps-.5),rear=191+11*(steps-.5);
    for(const s of sides){
      for(let j=-2;j<=2;j++){
        sign(s*(edge-2),lip+7,82*j,-s*pi/2,80,12);
        sign(j*126,lip+7,s*(rear-2),s>0?pi:0,109,12);
      }
      box(0,11,s*174,180,22,7,navy);
      sign(0,11,s*170,s>0?pi:0,163,20);
      for(const k of sides){
        // Bench chairs beside the scorer's table.
        for(let i=0;i<11;i++){
          const u=k*(111+15*i);
          box(u,7,s*174,13,5,12,navy);
          box(u,14,s*179,13,12,3,blue);
        }
        if(!small){
          screen(s*449,217,k*308,Math.atan2(-s,-k),264,51);
          for(const t of sides)box(s*(452+t*78),283,k*(311-t*78),3,89,3,steel);
        }
      }
    }
    const years=small?['1994']:['1924','1957','1982','1993','2005','2009','2017'];
    const x=small?394:449,y=small?158:204;
    ctx.fillStyle=white;ctx.fillRect(0,150,1024,304);
    years.forEach((year,i)=>{
      const u=72+144*i;
      ctx.fillStyle=blue;ctx.fillRect(u-61,175,122,16);ctx.fillRect(u-61,412,122,16);
      ctx.fillStyle=navy;ctx.font='bold 22px Georgia,serif';ctx.fillText('NATIONAL',u,221,129);
      ctx.font='bold 53px Georgia,serif';ctx.fillText(year,u,296,130);
      ctx.font='bold 19px system-ui';ctx.fillText('CHAMPIONS',u,369,124);
      label(x,y,small?0:(i-3)*44,-pi/2,39,small?58:73,u-70,152,140,300);
    });
    for(const s of sides){
      box(s*x,y+33,0,3,3,319,steel);
      box(0,y+33,s*(rear-26),505,3,3,steel);
      for(const i of [-1,0,1]){
        box(s*x,(y+33+top)/2,i*137,2,top-y-33,2,steel);
        box(i*207,(y+33+top)/2,s*(rear-26),2,top-y-33,2,steel);
      }
      for(let j=-4;j<=4;j++){
        if(s>0&&(!small||j===0))continue;
        box(s*x,y,j*36,2,64,29,blue);
        for(const k of sides)box(s*(x-2),y+k*21,j*36,2,3,29,white);
        add(new T.BoxGeometry(1,13,13).rotateX(pi/4),white,s*(x-2),y,j*36);
      }
      if(small)sign(s*(x-2),114,0,-s*pi/2,222,20);
      for(let j=-4;j<=4;j++)box(j*56,y,s*(rear-26),38,66,2,j%2?blue:white);
    }
  }
  const panel=new T.Mesh(mergeGeometries(screens),new T.MeshBasicMaterial({map:display}));
  scene.add(panel,new T.Mesh(mergeGeometries(labels),new T.MeshBasicMaterial({map:signs})));
  return {parquet,display,signs,roof,panel};
}
