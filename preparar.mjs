// Copia el juego a www y lo deja listo para funcionar sin internet
import fs from 'node:fs';
const nm = 'node_modules/', out = 'www/';
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync('juego')) if (f !== 'index.html') fs.cpSync('juego/' + f, out + f, { recursive: true });
fs.copyFileSync(nm + 'matter-js/build/matter.min.js', out + 'matter.min.js');
fs.copyFileSync(nm + '@capacitor/core/dist/capacitor.js', out + 'capacitor.js');
for (const w of [400, 700]) fs.copyFileSync(`${nm}@fontsource/andika/files/andika-latin-${w}-normal.woff2`, `${out}andika-${w}.woff2`);
fs.copyFileSync('resources/icon-only.png', out + 'icono.png');
const fuente = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&display=swap">', andika = '@font-face{font-family:Andika;font-weight:400;src:url(andika-400.woff2)}@font-face{font-family:Andika;font-weight:700;src:url(andika-700.woff2)}';
// Los juegos con página propia: letra incluida y sin zoom
for (const f of fs.readdirSync(out)) if (f.endsWith('.html')) {
  let p = fs.readFileSync(out + f, 'utf8');
  if (!p.includes(fuente)) throw new Error('No encuentro la letra en ' + f);
  p = p.replace(fuente, `<style>${andika}</style>`).replace('initial-scale=1', 'initial-scale=1,maximum-scale=1');
  if (/googleapis|gstatic/.test(p)) throw new Error('Queda una fuente externa en ' + f);
  fs.writeFileSync(out + f, p);
}
let h = fs.readFileSync('juego/index.html', 'utf8');
const swap = (a, b) => { if (!h.includes(a)) throw new Error('No encuentro: ' + a.slice(0, 60)); h = h.replace(a, () => b); };
swap('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&display=swap">', `<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icono.png"><meta name="theme-color" content="#ffcf3f">
<script src="capacitor.js"></script><script>window.MATTER='matter.min.js'</script>
<style>@font-face{font-family:Andika;font-weight:400;src:url(andika-400.woff2)}@font-face{font-family:Andika;font-weight:700;src:url(andika-700.woff2)}
html{background:#cfcade}body{background:none!important;overflow:hidden;touch-action:manipulation}
#sala,#play,#chore,#start,#panel,#menu,#pzl{top:env(safe-area-inset-top)!important;bottom:env(safe-area-inset-bottom)!important;left:env(safe-area-inset-left)!important;right:env(safe-area-inset-right)!important}#start{width:auto!important}#pzl{width:calc(100% - env(safe-area-inset-left) - env(safe-area-inset-right))!important;height:calc(100% - env(safe-area-inset-top) - env(safe-area-inset-bottom))!important}</style>`);
swap('initial-scale=1', 'initial-scale=1,maximum-scale=1,viewport-fit=cover');
swap('const W=innerWidth,A=innerHeight;', "const W=$('sala').clientWidth,A=$('sala').clientHeight;");
swap('const W=innerWidth,A=innerHeight,m=', "const W=$('sala').clientWidth,A=$('sala').clientHeight,m=");
swap('</body>', `<script>if('serviceWorker' in navigator&&!window.Capacitor?.isNativePlatform?.())navigator.serviceWorker.register('sw.js').catch(()=>{})</script></body>`);
if (/fonts\.g|googleapis/.test(h)) throw new Error('Queda una fuente externa');
fs.writeFileSync(out + 'index.html', h);
fs.writeFileSync(out + 'manifest.webmanifest', JSON.stringify({ name: 'Comedor de Juegos', short_name: 'Comedor', lang: 'es', start_url: './', display: 'fullscreen', background_color: '#ffcf3f', theme_color: '#ffcf3f', icons: [{ src: 'icono.png', sizes: '1024x1024', type: 'image/png', purpose: 'any' }] }));
const list = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => `${e.parentPath}/${e.name}`.replaceAll('\\', '/').replace(/^www\/+/, '')), v = Date.now();
fs.writeFileSync(out + 'sw.js', `const C='comedor-${v}',F=${JSON.stringify(['./', ...list])};
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(async r=>{if(!r)return fetch(e.request);const g=e.request.headers.get('range');if(!g)return r;const b=await r.arrayBuffer(),m=/bytes=(\\d+)-(\\d*)/.exec(g),a=+m[1],z=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'','Content-Range':\`bytes \${a}-\${z}/\${b.byteLength}\`,'Content-Length':z-a+1,'Accept-Ranges':'bytes'}})}))});
`);
console.log('www listo:', list.length + 2, 'archivos');
