const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
let browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:360,height:780}})
 let errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('https://**',route=>route.abort())
 await p.goto(require('url').pathToFileURL(process.cwd()+'/app/src/main/assets/index.html').href)
 await p.getByText('Lectures',{exact:true}).click()
 assert.equal(await p.innerText('#bookCount'),'300 articles')
 await p.screenshot({path:'work/books.png'})
 await p.locator('.book').first().click()
 await p.click('#mark')
 await p.screenshot({path:'work/article.png'})
 await p.reload()
 await p.getByText('Lectures',{exact:true}).click()
 await p.click('[aria-label="Lectures enregistrées"]')
 assert.equal(await p.innerText('#bookCount'),'1 article')
 await p.click('[aria-label="Lectures enregistrées"]')
 await p.fill('input','magnésium')
 assert.ok((await p.locator('.book').count())>0)
 await p.locator('.book').first().click()
 await p.click('[aria-label="Retour"]')
 assert.equal(await p.inputValue('input'),'magnésium')
 const result=await p.evaluate(()=>{
 const failures=[]
 for(let i=0;i<articles.length;i++){
  const [g,a,b,k,title,lead]=articles[i]
  openArticle(i)
  for(const [x,y] of [[1,500],[100,100],[120,45]]){
   $('#mass0').value=x;$('#mass1').value=y;compareMass()
   if(/undefined|NaN|Infinity/.test(main.textContent)||!main.textContent.replaceAll('\u00a0',' ').includes(title)||!main.textContent.includes(lead)||!main.textContent.includes(db.get(a).name)||!main.textContent.includes(db.get(b).name)||document.documentElement.scrollWidth>innerWidth||!$('article a')||!$('#diff').textContent)failures.push({i,title,x})
   if(x===100&&typeof db.get(a).v[k]==='number'&&!$('#out0').textContent.startsWith(fmt(db.get(a).v[k])))throw Error(title)
  }
 }
 home();detail(articles[0][1]);const originId=current.id
 $('.book').click();back()
 if(current.id!==originId)throw Error('retour à la fiche')
 return failures
 })
 assert.deepEqual(result,[])
 assert.deepEqual(errors,[])
 console.log('300 lectures et 900 comparaisons contrôlées')
}finally{await browser.close()}
})()

