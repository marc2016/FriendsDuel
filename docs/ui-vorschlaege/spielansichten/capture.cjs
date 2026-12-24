// Plays the named games with six players and saves pictures and HTML of a PC and a phone to /tmp/t/shots.
// Usage: node capture.cjs "Tabu" "Bildzoom" (server on 8080, web on 5173)
const {chromium}=require('playwright'),fs=require('fs');const sl=ms=>new Promise(r=>setTimeout(r,ms));const O='/tmp/t/shots/'
const G=process.argv.slice(2)
;(async()=>{const b=await chromium.launch()
const play=async g=>{const ctxs=[];const ctx=async(w,h,m)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:!!m,hasTouch:!!m,reducedMotion:'reduce',baseURL:'http://localhost:5173'});ctxs.push(c);const p=await c.newPage();p.setDefaultTimeout(20000);return p}
try{const P=[['Marc','Rot',await ctx(1440,900)],['Anna','Blau',await ctx(390,844,1)],['Ben','Rot',await ctx(390,844,1)],['Carla','Blau',await ctx(390,844,1)],['Dennis','Rot',await ctx(390,844,1)],['Eva','Blau',await ctx(390,844,1)]]
const m=P[0][2],a=P[1][2]
await m.goto('/');await m.getByLabel('Spitzname').fill('Marc');await m.getByRole('radio',{name:'Rot'}).check();await m.getByRole('button',{name:'Raum eröffnen'}).click()
await m.getByRole('button',{name:'Raum verlassen'}).waitFor()
const link=await m.locator('dt:text-is("Einladungslink") + dd').textContent()
await Promise.all(P.slice(1).map(async([n,t,p])=>{await p.goto(link);await p.getByLabel('Spitzname').fill(n);await p.getByRole('radio',{name:t}).check();await p.getByRole('button',{name:'Beitreten'}).click();await p.getByRole('button',{name:'Raum verlassen'}).waitFor()}))
await m.getByRole('button',{name:'Einstellungen'}).click()
const d=m.getByRole('dialog',{name:'Spielleitung'});await d.getByRole('tab',{name:'Playlist',exact:true}).click();await d.getByRole('button',{name:g+' hinzufügen'}).click();await sl(400)
await d.getByRole('button',{name:'Schließen',exact:true}).click();await m.getByRole('button',{name:'Abend starten'}).click()
let ok=0;for(let i=0;i<70&&!ok;i++){if(await m.locator('section[aria-label="Runde"]').isVisible()&&await m.getByRole('button',{name:'Anhalten'}).isVisible()){ok=1;break}
for(const n of ['Fortsetzen','Nächste Runde starten','Weiter']){const x=m.getByRole('button',{name:n}).first();if(await x.isVisible().catch(()=>0))await x.click({timeout:1500}).catch(()=>{})};await sl(500)}
if(!ok)await m.screenshot({path:O+g+'-stuck.png'})
const t0=Date.now();for(const t of [1.5,6,13,24]){await sl(Math.max(0,t0+t*1000-Date.now()));for(const [n,p] of [['pc',m],['ph',a]]){await p.screenshot({path:O+`${g}-${n}-${t}.png`});fs.writeFileSync(O+`${g}-${n}-${t}.html`,await p.content())}
for(const [,,p] of P){const l=p.getByRole('button',{name:'Los',exact:true});if(await l.isVisible().catch(()=>0))await l.click({timeout:900}).catch(()=>{})}}
console.log('ok',g)}catch(e){console.log('FAIL',g,e.message.split('\n')[0])}finally{for(const c of ctxs)await c.close()}}
const q=[...G];await Promise.all([1,2,3,4].map(async()=>{while(q.length)await play(q.shift())}))
await b.close()})()
