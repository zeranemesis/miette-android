const fs=require('fs'),assert=require('node:assert/strict')
const database=new(require('node:sqlite').DatabaseSync)('app/src/main/assets/catalog.db',{readOnly:true})
const script=f=>fs.readFileSync('app/src/main/assets/'+f+'.js','utf8')
const box={innerHTML:''},groups=new Map()
const app=script('app')
const run=new Function('document','localStorage','groups','box',script('evidence')+';\n'+script('data')+';\n'+app.slice(0,app.lastIndexOf('home()'))+`
lookup=async(t,b,k,a,o)=>{const group=groups.get(k)||[];return {hits:group.slice(o,o+24),more:o+24<group.length}}
return {generic,grade,penalty,fromDisk,db,check:async p=>{current=p;await alternatives(p);return box.innerHTML}}
`)({querySelector:()=>box},{getItem:()=>null},groups,box)
for(const row of database.prepare('SELECT payload FROM products ORDER BY rowid').iterate()){
 const o=JSON.parse(row.payload)
 if(!groups.has(o.category))groups.set(o.category,[])
 groups.get(o.category).push(o)
}
const sample={v:[150,1,1,2,1,0,1,.1]}
for(const [tags,cost] of [[[],0],[[250,250,252],10],[[171,250,220],25],[[951,322,968],0],[['450','450i','451ii'],5],[[102,129,223],10]]){
 const p={...sample,tags:tags.map(x=>'en:e'+x)}
 assert.equal(run.penalty(p),cost)
 assert.equal(run.grade(p),run.grade(sample)-cost)
 assert.equal(run.grade({...p,alcohol:true}),0)
 assert.equal(run.grade({...p,v:[null]}),null)
}
;(async()=>{
let low=0,same=0,other=0,missing=0
async function audit(p){
 const n=run.grade(p)
 if(n==null||n>=50)return
 low++
 const html=await run.check(p)
 const id=html.match(/detail\('([^']+)'\)/)?.[1]
 if(!id){assert.match(html,/Aucune alternative/);missing++;return}
 const b=run.db.get(id)
 assert.ok(b&&!b.alcohol&&run.grade(b)>n&&id!==p.id)
 if(html.includes('Même catégorie')){assert.equal(p.category,b.category);same++}else other++
}
for(const p of run.generic)await audit(p)
for(const group of groups.values())for(const o of group)await audit(run.fromDisk(o))
console.log({low,same,other,missing})
database.close()
})()
