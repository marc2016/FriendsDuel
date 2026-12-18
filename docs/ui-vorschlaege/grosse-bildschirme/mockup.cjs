const { chromium } = require('/home/user/friendsduel/web/node_modules/playwright')
const BASE='http://localhost:5173'
const LOBBY=`@media (min-width:1024px){ html{font-size:18px}
main{max-width:1400px!important;display:grid!important;grid-template-columns:1fr 1fr 1fr;align-content:start;column-gap:2rem!important;row-gap:1.25rem!important}
main>*{grid-column:auto}
main>:nth-child(1){grid-column:3;grid-row:1;justify-self:end}
main>:nth-child(2){grid-column:1 / span 2;grid-row:1;justify-self:start;font-size:2.5rem}
main>:nth-child(3){grid-column:1;grid-row:2}
main>:nth-child(4){grid-column:2;grid-row:2 / span 2;align-self:end}
main>:nth-child(5){grid-column:3;grid-row:2 / span 2;align-self:end}
main>:nth-child(6){grid-column:1 / span 2;grid-row:4 / span 4}
main>:nth-child(n+7){grid-column:3}
main>:nth-child(7){grid-row:4}main>:nth-child(8){grid-row:5}main>:nth-child(9){grid-row:6;margin-top:0!important}
}`
const MATCH=`@media (min-width:1024px){ html{font-size:18px}
main{max-width:1400px!important;display:grid!important;grid-template-columns:3fr 2fr;grid-auto-flow:dense;column-gap:2.5rem!important;align-content:start}
main>*{grid-column:1}
main>.match-scores{grid-column:2;grid-row:1}
main>.match-round-line{grid-column:1;grid-row:1;align-self:center}
main>.match-team{grid-column:2;grid-row:2 / span 3;align-self:end}
main>.match-input{grid-column:2;grid-row:5}
main>.match-turn{grid-column:1}
}`
;(async()=>{const b=await chromium.launch();const D={viewport:{width:1600,height:900}};const P={viewport:{width:390,height:844},isMobile:true,hasTouch:true}
const pg=async o=>(await b.newContext({...o,baseURL:BASE})).newPage()
const a=await pg(D)
await a.goto('/');await a.getByLabel('Spitzname').fill('Anna');await a.getByRole('radio',{name:'Rot'}).check()
await a.getByRole('button',{name:'Raum eröffnen'}).click();await a.getByRole('button',{name:'Raum verlassen'}).waitFor()
const link=await a.locator('dt:text-is("Einladungslink") + dd').textContent()
for(const [n,t] of [['Ben','Rot'],['Carla','Blau'],['Dennis','Blau']]){const p=await pg(P);await p.goto(link);await p.getByLabel('Spitzname').fill(n);await p.getByRole('radio',{name:t}).check();await p.getByRole('button',{name:'Beitreten'}).click();await p.getByRole('button',{name:'Raum verlassen'}).waitFor()}
await a.getByRole('button',{name:'Einstellungen'}).click();const menu=a.getByRole('dialog',{name:'Einstellungen'});await menu.getByRole('tab',{name:'Playlist',exact:true}).click()
for(const l of ['Mehrheit gewinnt','Schätzduell','Undercover']){await menu.getByLabel('Rundentyp').selectOption({label:l});await menu.getByRole('button',{name:'Zur Playlist hinzufügen'}).click();await a.waitForTimeout(300)}
await menu.getByRole('button',{name:'Schließen',exact:true}).click()
await a.waitForTimeout(1000);await a.screenshot({path:'/tmp/desk/lobby-vorher.png'})
await a.addStyleTag({content:LOBBY});await a.waitForTimeout(800);await a.screenshot({path:'/tmp/desk/lobby-vorschlag.png'})
await a.getByRole('button',{name:/Abend starten/}).click();await a.waitForTimeout(1500);await a.getByRole('button',{name:'Intro überspringen'}).click().catch(()=>{});await a.waitForTimeout(6000);await a.screenshot({path:'/tmp/desk/runde-vorher.png'})
await a.addStyleTag({content:MATCH});await a.waitForTimeout(800);await a.screenshot({path:'/tmp/desk/runde-vorschlag.png'})
await b.close()})()
