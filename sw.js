// Abre siempre la copia guardada y, si hay internet, la actualiza para la próxima vez.
const C='minijuegos-2',FILES=['./','manifest.webmanifest','icon.png'];
const FONT='https://fonts.googleapis.com/css2?family=Alegreya:wght@500;700;900&family=Almendra:wght@700&display=swap';
async function fonts(c){try{const r=await fetch(FONT);if(!r.ok)return;const css=await r.clone().text();
  await c.addAll([...new Set(css.match(/https:\/\/fonts\.gstatic\.com[^)"']+/g)||[])]);await c.put(FONT,r)}catch(e){/* sin letras propias se usa la del sistema */}}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})));await fonts(c);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
  const mine=new URL(q.url).origin===location.origin,key=q.mode==='navigate'?'./':q;
  const net=async c=>{const r=await fetch(q.mode==='navigate'?new Request('./',{cache:'no-cache'}):q);if(mine&&r.ok)await c.put(key,r.clone());return r};
  const work=caches.open(C).then(async c=>{const hit=await c.match(key,{ignoreVary:true});
    if(!hit)return{r:await net(c)};return{r:hit,up:mine?net(c).catch(()=>{}):null}});
  e.respondWith(work.then(x=>x.r));e.waitUntil(work.then(x=>x.up).catch(()=>{}))});
