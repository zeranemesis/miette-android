// Node 24. Stream the official TSV once, retaining only the highest-ranked rows.
const fs=require('node:fs'),z=require('node:zlib'),crypto=require('node:crypto')
const {DatabaseSync}=require('node:sqlite')
const source=process.argv[2]||'work/off.gz'
const base='app/src/main/assets/'
const featured=new Set(require('../'+base+'products.json').map(p=>p.code))
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim()
const fields=['energy-kcal','fat','saturated-fat','carbohydrates','sugars','fiber','proteins','salt','alcohol','vitamin-c','calcium','iron','potassium','magnesium','phosphorus','chloride','sodium','manganese','copper','zinc','selenium','iodine','vitamin-a','beta-carotene','vitamin-d','vitamin-e','vitamin-k','vitamin-b1','vitamin-b2','vitamin-pp','pantothenic-acid','vitamin-b6','vitamin-b12','vitamin-b9','biotin','cholesterol','omega-3-fat','omega-6-fat']
const pools=[[],[]],keys=new Map(),caps=[90000,10000]
function prune(i){
 const a=pools[i];a.sort((x,y)=>y.rank-x.rank||x.code.localeCompare(y.code))
 for(let p of a.splice(caps[i]))keys.delete(p.code)
}
function checksum(code){
 if(!/^(?:\d{8}|\d{12,14})$/.test(code)||/^0+$/.test(code))return false
 let sum=0;for(let i=code.length-1;i>=0;i--)sum+=+code[i]*((code.length-i)%2?1:3)
 return sum%10===0
}
let h,idx,cols,total=0,fr=0,invalid=0
function ingest(line){
 if(!h){
  h=Object.fromEntries(line.split('\t').map((x,i)=>[x,i]))
  cols=Object.keys(h).length;idx=fields.map(k=>h[k+'_100g'])
  if(idx.includes(undefined)||h.code!==0||!h.countries_tags)throw Error('Export incompatible')
  return
 }
 total++
 if(!line.includes('en:france'))return
 const a=line.split('\t')
 if(a.length!==cols||!a[h.countries_tags].split(',').includes('en:france'))return
 fr++
 const code=a[0],name=a[h.product_name].trim(),brand=a[h.brands].trim()
 if(!checksum(code)||!name||!brand||name.length>220||brand.length>160){invalid++;return}
 const cats=a[h.categories_tags].split(',')
 const degree=a[h.alcohol_100g],alcohol=cats.includes('en:alcoholic-beverages')&&!cats.includes('en:non-alcoholic-beverages')&&!/sans alcool|alcohol free|0[.,]0\s*%/i.test(name)&&(!degree||+degree>=.5)
 const i=+alcohol
 if(!alcohol&&+degree>=.5)return
 const v=idx.map((j,k)=>a[j]!==''&&+a[j]>=0&&+a[j]<=(k===0?1000:100)?+a[j]:null)
 const complete=[0,2,4,7].every(k=>v[k]!=null)
 const errors=a[h.data_quality_errors_tags]
 if(!featured.has(code)&&(!alcohol&&(!complete||errors)||alcohol&&v[8]>96))return
 const rank=(featured.has(code)?1e7:0)+(complete?150:0)+(v[8]>0&&alcohol?130:0)+(a[h.ingredients_text]?18:0)+(+a[h.completeness]||0)*20+Math.log1p(+a[h.unique_scans_n]||0)*12+(a[h.nova_group]?5:0)-(errors?90:0)
 if(pools[i].length>=caps[i]&&pools[i][caps[i]-1].rank>rank&&pools[i].sorted)return
 if(keys.has(code))return
 const p={code,rank,name,brand,v,alcohol,drink:alcohol||cats.includes('en:beverages')||cats.includes('en:milks'),category:a[h.main_category],quantity:a[h.quantity],ingredients:a[h.ingredients_text],tags:a[h.additives_tags].split(',').filter(Boolean),count:a[h.additives_n]===''?null:+a[h.additives_n],allergens:a[h.allergens_en].toLowerCase().replaceAll(" ","-")||a[h.allergens],traces:a[h.traces_tags],nova:+a[h.nova_group]||null,img:a[h.image_small_url],updated:a[h.last_modified_t]}
 const copy=JSON.parse(JSON.stringify(p));keys.set(copy.code,copy);pools[i].push(copy)
 if(pools[i].length===caps[i]+5000){prune(i);pools[i].sorted=true}
}
async function run(){
 const hash=crypto.createHash('sha256')
 const input=fs.createReadStream(source,{highWaterMark:512*1024})
 input.on('data',b=>hash.update(b))
 const stream=input.pipe(z.createGunzip({chunkSize:512*1024})).setEncoding('utf8')
 let remainder=''
 for await(const part of stream){
  let lines=(remainder+part).split('\n');remainder=lines.pop()
  for(let l of lines)ingest(l.endsWith('\r')?l.slice(0,-1):l)
 }
 if(remainder)ingest(remainder)
 prune(0);prune(1)
 const stats={source:'https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz',sha256:hash.digest('hex'),license:'Open Food Facts · ODbL 1.0 / DbCL',total,fr,invalid,selected:pools.map(a=>a.length),featured:[...featured].filter(c=>keys.has(c)).length}
 console.log(stats)
 if(!pools[0].length||!pools[1].length)throw Error('Aucun produit')
 const file='work/import.db'
 fs.rmSync(file,{force:true})
 const db=new DatabaseSync(file)
 db.exec('PRAGMA journal_mode=OFF; BEGIN; CREATE TABLE products(code TEXT PRIMARY KEY, label TEXT, brand TEXT, category TEXT, alcohol INTEGER, payload TEXT);')
 const stmt=db.prepare('INSERT INTO products VALUES(?,?,?,?,?,?)')
 for(let p of [...pools[0],...pools[1]].sort((a,b)=>b.rank-a.rank)){
  delete p.rank
  stmt.run(p.code,norm(p.name+' '+p.brand),norm(p.brand),p.category,+p.alcohol,JSON.stringify(p))
 }
 db.exec('CREATE INDEX by_category ON products(category); CREATE INDEX by_alcohol ON products(alcohol); CREATE INDEX by_brand ON products(brand); COMMIT')
 if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('SQLite')
 db.close()
 stats.version=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
 fs.copyFileSync(file,base+'catalog.db')
 fs.writeFileSync(base+'catalog.json',JSON.stringify(stats,null,2))
}
run().catch(e=>{console.error(e);process.exitCode=1})



