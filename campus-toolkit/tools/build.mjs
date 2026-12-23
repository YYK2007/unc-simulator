import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {copyFile,mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

// Only runtime assets and the two software licenses go to the static host.
// The companion is an inspectable Node module for the existing Replit site.
const out='dist';
const files=['style.css','credits.html','LICENSE','lib/LICENSE','data/unc.json','data/canopy.json'];
const textures=['asphalt','bark','brick','brickNormal','concrete','grass','oak','pavers','paversNormal','sky','stone','stoneNormal','twig'];
for(const season of ['spring','summer','fall','winter'])textures.push('overview'+season,'overviewTall'+season);
for(const name of textures)files.push('textures/'+name+'.webp');
for(const dir of ['','data','textures','lib'])await mkdir(resolve(out,dir),{recursive:true});
// Replit caches non-index files for a day. Keep the same public filenames
// while making a change to any asset immediately visible to returning players.
const version=bytes=>'?v='+createHash('sha256').update(bytes).digest('hex').slice(0,12);
const versions={};
const stamp=html=>html.replace(/(href|src)="([^"]+)"/g,(attr,key,path)=>
  versions[path]?key+'="'+path+versions[path]+'"':attr);
for(const file of files){
  if(file==='credits.html')continue;
  await copyFile(file,resolve(out,file));
  versions[file]=version(await readFile(file));
}
const credits=stamp(await readFile('credits.html','utf8'));
await writeFile(out+'/credits.html',credits);
versions['credits.html']=version(credits);
await build({
  entryPoints:['src/main.js'],outfile:out+'/game.js',bundle:true,minify:true,format:'esm',target:'es2022',
  define:{'import.meta.env.PROD':'true','import.meta.env.assets':JSON.stringify(versions)},
  alias:{'three/addons/utils/BufferGeometryUtils.js':resolve('lib/BufferGeometryUtils.js'),'three':resolve('lib/three.js')}
});
await build({
  entryPoints:['online.mjs'],outfile:out+'/campus-rooms.mjs',platform:'node',format:'esm',
  bundle:true,external:['ws'],target:'node20',
  banner:{js:'// Provides attachSimulator(httpServer) for /uncsimulator/room. Uses the ws dependency already on the site.'}
});
const game=await readFile(out+'/game.js','utf8');
versions['game.js']=version(game);
const html=stamp((await readFile('index.html','utf8')).replace(/<script type="importmap">.*<\/script>\n/,'').replace('src/main.js','game.js'));
// Guard the published surfaces, including the credit line baked into shared pictures.
for(const file of ['game.js','style.css','credits.html'])assert.ok(html.includes('"'+file+versions[file]+'"'));
for(const file of files)if(/^(data|textures)\//.test(file))assert.ok(game.includes(versions[file]),'Missing version for '+file);
assert.match(html,/No affiliation with or endorsement by UNC–Chapel Hill/);
for(const page of [html,credits])assert.ok(page.includes('href="https://github.com/YYK2007/unc-simulator"'),'Missing GitHub source link');
assert.match(html,/href="credits\.html\?v=\w+"[^>]*>© OpenStreetMap contributors/);
assert.match(game,/Unofficial fan game .*No university endorsement/);
assert.doesNotMatch(game+html,/UNC fan pennant|"(?:UNC|TAR HEELS|CAROLINA)"|(?:maps|streetview)\.google(?:apis)?\.com|google\.com\/maps|tile\.googleapis\.com/);
for(const link of ['data/unc.json','data/canopy.json','LICENSE','lib/LICENSE','https://opendatacommons.org/licenses/odbl/1-0/','https://creativecommons.org/licenses/by/4.0/'])
  assert.ok(credits.includes('href="'+link+(versions[link]??'')+'"'),'Missing source or license link '+link);
assert.match(credits,/© 2016 Vantor/);
await writeFile(out+'/index.html',html);
await writeFile(out+'/404.html','<!doctype html><title>Chapel Hill</title><a href="/">Back to the game</a>');
await writeFile(out+'/_headers',`/*
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  Content-Security-Policy: default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; connect-src 'self' wss://yusufkusibati.com; frame-ancestors 'self' https://yusufkusibati.com https://www.yusufkusibati.com https://youssefkusibati.com https://www.youssefkusibati.com https://*.replit.app https://*.replit.dev https://replit.com
/campus-rooms.mjs
  Content-Type: text/javascript
  X-Robots-Tag: noindex
/LICENSE
  Content-Type: text/plain
/lib/LICENSE
  Content-Type: text/plain
`);
const allow=new Set([...files,'index.html','404.html','game.js','campus-rooms.mjs','_headers']);
for(const file of await readdir(out,{recursive:true,withFileTypes:true})){
  if(file.isDirectory())continue;
  const name=file.parentPath.slice(out.length+1);
  if(!file.isFile()||!allow.has(name?name+'/'+file.name:file.name))throw Error('Unexpected publish file '+file.name);
}
