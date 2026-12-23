import {contactLight} from '../contact.js';

// Reflections follow table varnish and polished floor heights in the dining halls.
// The outdoor takeout counter keeps the daylight and has no ceiling lights.
export function hallLight(renderer,camera,layout,shop){
  const mobile=innerWidth<800||matchMedia('(pointer:coarse)').matches;
  return contactLight(renderer,camera,mobile,layout.takeout?'':`
          vec3 world=(toWorld*vec4(p,1.)).xyz;
          vec3 normal=mat3(toWorld)*n;
          float windowDistance=${shop?(layout.stair?'13.4':'7.76')+'-world.z':'15.8-world.x'};
          float wall=1.-smoothstep(.2,6.8,windowDistance);
          float lamp=pow(max(.0,cos(world.z*1.58)*cos(world.x*1.58)),2.);
          float up=max(0.,normal.y);
          float y=world.y>3.96?world.y-4.:world.y;
          // Cool window fill against warm pools of light below the ceiling.
          color*=vec3(.9,.92,.96)+lamp*vec3(.148,.129,.092);
          color+=wall*(max(0.,normal.${shop?'z':'x'})*.127+.082*up)*vec3(.64,.81,1.);
          color*=mix(.70,1.,smoothstep(.0,1.25,y));
          if(y<.03 && up>.8)color*=1.22;
          // Broad reflections of ceiling panels in the polished floor and table varnish.
          bool tabletop=abs(y-.756)<.018||abs(y-.816)<.009;
          if(up>.94&&(tabletop||abs(y)<.041)){
            // Fixed to the surface to avoid a moving film of noise as the camera turns.
            vec2 plane=world.xz;
            float boards=smoothstep(.038,.249,color.r-color.b);
            float pore=texture2D(grain,plane*1.84).r-.5;
            float pattern=texture2D(grain,plane*mix(vec2(.076),vec2(.018,.657),boards)).r-.5;
            float warp=texture2D(grain,plane*.019).r-.5;
            color*=1.+pore*.193+pattern*.187+warp*.119;
            // A low strip of daylight crosses the frames and lands just inside the windows.
            float pane=abs(fract((${shop?'world.x':'world.z'}+.31*windowDistance)*${shop?'.943':'.42'})-.5);
            float shafts=smoothstep(.02,.135,pane)*smoothstep(.2,1.,windowDistance)*(1.-smoothstep(2.1,5.8,windowDistance));
            color+=shafts*(.026+.207*color)*vec3(1.,.87,.68);
            vec3 refl=reflect(normalize(world-toWorld[3].xyz),normal);
            vec2 hit=world.xz+refl.xz*(3.35-y)/max(.12,refl.y);
            vec2 cell=abs(fract(hit/vec2(2.53,2.42)+vec2(.38,.17)+.014*pore+.01*pattern)-.5);
            float shine=1.-smoothstep(.015,.39,length(cell*vec2(.75,1.3)));
            float gloss=tabletop?.093:.047;
            color+=gloss*shine*pow(1.-min(1.,abs(refl.y)),1.1);
          }else if(abs(normal.y)<.06&&abs(world.z)<13.&&abs(world.x)<16.){
            vec2 surface=vec2(world.x+world.z,world.y);
            float fleck=texture2D(grain,surface*.875).r-.5;
            float lightness=texture2D(grain,surface*.018).r-.5;
            color*=1.+fleck*.108+lightness*.094;
          }
          color=pow(max(color,vec3(0.)),vec3(1.06));
  `);
}
