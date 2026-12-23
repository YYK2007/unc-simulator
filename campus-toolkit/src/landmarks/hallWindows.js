import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {windowLight} from './lenoirSurfaces.js';

// Camera positions in the outdoor game, just beyond each modeled facade.
// x, z, yaw facing out, elevation. Chase sits above the lower drive.
export const hallViews={
  lenoir:{
    pit:[-559.581,911.176,3.584,18.15],
    lower:[-547.437,868.073,5.154,18.2],
    north:[-588.592,849.503,0.442,20.4],
    west:[-584.874,884.44,2.013,22.4],
    east:[-548.198,866.464,5.154,22.4]
  },
  chase:{
    front:[-298.808,1364.427,1.148,5.86],
    plaza:[-308.293,1402.311,1.034,5.86],
    bridge:[-307.651,1412.172,2.719,5.86],
    drive:[-261.546,1394.058,4.29,5.86]
  },
  union:{
    pit:[-501.289,927.13,2.014,17.69],
    south:[-481.371,958.586,3.585,13.52],
    upper:[-398.008,871.165,5.155,17.74],
    lower:[-428.133,925.594,5.155,13.64]
  },
  agora:{
    front:[-1326.985,857.145,3.566,18.48]
  },
  cobb:{
    west:[-229.703,666.827,1.068,18.92],
    east:[-172.756,698.123,4.21,18.95]
  }
};

// Project the same exterior across an entire window wall. The virtual
// backdrop has a finite distance so it shifts behind the frames when
// someone walks past. At grazing angles the glass reflects more light.
function material(image,yaw,center,eye,night){
  const map=new T.CanvasTexture(image);
  map.colorSpace=T.SRGBColorSpace;
  const mat=new T.ShaderMaterial({
    uniforms:{
      view:{value:map},inward:{value:new T.Vector3(Math.sin(yaw),0,Math.cos(yaw))},
      origin:{value:center.setY(eye)},night:{value:night}
    },
    vertexShader:`
      varying vec3 point;
      void main(){
        point=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }
    `,
    fragmentShader:`
      varying vec3 point;
      uniform sampler2D view;
      uniform vec3 inward,origin;
      uniform bool night;
      void main(){
        vec3 d=normalize(point-cameraPosition);
        float face=max(.01,-dot(inward,d));
        vec3 p=(point-origin)/21.+d/face;
        vec2 uv=vec2(dot(p.xz,vec2(inward.z,-inward.x)),p.y)/vec2(2.4,1.2);
        vec2 edge=max(vec2(0.),abs(uv)-.72);
        uv=sign(uv)*(min(abs(uv),vec2(.72))+.273*(1.-exp(-edge/.273)));
        vec3 outside=texture2D(view,.5+.5*uv).rgb;
        float sheen=.038+.4*pow(1.-face,3.);
        vec3 color=outside*1.46+vec3(.034,.051,.062);
        if(night)color=outside*vec3(.066,.102,.19)+vec3(.004,.015,.032);
        gl_FragColor=vec4(mix(color,night?vec3(.17,.13,.08):vec3(.85,.93,.99),sheen),1.);
        #include <colorspace_fragment>
      }`
  });
  mat.map=map;
  return mat;
}

export function glazing(parent,views,night=false){
  const rows=new Map();
  function pane(key,x,y,z,yaw,w,h){
    if(!rows.has(key))rows.set(key,{yaw,planes:[]});
    rows.get(key).planes.push(new T.PlaneGeometry(w,h).rotateY(yaw).translate(x,y,z));
  }
  pane.finish=()=>{
    for(const [key,{yaw,planes}] of rows){
      const g=mergeGeometries(planes);
      g.computeBoundingBox();
      const mat=views?material(views[key],yaw,g.boundingBox.getCenter(new T.Vector3()),parent.position.y+1.6,night):windowLight();
      parent.add(new T.Mesh(g,mat));
    }
  };
  return pane;
}
