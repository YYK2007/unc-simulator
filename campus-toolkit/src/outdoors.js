import * as THREE from 'three';
import {U,FOG,LIGHT} from './look.js';
import {paint,nearbyGround} from './ground.js';

// The fixed sun only needs a new local depth map after walking outside the central patch.
export function outdoors(scene,renderer,field,data,player,sky,mobile,roots){
  const patchAt=nearbyGround(data,roots);
  const size=mobile?1024:2048;
  const depth=new THREE.WebGLRenderTarget(size,size);
  depth.depthTexture=new THREE.DepthTexture(size,size);
  U.uDepth.value=depth.depthTexture;
  const sun=new THREE.OrthographicCamera(-74,74,74,-74,1,380);
  const plain=new THREE.MeshDepthMaterial({side:THREE.DoubleSide});
  const patch=document.createElement('canvas');
  patch.width=patch.height=mobile?768:1536;
  const ctx=patch.getContext('2d',{willReadFrequently:true});
  const closeMap=new THREE.CanvasTexture(patch);
  closeMap.colorSpace=THREE.SRGBColorSpace;
  closeMap.anisotropy=4;
  U.uClose.value=closeMap;
  let season;
  const last=new THREE.Vector3(1e6,0,0);
  const blades=new THREE.InstancedBufferGeometry();
  blades.setAttribute('position',new THREE.Float32BufferAttribute([-.012,0,0,.012,0,0,.019,.089,.021, -.054,0,.02,-.029,0,.034,-.084,.065,.036, .028,0,-.023,.046,0,-.039,.075,.06,-.06],3));
  const count=mobile?17500:52000;
  const offset=new THREE.InstancedBufferAttribute(new Float32Array(count*4),4);
  blades.setAttribute('offset',offset);
  const grass=new THREE.Mesh(blades,new THREE.ShaderMaterial({
    uniforms:{...U},side:THREE.DoubleSide,
    vertexShader:`attribute vec4 offset; varying vec3 wp; varying vec3 tint;
    void main(){
      float a=offset.w*6.283;
      vec3 p=position;
      p.y*=1.-smoothstep(12.,25.,distance(cameraPosition.xz,offset.xz));
      p.y*=.42+offset.w*.65;
      wp=offset.xyz+vec3(p.x*cos(a)-p.z*sin(a),p.y,p.x*sin(a)+p.z*cos(a));
      tint=mix(vec3(.035,.074,.012),vec3(.26,.39,.068),p.y*5.25+.1+offset.w*.19);
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`,
    fragmentShader:LIGHT+FOG+`
    uniform sampler2D uClose;
    uniform vec2 uPatch;
    varying vec3 wp,tint;
    void main(){
      float ao=texture2D(uClose,.5+(wp.xz-uPatch)*vec2(1.,-1.)/96.).a;
      gl_FragColor=vec4(fog(tint*ao,wp),1.);
      #include <colorspace_fragment>
    }`
  }));
  grass.frustumCulled=false;grass.userData.noShadow=true;
  scene.add(grass);
  const detail=new THREE.Vector2(1e6,0);
  let pixels;
  function refreshGrass(x,z){
    detail.set(x,z);
    let n=0;
    // Stable world grid with deterministic jitter, even when the player moves.
    const density=mobile?3:5;
    for(let i=Math.floor(x-24)*density;i<(x+24)*density;i++){
      for(let j=Math.floor(z-24)*density;j<(z+24)*density;j++){
        let h=Math.imul(i,1597334677)^Math.imul(j,3812015801);
        h=Math.imul(h^(h>>>16),2246822519);
        const u=(i+(h&255)/256)/density,v=(j+((h>>>8)&255)/256)/density;
        if((u-x)**2+(v-z)**2>576)continue;
        const px=Math.floor(((u-last.x)/96+.5)*patch.width),py=Math.floor(((v-last.z)/96+.5)*patch.height);
        const k=(py*patch.width+px)*4;
        if(pixels[k+1]-pixels[k+2]<30||pixels[k+1]-pixels[k]<12)continue;
        const ground=field.grassHeight(u,v);
        if(ground!==null)offset.setXYZW(n++,u,ground-.012,v,(h>>>16)/65536);
      }
    }
    blades.instanceCount=n;offset.needsUpdate=true;
  }
  return ()=>{
    const {x,y,z}=player.pos;
    U.uFeet.value.set(x,field.heightAt(x,z),z);
    if(season!==U.uSeason.value||last.distanceTo(player.pos)>19){
      season=U.uSeason.value;
      grass.visible=season!==3;
      last.set(x,y,z);
      ctx.fillStyle='#86a64d';ctx.fillRect(0,0,patch.width,patch.height);
      paint(ctx,patchAt(x,z),{x0:x-48,z0:z-48},patch.width/96,false);
      pixels=ctx.getImageData(0,0,patch.width,patch.height).data;
      closeMap.needsUpdate=true;U.uPatch.value.set(x,z);
      detail.x=1e6;
      sun.position.copy(last).addScaledVector(U.uSunDir.value,180);sun.lookAt(last);sun.updateMatrixWorld();
      U.uSunMatrix.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
      const saved=[];
      scene.traverseVisible(o=>{
        if(!o.isMesh)return;
        saved.push([o,o.material]);
        if(o===sky||o.userData.noShadow||o.parent===player.rig||o.parent.userData.peer)o.visible=false;
        else o.material=o.userData.depthMaterial||plain;
      });
      renderer.setRenderTarget(depth);renderer.render(scene,sun);renderer.setRenderTarget(null);
      for(const [o,m] of saved){o.material=m;o.visible=true}
    }
    if(Math.hypot(x-detail.x,z-detail.y)>5)refreshGrass(x,z);
  };
}
