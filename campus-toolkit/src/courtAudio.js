// Short, locally synthesized cues. Audio is opt-in for each visit.
export function courtAudio(football){
  let ctx,lastBounce,lastResult,lastCheer,step=0;
  function tone(from,to,length,level){
    const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.frequency.setValueAtTime(from,t);
    osc.frequency.exponentialRampToValueAtTime(to,t+length);
    gain.gain.setValueAtTime(.001,t);
    gain.gain.exponentialRampToValueAtTime(level,t+.008);
    gain.gain.exponentialRampToValueAtTime(.001,t+length);
    osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+length);
  }
  function noise(length,frequency){
    const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*length),ctx.sampleRate);
    const a=buffer.getChannelData(0);
    for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*.38*Math.sin(Math.PI*i/a.length)**2;
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    source.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;
    source.connect(filter).connect(ctx.destination);source.start();
  }
  function dispose(){ctx?.close();ctx=null}
  function toggle(){
    if(ctx)dispose();
    else {ctx=new AudioContext();ctx.resume()}
    return !!ctx;
  }
  function update(m,now,moving){
    if(!ctx||now>=m.until)return;
    const bounce=Math.floor(now/490);
    if(!football&&!m.flight&&!m.rebound&&bounce!==lastBounce){tone(146,48,.16,.1);lastBounce=bounce}
    if(moving&&now>step){
      if(football)noise(.14,330);
      else tone(1410,810,.09,.019);
      step=now+(football?280:1080);
    }
    if(m.result&&m.result.hit!=null&&m.result.at!==lastResult){
      if(m.result.hit)noise(.34,4800);else tone(385,210,.19,.065);
      lastResult=m.result.at;
    }
    if(m.lastCheer&&m.lastCheer!==lastCheer){noise(1.3,900);lastCheer=m.lastCheer}
  }
  return {update,toggle,dispose};
}
