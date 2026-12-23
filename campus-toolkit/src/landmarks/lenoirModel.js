import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {paint} from '../look.js';

// Build one indexed mesh per finish, including fixtures rotated onto a wall.
export function parts(){
  const shapes=[],frame=new T.Matrix4();
  function place(x=0,z=0,yaw=0,y=0){
    frame.makeRotationY(yaw).setPosition(x,y,z);
  }
  function add(g,x,y,z,c){
    g.translate(x,y,z).applyMatrix4(frame);
    shapes.push(c===undefined&&g.hasAttribute('color')?g:paint(g,c));
  }
  const box=(x,y,z,w,h,d,c,yaw=0)=>add(new T.BoxGeometry(w,h,d).rotateY(yaw),x,y,z,c);
  const round=(x,y,z,r,h,c,top=r,n=12)=>add(new T.CylinderGeometry(top,r,h,n),x,y,z,c);
  const oval=(x,y,z,w,h,d,c,n=9)=>add(new T.SphereGeometry(1,n,Math.max(4,Math.floor(n*.65))).scale(w,h,d),x,y,z,c);
  function rod(a,b,r,c,end=r,n=7){
    const from=new T.Vector3(...a),to=new T.Vector3(...b),p=from.clone().lerp(to,.5);
    const g=new T.CylinderGeometry(end,r,from.distanceTo(to),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),to.sub(from).normalize()));
    add(g,p.x,p.y,p.z,c);
  }
  const geometry=()=>mergeGeometries(shapes.splice(0));
  function finish(parent,mat=new T.MeshLambertMaterial({vertexColors:true})){
    const mesh=new T.Mesh(geometry(),mat);
    parent?.add(mesh);
    return mesh;
  }
  return {add,box,round,oval,rod,place,finish,geometry};
}

export function texture(w,h,draw){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  draw(c.getContext('2d'));
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

// All wayfinding and device screens on a single sheet.
export function labels(){
  const panels=[],ids=new Map();
  let g;
  const map=texture(2048,1024,ctx=>{g=ctx});
  function sign(text,x,y,z,w,h,yaw=0,ink='#f6f6f0',background='#222933',sub=''){
    const id=text+sub;
    if(!ids.has(id)){
      const k=ids.size;
      g.setTransform(1,0,0,1,k%4*512,Math.floor(k/4)*128);
      g.fillStyle=background;g.fillRect(0,0,512,128);
      const ratio=w/(4*h);
      g.scale(1/ratio,1);
      g.fillStyle=ink;g.font='600 '+(sub?52:72)+'px Arial';
      g.textAlign='center';g.textBaseline='middle';g.fillText(text,256*ratio,sub?46:68,472*ratio);
      if(sub){g.font='29px Arial';g.fillText(sub,256*ratio,99,460*ratio)}
      ids.set(id,k);
    }
    const k=ids.get(id),p=new T.PlaneGeometry(w,h).rotateY(yaw).translate(x,y,z),uv=p.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,(k%4+.006+.988*uv.getX(i))/4,(7-Math.floor(k/4)+.018+.964*uv.getY(i))/8);
    panels.push(p);
  }
  function finish(parent){
    parent.add(new T.Mesh(mergeGeometries(panels),new T.MeshBasicMaterial({map})));
  }
  return {sign,finish};
}
