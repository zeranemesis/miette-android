const fs=require('fs')
const ids=[328,40000,40302,31000,32000,34100,25003,10004,60000,55100,10200,10260,10190,10120,10150,10170,10110,10251,10290,10300,10340,10530,51104,51330,52100,53100,54101,56100,56200,56310,56400,56500,56600,56700,0,75100]
const get=n=>fs.readFileSync('app/src/main/assets/'+n+'.js','utf8')
const foods=new Function(get('data')+';return foods')()
const articles=new Function(get('readings')+';return articles')()
const map=new Map(foods.slice(0,3484).map(([id,name,g,s,...v])=>[id,v]))
const pairs=new Map(),errors=[]
let checked=0
for(const [,a,b,k] of articles)for(const id of [a,b])pairs.set(id.slice(1)+'/'+ids[k],null)
for(const [,id,key,num,confidence] of fs.readFileSync('work/compo.xml','utf8').matchAll(/<alim_code>\s*(\d+)\s*<\/alim_code>\s*<const_code>\s*(\d+)\s*<\/const_code>\s*<teneur>\s*([^<]+?)\s*<\/teneur>[^]*?<code_confiance[^>]*>([^<]*)/g)){
 const i=ids.indexOf(+key)
 if(i<0)continue
 const n=num.replace('&lt;','<').replace(',','.')
 const v=isFinite(n)?Number(n):n==='-'?null:n
 if(map.get(id)?.[i]!==v)errors.push([id,key,v,map.get(id)?.[i]])
 if(pairs.has(id+'/'+key))pairs.set(id+'/'+key,confidence.trim())
 checked++
}
console.log('comparaisons',checked,'écarts',errors.length,errors.slice(0,5),'mesures distinctes des articles',pairs.size,'codes',Array.from(new Set(pairs.values())))
if(errors.length||checked!==3484*35||[...pairs.values()].includes(null))throw Error('Écart avec la source officielle')

const ratings=articles.map(([,a,b,k])=>[a,b].map(id=>pairs.get(id.slice(1)+'/'+ids[k])))
if(!ratings.flat().every(x=>/^[A-D]$/.test(x)))throw Error('Confiance absente')
fs.writeFileSync('app/src/main/assets/ratings.js','const ciqualConfidence='+JSON.stringify(ratings))
