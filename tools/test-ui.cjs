const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const database=new(require('node:sqlite').DatabaseSync)('app/src/main/assets/catalog.db',{readOnly:true})
;(async()=>{
let browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:360,height:780}})
 let errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('https://**',route=>route.abort())
 await p.exposeFunction('queryDb',(q,brand,cat,alcohol,offset)=>{
  const args=[],filters=[]
  if(/^\d{8,14}$/.test(q)){filters.push('code=?');args.push(q)}
  else if(q)for(let w of q.split(' ')){filters.push('label LIKE ?');args.push('%'+w+'%')}
  if(alcohol)filters.push('alcohol=1')
  if(cat){filters.push('category=?');args.push(cat)}
  if(brand){filters.push('brand LIKE ?');args.push('%'+brand+'%')}
  const hits=database.prepare('SELECT payload FROM products WHERE 1 '+filters.map(w=>' AND '+w).join('')+' ORDER BY rowid LIMIT 25 OFFSET ?').all(...args,offset).map(r=>JSON.parse(r.payload))
  return {hits:hits.slice(0,24),more:hits.length>24}
 })
 await p.addInitScript(()=>{window.Phone={lookup:async(id,...args)=>reply(id,await queryDb(...args)),request:(id,q,code,n)=>reply(id,{page_count:2,hits:[{code:'00000000'+n,product_name:'Page '+n}]})}})
 await p.goto(require('url').pathToFileURL(process.cwd()+'/app/src/main/assets/index.html').href)
 await p.evaluate(()=>dictionary())
 await p.fill('input','E322')
 await p.locator('summary').first().click()
 assert.match(await p.innerText('main'),/Émulsifiant/)
 await p.evaluate(()=>{home();scanned('7622210449283')})
 await p.waitForSelector('#add')
 assert.match(await p.innerText('#add'),/Additifs · 3/)
 assert.match(await p.innerText('#allergens'),/gluten/)
 await p.evaluate(()=>{home();search('chocolat')})
 await p.waitForFunction(()=>offline.length===24)
 await p.evaluate(()=>moreLocal(serial))
 assert.equal(await p.evaluate(()=>offline.length),48)
 await p.evaluate(()=>moreOnline(serial))
 await p.evaluate(()=>moreOnline(serial))
 assert.equal(await p.evaluate(()=>remote[1].name),'Page 2')
 await p.evaluate(()=>{home();brandQuery='Ferrero';search('')})
 await p.waitForFunction(()=>offline.length>0)
 assert.ok(await p.evaluate(()=>offline.every(p=>norm(p.brand).includes('ferrero'))))
 await p.evaluate(()=>{home();detail(generic.find(x=>x.id.startsWith('cca')).id)})
 await p.locator('#table summary').click()
 assert.match(await p.innerText('#table'),/Calcium/)
 await p.evaluate(()=>{home();detail(generic.find(x=>x.v[4]==='traces').id)})
 assert.match(await p.innerText('#table'),/Traces/)
 assert.doesNotMatch(await p.innerText('main'),/NaN/)
 const stats=await p.evaluate(()=>{
  let direct=0,rolesCount=0
  for(const [tag,d] of Object.entries(glossary)){
   const content=entry(tag)
   if(d.roles.some(k=>!roles[k])||/undefined|NaN/.test(content)||!content.includes('Open Food Facts'))throw Error(tag)
   if(d.roles.length){
    rolesCount++
    if(!d.parent&&!d.example||d.primary)direct++
   }
  }
  return {direct,rolesCount}
 })
 assert.ok(stats.direct>=500)
 console.log(stats)
 await p.evaluate(()=>{home();scanned('0000000000000')})
 await p.getByText('Garder ce code',{exact:false}).click()
 await p.evaluate(()=>home(2))
 assert.match(await p.innerText('main'),/0000000000000/)
 await p.click('[aria-label="Retirer ce code"]')
 assert.doesNotMatch(await p.innerText('main'),/0000000000000/)
 await p.evaluate(()=>home(3))
 assert.match(await p.innerText('#result'),/69,04 kcal/)
 await p.evaluate(()=>{home();scanned('7622210449283')})
 await p.waitForSelector('#add')
 await p.waitForFunction(()=>document.querySelector('#alternatives .item')!==null,null,{timeout:3000})
 const alternatives=await p.evaluate(()=>[grade(current),...[...document.querySelectorAll('#alternatives .score')].map(e=>Number(e.textContent.split('/')[0]))])
 assert.ok(alternatives.slice(1).every(n=>n>alternatives[0]))
 console.log('Comparaison des notes',alternatives)
 assert.deepEqual(errors,[])
 console.log('Tests interface OK')
}finally{await browser.close();database.close()}
})()

