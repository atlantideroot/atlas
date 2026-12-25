// Vérifie la cohérence de profils.js, ressources.js, gouvernance.js, sanctions.js, travail.js et cbam.js (usage : node scripts/valider_donnees.js [dossier])
const fs=require('fs');const dir=process.argv[2]||'assets/data';
const P=new Function(fs.readFileSync(dir+'/profils.js','utf8')+';return PROFILS;')();
const R=new Function(fs.readFileSync(dir+'/ressources.js','utf8')+';return {SOURCES_ENERGIE,MATERIAUX};')();
let err=[];const n=Object.keys(P).length;
for(const[k,p]of Object.entries(P)){for(const m of['mix_primaire','mix_elec']){const s=Object.values(p[m]).reduce((a,b)=>a+b,0);if(s<97||s>103)err.push(k+' '+m+' '+s);}
 const c=p.chiffres;const v=[];for(const a of[-.05,.05])for(const b of[-.05,.05])v.push((c.conso_ej+a-c.prod_ej-b)/(c.conso_ej+a)*100);if(c.dependance_pct<Math.min(...v)-1.5||c.dependance_pct>Math.max(...v)+1.5)err.push(k+' dep');
 if(p.tendance.length<4)err.push(k+' tendance');}
for(const s of R.SOURCES_ENERGIE)if(!(s.production>0)||s.producteurs.length<5)err.push('src '+s.cle);
for(const m of R.MATERIAUX){const t=m.extraction.reduce((a,b)=>a+b[1],0);if(t>101||m.extraction.length<2)err.push('mat '+m.cle+' '+t);}
// Conformité (pages « Mes fournisseurs ») : nombres minimum, formats, codes de pays connus
const ISO=new Set([...fs.readFileSync(__dirname+'/../assets/js/iso.js','utf8').matchAll(/"([A-Z]{3})":"\d{3}"/g)].map(m=>m[1])).add('XKX');
const lire=(f,nom)=>{try{return new Function(fs.readFileSync(dir+'/'+f+'.js','utf8')+';return '+nom+';')();}catch(e){err.push(f+'.js illisible : '+e.message);}};
const jour=d=>/^\d{4}-\d{2}-\d{2}$/.test(d),texte=s=>typeof s==='string'&&s.length>0;
const G=lire('gouvernance','GOUVERNANCE');
if(G){const l=Object.entries(G.pays);if(!jour(G.maj)||!(G.annee>=2023)||l.length<190)err.push('gouvernance : entête ou moins de 190 pays');
 for(const[k,v]of l)if(!ISO.has(k)||!Object.keys(v).length||Object.entries(v).some(([i,x])=>!/^(cc|ge|pv|rl|rq|va)$/.test(i)||!(x>=-3.5&&x<=3.5)))err.push('gouvernance '+k);
 for(const i of['cc','ge','pv','rl','rq','va'])if(l.filter(([,v])=>i in v).length<190)err.push('gouvernance : indicateur '+i+' incomplet');}
const S=lire('sanctions','SANCTIONS');
if(S){const min={UE:4000,OFAC:14000};if(!jour(S.maj))err.push('sanctions : date');
 Object.keys(min).forEach((nom,i)=>{const L=S.listes[nom],n=S.noms.filter(f=>f[0]===i),p=n.filter(f=>f[1]==='p').length,e=n.filter(f=>f[1]==='e').length;
  if(!L||!jour(L.date)||!/^https:/.test(L.url)||L.nb!==n.length||n.length<min[nom])err.push('sanctions '+nom+' : entête ou liste trop courte ('+n.length+')');
  // un mauvais classement personne / entité exposerait des données de personnes et fausserait la recherche
  if(p<n.length/4||e<100)err.push('sanctions '+nom+' : types incohérents ('+p+' personnes, '+e+' entités)');});
 const faux=S.noms.filter(f=>f.length!==7||![0,1,2].includes(f[0])||!['e','p','n'].includes(f[1])||!texte(f[2])||!Array.isArray(f[3])||!f[3].every(texte)||(f[4]&&(f[1]==='p'||!ISO.has(f[4])))||!texte(f[6]));
 if(faux.length)err.push('sanctions : '+faux.length+' fiches mal formées, ex. '+JSON.stringify(faux[0]).slice(0,200));}
const T=lire('travail','TRAVAIL');
if(T){const drap=o=>o&&Object.keys(o).length>0&&Object.entries(o).every(([k,v])=>/^[ef]$/.test(k)&&v===1),ligne=b=>ISO.has(b[0])&&[1,2,3].every(i=>texte(b[i]))&&drap(b[4]);
 if(!jour(T.maj)||T.biens.length<400||T.aval.length<40||new Set(T.biens.map(b=>b[0])).size<75)err.push('travail : entête ou liste trop courte');
 for(const b of T.biens)if(b.length!==5||!ligne(b))err.push('travail '+b[0]+' '+b[1]);
 for(const b of T.aval)if(b.length!==6||!ligne(b)||!b[5].length||b[5].some(([c,g])=>!T.biens.some(x=>x[0]===c&&x[1]===g)))err.push('travail aval '+b[0]+' '+b[1]);
 const d=Object.entries(T.deforestation);if(d.length<190||d.some(([k,v])=>!ISO.has(k)||!/^(faible|standard|eleve)$/.test(v))||d.filter(x=>x[1]==='faible').length<100||!d.some(x=>x[1]==='eleve'))err.push('travail : déforestation');}
const C=lire('cbam','CBAM');
if(C&&(!jour(C.maj)||!C.prix.length||C.prix.some(p=>!(p.v>=20&&p.v<=400)||!jour(p.publie)||(p.t&&!(p.t>=1&&p.t<=4&&p.a===2026)))||!C.prix.some(p=>p.a===2026)))err.push('cbam : prix invalides');
if(err.length){console.error('Données invalides :',err);process.exit(1);}console.log(n,'profils valides ;',Object.keys(G.pays).length,'pays notés,',S.noms.length,'noms sous sanctions,',T.biens.length+T.aval.length,'biens signalés');
