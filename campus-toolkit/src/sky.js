// Blend the sky photograph into the same horizon used for distance fog.
import * as THREE from 'three';
import { U, LIGHT, FOG } from './look.js';

export function buildSky() {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(7000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { ...U },
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() { vDir = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform vec3 uSkyTop, uSkyMid, uSunColor;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, -0.2, 1.0), sd = max(dot(d, uSunDir), 0.0);
        vec3 hor = horizonColor(d);
        vec3 sky = h < 0.18 ? mix(hor, uSkyMid, smoothstep(0.0, 0.18, h)) : mix(uSkyMid, uSkyTop, smoothstep(0.18, 0.85, h));
        sky *= mix(0.92, 1.0, 0.5 + 0.5 * dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz + 1e-5))); // deeper away from the sun
        sky=mix(sky,daylight(d),.84*smoothstep(-.015,.14,h));
        sky+=uSunColor*(.13*pow(sd,18.)+smoothstep(.99985,.99997,sd));
        gl_FragColor = vec4(sky, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.renderOrder = -1;
  mesh.frustumCulled = false;
  return { mesh, update: cam => mesh.position.copy(cam) };
}
