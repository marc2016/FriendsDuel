module.exports = `@media (min-width:1024px){ html{font-size:18px}
[data-testid=stage]>main{max-width:1400px!important;min-height:0!important;display:grid!important;grid-template-columns:minmax(0,3fr) minmax(0,2fr);column-gap:3rem!important;row-gap:1rem!important;align-content:start;padding-top:1.5rem!important}
[data-testid=stage]>main>*{grid-column:1}
main>.match-round-line{grid-row:1;align-self:center}
main>.match-scores{grid-column:2;grid-row:1}
main>.match-pause{grid-row:2}
main>.match-round{grid-row:3 / span 4;justify-content:flex-start!important;align-self:start}
main>.match-turn{grid-column:2;grid-row:2}
main>.match-input{grid-column:2;grid-row:3;margin-top:0!important}
main>.match-problem{grid-column:2;grid-row:4}
main>.match-team{grid-column:2;grid-row:5}
[data-testid=stage]>main+div{max-width:1400px!important;flex-direction:row!important;align-items:stretch}
[data-testid=stage]>main+div>section{flex-direction:row!important;align-items:center;flex:1;padding:.75rem 1rem!important}
[data-testid=stage]>main+div>section>h2{font-size:1rem;margin-right:auto}
[data-testid=stage]>main+div>section button{width:auto!important}
[data-testid=stage]>main+div>:not(section){align-self:center}
}`
