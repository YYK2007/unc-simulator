// Keep pointer capture across walk-in entrances.
export function joystick(stick){
  const pad={x:0,y:0};
  stick.onpointerdown = e => {stick.setPointerCapture(e.pointerId);stick.onpointermove(e)};
  stick.onpointermove = e => {
    if (!stick.hasPointerCapture(e.pointerId)) return;
    const r=stick.getBoundingClientRect(), x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2;
    const scale=Math.max(35, Math.hypot(x,y));
    pad.x=x/scale; pad.y=y/scale;
    stick.firstChild.style.translate = (pad.x*32)+'px '+(pad.y*32)+'px';
  };
  stick.onlostpointercapture=()=>{pad.x=pad.y=0;stick.firstChild.style.translate='none'};
  return pad;
}
