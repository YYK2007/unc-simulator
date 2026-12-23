import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {attachSimulator} from './online.mjs';
const types={LICENSE:'text/plain;charset=UTF-8',html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',webp:'image/webp'};

const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');
  if(url.pathname==='/uncsimulator'){
    res.writeHead(302,{Location:'/uncsimulator/'+url.search});res.end();return;
  }
  const path=url.pathname.replace(/^\/uncsimulator\//,'/');
  try{
    const file=path==='/'?'index.html':path.slice(1);
    if(!/^((?:lib\/)?LICENSE|index\.html|style\.css|data\/(?:unc|canopy)\.json|credits\.html|textures\/[a-zA-Z]+\.webp|(?:src|lib)\/[\w/-]+\.m?js)$/.test(file))throw Error();
    const data=await readFile(new URL(file,import.meta.url));
    res.setHeader('Content-Type',types[file.split('.').pop()]);res.end(data);
  }catch{res.writeHead(404);res.end()}
});
attachSimulator(server);
server.listen(5390,'127.0.0.1',()=>console.log('UNC Chapel Hill • http://127.0.0.1:5390/uncsimulator/'));

