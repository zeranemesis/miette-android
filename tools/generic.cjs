const fs=require('fs'),base='app/src/main/assets/'
const keys=['Energie, Règlement UE N° 1169/2011 (kcal','Lipides','AG saturés','Glucides','Sucres','Fibres','Protéines, N x 6','Sel chlorure','Alcool','Vitamine C','Calcium','Fer (','Potassium','Magnésium','Phosphore','Chlorure','Sodium','Manganèse','Cuivre','Zinc','Sélénium','Iode','Activité vitaminique A','Beta-Carotène','Vitamine D (','Vitamine E','Vitamine K1','Vitamine B1 ou','Vitamine B2','Vitamine B3','Vitamine B5','Vitamine B6','Vitamine B12','Vitamine B9 ou Folates totaux (','Biotine','Cholestérol']
const ciqual=require('../work/ciqual_2025_complete.json')
const mapping=keys.map(k=>Object.keys(ciqual[0].composition).find(t=>t.startsWith(k)))
console.log('Absent de Ciqual',keys.filter((k,i)=>!mapping[i]))
const foods=ciqual.map(({alim_code:id,alim_nom_fr:name,alim_grp_code:g,alim_ssgrp_code:s,composition:c})=>{
 const v=mapping.map(k=>c[k]?.valeur?.replace(',','.')).map(x=>x&&isFinite(x)?+x:x?.startsWith('<')||x==='traces'?x:null)
 return [id,name,g,s,...v]
})
const cnf=f=>new TextDecoder('windows-1252').decode(fs.readFileSync('work/canada/'+f+'.csv')).trim().split(/\r?\n/).slice(1)
const ids=[208,204,606,205,269,291,203,null,221,401,301,303,306,304,305,null,307,315,312,309,317,null,814,321,339,323,430,404,405,406,410,415,418,417,416,601,868,869]
const nutrient=new Map()
for(const line of cnf('NUTRIENT AMOUNT')){
 const [id,n,value]=line.split(',',3),i=ids.indexOf(+n)
 if(i<0||!value||!isFinite(value)||+value<0)continue
 if(!nutrient.has(id))nutrient.set(id,Array(ids.length).fill(null))
 nutrient.get(id)[i]=+value
}
const seen=new Set(foods.map(f=>f[1].toLowerCase()))
const groups=[0,5,10,11,9,4,1,4,3,2,4,2,2,4,6,4,2,4,3,7,3,1,1,0,0,7]
for(const row of cnf('FOOD NAME')){
 const fields=Array.from(row.matchAll(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g),m=>m[1].replace(/^"|"$/g,'').replace(/""/g,'"'))
 const [id,,group,,,fr]=fields
 const v=nutrient.get(id),name=fr?.trim()
 if(!v||!name||fields.length!==10||seen.has(name.toLowerCase())||!groups[group]||group==='14'||v[8]>0||[0,1,2,3,4,5,6,16].some(i=>v[i]==null))continue
 if(/®|™|McDonald|Burger King|Wendy|Tim Horton|Pizz(a|é) Hut|Subway|KFC|Kentucky|Kellogg|General Mills|Nestlé|Quaker/i.test(name))continue
 v[7]=Math.round(v[16]*25)/10000
 seen.add(name.toLowerCase())
 foods.push(['ca'+id,name,String(groups[group]).padStart(2,'0'),'ca',...v])
}
const names=Object.fromEntries(Object.entries(require('../work/additives.json')).map(([k,v])=>[k,v.name.fr||v.name.en]))
const icons=require('./icons.json')
const prods=require('../'+base+'products.json').map(p=>({...p,local:true}))
fs.writeFileSync(base+'data.js','const [foods,names,icons,prods]='+JSON.stringify([foods,names,icons,prods]))
console.log('Génériques',foods.length,'Canada',foods.length-ciqual.length,'identifiants uniques',new Set(foods.map(p=>p[0])).size)

