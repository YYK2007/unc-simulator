import {assetUrl} from './assets.js';

const $=id=>document.getElementById(id);
export function title(camera,render,player,field,start){
  // x, z, camera height, compass angle and pitch for each scene.
  const views=[
    ['Cameron Avenue',-802.84,731.5,1.7,-.663,.06],
    ['Above Kenan Stadium'],
    ['Wilson Library',-690,919,2.4,-2.72,.23],
    ['Davis Library',-547,868,1.9,-1.12,.26],
    ['Morehead Planetarium',-776,430,2.05,-2.58,.115]
  ];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const image=$('overview'),rotate=$('rotate'),save=$('save');
  let index=0,started,cycling;
  const restart=()=>{started=performance.now()};
  document.addEventListener('visibilitychange',restart);
  function cycle(on){
    cycling=on;
    rotate.title=on?'Pause slideshow':'Play slideshow';
    rotate.setAttribute('aria-label',rotate.title);
    rotate.classList.toggle('cycling',on);
    restart();
  }
  // The aerial is a long-distance render of this same map. Keep the live
  // camera on the Cameron Avenue walk so phones can fade between the views.
  const liveView=()=>views[index===1?0:index];
  function change(i){
    let next=(i+views.length)%views.length;
    if(next===1&&image.complete&&!image.naturalWidth)next=i>index?2:0;
    index=next;
    restart();
    const [,x,z]=liveView();
    $('viewName').textContent=views[index][0];
    $('number').textContent='0'+(index+1)+' / 0'+views.length;
    image.classList.toggle('visible',index===1);
    save.disabled=index===1&&!image.complete;
    player.go(x,z);
  }
  cycle(!reduced.matches);
  change(0);
  $('prev').onclick=()=>{cycle(false);change(index-1)};
  $('next').onclick=()=>{cycle(false);change(index+1)};
  rotate.onclick=()=>{cycle(!cycling);if(cycling&&index>1)change(0)};
  image.onload=()=>{save.disabled=false};
  image.onerror=()=>{if(index===1)change(0)};
  function begin(together){
    document.removeEventListener('visibilitychange',restart);
    document.body.classList.remove('intro');
    camera.clearViewOffset();
    start(!!together);
  }
  $('start').onclick=()=>begin(false);
  $('together').onclick=()=>begin(true);
  save.onclick=()=>saveView(index===1?()=>image:render,views[index][0],true);
  return ()=>{
    const portrait=innerHeight>=innerWidth;
    const path=assetUrl('textures/overview'+(portrait?'Tall':'')+$('season').value+'.webp');
    if(image.getAttribute('src')!==path){
      image.src=path;
      save.disabled=index===1;
      restart();
    }
    const now=performance.now();
    if(document.hidden||document.body.classList.contains('open'))started=now;
    if(image.complete&&image.naturalWidth){
      if(cycling&&now-started>=7000)change(1-index);
      if(index===1&&now-started>1200)return true;
    }
    const [,x,z,height,yaw,pitch]=liveView();
    const glide=reduced.matches?0:Math.sin(now/6900)*.045;
    camera.fov=portrait?74:46;
    camera.position.set(x,field.heightAt(x,z)+height,z);
    camera.rotation.set(pitch,yaw+glide,0,'YXZ');
    const lift=innerHeight<630?.21:.175;
    camera.setViewOffset(innerWidth,innerHeight,portrait?0:-innerWidth*.198,portrait?innerHeight*lift:0,innerWidth,innerHeight);
  };
}
export function saveView(render,name,postcard=false){
  const picture=document.createElement('canvas'),g=picture.getContext('2d'),source=render();
  const w=picture.width=source.naturalWidth||source.width,h=picture.height=source.naturalHeight||source.height;
  g.drawImage(source,0,0);
  const size=Math.min(w*.028,Math.max(11,Math.round(h*.018)));
  const footer=h-size*4.9;
  const fade=g.createLinearGradient(0,postcard?footer-h*.32:footer-size*2,0,h);
  fade.addColorStop(0,'#081d3700');fade.addColorStop(1,'#081d37ec');
  g.fillStyle=fade;g.fillRect(0,0,w,h);
  g.fillStyle='white';
  if(postcard){
    g.font='italic '+Math.min(w*.108,h*.11)+'px Georgia';
    g.fillText('Chapel Hill',w*.047,footer-h*.09);
    g.font='bold '+Math.min(w*.037,h*.031)+'px sans-serif';
    g.fillText(name,w*.05,footer-h*.024,w*.9);
  }
  g.font='bold '+size+'px sans-serif';
  g.fillText('Unofficial fan game · No university endorsement',w*.05,footer,w*.9);
  g.font=size+'px sans-serif';
  g.fillText('© OpenStreetMap contributors · openstreetmap.org/copyright',w*.05,h-size*3.5,w*.9);
  g.fillText('USGS 3DEP · NC OneMap · Canopy by WRI & Meta (CC BY 4.0)',w*.05,h-size*2.15,w*.9);
  g.fillText('Credits · yusufkusibati.com/uncsimulator/credits.html',w*.05,h-size*.8,w*.9);
  const a=document.createElement('a');
  a.download='Chapel Hill - '+name+'.png';a.href=picture.toDataURL();a.click();
}

const paths={
 Map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
 Hunt:'M12 4a8 8 0 1 0 .01 0M12 1v6m0 10v6M1 12h6m10 0h6M12 10a2 2 0 1 0 .01 0',
 Friends:'M9 4a4 4 0 1 0 .01 0M2 21v-2a7 5 0 1 1 14 0v2M16 5a3.5 3.5 0 0 1 0 7M18 15q4 0 4 6',
 Games:'M12 2a10 10 0 1 0 .01 0M5 5l14 14M5 19L19 5M2 11Q12 10 11 2m2 20q0-9 9-9',
 'Ask Suf':'M11 3Q10 12 2 13Q10 14 11 22Q12 14 20 13Q12 12 11 3ZM19 2v6M16 5h6',
 Food:'M3 3v6q3 5 6 0V3M6 3v18M19 3q-6 2-5 11h5M19 3v18',
 Social:'M9 17V6l11-3v13M9 10l11-3M9 17a3.3 3.3 0 1 0 .01 1zM20 15a3.3 3.3 0 1 0 .01 1z',
 Journal:'M4 3h16v18H4zm4 0v18m3-13h6m-6 4h5',
 Camera:'M2 7h5l2-3h6l2 3h5v13H2zM12 9a4 4 0 1 0 .01 0',
 View:'M2 12Q12 -2 22 12Q12 26 2 12ZM12 8a4 4 0 1 0 .01 0',
 Locker:'M8 3C8 8 16 8 16 3l6 4-2 5-3-1v10H7V11l-3 1-2-5z',
 Rides:'M4 11l2-6h12l2 6M3 11h18v7H3zM5 18v2m14-2v2M6 14h2m8 0h2',
 Seasons:'M12 7a5 5 0 1 0 .01 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'
};
export function icon(name,color) {
  const i=document.createElement('b');i.style.background='linear-gradient(165deg,'+color+')';
  if(paths[name])i.innerHTML='<svg viewBox="0 0 24 24" stroke="white" stroke-width="1.85" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>';
  else i.textContent='CC';
  return i;
}
