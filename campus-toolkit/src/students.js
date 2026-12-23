import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {U,LIGHT,FOG} from './look.js';
import {character} from './style.js';

// One draw per outfit. Keep the joints from the playable figure, with a
// separate clock for each walker so a group never marches in lockstep.
const styles=[
  [[4,2,3,1,6],'#281614','#456f88'],
  [[0,0,0,0,1],'#372720','#343338'],
  [[1,4,4,4,4],'#8e6133',null,true],
  [[3,4,2,3,2],'#171518','#232438'],
  [[2,2,0,2,7],'#171719',null],
  [[4,3,1,4,5],'#362722','#847663'],
  [[0,2,4,3,3],'#1f1917','#5e5244',true],
  [[3,2,0,1,0],'#643b25','#202431'],
  [[4,0,3,3,5],'#261e21','#303543',true],
  [[1,1,1,1,2],'#21191b','#602131'],
  [[3,3,3,2,1],'#643a26','#14345b'],
  [[4,4,1,0,6],'#171518',null],
];

function student([look,hair,bag,phone],material,limit){
  const model=character(look,{hair,bag,phone});
  const parts=model.children.map((part,i)=>{
    const g=part.geometry;
    const limbs=new Float32Array(g.attributes.position.count);
    limbs.fill([0,-1,-2,1,2][i]);
    g.setAttribute('limb',new T.BufferAttribute(limbs,1));
    part.material.dispose();
    return g;
  });
  const geo=mergeGeometries(parts);
  geo.setAttribute('motion',new T.InstancedBufferAttribute(new Float32Array(limit*3),3));
  const mesh=new T.InstancedMesh(geo,material,limit);
  mesh.frustumCulled=false;mesh.userData.noShadow=true;mesh.userData.phone=phone;
  return mesh;
}

export function students(scene,mobile,trays,indoor=!!trays){
  const clothing=new T.ShaderMaterial({
    uniforms:{...U},vertexColors:true,
    vertexShader:`
      attribute float limb;
      attribute vec3 motion;
      varying vec3 col,n,wp;
      mat2 bend(float angle){
        float s=sin(angle),c=cos(angle);
        return mat2(c,s,-s,c);
      }
      void main(){
        vec3 p=position,v=normal;
        float stride=motion.x,stepTime=motion.y,phone=motion.z==1.?1.:0.;
        float side=sign(limb),swing=sin(stepTime)*side*stride;
        float idle=sin(stepTime*.57)*(1.-stride);
        float move=0.;
        if(abs(limb)==1.){
          float knee=-max(0.,cos(stepTime)*side)*.45*stride;
          move=.41*swing-.45*knee;
          if(p.y<-.394){
            p.yz=bend(knee)*(p.yz+vec2(.394,0.))-vec2(.394,0.);
            v.yz=bend(knee)*v.yz;
          }
          p.x+=side*.099;
          p.yz=bend(move)*p.yz+vec2(.859,0.);
        }else if(abs(limb)==2.){
          float holding=side>0.?phone:0.;
          float elbow=motion.z>1.5?1.22:mix(.18+.16*idle+.10*swing,1.73,holding);
          if(p.y<-.26){
            p.yz=bend(elbow)*(p.yz+vec2(.26,0.))-vec2(.26,0.);
            v.yz=bend(elbow)*v.yz;
          }
          move=mix(-.46*swing+.035*idle,.53,holding);
          if(motion.z>1.5)move=.324;
          p.yz=bend(move)*p.yz;
          p.xy=bend(.078*side-.21*holding)*p.xy+vec2(side*.217,1.351);
        }else if(p.y>1.47){
          move=-.29*phone;
          p.yz=bend(move)*(p.yz-vec2(1.47,0.))+vec2(1.47,0.);
          p.xz=bend(.14*idle+.09*phone)*p.xz;
        }
        v.yz=bend(move)*v.yz;
        p.y-=.046*pow(abs(sin(stepTime)*stride),2.);
        p.x+=.01*idle*max(0.,p.y-.52);
        wp=(instanceMatrix*vec4(p,1.)).xyz;
        n=normalize(mat3(instanceMatrix)*v);
        col=color*instanceColor;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }
    `,
    fragmentShader:indoor?`
      varying vec3 col,n,wp;
      void main(){
        vec3 light=vec3(.742,.69,.661)+vec3(.32,.34,.38)*dot(normalize(n),vec3(.28,.91,.32));
        gl_FragColor=vec4(col*light,1.);
        #include <colorspace_fragment>
      }`:LIGHT+FOG+`
      varying vec3 col,n,wp;
      void main(){
        gl_FragColor=vec4(fog(twoTone(col,normalize(n),1.),wp),1.);
        #include <colorspace_fragment>
      }`
  });
  const limit=indoor?24:mobile?48:84;
  const people=styles.map(([look,hair,bag,phone])=>student([look,hair,bag,phone&&!trays],clothing,limit));
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(2.12,2.12).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms:{uSunDir:U.uSunDir},transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p;
      void main(){
        p=position.xz;
        gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 p;uniform vec3 uSunDir;
      void main(){
        vec2 dir=normalize(uSunDir.xz);
        vec2 q=p+dir*clamp(-dot(dir,p),0.,.83);
        float alpha=.41*exp(-dot(p,p)*11.)+.21*exp(-dot(q,q)*22.);
        gl_FragColor=vec4(.047,.071,.12,alpha);
      }`
  }),limit);
  shadows.frustumCulled=false;shadows.userData.noShadow=true;
  const group=new T.Group();
  group.name='People on campus';
  group.add(...people,shadows);scene.add(group);
  if(trays)group.add(trays);
  const matrix=new T.Matrix4(),scale=new T.Vector3(),color=new T.Color();
  const cameraMatrix=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere(new T.Vector3(),1.31);
  function draw(list,camera){
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(cameraMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const mesh of group.children)mesh.count=0;
    for(const a of list){
      if(shadows.count>=limit)break;
      sphere.center.set(a.x,a.y+.85,a.z);
      if(!frustum.intersectsSphere(sphere))continue;
      const body=people[a.id%people.length],i=body.count++;
      color.setScalar(.79+(a.id*13%43)/100);
      body.setColorAt(i,color);
      const wide=.86+(a.id*43%25)/100;
      matrix.makeRotationY(a.yaw).scale(scale.set(wide,.91+(a.id*11%17)/100,wide)).setPosition(a.x,a.y,a.z);
      body.setMatrixAt(i,matrix);
      body.geometry.attributes.motion.setXYZ(i,a.walk,a.step,a.carry?2:body.userData.phone?1:0);
      if(a.carry){
        matrix.elements[13]-=.046*(Math.sin(a.step)*a.walk)**2*scale.y;
        trays.setMatrixAt(trays.count++,matrix);
      }
      shadows.setMatrixAt(shadows.count++,matrix.identity().setPosition(a.x,a.y+.019,a.z));
    }
    for(const mesh of group.children){
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh!==shadows&&mesh!==trays){
        mesh.instanceColor.needsUpdate=true;
        mesh.geometry.attributes.motion.needsUpdate=true;
      }
    }
  }
  return draw;
}
