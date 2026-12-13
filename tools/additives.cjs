const d=require('../work/additives.json'),fs=require('fs')
const data={},links=require('./links.json')
// Documentary categories only. No inference about current French authorisations.
const fsa={170:'colour',173:'colour',175:'colour',215:'preservative',219:'preservative',226:'preservative',285:'preservative',306:'antioxidant',307:'antioxidant',308:'antioxidant',309:'antioxidant',392:'antioxidant'}
const annex=['514','515','515ii','517','640','650']
for(let [key,p] of Object.entries(d)){
 if(!/^(en|xx):e\d/.test(key)||!p.name.fr||p.name.fr.length<9)continue
 let parent=p.parents?.find(t=>d[t]?.additives_classes||links[t]?.roles.length)
 const inherited=(!p.additives_classes&&!links[key]?.roles.length)?parent:null;const link=links[key]||links[inherited];const base=(p.additives_classes?.en||d[inherited]?.additives_classes?.en||'').split(',').map(t=>t.trim().replace(/^en:/,'')).filter(Boolean)
 const url=p.efsa_evaluation_url?.en?.replace(/^http(s)?:\/\/(dx\.)?doi.org\//,'https://doi.org/')
 const uk=fsa[key.slice(4)],eu=annex.includes(key.slice(4)),direct=uk||eu
 const roles=[...new Set([...base,...(link?.example&&direct?[]:link?.roles||[]),...(uk?[uk]:eu?['acidity-regulator']:[])])]
 data[key]={roles,uk:!!uk,eu,who:link?.id,example:link?.example,primary:!!direct,parent:inherited,date:p.efsa_evaluation_date?.en,url:/^https:\/\/doi\.org\/10\.2903\/[a-z0-9._/-]+$/i.test(url)?url:null,children:p.children?.filter(k=>d[k]?.name.fr),wiki:/^Q\d+$/.test(p.wikidata?.en)?p.wikidata.en:null}
}
fs.writeFileSync('app/src/main/assets/additives.js','const glossary='+JSON.stringify(data))
console.log('Entrées',Object.keys(data).length,'fonctions',Object.values(data).filter(x=>x.roles.length).length,'DOI',Object.values(data).filter(x=>x.url).length)

const db=new(require('node:sqlite').DatabaseSync)('app/src/main/assets/catalog.db',{readOnly:true})
const usage={}
for(const row of db.prepare('select payload from products').iterate()){
 const p=JSON.parse(row.payload)
 for(let t of new Set(p.tags)){
  if(!data[t])continue
  const u=usage[t]??={n:0,examples:[]}
  u.n++
  if(u.examples.length<2&&p.name.length<60&&!u.examples.includes(p.name))u.examples.push(p.name)
 }
}
db.close()
fs.appendFileSync('app/src/main/assets/additives.js',';const additiveUse='+JSON.stringify(usage))

