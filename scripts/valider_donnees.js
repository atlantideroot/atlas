// Vérifie la cohérence de profils.js et ressources.js (usage : node scripts/valider_donnees.js [dossier])
const fs=require('fs');const dir=process.argv[2]||'assets/data';
const P=new Function(fs.readFileSync(dir+'/profils.js','utf8')+';return PROFILS;')();
const R=new Function(fs.readFileSync(dir+'/ressources.js','utf8')+';return {SOURCES_ENERGIE,MATERIAUX};')();
let err=[];const n=Object.keys(P).length;
for(const[k,p]of Object.entries(P)){for(const m of['mix_primaire','mix_elec']){const s=Object.values(p[m]).reduce((a,b)=>a+b,0);if(s<97||s>103)err.push(k+' '+m+' '+s);}
 const c=p.chiffres;const v=[];for(const a of[-.05,.05])for(const b of[-.05,.05])v.push((c.conso_ej+a-c.prod_ej-b)/(c.conso_ej+a)*100);if(c.dependance_pct<Math.min(...v)-1.5||c.dependance_pct>Math.max(...v)+1.5)err.push(k+' dep');
 if(p.tendance.length<4)err.push(k+' tendance');}
for(const s of R.SOURCES_ENERGIE)if(!(s.production>0)||s.producteurs.length<5)err.push('src '+s.cle);
for(const m of R.MATERIAUX){const t=m.extraction.reduce((a,b)=>a+b[1],0);if(t>101||m.extraction.length<2)err.push('mat '+m.cle+' '+t);}
if(err.length){console.error('Données invalides :',err);process.exit(1);}console.log(n,'profils valides');
