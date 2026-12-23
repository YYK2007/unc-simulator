// OSM node 172698088. The first distance in each row runs along Franklin from
// Columbia toward Henderson. The second selects the public face of the mapped way.
export const origin=[-1197.6,592], angle=Math.atan2(.428,.904);
export const east=Math.cos(angle),south=Math.sin(angle);
export const cream='#fff4d7', ink='#172437', blue='#82bde9', red='#af3632', green='#175044', gold='#f3bd58';
export const fronts=[
  [44344004,-818.8,-14,6.3,'Al’s Burger Shack',green,cream],
  [44343773,-810.9,-14,6.1,'Italian Pizzeria III',red,cream],
  [44343773,-795,-14,7.5,'Local 506',ink,cream],
  [44343334,-685,-15,11,'Carolina Brewery',green,gold],
  [44343334,-663,-15,5.4,'The Cave',ink,cream],
  [44343778,-658,15,9,'Lantern','#801c26',cream],
  [44343592,-585,16,10,'411 West',ink,gold],
  [44343004,-510,-14,15,'Mediterranean Deli · Franklin',green,cream],
  [44343404,-499,16,10,'Schoolkids Records',red,cream],
  [44343004,-476,-14,7,'Cha House',cream,ink],
  [44342562,-264,-15,10,'Chapel Hill Florist',green,cream],
  [276668782,-160,-17,8,'Spicy 9',red,cream],
  [44342149,-76,-25,11,'He’s Not Here','#174778',cream],
  [44342011,-41.8,-15,5.9,'New York Pizza',red,cream],
  [44342011,-28.7,-15,6.8,'Ben & Jerry’s',blue,ink],
  [44341983,22,-15,11,'Raising Cane’s',red,cream],
  [44342023,28,15,12,'Top of the Hill',ink,cream],
  [324952854,42.5,-15,5.9,'Sup Dogs',gold,ink],
  [324952845,50,-15,7,'Epilogue',green,cream],
  [44342023,62,15,10,'Cosmic Cantina','#723454',gold],
  [324952864,79.2,-15,8.1,'Chapel Hill Sportswear',blue,ink],
  [245090433,93.2,-15,7.4,'Varsity Theatre',cream,red],
  [324952857,103.2,-15,5.8,'Waffle House',gold,ink],
  [324952858,109,-15,5.4,'Cold Stone',red,cream],
  [324952849,121.8,-15,8,'Julian’s',ink,cream],
  [44341972,134,17,14,'Carolina Coffee Shop',cream,ink],
  [324952852,155,-15,6,'Insomnia Cookies','#492c57',cream],
  [324952848,174.5,-15,4,'Moge Tee',cream,ink],
  [246447307,179.45,-15,4.56,'Hibachi & Company','#292a2b',cream],
  [246447307,183.91,-15,4,'Shrunken Head',blue,ink],
  [246447307,189.04,-15,5.89,'Yaya Tea','#432a26',cream],
  [324952847,200.53,-15,8.51,'Sutton’s Drug Store',cream,red],
  [324952847,207.78,-15,5.66,'Tailgate by Shrunken Head',ink,blue],
  [324952843,244,-15,5.7,'Classic Carolina',blue,ink],
  [324952843,250,-15,5.5,'Four Corners',ink,cream],
  [44341455,304,-14,7.4,'Time Out',cream,'#225681'],
];

// Keep the original wall and collision footprint. Intersect the shop's surveyed
// station with the wall segment, then use that segment's true normal for the sign.
export function facade(record,station,offset,width) {
  const points=record.rings[0], along=([x,z])=>(x-origin[0])*east-(z-origin[1])*south;
  let closest=6, result;
  points.forEach((p,i)=>{
    const q=points[(i+1)%points.length], start=along(p), end=along(q);
    if((end-start)*offset<=0 || station<Math.min(start,end)-1 || station>Math.max(start,end)+1)return;
    const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz);
    if(len<2 || Math.abs(end-start)<.8*len)return;
    const w=Math.min(width,len-.28), margin=w/(2*len);
    const t=Math.max(margin,Math.min(1-margin,(station-start)/(end-start)));
    const x=p[0]+dx*t,z=p[1]+dz*t;
    const error=Math.abs((x-origin[0])*south+(z-origin[1])*east-offset);
    if(error<closest){closest=error;result={x,z,w,yaw:Math.atan2(dz,-dx)}}
  });
  return result;
}

// A roof can extend half a block downhill. Anchor the retail elevation
// at the front sidewalk so the windows and marquee meet the shop doors.
export function retailBase(b,heightAt){
  const row=fronts.find(([id])=>b.id==='w'+id);
  if(!row)return b.base;
  const {x,z,yaw}=facade(b,...row.slice(1,4));
  return heightAt(x+Math.sin(yaw),z+Math.cos(yaw));
}

