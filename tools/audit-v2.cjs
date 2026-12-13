const fs=require('fs'),{execFileSync}=require('child_process'),{DatabaseSync}=require('node:sqlite')
const apk='Miette-V2.apk'
function asset(name){return execFileSync('tar',['-xOf',apk,'assets/'+name],{maxBuffer:180000000})}
const bytes=asset('catalog.db')
const meta=JSON.parse(asset('catalog.json'))
if(require('crypto').createHash('sha256').update(bytes).digest('hex')!==meta.version)throw Error('Empreinte invalide')
fs.writeFileSync('work/check.db',bytes)
const database=new DatabaseSync('work/check.db',{readOnly:true})
const source=asset('app.js').toString()
const app=source.slice(0,source.lastIndexOf('home()'))
const {generic,grade,nutritionGrade,fromDisk,uniqueTags,db,labels}=new Function('document','localStorage',asset('evidence.js')+';\n'+asset('data.js')+';\n'+app+'\nreturn {generic,grade,nutritionGrade,fromDisk,uniqueTags,db,labels}')({querySelector:()=>null},{getItem:()=>null})
const assert=require('node:assert/strict')
for(const name of ['app.js','ratings.js','evidence.js','library.js','readings.js','data.js','index.html','additives.js'])assert.ok(asset(name).equals(fs.readFileSync('app/src/main/assets/'+name)),name)
const [sections,articles]=new Function(asset('readings.js').toString()+';return [sections,articles]')()
const glossary=new Function(asset('additives.js').toString()+';return glossary')()
assert.equal(new Set(articles.map(a=>a[4])).size,articles.length)
assert.equal(new Set(articles.map(a=>a[5])).size,articles.length)
assert.equal(new Set(articles.map(a=>a.slice(1,3).sort().join(','))).size,articles.length)
const levels=new Function(asset('ratings.js').toString()+';return ciqualConfidence')()
assert.equal(levels.length,articles.length)
assert.ok(levels.every(p=>p.length===2&&p.every(v=>/^[A-D]$/.test(v))))
meta.confidence=Object.fromEntries(['A','B','C','D'].map(t=>[t,levels.flat().filter(x=>x===t).length]))
const links=Object.values(glossary)
meta.readings={total:articles.length,sections:sections.map(([title],i)=>({title,count:articles.filter(a=>a[0]===i).length})),relatedFoods:new Set(articles.flatMap(a=>a.slice(1,3))).size}
meta.additives={total:links.length,directRoles:links.filter(x=>x.roles.length&&(!x.parent&&!x.example||x.primary)).length,roles:links.filter(x=>x.roles.length).length,jecfa:links.filter(x=>x.who).length,efsa:links.filter(x=>x.url).length}
meta.apkHash=require('crypto').createHash('sha256').update(fs.readFileSync(apk)).digest('hex')
const report={}
function count(group,p){
 let a=report[group]??={total:0,noted:0,adjusted:0,below50:0,allEight:0,withNova:0,withAllergens:0,withTraces:0,withAdditives:0,withDegree:0,availability:labels.map(()=>0)}
 a.total++
 const note=grade(p)
 if(note!=null){if(!Number.isInteger(note)||note<0||note>100)throw Error('Note invalide '+p.id);a.noted++;if(note<nutritionGrade(p))a.adjusted++;if(note<50)a.below50++}
 if(p.v.slice(0,8).every(x=>x!=null&&x!=='traces'))a.allEight++
 if(p.nova>=1&&p.nova<=4)a.withNova++
 if(p.allergens)a.withAllergens++
 if(p.traces)a.withTraces++
 if(uniqueTags(p.tags).length)a.withAdditives++
 if(p.alcohol&&p.abv!=null)a.withDegree++
 p.v.forEach((v,i)=>{if(v!=null&&v!=='traces')a.availability[i]++})
}
for(const p of generic)count(p.id.startsWith('cca')?'FCÉN':'Ciqual',p)
for(const row of database.prepare('SELECT code,payload FROM products').iterate()){
 let p=fromDisk(JSON.parse(row.payload))
 if(p.id!==row.code)throw Error(p.id)
 count(p.alcohol?'Alcools OFF':'Autres OFF',p)
 db.delete(p.id)
}
for(const a of Object.values(report))a.availability=Object.fromEntries(labels.map((label,i)=>[label,a.availability[i]]))
console.table(Object.fromEntries(Object.entries(report).map(([k,{availability,...a}])=>[k,a])))
fs.writeFileSync('Inventaire-V2.json',JSON.stringify({meta,report},null,2))
database.close()




