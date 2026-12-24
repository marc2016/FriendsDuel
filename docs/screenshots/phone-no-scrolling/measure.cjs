const {chromium}=require('playwright'),fs=require('fs');const sl=ms=>new Promise(r=>setTimeout(r,ms));const O='/tmp/t/shots/'
const [H,...G]=process.argv.slice(2);const res=[]
;(async()=>{const b=await chromium.launch()
const over=p=>p.evaluate(()=>({o:document.documentElement.scrollHeight-innerHeight,bar:document.querySelector('.footer-bar')?.offsetHeight||0,h:innerHeight}))
const play=async g=>{const ctxs=[];const ctx=async()=>{const c=await b.newContext({viewport:{width:390,height:+H},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce',baseURL:'http://localhost:5173'});ctxs.push(c);const p=await c.newPage();p.setDefaultTimeout(20000);return p}
const r={g};const rec=async(k,p)=>{const x=await over(p);if(!r[k]||x.o>r[k].o){r[k]=x;await p.screenshot({path:O+`${H}-${g}-${k}.png`,fullPage:false});await p.screenshot({path:O+`${H}-${g}-${k}-full.png`,fullPage:true})}}
try{const P=[['Marc','Rot',await ctx()],['Anna','Blau',await ctx()],['Ben','Rot',await ctx()],['Carla','Blau',await ctx()]]
const m=P[0][2],a=P[1][2]
await m.goto('/');await m.getByLabel('Spitzname').waitFor();await rec('start',m);await m.getByLabel('Spitzname').fill('Marc');await m.getByRole('radio',{name:'Rot'}).check();await m.getByRole('button',{name:'Raum eröffnen'}).click()
await m.getByRole('button',{name:'Raum verlassen'}).waitFor()
const link=await m.locator('dt:text-is("Einladungslink") + dd').textContent()
await Promise.all(P.slice(1).map(async([n,t,p])=>{await p.goto(link);await p.getByLabel('Spitzname').fill(n);if(n=='Anna')await rec('join',p);await p.getByRole('radio',{name:t}).check();await p.getByRole('button',{name:'Beitreten'}).click();await p.getByRole('button',{name:'Raum verlassen'}).waitFor()}))
await m.getByRole('button',{name:'Einstellungen'}).click()
const d=m.getByRole('dialog',{name:'Spielleitung'});await d.getByRole('tab',{name:'Playlist',exact:true}).click();await d.getByRole('button',{name:g+' hinzufügen'}).click();await sl(400)
await d.getByRole('button',{name:'Schließen',exact:true}).click();await rec('lobbyAdmin',m);await rec('lobby',a);await m.getByRole('button',{name:'Abend starten'}).click()
let ok=0;for(let i=0;i<70&&!ok;i++){if(await m.locator('section[aria-label="Runde"]').isVisible()&&await m.getByRole('button',{name:'Anhalten'}).isVisible()){ok=1;break}
await rec('breakAdmin',m);await rec('break',a)
for(const n of ['Fortsetzen','Nächste Runde starten','Weiter']){const x=m.getByRole('button',{name:n}).first();if(await x.isVisible().catch(()=>0))await x.click({timeout:1500}).catch(()=>{})};await sl(500)}
r.ok=ok;const t0=Date.now();while(Date.now()-t0<22000){await rec('gameAdmin',m);await rec('game',a);for(const [,,p] of P){const l=p.getByRole('button',{name:'Los',exact:true});if(await l.isVisible().catch(()=>0))await l.click({timeout:900}).catch(()=>{})}await sl(1500)}
}catch(e){r.err=e.message.split('\n')[0]}finally{for(const c of ctxs)await c.close()}
res.push(r);console.log(g,Object.entries(r).filter(([k])=>k!='g').map(([k,v])=>k+'='+(v&&v.h?`${v.o}/${v.bar}`:v)).join(' '))}
const q=[...G];await Promise.all([1,2,3,4,5].map(async()=>{while(q.length)await play(q.shift())}))
fs.writeFileSync('/tmp/t/res-'+H+'.json',JSON.stringify(res));await b.close()})()
