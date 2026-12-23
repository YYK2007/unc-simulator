// South Building local frame, +v towards Wilson. See research/PolkTerrace.md.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {paint,solidMaterial,U,LIGHT,FOG} from '../look.js';
import {rng} from '../geom.js';

const x0=-775.4,z0=736.15,yaw=.4248321629193447,C=Math.cos(yaw),S=Math.sin(yaw);
const world=(u,v)=>[x0+C*u+S*v,z0-S*u+C*v];
const porch=24.32,deck=22.78,walk=21.74,front=20.89,edge=33.11,end=37;
const flights=[
  // left and right edges, start, end, high, low, risers
  [-5.06,5.46,front,25.23,porch,deck,11],
  [-6.7,7.3,edge,end,deck,walk,8],
  [-20,-16.6,edge,end,deck,walk,6],
];
const walls=[[-16.6,-6.7],[7.3,19]];
const segment=(u,v,x,z)=>[...world(u,v),...world(x,z)];
export const polkBarriers=[
  ...flights.flatMap(([a,b,v,w])=>[a+.07,b-.07].map(u=>segment(u,v,u,w+.31))),
  ...walls.map(([a,b])=>segment(a,edge,b,edge)),
  ...[-5.8,6.2].map(u=>segment(u,front,u,25.23)),
];

// The terrain shader omits [-20,19] × [20.89,37]. On its coarse lattice,
// leave a level apron across the join. The player gets the individual steps.
export function polkGrade(x,z,base,lattice=false){
  const u=(x-x0)*C-(z-z0)*S,v=(x-x0)*S+(z-z0)*C;
  if(u< -26||u>25||v<14||v>48)return;
  const blend=Math.min(1,(u+26)/6,(25-u)/6,(v-14)/(front-14),(48-v)/8);
  let y=v>=edge?walk:deck;
  if(!lattice){
    for(const [a,b,t,d,hi,lo,n] of flights)if(u>=a&&u<=b&&v>=t&&v<d){
      y=hi-Math.floor((v-t)*n/(d-t))*(hi-lo)/n;
      break;
    }
  }
  return base+(y-base)*blend;
}

function canvas(w,h){
  const el=document.createElement('canvas');
  el.width=w;el.height=h;
  const map=new T.CanvasTexture(el);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return [el.getContext('2d'),map];
}

// Original compass inlay marking the seal location. Keep the stone and brass
// ground detail without reproducing the university's official artwork.
function inlay(){
  const [p,map]=canvas(512,512);
  p.fillStyle='#e3dfd2';p.fillRect(0,0,512,512);
  p.translate(256,256);p.rotate(.424832163);
  p.strokeStyle='#71644b';
  for(const r of [244,238,174,26]){
    p.beginPath();p.arc(0,0,r,0,Math.PI*2);p.lineWidth=r===238?7:3;p.stroke();
  }
  p.font='40px Georgia,serif';p.textAlign='center';
  for(let i=0;i<32;i++){
    p.fillStyle='#463c30';p.fillRect(-2,-180,4,10);
    if(i%8===0)p.fillText('NESW'[i/8],0,-194);
    if(i%4===0)for(const side of [-1,1]){
      p.fillStyle=side>0?'#534d40':'#b39259';
      p.beginPath();p.moveTo(0,i%8===0?-165:-108);p.lineTo(22*side,-56);p.lineTo(0,-29);p.fill();
    }
    p.rotate(Math.PI/16);
  }
  return map;
}

