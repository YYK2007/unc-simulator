import { edge,frame } from '../sitework.js';

// The first flight begins underneath the Dogwood skywalk. The three flights
// and four connecting ways share landings, independent of the sidewalk below.
function dogwoodStairs({land,beam,surface,rail,post},y,metal){
  const P=frame(-681.6,1693.3,-.10).world;
  const floor=land(...P(2.6,3.76))+.025,rise=(y-floor)/47;
  const low=floor+14*rise,mid=low+16*rise;
  function strip(a,b,w,h,k=h,n=0){
    surface(a,b,w,h,k,{n,bridge:true});
    beam(a,b,h-.197,k-.197,w,.38,metal);
    if(n){
      const {at}=edge(a,b);
      for(const d of [-1.06,1.06])rail(at(0,d),at(1,d),h,k,true);
    }
  }
  strip(P(2.6,3.76),P(-1.43,3.76),2.2,floor,low,14);
  strip(P(-2.55,4.87),P(-2.55,2.47),2.27,low);
  strip(P(-2.55,2.47),P(-2.55,-2.16),2.2,low,mid,16);
  strip(P(-1.43,-3.32),P(-9.45,-3.32),2.34,mid);
  strip(P(-8.34,-2.16),P(-8.34,2.54),2.2,mid,y,17);
  strip(P(-9.45,3.8),P(-4.72,3.8),2.55,y);
  strip(P(-5.82,2.54),P(-5.82,1.1),2.2,y);
  strip(P(-6.92,0),P(-1.94,0),2.2,y);
  function guard(h,...pts){
    for(let i=1;i<pts.length;i++)rail(P(...pts[i-1]),P(...pts[i]),h,h,true);
  }
  guard(low,[-3.63,2.47],[-3.63,4.83],[-1.43,4.83]);
  guard(mid,[-1.48,-2.16],[-1.48,-4.44],[-9.4,-4.44],[-9.4,-2.16]);
  guard(mid,[-7.28,-2.16],[-3.61,-2.16]);
  guard(y,[-9.4,2.54],[-9.4,5.02],[-4.77,5.02],[-4.77,1.06],[-2.02,1.06]);
  guard(y,[-7.28,2.54],[-6.88,2.54],[-6.88,-1.06],[-2.02,-1.06]);
  for(const [x,z,h] of [[-3.46,4.64,low],[-9.21,-4.24,mid],[-1.79,-4.24,mid],[-9.21,4.77,y],[-4.95,4.77,y]]){
    const p=P(x,z),g=land(...p)-.24;
    post(p,g,h-g-.25,.29,metal,'square');
  }
}

// Manning Drive overhead crossings. Keep the road-level walk beneath them.
export function medicalBridge(site,line,pts){
  const {land,beam,post,surface,rail}=site;
  const surgical=line.id===1308022843,half=surgical?2.56:2.04;
  const y=surgical?20.48:16.22,metal=surgical?'#edeee9':'#7e898d';
  if(!surgical)dogwoodStairs(site,y,metal);
  for(let i=0;i<pts.length-1;i++){
    const a=pts[i],b=pts[i+1],{at,length}=edge(a,b);
    const end=!surgical&&i===pts.length-2?land(...b)+.05:y;
    const count=Math.max(2,2*Math.round(length/7.68));
    const grade=t=>y+(end-y)*t;
    surface(a,b,2*half,y,end,{bridge:true});
    beam(a,b,y-.31,end-.31,2*half+.28,.6,metal);
    beam(a,b,y+3.49,end+3.49,2*half+.39,.27,metal);
    for(const s of [-1,1]){
      const d=s*half;
      if(surgical&&i===0&&s===1){
        // Parallel stair to the public sidewalk, with an opening in the rail.
        const start=.08,t=start+1.45/length;
        const foot=at(t+13/length,d+s*1.63);
        const top=at(t,d+s*1.63),floor=land(...foot)+.031;
        const steps=Math.ceil((y-floor)/.17);
        const left=start-1.45/length;
        surface(at(start),at(start,d+s*2.86),2.9,y,y,{bridge:true});
        beam(at(start),at(start,d+s*2.86),y-.222,y-.222,2.9,.418,metal);
        rail(at(0,d),at(left,d),y,y,true);
        rail(at(t,d),at(1,d),y,y,true);
        rail(at(left,d),at(left,d+s*2.86),y,y);
        rail(at(left,d+s*2.86),at(t,d+s*2.86),y,y);
        surface(foot,top,2.38,floor,y,{n:steps,bridge:true});
        beam(foot,top,floor-.185,y-.185,2.48,.39,metal);
        const stair=edge(foot,top);
        for(const side of [-1,1])rail(stair.at(0,side*1.19),stair.at(1,side*1.19),floor,y);
      }else if(!surgical&&s===-1&&(i===6||i===7)){
        const t=i===6?0:1.16/length,last=i===6?1-1.16/length:1;
        rail(at(t,d),at(last,d),y,y,true);
        post(at(i===6?last:t,d),y-.12,3.54,.22,metal,'square');
        if(i===7)continue;
      }else{
        rail(at(0,d),at(1,d),y,end,true);
        for(let j=0;j<count;j++){
          const u=j/count,v=(j+1)/count;
          beam(at(u,d),at(v,d),grade(u)+(j%2?3.4:.02),grade(v)+(j%2?.02:3.4),.21,.32,metal);
        }
      }
      if(!surgical)post(at(0,d),y-.12,3.54,.22,metal,'square');
    }
    if(!surgical&&[2,4,6,8,9].includes(i)){
      const base=land(...a)-.3;
      post(a,base,y-base-.291,.97,'#a49a90','square');
    }
  }
}
