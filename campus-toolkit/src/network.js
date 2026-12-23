const local=['localhost','127.0.0.1'].includes(location.hostname);
const site=local?location.origin:'https://yusufkusibati.com';
const endpoint=site.replace(/^http/,'ws')+'/uncsimulator/room';
export const inviteLink=code=>site+'/uncsimulator?room='+code;
export const validCode=code=>/^[A-Z0-9]{5}$/.test(code);
export const roomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');

export function connect(room,open,sendState,receive,fail){
  const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  let socket,timeout,attempts=0,stopped=false;
  function start(){
    room.connecting=true;
    socket=new WebSocket(endpoint);
    let last=performance.now(),first=true;
    const pending=[];
    timeout=setTimeout(()=>socket.close(),9500);
    function update(){
      if(socket.readyState!==1)return;
      if(performance.now()-last>8500){socket.close();return}
      if(socket.bufferedAmount<8192&&pending.length<12){
        const body=sendState();
        if(first){Object.assign(body,{id,room:room.code,open});first=false}
        pending.push({ctl:room.ctl,command:body.hunt,time:Date.now()});
        socket.send(JSON.stringify(body));
      }
      timeout=setTimeout(update,document.hidden?800:room.ctl?50:room.count===1?300:96);
    }
    socket.onopen=()=>{clearTimeout(timeout);update()};
    socket.onmessage=e=>{
      if(stopped)return;
      const value=JSON.parse(e.data),request=pending.shift();
      if(value.error){fail(value.error);return}
      open='resume';attempts=0;
      last=performance.now();room.connecting=false;
      receive(value,request);
    };
    socket.onclose=()=>{
      clearTimeout(timeout);
      if(stopped)return;
      room.connecting=true;
      if(++attempts<=3)timeout=setTimeout(start,attempts*700);
      else fail('Couldn’t connect to the room. Try again.');
    };
  }
  start();
  return ()=>{stopped=true;clearTimeout(timeout);socket.close(1000)};
}
