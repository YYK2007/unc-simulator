import * as T from 'three';
import {U} from './look.js';

// One depth pass for fine contact shadows. The sun handles longer shadows
// outdoors. In dining rooms, estimate light from the windows and ceiling too.
export function contactLight(renderer,camera,mobile,room=''){
  const view=new T.WebGLRenderTarget(1,1,{
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
    colorSpace:T.SRGBColorSpace,samples:mobile?2:4
  });
  const screen=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const material=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{
      image:{value:view.texture},depth:{value:view.depthTexture},
      grain:U.uGrain,
      unproject:{value:camera.projectionMatrixInverse},toWorld:{value:camera.matrixWorld}
    },
    vertexShader:`
      varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
      uniform sampler2D image,depth,grain;
      uniform mat4 unproject,toWorld;
      varying vec2 coord;
      vec3 positionAt(vec2 uv){
        vec4 p=unproject*vec4(vec3(uv,texture2D(depth,uv).r)*2.-1.,1.);
        return p.xyz/p.w;
      }
      void main(){
        vec3 color=texture2D(image,coord).rgb;
        vec3 p=positionAt(coord);
        vec3 n=cross(dFdx(p),dFdy(p));
        n*=inversesqrt(max(dot(n,n),1e-20));
        if(p.z>-${room?'45.':'78.'}){
          vec2 radius=clamp(${room?'.142':'.44'}/-p.z,.005,.168)/vec2(unproject[0][0],unproject[1][1]);
          vec2 dir=vec2(.978,.208);
          const int count=${room?(mobile?10:18):(mobile?8:14)};
          float occlusion=0.;
          for(int i=0;i<count;i++){
            float f=(float(i)+.5)/float(count);
            vec3 d=positionAt(coord+dir*radius*(.043+f*f))-p;
            float len=max(length(d),.0002);
            occlusion+=max(0.,dot(d,n)/len-.11)*(1.-smoothstep(.008,${room?'.49':'1.45'},len));
            dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
          }
          color*=1.-min(.72,occlusion*(3.1/float(count)))*(1.-smoothstep(44.,78.,-p.z));
          ${room}
        }
        ${room?'':'color=max(vec3(0.),(color*1.085-.003)/(.966+.112*color));'}
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }
    `
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  renderer.info.autoReset=false;
  return {
    resize(){
      const {width,height}=renderer.domElement;
      view.setSize(width,height);
    },
    render(scene){
      renderer.info.reset();
      renderer.setRenderTarget(view);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      renderer.render(quad,screen);
      return renderer.domElement;
    },
    dispose(){quad.geometry.dispose();material.dispose();view.dispose()}
  };
}