function pavement(heightAt){
  const planes=[];
  function bricks(v,w,y){
    const g=new T.PlaneGeometry(39,w-v).rotateX(-Math.PI/2).translate(-.5,y,(w+v)/2);
    for(let i=0;i<4;i++)g.attributes.uv.setX(i,-1);
    planes.push(g);
  }
  bricks(front,edge,deck);bricks(edge,end,walk);
  const disk=new T.CircleGeometry(.85,64).rotateX(-Math.PI/2).translate(.69,0,78.56);
  const p=disk.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,heightAt(...world(p.getX(i),p.getZ(i)))+.024);
  planes.push(disk);
  const mat=new T.ShaderMaterial({
    uniforms:{...U,stone:{value:inlay()}},
    vertexShader:`varying vec3 wp,local;varying vec2 st;
      void main(){
        wp=(modelMatrix*vec4(position,1.)).xyz;
        local=position;st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:`${LIGHT}${FOG}
      varying vec3 wp,local;varying vec2 st;uniform sampler2D stone;uniform vec3 uFeet;
      void main(){
        vec3 c=texture2D(stone,st).rgb;
        if(st.x<0.){
          vec2 p=local.xz/vec2(.226,.112);
          p.x+=.5*mod(floor(p.y),2.);
          vec2 line=abs(fract(p)-.5);
          float seam=smoothstep(.42,.49,max(line.x*.94,line.y));
          c=mix(vec3(.32,.113,.068),vec3(.51,.202,.122),fleck(floor(p)+.5));
          c=mix(c,vec3(.22,.145,.105),seam);
        }
        c*=.78+.29*fleck(local.xz*108.)+.16*fleck(local.xz*25.);
        vec2 delta=uFeet.xz-wp.xz;
        c*=1.-.6*exp(-dot(delta,delta)*5.);
        gl_FragColor=vec4(fog(twoTone(c,vec3(0.,1.,0.),1.),wp),1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new T.Mesh(mergeGeometries(planes),mat);
  mesh.userData.noShadow=true;
  return mesh;
}

function flag(){
  const [p,map]=canvas(988,520);
  for(let j=0;j<13;j++){p.fillStyle=j%2?'#fffaf3':'#b72238';p.fillRect(0,j*40,988,40)}
  p.fillStyle='#26395f';p.fillRect(0,0,396,280);
  p.fillStyle='#fff';
  for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
    const x=(1+2*i+j%2)*33,y=28+28*j;
    p.beginPath();
    for(let k=0;k<10;k++){
      const a=k*Math.PI/5,r=k%2?4.8:12.4;
      p.lineTo(x+r*Math.sin(a),y-r*Math.cos(a));
    }
    p.closePath();p.fill();
  }
  const geom=new T.PlaneGeometry(6.65,3.5,44,18).translate(3.325,-1.75,0);
  const mat=new T.ShaderMaterial({
    uniforms:{...U,cloth:{value:map}},side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`uniform float uTime;varying vec3 wp;varying vec2 st;
      void main(){
        vec3 p=position;st=uv;
        float x=uv.x,t=uTime*2.7,phase=10.*x-t+.95*uv.y;
        float breeze=.6+.4*sin(.7*t);
        p.x*=.87+.064*breeze-.037*sin(phase);
        p.y-=x*(1.33-.98*breeze)+x*x*(.29*sin(phase)+.13*sin(2.86*phase));
        p.z+=x*(.48*sin(phase)+.23*sin(phase*1.91+uv.y*2.)+.4*sin(t*.58))+.042*sin(21.*x-t*1.53)*smoothstep(0.,.2,x);
        wp=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:`${LIGHT}${FOG}
      varying vec3 wp;varying vec2 st;uniform sampler2D cloth;
      void main(){
        vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
        vec3 c=texture2D(cloth,st).rgb*(.58+.52*abs(dot(n,uSunDir)));
        gl_FragColor=vec4(fog(c,wp),1.);
        #include <colorspace_fragment>
      }`,
  });
  const m=new T.Mesh(geom,mat);
  m.userData.noShadow=true;
  return m;
}

export function polkTerrace(heightAt){
  const group=new T.Group(),pieces=[],random=rng(1795);
  group.position.set(x0,0,z0);group.rotation.y=yaw;
  const brick='#a05b44',stone='#c5b9a7',tread='#cfc5b5',edgeColor='#dcd7cd',iron='#343334';
  function add(g,x,y,z,c){
    pieces.push(paint(g.toNonIndexed().deleteAttribute('uv').translate(x,y,z),c));
  }
  function box(x,y,z,w,h,d,c,pitch=0){add(new T.BoxGeometry(w,h,d).rotateX(pitch),x,y,z,c)}
  function tube(x,y,z,r,h,c,rt=r){add(new T.CylinderGeometry(rt,r,h,10),x,y,z,c)}
  // Continuous supports under the two brick levels.
  box(-.5,20.966,29,39,1.5,16.31,brick);
  box(-.5,22.139,26.985,39,1.244,12.22,brick);
  for(const [a,b,v,w,hi,lo,n] of flights){
    const d=(w-v)/n,h=(hi-lo)/n;
    for(let j=0;j<n;j++){
      const y=hi-j*h,z=v+d*(j+.5);
      box((a+b)/2,(y+lo-.22)/2,z,b-a,y-lo+.22,d,j%2?stone:tread);
      box((a+b)/2,y-.024,z+d/2-.021,b-a,.051,.042,edgeColor);
    }
    for(const x of [a+.07,b-.07]){
      const len=Math.hypot(w-v,hi-lo),slope=Math.atan2(hi-lo,w-v);
      for(const offset of [.193,.938])
        box(x,(hi+lo)/2+offset,(w+v)/2,.052,.051,len+.39,iron,slope);
      for(let j=0;j<=n*2;j++){
        const z=v+j*d/2,y=hi-j*h/2;
        tube(x,y+.446,z,j%6?.016:.033,1,iron);
      }
      box(x,lo+.84,w+.213,.054,.051,.43,iron);
      tube(x,lo+.411,w+.42,.032,.866,iron);
    }
  }
  for(const x of [-5.77,6.17]){
    box(x,23.53,23.06,1.23,1.66,4.36,stone);
    box(x,24.35,23.06,1.28,.14,4.39,edgeColor);
    for(let j=0;j<3;j++)box(x,23.064+j*.423,25.251,1.225,.012,.022,'#928b7d');
  }
  for(const [a,b] of walls){
    box((a+b)/2,22.374,edge,b-a,1.378,.541,brick);
    box((a+b)/2,23.091,edge,b-a+.085,.119,.692,stone);
    for(const x of [a+.366,b-.366]){
      box(x,22.427,edge,.745,1.48,.736,brick);
      box(x,23.182,edge,.833,.141,.831,tread);
    }
    for(let i=0;i<9;i++){
      const x=a+.77+(b-a-1.54)*i/8;
      add(new T.SphereGeometry(1,8,5).scale(.47,.427,.478),x,21.893,34.1,i%2?'#427034':'#537632');
    }
  }
  for(const s of [-1,1]){
    const x=.3+10.6*s;
    tube(x,walk+.34,35.32,.161,.675,iron,.111);
    tube(x,walk+2.06,35.32,.069,3.27,iron,.046);
    tube(x,walk+3.68,35.32,.103,.193,iron,.222);
    tube(x,walk+4.05,35.32,.163,.568,'#fbefcd',.238);
    for(const t of [-1,1])for(const k of [-1,1])
      add(new T.BoxGeometry(.032,.57,.032).rotateX(k*.085).rotateZ(-t*.085),x+t*.139,walk+4.05,35.32+k*.139,iron);
    tube(x,walk+4.44,35.32,.342,.255,iron,.06);
    tube(x,walk+4.607,35.32,.051,.096,iron);
    for(let j=0;j<16;j++){
      const u=s*(7.46+random()*8.42),v=21.62+random()*4.04;
      add(new T.SphereGeometry(1,8,5).scale(1.14,.85+random()*.74,1.06),u,deck+.42,v,j%2?'#416130':'#55783b');
    }
  }
  // The modern pole is on the lawn beyond the circular inlay.
  const x=1.76,v=129.52,y=heightAt(...world(x,v));
  tube(x,y-.053,v,.648,.292,stone,.526);
  tube(x,y+.183,v,.356,.216,'#909496',.226);
  tube(x,y+10.62,v,.158,21.02,'#c3c6c7',.074);
  tube(x-.118,y+11.8,v,.009,18.21,'#eee9df');
  add(new T.SphereGeometry(.128,10,7),x,y+21.221,v,'#cfac57');
  const cloth=flag();cloth.position.set(x+.094,y+20.91,v);
  group.add(new T.Mesh(mergeGeometries(pieces),solidMaterial()),pavement(heightAt),cloth);
  return group;
}
