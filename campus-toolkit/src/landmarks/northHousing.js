import { stoneLetters } from './polk.js';

// Outer-ring indices span the quad facade, then locate the back wall.
// The projection at Joyner's south end joins Alexander. McClinton and
// Graham share one recessed central bay. See research/NorthHousing.md.
const halls={
  w44342573:[3,2,0,'upper','GRIMES'],
  w44342830:[3,2,0,'upper','RUFFIN'],
  w44342740:[1,0,2,'upper','MANGUM'],
  w44342455:[1,0,2,'upper','MANLY'],
  w44342517:[6,1,7,'lower','EVERETT'],
  w44342607:[4,1,5,'lower','LEWIS'],
  w44342278:[1,0,2,'lower','STACY'],
  w44342282:[5,4,6,'lower','MCCLINTON'],
  w44410598:[7,6,5,'lower','GRAHAM'],
  w44342790:[11,4,3,'cross','ALEXANDER'],
  r6029058:[0,5,1,'cross','CONNOR'],
  w44343394:[2,7,3,'cross','WINSTON'],
  w44410590:[9,6,10,'cross','JOYNER'],
};
export const northHousingLandmarks=Object.fromEntries(Object.keys(halls).map(id=>[id,hall]));

function hall({THREE:T,building:b,heightAt,material,flight}){
  const [i,j,k,type,name]=halls[b.id],p=b.rings[0],a=p[i],end=p[j];
  const yaw=Math.atan2(a[1]-end[1],end[0]-a[0]),sn=Math.sin(yaw),cs=Math.cos(yaw);
  const w=Math.hypot(end[0]-a[0],end[1]-a[1]),d=(a[0]-p[k][0])*sn+(a[1]-p[k][1])*cs;
  const cx=(a[0]+end[0]-sn*d)/2,cz=(a[1]+end[1]-cs*d)/2;
  const upper=type==='upper',lower=type==='lower',alex=name==='ALEXANDER';
  const link=name==='MCCLINTON'?1:name==='GRAHAM'?-1:0;
  const cream='#fff7e9',stone='#dfcbb0',iron='#343133',slate='#5c5c5f',lead='#726f70';
  const brick=link?'#ac7959':upper?'#b46d5d':lower?'#ad6351':'#a65c4d',dark='#733c35';
  const eave=upper?11.5:11.9,rise=lower?2.68:3.82;
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),color=new T.Color();
  const pos=[],norm=[],col=[],idx=[];
  let u=1,v=0;
  function face(side){u=Math.cos(side*Math.PI/2);v=Math.sin(side*Math.PI/2);}
  function ground(x,z){
    const X=x*u+z*v,Z=z*u-x*v;
    return heightAt(cx+cs*X+sn*Z,cz-sn*X+cs*Z)-b.base;
  }
  // Bake local parts directly into one draw per hall.
  function add(g,x,y,z,tint,w=1,h=1,d=1){
    const {position,normal}=g.attributes,offset=pos.length/3;
    color.set(tint);
    for(let n=0;n<position.count;n++){
      const X=x+w*position.getX(n),Z=z+d*position.getZ(n);
      const nx=normal.getX(n),nz=normal.getZ(n);
      pos.push(X*u+Z*v,y+h*position.getY(n),Z*u-X*v);
      norm.push(nx*u+nz*v,normal.getY(n),nz*u-nx*v);
      col.push(color.r,color.g,color.b);
    }
    if(g.index)for(const i of g.index.array)idx.push(i+offset);
    else for(let i=0;i<position.count;i++)idx.push(i+offset);
  }
  function box(x,y,z,w,h,d,c){add(d?cube:plane,x,y,z,c,w,h,d);}
  function beam(x,y,z,w,h,c,r){add(new T.PlaneGeometry(w,h).rotateZ(r),x,y,z,c);}
  const letters=stoneLetters(beam,iron);
  function arc(x,y,z,r,t,c,full=false){
    add(new T.RingGeometry(r-t,r,full?16:10,1,0,Math.PI*(full?2:1)),x,y,z,c);
  }
  function eye(x,y,z,r,full=true){
    arc(x,y,z,r,r,iron,full);
    arc(x,y,z+.016,r,.085,cream,full);
    for(let n=1;n<6;n++){
      const angle=n*Math.PI/6,m=full?0:r/2;
      beam(x+m*Math.cos(angle),y+m*Math.sin(angle),z+.031,full?2*r:r,.028,stone,angle);
    }
  }
  function gable(x,y,z,width,rise,depth,c,trim){
    const shape=new T.Shape([new T.Vector2(-width/2,0),new T.Vector2(width/2,0),new T.Vector2(0,rise)]);
    add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),x,y,z-depth,c);
    const angle=Math.atan2(rise,width/2);
    box(x,y,z-depth/2,width+.18,.15,depth+.32,trim);
    for(const s of [-1,1]){
      const length=Math.hypot(width/2,rise)+.23;
      add(new T.BoxGeometry(length,.16,depth+.31).rotateZ(-angle*s),x+s*width/4,y+rise/2+.08,z-depth/2,trim);
    }
  }
  function window(x,y,z,w=1.23,h=1.91,grille=true){
    const tint=['#455569','#364450','#40586b','#546878'][Math.abs(Math.round(x*3+y*7))%4];
    box(x,y,z+.036,w+.23,h+.17,.096,'#634b43');
    box(x,y,z+.102,w+.14,h+.12,0,cream);
    box(x,y,z+.122,w,h,0,tint);
    box(x,y,z+.158,w,.079,0,cream);
    if(grille){
      for(const s of [-1,1]){
        box(x+s*w/6,y,z+.153,.026,h,0,stone);
        box(x,y+s*h/4,z+.153,w,.028,0,stone);
      }
    }
    box(x,y-h/2-.083,z+.11,w+.27,.099,.244,stone);
  }
  function door(x,z,main,fan){
    // The north stair at Stacy runs along the wall. Alexander and Winston
    // have level doors inside the covered walks between the halls.
    const lateral=name==='STACY'&&v<-.99||alex&&u<-.99&&x>0||name==='WINSTON'&&u>.99;
    const y=lateral?ground(x,z+.8):Math.max(.21,ground(x,z+1)+.22),top=y+2.53;
    if(!lateral){
      const n=Math.max(1,Math.min(12,Math.ceil((y-ground(x,z+1.18))/.18)));
      const a=yaw+Math.atan2(v,u);
      const lip=[cx+x*Math.cos(a)+(z+.61)*Math.sin(a),cz-x*Math.sin(a)+(z+.61)*Math.cos(a)];
      flight(lip,a,2.71,b.base+y,n+1,.17,.32,.61);
      box(x,y-1.53,z+.46,2.7,3.06,.92,stone);
      for(let j=1;j<=n;j++)box(x,y-1.5-.17*j,z+.77+.32*j,2.71,3,.322,'#bcae9c');
    }
    const portico=main&&type==='cross'&&!alex&&x===0;
    const tint=upper?'#bb9c83':lower?'#e4cdb3':'#e3d2ba';
    const wide=portico||upper;
    box(x,y+1.29,z+.075,2.37,2.65,.22,iron);
    box(x,y+1.24,z+.211,1.44,2.48,.11,cream);
    for(const s of [-1,1]){
      for(const [h,H] of [[.61,.78],[1.66,1.08]]){
        box(x+.334*s,y+h,z+.28,.57,H,.054,'#bba888');
        box(x+.334*s,y+h,z+.308,.49,H-.09,.05,cream);
      }
      box(x+.13*s,y+1.08,z+.36,.05,.35,.089,iron);
      box(x+s*.847,y+1.25,z+.255,.21,2.48,.102,cream);
      box(x+s*.843,y+1.57,z+.31,.163,wide?1.49:1.12,0,'#28333b');
      box(x+s*1.11,y+1.35,z+.214,.342,2.72,.44,tint);
      for(const h of [.13,2.57])box(x+s*1.11,y+h,z+.232,.465,.19,.53,tint);
      if(upper)for(let j=-1;j<=1;j++)box(x+s*1.11+j*.08,y+1.36,z+.437,.034,2.13,0,'#9a7962');
    }
    const cap=top+(fan?.83:upper?.68:.27);
    box(x,(top+cap)/2,z+.088,2.47,cap-top,.26,stone);
    if(fan||upper){
      const r=upper?.598:.746;
      eye(x,top+.07,z+.24,r,false);
      arc(x,top+.07,z+.29,r*.61,.028,cream,false);
    }
    box(x,top-.033,z+.244,2.01,.246,.166,cream);
    if(main){
      letters(name,x,top-.033,z+.348,.16);
      // The shared stone alphabet does not include X or V.
      if(alex)for(const s of [-1,1])beam(x-.15,top-.033,z+.35,.185,.018,iron,s*1.107);
      if(name==='EVERETT')for(const s of [-1,1])beam(x-.301+s*.02,top-.033,z+.35,.166,.018,iron,s*1.326);
    }
    if(portico){
      box(x,cap+.144,z+.206,3.13,.34,.77,stone);
      box(x,cap+.431,z+.329,3.15,.28,.387,'#716255');
      for(const s of [-1,1]){
        box(x+s*1.42,y+1.36,z+.196,.26,2.78,.399,stone);
        box(x+s*1.42,y+.16,z+.24,.376,.32,.47,stone);
      }
      box(x,cap+.625,z+.221,3.31,.132,.84,stone);
      for(let j=-9;j<=9;j++)box(x+.16*j,cap+.876,z+.526,.031,.56,.042,iron);
      box(x,cap+1.16,z+.52,3.02,.059,.067,iron);
    }else if(upper&&main){
      // Broken pediment, curled shoulders and central carved stone.
      for(const s of [-1,1]){
        box(x+s*.89,cap,z+.29,1.19,.14,.59,tint);
        add(new T.BoxGeometry(1.07,.15,.59).rotateZ(-s*.47),x+s*.833,cap+.26,z+.29,tint);
        arc(x+s*.36,cap+.43,z+.595,.175,.09,tint,true);
      }
      box(x,cap+.52,z+.35,.39,.56,.52,stone);
    }else gable(x,cap,z+.487,2.72,.66,.51,tint,'#c7b296');
  }
  // Hipped roofs with a continuous ridge and dormers set into each slope.
  box(0,(eave-3)/2,0,w,eave+3,d,brick);
  box(0,.32,0,w+.08,.17,d+.08,stone);
  box(0,eave-.12,0,w+.33,.29,d+.33,stone);
  box(0,eave+.04,0,w+.65,.145,d+.65,cream);
  const ridge=(w-d)/2,outer=w/2+.46,depth=d/2+.46;
  for(const side of [0,2]){
    face(side);
    const q=[-outer,0,depth,outer,0,depth,ridge,rise,0,-ridge,rise,0];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(q,3));
    g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
    add(g,0,eave+.138,0,slate);
    face(side+1);
    const endRoof=new T.BufferGeometry();
    endRoof.setAttribute('position',new T.Float32BufferAttribute([-depth,0,outer,depth,0,outer,0,rise,ridge],3));
    endRoof.setIndex([0,1,2]);endRoof.computeVertexNormals();
    add(endRoof,0,eave+.138,0,lead);
  }
  face(0);
  for(const s of [-1,1]){
    const x=s*w*.248;
    box(x,eave+rise-.34,0,1.17,3.5,.83,brick);
    box(x,eave+rise+1.41,0,1.34,.26,1,dark);
  }
  function dormer(x,z){
    const y=eave+1.58;
    box(x,y,z-2,1.64,2.35,4,lead);
    if(upper)gable(x,y+1.18,z+.09,1.79,.43,3.72,slate,iron);
    else box(x,y+1.15,z-1.9,1.92,.19,4.22,cream);
    window(x,y+.12,z,1.01,1.59);
  }
  function elevation(side){
    face(side);
    const end=side%2===1,front=side===0,width=end?d:w,z=(end?w:d)/2;
    if((side===1&&(link===1||name==='JOYNER'))||(side===3&&link===-1))return;
    const winston=name==='WINSTON',main=winston?side===2:front;
    const center=alex?(front?1:-1)*10.65:0;
    const raised=!upper&&!end&&(front||!lower)&&(!winston||main);
    const bump=lower?(name==='EVERETT'?1.23:.66):.87;
    if(raised){
      const trim=lower?stone:'#cda58a';
      box(center,(eave-2.9)/2,z+bump/2-.05,12.8,eave+2.9,bump+.1,brick);
      gable(center,eave,z+bump+.12,12.87,lower?2.52:3.73,6.4,brick,trim);
      if(lower||alex)eye(center,eave+1.13,z+bump+.149,.645);
      else window(center,eave+1.38,z+bump+.13,.76,1.01,false);
      for(const s of [-1,1])box(center+s*6.52,eave/2,z+.21,.119,eave,.125,iron);
    }
    if(!upper){
      for(const y of lower?[3.61,8.14]:[8.14]){
        box(0,y,z,width,.143,.113,stone);
        if(raised)box(center,y,z+bump,12.96,.143,.126,stone);
      }
    }else for(let j=0;j<width-1;j++){
      box(j-(Math.floor(width)-1)/2,eave-.29,z+.127,.17,.18,.325,cream);
    }
    const count=end?3:upper?9:lower||alex?11:15;
    const pitch=width/count;
    for(let j=0;j<count;j++){
      const t=j-(count-1)/2;
      let x=t*pitch;
      if(alex&&!end&&Math.abs(t)===3)x=Math.sign(t)*10.65;
      if(winston&&!end&&Math.abs(t)===4)x=Math.sign(t)*18.32;
      const deep=raised&&Math.abs(x-center)<6.4;
      const depth=z+(deep?bump:0);
      const entrance=end?t===0&&(lower||upper&&side===(i===1?1:3)||winston&&side===3):
        upper?(front?Math.abs(t)===2:i===1&&t===0):
        lower?front&&t===0:alex?Math.abs(t)===3:
        winston?t===0||t===(front?4:-4):
        front||name==='JOYNER'?t===0||Math.abs(t)===4:Math.abs(t)===4;
      if(entrance){
        door(x,depth,main,lower&&main||name==='JOYNER'&&main&&t===0);
        if(upper&&front){
          eye(x,5.91,depth+.08,.529);
          arc(x,5.91,depth+.062,.582,.079,dark,true);
        }
      }
      for(let row=0;row<3;row++){
        if(!row&&entrance)continue;
        const y=2.25+row*3.64;
        if(upper&&!end){
          for(const s of [-1,1])window(x+s*(entrance?1.38:.71),y,depth,1.025,1.86,row<2);
        }else{
          window(x,y,depth);
          if(!row&&lower){
            arc(x,3.42,depth+.074,.95,.084,dark);
            box(x,4.35,depth+.09,.173,.277,.111,stone);
          }else box(x,y+1.133,depth+.075,.15,.187,.119,stone);
          if(entrance&&!lower&&!upper&&!end&&!alex){
            for(const s of [-1,1])window(x+s*.986,y,depth,.43,1.91,false);
            box(x,y+1.115,depth+.12,2.88,.19,.25,stone);
          }
        }
      }
      if(upper||!alex&&!lower&&!end&&!deep)dormer(x*(upper?.86:.92),z-.96);
    }
  }
  for(let side=0;side<4;side++)elevation(side);
  face(0);
  if(link){
    const width=link===1?6.75:7.86,x=link*(w+width)/2,z=d/2-1.63;
    box(x,4.29,z-8,width,14.21,16,brick);
    box(x,11.49,z-8,width,.25,16.25,stone);
    for(const dx of [-1.62,1.62]){
      for(let r=0;r<2;r++)window(x+dx,5.88+3.64*r,z);
      box(x+dx,1.88,z+.063,2.86,3.64,.095,iron);
      arc(x+dx,3.42,z+.125,1.44,1.44,iron);
      arc(x+dx,3.42,z+.154,1.5,.135,cream);
    }
  }
  if(name==='JOYNER'){
    // Brick garden end and the short connector between the halls.
    box(33.12,4.66,0,3.61,14.54,4.12,dark);
    box(40.19,4.57,0,10.85,14.67,16.94,brick);
    box(40.19,11.96,0,11.19,.267,17.31,stone);
    box(40.19,12.16,0,11.4,.207,17.53,slate);
    for(let j=0;j<3;j++)for(let m=0;m<3;m++)window(40.19+(m-1)*3.8,2.25+3.64*j,8.47);
    box(49.8,7.65,-5.93,9.09,8.41,4.26,brick);
    box(49.8,3.43,-5.93,9.09,.146,4.26,cream);
    box(50.53,3.32,-6,1.3,.079,.27,stone);
    box(47.2,1,-5.93,3.15,4.99,4.26,brick);
  }
  if(name==='WINSTON'){
    // Connector with Connor. The path crosses below its south wing.
    box(-16.8,4.5,17.29,16.7,15,10.91,brick);
    box(-16.8,12.05,17.29,17.12,.27,11.26,stone);
    box(-18.18,7.65,9.45,4.39,8.47,5.06,brick);
    box(-18.18,3.36,9.45,4.39,.152,5.08,cream);
    box(-18.18,3.24,9.45,.98,.06,.23,stone);
    box(-18.18,4.5,23.41,4.39,15,2.13,brick);
    for(const side of [-1,1])for(let j=0;j<3;j++){
      window(-16.8+side*5.44,2.21+3.61*j,22.75);
      window(-16.8+side*3.29,2.21+3.61*j,22.75);
    }
    for(const side of [1,3]){
      face(side);
      for(let j=0;j<3;j++)for(let k=-1;k<=1;k++)
        window(-v*(17.29+k*3.12),2.21+3.61*j,8.35-16.8*v);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.setIndex(idx);
  const mesh=new T.Mesh(geo,material);
  mesh.position.set(cx,b.base,cz);
  mesh.rotation.y=yaw;
  return mesh;
}
