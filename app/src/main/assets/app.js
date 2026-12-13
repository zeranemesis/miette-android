const $=q=>document.querySelector(q), main=$('main')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim()
const fmt=n=>n==null?'—':n>0&&n<.01?'< 0,01':n.toLocaleString('fr-FR',{maximumFractionDigits:2})
const icon=(k,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[k].map(([t,a])=>`<${t} ${Object.entries(a).map(([k,v])=>`${k}="${v}"`).join(' ')}/>`).join('')}</svg>`
const db=new Map(), save=(k,v)=>localStorage.setItem(k,JSON.stringify(v)), read=k=>JSON.parse(localStorage.getItem(k)||'[]')
let fav=read('fav'),recent=read('recent'), page=0,cat=0,q='',current=null,limit=24,remote=[],status='',timer,serial=0,seq=0,pending={},scrollYList=0
function reply(id,data){let f=pending[id];delete pending[id];try{f(typeof data=='string'?JSON.parse(data):data)}catch{f(null)}}
function api(q,barcode=false,num=1){return new Promise(resolve=>{if(!window.Phone)return resolve(null);pending[++seq]=resolve;Phone.request(seq,q,barcode,num)})}
function insert(p){
 p.key=norm(p.name+' '+p.brand+' '+p.id)
 db.set(p.id,p);return p
}
for(const [id,name,g,s,...v] of foods){
 const alcohol=s=='0603'&&!/sans alcool/i.test(name)
 insert({id:'c'+id,name,brand:s==='ca'?'Santé Canada · FCÉN 2015':'Ciqual 2025',g,alcohol,drink:g=='06',v,abv:alcohol&&typeof v[8]=='number'?v[8]/.789:null})
}
function product(o){
 if(!o||!/^\d{6,16}$/.test(o.code))return
 const id=String(o.code),n=o.nutriments||{},name=o.product_name_fr||o.product_name||id
 const brand=Array.isArray(o.brands)?o.brands.map(x=>x.replace(/^\w+:/,'')).join(', '):o.brands||'Open Food Facts'
 const c=norm([o.categories_tags||o.categories,name].join(' '))
 const abv=Number(n.alcohol_100g??n.alcohol_value??n.alcohol)
 const alcohol=abv>=.5||(!/sans alcool|non alcoholic|alcohol free|\b0 0\b/.test(c)&&abv!==0&&/alcoholic beverages|\b(bieres?|beers?|vins?|wines?|cidres?|vodka|rhum|whisky|champagne|gin|pastis)\b/.test(c)&&!/vinaigre|sauce|biscuit/.test(c))
 const drink=alcohol||/beverages|boissons|sodas|eaux minerales|lait frais|coca cola/.test(c)
 const v=['energy-kcal','fat','saturated-fat','carbohydrates','sugars','fiber','proteins','salt'].map(k=>{let a=n[k+'_100g'];return typeof a=='number'&&a>=0&&a<=(k=='energy-kcal'?1000:100)?a:null})
 return insert({id,name,brand,drink,alcohol,category:o.main_category||o.categories_tags?.slice(-1)[0],abv:isFinite(abv)&&abv>=0&&abv<=100?abv:null,v,img:o.local?id+'.jpg':String(o.image_front_small_url).startsWith('https://images.openfoodfacts.org/')?o.image_front_small_url:null,allergens:o.allergens_tags||o.allergens,traces:o.traces_tags||o.traces,nova:o.nova_group,tags:o.additives_tags,count:o.additives_n,ingredients:o.ingredients_text_fr||o.ingredients_text,full:!!o.local||Array.isArray(o.additives_tags),local:o.local})
}
const generic=[...db.values()]
const popular=prods.map(product)
for(let p of [...fav,...recent])if(!db.has(p.id))insert(p)
function val(n){if(n==='traces')return null;return typeof n=='string'?parseFloat(n.slice(1)):n}
function grade(p){
 const base=nutritionGrade(p)
 return base==null?null:Math.max(0,base-penalty(p))
}
function nutritionGrade(p){
 if(p.alcohol)return 0
 let [e,,sat,,sug,fib,prot,salt]=p.v.map(val)
 if([e,sat,sug,salt].some(x=>x==null))return null
 let k=p.drink?2:1
 let loss=Math.min(45,sug*k*1.6)+Math.min(30,sat*k*3)+Math.min(30,salt*k*17)
 let bonus=Math.min(10,(fib||0)*2)+Math.min(5,(prot||0)*.5)
 return Math.max(0,Math.min(100,Math.round(95-loss+bonus)))
}
function score(p){
 const n=grade(p),[fg,bg]=n==null?['#57655e','#eee']:n>=75?['#156341','#def4df']:n>=50?['#875508','#fff0bd']:['#a33925','#ffdfd5']
 return `<div class="score" style="color:${fg};background:${bg}">${n??'—'}<span>/100</span></div>`
}
function pic(p){
 let key=p.alcohol?(/bière/i.test(p.name)?'Beer':'Wine'):p.drink?'Milk':({ '02':'Apple','03':'Wheat','04':'Beef','05':'Milk','07':'Cookie'})[p.g]||'Utensils'
 return `<div class="pic">${p.img?`<img alt="" src="${esc(p.img)}" onerror="this.parentNode.innerHTML=icon('${key}',30)">`:icon(key,30)}</div>`
}
function item(p){return `<button class="item" onclick="detail('${p.id}')">${pic(p)}<div class="desc"><b>${esc(p.name)}</b><small>${esc(p.brand)}</small></div>${score(p)}</button>`}
const art=`<svg viewBox="0 0 160 166"><circle cx="97" cy="88" r="73" fill="#225d46"/>
<g transform="rotate(13 87 85)"><rect x="49" y="17" width="79" height="126" rx="14" fill="#fffbed" stroke="#092e21" stroke-width="4"/>
<rect x="56" y="25" width="65" height="110" rx="9" fill="#d9f9af"/><path d="M78 29h21" stroke="#133d31" stroke-width="5" stroke-linecap="round"/>
<path d="M64 65V54h11m27 0h11v11m0 22v11h-11m-27 0H64V87" fill="none" stroke="#14543c" stroke-width="3"/>
<path d="M72 62v28m5-28v28m8-28v28m4-28v28m11-28v28m5-28v28" stroke="#15382e" stroke-width="2"/><path d="M81 62v28m14-28v28" stroke="#15382e" stroke-width="4"/>
<path d="M58 76h62" stroke="#fa684b" stroke-width="3"/></g>
<path d="M47 98C13 87 5 129 31 147Q44 156 56 151C90 158 104 91 61 98Z" fill="#ff7959" stroke="#103928" stroke-width="3"/>
<path d="M52 104Q26 102 25 86Q43 89 47 93Q39 70 50 71L57 93Q68 79 80 85Q73 97 63 100L73 111Z" fill="#a2df59" stroke="#103928" stroke-width="3" stroke-linejoin="round"/>
<path d="M38 118v5m25-5v5m-18 4q6 8 12 0" fill="none" stroke="#293124" stroke-width="3.5" stroke-linecap="round"/>
<path fill="#ffe38b" d="M29 22q0 15 13 16Q29 40 29 55Q26 39 15 38Q28 35 29 22M136 103q1 10 11 12q-10 2-11 13q-2-11-11-13q10-2 11-12"/><circle cx="141" cy="77" r="3" fill="#cded78"/></svg>`
const categories=[['Tous','Leaf','#e1f3d9'],['Aliments','Apple','#ffebce'],['Produits','Milk','#e2edfb'],['Alcools','Wine','#f2e3f1']]
function nav(){
 $('nav').innerHTML=['Accueil','Favoris','Historique','Alcool','Lectures'].map((t,i)=>`<button class="${(['article','library'].includes(current)?i===4:page===i)?'active':''}" onclick="home(${i})">${icon(['House','Heart','History','Wine','BookOpen'][i],23)}${t}</button>`).join('')
}
function home(i=0){if(i===4)return openLibrary();
 brandQuery='';minimum=0;resetResults();page=i;current=null;cat=i==3?3:0;limit=24;q='';remote=[];status='';serial++;clearTimeout(timer);render();if(i===3)search('');scrollTo(0,0)
}
function render(){
 nav()
 main.innerHTML=`<header><div class="logo">${icon('Apple',31)}Miette</div><button style="margin-left:auto;background:#e4f2dc;padding:8px 13px;border-radius:20px;font-weight:650;font-size:13px" onclick="dictionary()">Additifs</button><button class="round" aria-label="Méthode" onclick="info()">${icon('Info',21)}</button></header>
 <h1>${['Que mangez-vous ?','Mes favoris','Historique','Boissons alcoolisées'][page]}</h1>
 ${page==3?calculator():''}
 <div class="search">${icon('Search')}<input type="search" value="${esc(q)}" placeholder="${page===3?'Vin, bière, whisky…':'Aliment, marque, code-barres…'}" oninput="search(this.value)" onkeydown="if(event.key==='Enter'){this.blur();if(/^\\d{8,14}$/.test(q))scanned(q)}"><button aria-label="Scanner" onclick="scan()">${icon('ScanBarcode',24)}</button></div>
 ${filters()}<div id="intro"></div><section></section>`
 if(page==3)calc()
 list()
}
function scan(){if(window.Phone)Phone.scan();else manual()}
function unreadable(){manual();status='Aucun code lisible sur la photo. Recadrez le code ou saisissez ses chiffres.';list()}
function manual(){home();$('.search input').placeholder='Entrez le code-barres';$('.search input').inputMode='numeric';$('.search input').focus()}
function scanned(code){if(!code)return manual();home();$('.search input').value=code;search(code,true)}
let unknown=read('unknown').filter(s=>/^\d{8,14}$/.test(s))
function markUnknown(code){
 unknown=unknown.includes(code)?unknown.filter(c=>c!==code):[code,...unknown]
 save('unknown',unknown)
 list()
}
function unknownList(){
 if(!unknown.length)return ''
 return '<div class="panel"><h2>Codes à retrouver</h2>'+unknown.map(code=>`<div class="line"><button class="link" onclick="scanned('${code}')">${code} · réessayer</button><button aria-label="Retirer ce code" onclick="markUnknown('${code}')">${icon('X',17)}</button></div>`).join('')+'</div>'
}
function clearRecent(){recent=[];save('recent',recent);list()}
let offline=[],hasLocal=false,hasNet=false,netPage=0,localOffset=0,brandQuery='',minimum=0,waiting=false
function lookup(text,brand='',category='',alc=false,offset=0){
 return new Promise(resolve=>{
  if(!window.Phone?.lookup)return resolve({hits:[]})
  pending[++seq]=resolve
  Phone.lookup(seq,text,brand,category,alc,offset)
 })
}
function fromDisk(o){
 let v=o.v.map((x,i)=>x==null||i<9||i>35?x:x*(microGrams.includes(i)?1e6:1000))
 let photo=prods.find(x=>x.code===o.code)
 return insert({...o,v,id:o.code,local:true,full:true,abv:o.alcohol?v[8]:null,img:photo?o.code+'.jpg':String(o.img).startsWith('https://images.openfoodfacts.org/')?o.img:null})
}
function resetResults(){
 offline=[];remote=[];hasLocal=hasNet=waiting=false;localOffset=netPage=0;limit=24;status='';serial++;clearTimeout(timer)
}
function search(v,open=false){
 q=v.trim();resetResults()
 const token=serial,barcode=/^\d{8,14}$/.test(q)
 if(barcode&&db.has(q)&&open&&db.get(q).full&&!window.Phone?.lookup){list();return detail(q)}
 if((page===0||page===3)&&cat!==1&&(q||cat||brandQuery||minimum)){
  waiting=true;status='Recherche dans le catalogue…'
  timer=setTimeout(()=>moreLocal(token,open,barcode),open?0:180)
 }
 list()
}
async function moreLocal(token,open=false,barcode=false){
 waiting=true
 const r=await lookup(norm(q),norm(brandQuery),'',cat===3,localOffset)
 if(token!==serial)return
 if(r){
  offline.push(...r.hits.map(fromDisk));localOffset+=r.hits.length;hasLocal=r.more
 }
 waiting=false;status=r?'':'Catalogue local indisponible.'
 if(open&&!current&&barcode&&offline.length){list();return detail(offline[0].id)}
 if(!current)list()
 if(netPage===0&&q.length>1&&norm(q)&&(!barcode||!offline.length)){
  if(barcode&&open)return moreOnline(token,true,true)
  if(!barcode&&!offline.length&&!brandQuery&&!minimum&&q.length>=3&&!current&&!generic.some(p=>p.key.includes(norm(q))))return moreOnline(token,false,false)
  hasNet=true
  if(!current)list()
 }
}
async function moreOnline(token,barcode=/^\d{8,14}$/.test(q),open=false){
 if(waiting||current)return
 waiting=true;status='Recherche en ligne…';list()
 const data=await api(barcode?q:norm(q)+' AND countries:"en:france"',barcode,netPage+1)
 if(token!==serial)return
 waiting=false;status=data?'':'Catalogue en ligne indisponible. Réessayez plus tard.'
 if(data){
  netPage++
  hasNet=!barcode&&netPage<data.page_count
  for(let o of (barcode?[data.product]:data.hits||[])){
   if(!o)continue
   let p=db.get(String(o.code))||product(o)
   if(p)remote.push(p)
  }
  if(open&&barcode&&!current&&remote.length){list();return detail(remote[0].id)}
  if(barcode&&!remote.length)status='Code inconnu. Vérifiez les chiffres ou ajoutez le produit sur Open Food Facts.'
 }
 if(!current)list()
}
function filters(){
 return `<details style="margin-top:10px"><summary>Filtres · marque et note</summary>
 <div class="row" style="margin-top:10px"><input aria-label="Marque" class="search" placeholder="Marque" style="width:55%;height:43px" value="${esc(brandQuery)}" oninput="brandQuery=this.value;search(q)">
 <select aria-label="Note minimale" style="padding:10px;border-radius:12px;background:white;border:1px solid #dfe5dc;color:inherit" onchange="minimum=+this.value;search(q)">${[0,50,75,90].map(n=>`<option value="${n}" ${n===minimum?'selected':''}>${n?'Note ≥ '+n:'Toutes notes'}</option>`).join('')}</select></div></details>`
}
function list(){
 const first=page===0&&!q&&!cat&&!brandQuery&&!minimum
 let hero=`<button class="hero" onclick="scan()"><div><strong>Scanner un produit</strong><p>Sa composition en un geste</p><span>${icon('ScanBarcode',20)}Scanner</span></div>${art}</button>`
 let tabs=categories.map(([t,k,c],i)=>`<button class="${i===cat?'active':''}" onclick="cat=${i};search(q)"><i style="background:${c}">${icon(k,27)}</i>${t}</button>`).join('')
 $('#intro').innerHTML=(first?hero:'')+(page===0?`<div class="h"><h2>Explorer</h2><button onclick="window.Phone?.pickBarcode?.()">Scanner une photo</button></div><div class="tabs">${tabs}</div>`:'')
 const title=first?'Produits populaires':q?'Résultats':page==3?'Les boissons':page?'Vos fiches':categories[cat][0]
 const query=norm(q),words=query.split(' '),brand=norm(brandQuery)
 let data=first?popular:page==1?fav:page==2?recent:[...popular,...generic]
 data=data.filter(p=>(!cat||[true,!!p.g,!p.g,!!p.alcohol][cat])&&words.every(w=>p.key.includes(w)))
 const rank=p=>Number(p.key.startsWith(query))*2+Number(norm(p.name.split(',')[0])===query)*4+Number(p.id==='c13039'&&query==='pomme')
 if(q)data.sort((a,b)=>rank(b)-rank(a))
 data=[...new Map([...data.slice(0,4),...offline,...remote.filter(p=>cat!=3||p.alcohol),...data.slice(4)].map(p=>[p.id,p])).values()]
 data=data.filter(p=>(!minimum||grade(p)>=minimum)&&(!brand||norm(p.brand).includes(brand)))
 let action=first?'<button onclick="cat=2;search(q)">Tout voir ›</button>':page===2&&recent.length?'<button onclick="clearRecent()">Effacer</button>':''
 let empty=q?'Aucun résultat. Essayez un autre nom ou un code-barres.':page===1?'Touchez le cœur sur une fiche pour la retrouver ici.':page===2?'Aucune fiche consultée.':'Aucun résultat pour ces filtres.'
 let more=data.length>limit?'<button class="primary" onclick="limit+=24;list()">Afficher plus</button>':''
 if(hasLocal&&!waiting)more+='<button class="primary" onclick="limit+=24;moreLocal(serial);list()">Suite du catalogue local</button>'
 if(hasNet&&!waiting)more+=`<button class="link" onclick="limit+=20;moreOnline(serial)">${netPage?'Suite des résultats en ligne':'Rechercher aussi en ligne'}</button>`
 if(!waiting&&!data.length&&/^\d{8,14}$/.test(q))more+=`<button class="primary" onclick="markUnknown('${q}')">${unknown.includes(q)?"Retirer des codes à retrouver":"Garder ce code dans l’historique"}</button><a href="https://fr.openfoodfacts.org/produit/${q}">Consulter ou compléter la fiche en ligne</a>`
 $('section').innerHTML=(page===2&&!q?unknownList():"")+`<div class="h"><h2>${title}</h2>${action}</div>`+data.slice(0,limit).map(item).join('')+`<div style="display:grid;gap:14px;margin-top:12px">${more}</div><div class="muted empty">${esc(status||(!data.length?empty:''))}</div>`
}
const risk='L’alcool augmente le risque de plusieurs cancers et de dépendance. Aucun niveau de consommation n’est sans risque.'
function calculator(p){
 const degree=p?p.abv:5
 return `<div class="panel"><h2>${icon('Wine')}Alcool par verre</h2>
 <div class="h"><label>Volume (cl)<br><input id="cl" type="number" step="any" value="${degree>20?4:degree>8?12.5:25}" oninput="calc()"></label><label>Degré (% vol.)<br><input id="abv" type="number" step="any" value="${degree==null?'':Math.round(degree*10)/10}" oninput="calc()"></label></div>
 <div id="result"></div><small>${p?.g?'Degré approximatif, avec 1 ml ≈ 1 g. Vérifiez le degré sur la bouteille. ':''}Un verre standard français contient 10 g d’alcool pur. <a href="https://www.nhs.uk/live-well/alcohol-advice/calories-in-alcohol/">7 kcal par gramme</a>, hors autres ingrédients.</small>${p?'':`<p>${risk}</p>`}</div>`
}
function calc(){
 let c=+$('#cl').value,a=+$('#abv').value,g=c*a*.0789
 $('#result').innerHTML=c>0&&c<=10000&&a>=0&&a<=100&&$('#abv').value?`<p><b>≈ ${fmt(g)} g d’alcool pur</b><br>${fmt(g/10)} verre(s) standard<br>≈ ${fmt(g*7)} kcal provenant de l’alcool seul</p>`:'Indiquez un volume positif et un degré de 0 à 100.'
}
function insights(p){
 let [e,,sat,,sug,fib,prot,salt]=p.v.map(val),good=[],bad=[],k=p.drink?2:1
 if(p.alcohol){bad.push(risk);good.push('Aucun bénéfice santé attribué à l’alcool.')}
 else{
  if(typeof p.v[9]=='number'&&p.v[9]>=12)good.push(fmt(p.v[9])+' mg de vitamine C. Elle contribue au fonctionnement du système immunitaire.')
  if(typeof p.v[10]=='number'&&p.v[10]>=120)good.push(fmt(p.v[10])+' mg de calcium. Il contribue au maintien d’une ossature normale.')
  if(typeof p.v[11]=='number'&&p.v[11]>=2.1)good.push(fmt(p.v[11])+' mg de fer. Il participe à la formation des globules rouges.')
  if(fib>0&&fib<3&&e>0&&fib*100/e>=1.5&&!p.drink&&typeof p.v[5]=='number')good.push(fmt(fib)+' g de fibres, qui favorisent le transit intestinal.')
  if(fib>=3&&!p.drink&&typeof p.v[5]=='number')good.push(`${fmt(fib)} g de fibres. Elles favorisent le transit intestinal.`)
  if(typeof p.v[6]=='number'&&e>0&&prot*4>=.12*e)good.push(`${fmt(prot)} g de protéines. Elles participent au maintien de la masse musculaire.`)
  if(sug!=null&&sug*k<=5)good.push(`Peu de sucres (${typeof p.v[4]==="string"?"&lt; ":""}${fmt(sug)} g).`)
  if(salt!=null&&salt<=.3)good.push(`Peu de sel (${typeof p.v[7]==="string"?"&lt; ":""}${fmt(salt)} g).`)
 }
 if(typeof p.v[4]=='number'&&sug*k>15)bad.push(`${fmt(sug)} g de sucres au total. Ce chiffre inclut les sucres naturellement présents. Les sucres libres en excès favorisent les caries.`)
 if(typeof p.v[7]=='number'&&salt*k>1.5)bad.push(`${fmt(salt)} g de sel. Un excès régulier de sel favorise l’hypertension.`)
 if(typeof p.v[2]=='number'&&sat*k>5)bad.push(`${fmt(sat)} g de graisses saturées. Privilégiez aussi les sources de graisses insaturées.`)
 if(grade(p)==null)bad.push('Données insuffisantes pour calculer la note.')
 return `<div class="panel good"><h2>${icon('CircleCheck')}Points forts</h2><p>${good.join('</p><p>')||'Pas de point fort identifié avec les données disponibles.'}</p></div><div class="panel bad"><h2>${icon('TriangleAlert')}Points de vigilance</h2><p>${bad.join('</p><p>')||'Aucun seuil d’alerte dépassé parmi les valeurs disponibles.'}</p></div>`
}
const microGrams=[20,21,22,23,24,26,32,33,34]
const labels=['Énergie','Lipides','dont acides gras saturés','Glucides','dont sucres','Fibres','Protéines','Sel','Alcool pur','Vitamine C','Calcium','Fer','Potassium','Magnésium','Phosphore','Chlorure','Sodium','Manganèse','Cuivre','Zinc','Sélénium','Iode','Vitamine A','Bêta-carotène','Vitamine D','Vitamine E','Vitamine K','Vitamine B1','Vitamine B2','Vitamine B3','Vitamine B5','Vitamine B6','Vitamine B12','Vitamine B9','Biotine','Cholestérol','Oméga-3','Oméga-6']
function nutrition(){
 let n=+$('#portion').value
 const table=labels.map((t,i)=>{
  if(i===8&&!current.alcohol)return ''
  let x=current.v[i]
  if(i>8&&x==null)return ''
  if(i===8&&!current.g&&current.abv!=null)x=current.abv*.789
  let unit=i===0?' kcal':i<=8||i>=36?' g':microGrams.includes(i)?' µg':' mg'
  let value=x==null?'—':x==='traces'?'Traces':(typeof x==='string'?'&lt; ':'')+fmt(val(x)*n/100)+unit
  return `<div class="line"><span>${t}</span><b>${value}</b></div>`
 })
 $('#table').innerHTML=n>0&&n<=10000?table.slice(0,9).join('')+(table.slice(9).join('')?`<details><summary>Vitamines, minéraux et autres apports</summary>${table.slice(9).join('')}</details>`:''):'Entrez une quantité positive jusqu’à 10 000.'
}
function uniqueTags(tags=[]){
 const all=[...new Set(tags)]
 return all.filter(t=>!all.some(u=>u!==t&&u.startsWith(t)&&/^[ivx]+$/.test(u.slice(t.length))))
}
function allergens(p){
 if(p.g)return ''
 const dict={milk:'lait',eggs:'œufs',nuts:'fruits à coque',peanuts:'arachides',soybeans:'soja',gluten:'gluten',celery:'céleri',mustard:'moutarde',fish:'poisson',molluscs:'mollusques',crustaceans:'crustacés',lupin:'lupin','sesame-seeds':'sésame','sulphur-dioxide-and-sulphites':'sulfites'}
 function describe(a){
  return String(a||'').split(',').filter(Boolean).map(tag=>dict[tag.replace(/^en:/,'')]||tag).join(', ')||'information absente'
 }
 return `<div class="panel"><h2>Allergènes et transformation</h2><p>Allergènes déclarés · ${esc(describe(p.allergens))}</p><p>Traces possibles · ${esc(describe(p.traces))}</p><p class="muted">Vérifiez l’emballage. Une fiche incomplète ne permet pas d’exclure un allergène.</p><p>${[1,2,3,4].includes(+p.nova)?'NOVA '+p.nova+' · '+['','aliments bruts ou peu transformés','ingrédients culinaires','aliments transformés','aliments ultra-transformés'][+p.nova]:'Groupe NOVA non renseigné'}</p></div>`
}
const deli=/salami|saucisson|jambon|chorizo|mortadell|charcuterie|saucisse|bacon|lardons|sausage|white hams/
function fallbackId(p){
 if(p.drink||p.alcohol)return 'c18066'
 const key=norm(p.name+' '+(p.category||''))
 const match=[
 [deli,36308],
 [/pate a tartiner|nutella|confitur|spreads|marmelad/,13151],
 [/cereales|breakfast cereals|granola|muesli/,32140],
 [/yaourt|yogurt|yoghurt|creme dessert|dessert lacte|ice cream|glace/,19593],
 [/chips|crisps|frites/,4002],
 [/biscuit|cookie|chocolat|gaufre|bonbon|candy|candies|confiserie|gateau|cake|barre|snack|compote|patisserie|viennoiserie|donut|brioche|croissant|caramel/,13039],
 [/sauce tomate|ketchup|tomato sauce/,20260],
 [/crackers|pain de mie|biscotte|bread/,7110],
 [/amande|almond/,15000],[/cacahuete|peanut/,15001],[/noisette|hazelnut/,15004]
 ].find(([re])=>re.test(key))
 return match?'c'+match[1]:null
}
function changes(p,b){
 if(p.alcohol)return ['Sans alcool']
 return [[4,'Sucres'],[2,'Graisses saturées'],[7,'Sel']].flatMap(([i,title])=>{
  const a=p.v[i],v=b.v[i]
  return typeof a==='number'&&typeof v==='number'&&a>v&&fmt(a)!==fmt(v)?[title+' · '+fmt(a)+' → '+fmt(v)+' g']:[]
 })
}
let recommendationRun=0
async function alternatives(p){
 const run=++recommendationRun,box=$('#alternatives'),n=grade(p)
 if(!box||n==null)return
 box.innerHTML=''
 const low=n<50,group=p.category
 const comparable=group&&!/^(?:..:)?(groceries|foods|food|autres produits|snacks|meals|produits alimentaires|beverages|sauces|desserts|dairies|sweets|other|unknown)$/i.test(group)
 let picks=[]
 if(comparable&&!p.alcohol){
  for(let offset=0;offset<(low?96:24);offset+=24){
   const data=await lookup('','',group,false,offset)
   if(run!==recommendationRun||current!==p)return
   if(!data)break
   for(const o of data.hits){
    if(o.code===p.id||o.alcohol||!!o.drink!==!!p.drink||o.v[8]>0||!o.name)continue
    if(deli.test(norm(group))&&!deli.test(norm(o.name)))continue
    const candidate={...o,id:o.code}
    if(grade(candidate)>n&&(!low||nutritionGrade(candidate)>=nutritionGrade(p)&&changes(p,candidate).length&&penalty(candidate)<=penalty(p)))picks.push(o)
   }
   if(!data.more||picks.some(x=>grade(x)>=75))break
  }
 }
 picks.sort((a,b)=>grade(b)-grade(a))
 if(!low){
  if(picks.length)box.innerHTML='<h2>Mieux notés dans cette catégorie</h2><small>Comparez les ingrédients et les allergènes avant de choisir.</small>'+picks.slice(0,3).map(fromDisk).map(item).join('')
  return
 }
 const other=db.get(fallbackId(p))
 const same=picks.length&&(!other||grade(picks[0])>=50||grade(other)<50||!changes(p,other).length)
 const choice=same?fromDisk(picks[0]):other
 if(!choice||grade(choice)<=n||!changes(p,choice).length){
  box.innerHTML='<p class="muted">Aucune alternative comparable mieux notée trouvée dans la sélection locale.</p>'
  return
 }
 const heading=p.alcohol?'Une option sans alcool':same?'Alternative mieux notée':'Une autre idée mieux notée'
 box.innerHTML=`<div class="panel good swap"><h2>${icon('CircleCheck')}${heading}</h2><small>${same?'Même catégorie':'Autre option du catalogue'} · +${grade(choice)-n} points</small>${item(choice)}<b>${changes(p,choice).slice(0,2).join('<br>')}</b><small>${p.alcohol?'':p.drink?'Pour 100 ml du produit et 100 g d’eau. ': 'Pour 100 g. '}Vérifiez les ingrédients et allergènes avant de choisir.</small></div>`
}
const method=`<p>La note Miette est un repère maison non validé scientifiquement. Elle diffère du Nutri-Score et de Yuka. Comparez surtout des produits de même catégorie.</p>
<p>Pour 100 g ou 100 ml, départ à 95. Retirez 1,6 point par gramme de sucres (maximum 45), 3 par gramme de graisses saturées (maximum 30) et 17 par gramme de sel (maximum 30). Pour les boissons, les coefficients doublent avant plafonnement.</p>
<p>Ajoutez 2 points par gramme de fibres (maximum 10) et 0,5 par gramme de protéines (maximum 5). Arrondi entre 0 et 100. Valeur sous un seuil mesuré à sa borne supérieure. Une trace est indiquée séparément et ne remplace jamais une mesure. Bonus manquant ignoré. Sans énergie, sel, sucres ou graisses saturées, note indisponible.</p>
<p>Par convention, toute boisson reconnue comme alcoolisée reçoit 0. Le calcul du verre utilise 0,789 g/ml d’éthanol. Le malus maison est appliqué une fois par famille après le calcul nutritionnel, dans la limite de 25 points et sans descendre sous zéro.</p><p>−20 pour E171, −10 pour les nitrites et nitrates E249 à E252, −5 pour chacun des trois groupes suivants.</p><ul><li>Colorants E102, E104, E110, E122, E124 et E129</li><li>Sulfites E220 à E228</li><li>Phosphates E338 à E341, E343 et E450 à E452, variantes comprises</li></ul><p>Ces coefficients sont des choix éditoriaux. Ils ne mesurent ni la dose ni le risque individuel. Les autres codes et les données manquantes ne retirent aucun point. Les précautions spécifiques restent signalées quand elles sont documentées.</p>
<p>Vigilance au-delà de 15 g de sucres totaux, 5 g de graisses saturées ou 1,5 g de sel. Seuils maison divisés par deux pour les boissons. Ces repères ne tiennent pas compte de votre situation médicale.</p>`
const arrow=`<button class="round" onclick="back()" aria-label="Retour">${icon('ArrowLeft')}</button>`
function info(){
 scrollYList=scrollY;current='info'
 main.innerHTML=arrow+`<h1>Comment lire la note ?</h1><div class="panel">${method}</div><div class="panel"><h2>Sources et confidentialité</h2>
 <p><a href="https://ciqual.anses.fr/">Anses, Ciqual 2025</a>, moyennes pour 100 g, via <a href="https://github.com/OlivierFitter/ciqual_2025_complete">OlivierFitter</a>. Un tiret indique une valeur absente. Les traces sont signalées séparément.</p>
 <p>Données canadiennes adaptées du Fichier canadien sur les éléments nutritifs, Santé Canada, 2015. Les valeurs sont des moyennes locales et peuvent différer des recettes françaises.</p><p>Produits et additifs © contributeurs <a href="https://fr.openfoodfacts.org/">Open Food Facts</a> (ODbL, contenus DbCL, photos CC BY-SA). Les données collaboratives et la détection des boissons peuvent être incomplètes ou erronées. Vérifiez toujours l’étiquette, surtout pour les allergies.</p>
 <p><a href="https://www.who.int/fr/news-room/fact-sheets/detail/healthy-diet">OMS · Alimentation</a> · <a href="https://www.who.int/europe/fr/news/item/04-01-2023-no-level-of-alcohol-consumption-is-safe-for-our-health">OMS · Alcool</a> · <a href="https://www.alcool-info-service.fr/">Alcool Info Service</a></p>
 <p>Favoris et historique restent sur cet appareil. Le catalogue local est inclus dans l’APK. Les photos distantes nécessitent Internet. Pour les recherches sans résultat local, la consultation en ligne peut être automatique. La recherche en ligne transmet le texte ou le code à Open Food Facts. Les images de la caméra et les photos sélectionnées sont décodées sur le téléphone.</p><p>Icônes Lucide (ISC). Scan ZXing (Apache 2.0).</p></div>`
 scrollTo(0,0)
}
function back(){
 if(current==='article'){closeReading();return true}
 if(current){current=null;render();scrollTo(0,scrollYList);return true}
 if(q||cat||page||brandQuery||minimum){home();return true}
 return false
}
function heart(){
 let on=fav.some(p=>p.id==current.id)
 $('#heart').innerHTML=icon('Heart')
 $('#heart svg').style.fill=on?'#fb876e':'none'
 $('#heart').setAttribute('aria-pressed',String(on))
}
function toggle(){
 fav=fav.some(p=>p.id==current.id)?fav.filter(p=>p.id!=current.id):[current,...fav]
 save('fav',fav);heart()
}
const roles={...extraRoles,
 preservative:['Conservateur','Ralentit le développement de micro-organismes qui altèrent le produit.'],
 emulsifier:['Émulsifiant','Maintient ensemble des liquides qui se séparent, comme l’eau et l’huile.'],
 humectant:['Humectant','Aide à retenir l’eau et limite le dessèchement.'],
 sequestrant:['Séquestrant','Fixe certains ions métalliques, ce qui peut limiter des réactions indésirables.'],
 stabiliser:['Stabilisant','Contribue à maintenir la texture ou la répartition des ingrédients.'],
 thickener:['Épaississant','Augmente la viscosité, notamment dans les sauces.'],
 carrier:['Support','Facilite la dispersion ou l’utilisation d’un autre ingrédient.'],
 colour:['Colorant','Donne ou restitue une couleur à l’aliment.'],
 sweetener:['Édulcorant','Apporte un goût sucré.'],
 antioxidant:['Antioxydant','Ralentit certaines altérations liées à l’oxydation du produit.'],
 'propellent-gas':['Gaz propulseur','Permet de faire sortir un produit de son récipient.'],
 coagulant:['Coagulant','Facilite la formation d’une masse plus ferme.'],
 'flavour-enhancer':['Exhausteur de goût','Renforce des saveurs déjà présentes.']
}
const symbols=[
 ['colour colour-retention-agent bleaching-agent','#8d3484','#f8e4f6','M12 3a9 9 0 1 0 0 18c4 0-2-6 3-6h3c6 0 3-12-6-12ZM7 11h.5M10 7h.5M15 8h.5M7 15h.5'],
 ['preservative antioxidant antioxidant-synergist','#245398','#e0edff','M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM12 7v5l3 2'],
 ['sweetener','#9f3459','#ffe2ec','m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10M8 5l9 5'],
 ['emulsifier emulsifying-salt humectant stabiliser','#116769','#d6f4f1','M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM5 14q3-3 7 0t7 0'],
 ['thickener gelling-agent coagulant texturizer firming-agent','#6440ad','#efe6ff','m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5'],
 ['acid acidity-regulator','#925204','#fff0cc','M3 11a9 9 0 0 0 18 0ZM6 11a6 6 0 0 0 12 0M12 11v6M12 11l-4 4m4-4 4 4M11 7Q5 8 5 3q5 0 6 4Z'],
 ['flavour-enhancer flavouring-agent salt-substitute','#a13f18','#ffe8d9','m10 4 2.5 6L19 12l-6.5 2L10 21l-2-7-6-2 6-2ZM19 2v5m-2.5-2.5h5'],
 ['','#4d5b70','#e9eef4','M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10']
]
function tagHeader(tag,d){
 const role=d?.roles?.[0],w=warningFor(tag)
 const [,ink,tint,path]=symbols.find(a=>a[0].split(' ').includes(role))||symbols[symbols.length-1]
 const label=names[tag]||tag.replace('en:','').toUpperCase()
 const [code,...title]=label.split(' - ')
 const kind=d?.parent||d?.example&&!d.primary?'Famille · ':''
 return `<summary class="taghead" style="--ink:${ink};--tint:${tint}"><span class="emblem"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg></span><span class="tagbody"><span class="tagcode">${esc(code)}${w?`<span class="flag">${icon('TriangleAlert',14)} ${w[1]?'−'+w[1]+' pts / famille':'Précaution'}</span>`:''}</span>${esc(title.join(' - '))}<span class="kind">${role?kind+roles[role][0]+(d.roles.length>1?' +'+(d.roles.length-1):''):'Fonction non renseignée'}</span></span></summary>`
}

function entry(tag){
 let d=glossary[tag]
 if(!d)return `<details class="tag">${tagHeader(tag,d)}${safetyNote(tag)}</details>`
 let text=d.roles.map(k=>roles[k]).filter(Boolean).map(([role,desc])=>`<p><b>${role}</b> · ${desc}</p>`).join('')
 return `<details class="tag">${tagHeader(tag,d)}${safetyNote(tag)}
 ${d.parent?`<small>Fonctions de la famille ${esc(names[d.parent])}</small>`:''}
 ${d.example&&!d.primary?("<small>Fonctions de la forme documentée · "+esc(d.example)+"</small>"):""}${text||'<p>Fonction non documentée dans cet extrait.</p>'}
 ${evidence(tag,d)}${d.children?.length?`<p>Variantes · ${esc(d.children.map(k=>names[k]).filter(Boolean).join(' · '))}</p>`:''}
 ${d.url?`<p><a href="${esc(d.url)}">Publication de l’EFSA ${esc(d.date||'')}</a></p>`:'<p class="muted">Aucune évaluation EFSA liée dans cet extrait.</p>'}
 <p class="muted">Source · <a href="https://static.openfoodfacts.org/data/taxonomies/additives.json">Open Food Facts</a>. La présence dans ce répertoire ne garantit ni une autorisation actuelle ni une dose donnée. Consultez la <a href="https://food.ec.europa.eu/food-safety/food-improvement-agents/additives_en">Commission européenne</a>.</p></details>`
}
function dictionary(){
 scrollYList=scrollY;current='glossary'
 main.innerHTML=arrow+`<h1>Additifs alimentaires</h1><p>La couleur et le symbole indiquent la fonction. Ouvrez une fiche pour consulter les risques et les sources. Un code sans malus peut aussi présenter un risque.</p><div class="search" style="margin:15px 0">${icon('Search')}<input type="search" placeholder="Code, nom ou fonction…" oninput="findTags(this.value)"></div><section></section>`
 findTags('');scrollTo(0,0)
}
function findTags(term,n=30){
 let s=norm(term).replace(/\s/g,'')
 const keys=Object.keys(glossary).filter(k=>norm([names[k],...glossary[k].roles.map(r=>roles[r][0])].join(" ")).replace(/\s/g,'').includes(s)).sort((a,b)=>a.localeCompare(b,'fr',{numeric:true}))
 $('section').innerHTML=`<p class="muted">${keys.length} entrée(s) · fonctions documentées par Open Food Facts et le JECFA · cadre européen <a href="https://eur-lex.europa.eu/eli/reg/2008/1333/oj?locale=fr">1333/2008</a></p><div class="panel">${keys.slice(0,n).map(entry).join('')||'Aucune correspondance.'}</div>`+(keys.length>n?`<button class="primary" onclick="findTags('${s}',${n+30})">Afficher plus</button>`:'')
}
function additives(p){
 let tags=uniqueTags(p.tags||[])
 return `<h2>Additifs${tags.length?' · '+tags.length:''}</h2>`+
 (tags.length?tags.map(entry).join(''):p.count===0?'Aucun additif recensé dans la fiche.':p.count?`${esc(p.count)} recensé(s), liste indisponible.`:'Liste non renseignée. Vérifiez l’emballage.')+
 (p.ingredients?`<details><summary>Ingrédients</summary>${esc(p.ingredients)}</details>`:'')
}
async function detail(id){
 let p=db.get(id);if(!p)return
 scrollYList=scrollY;current=p
 recent=[p,...recent.filter(x=>x.id!=id)].slice(0,50);save('recent',recent)
 let unit=p.drink&&!p.g?'ml':'g'
 main.innerHTML=`<header>${arrow}<b>Fiche ${p.g?'aliment':'produit'}</b><button class="round" id="heart" aria-label="Favori" onclick="toggle()"></button></header>
 <div class="detail">${pic(p)}<h1>${esc(p.name)}</h1><p>${esc(p.brand)}${p.quantity?" · "+esc(p.quantity):""}</p>${score(p)}<p class="muted">Note Miette · pour 100 ${unit}</p><div id="impact">${breakdown(p)}</div></div>
 <div id="alternatives"></div>
 ${p.alcohol?calculator(p):p.abv>0?`<p>Alcool déclaré · ${fmt(p.abv)} % vol.</p>`:''}${insights(p)}
 <div id="allergens">${allergens(p)}</div><div class="panel" id="add">${additives(p)}</div>
 <div class="panel"><h2>Valeurs nutritionnelles</h2><label>Portion <input type="number" step="any" id="portion" value="100" oninput="nutrition()"> ${unit}</label><div id="table"></div><small>— Valeur non renseignée. Les traces ne sont pas assimilées à zéro.</small></div>
 ${related(p)}<details class="panel"><summary>Comment est calculée la note ?</summary>${method}</details>
 <p class="muted">${p.id.startsWith('cca')?'Santé Canada · FCÉN 2015 · sel estimé par sodium × 2,5. Glucides totaux incluant les fibres.':p.g?'Anses · Ciqual 2025 · composition moyenne':`<a href="https://fr.openfoodfacts.org/produit/${id}">Open Food Facts · ${id}</a> · Vérifiez l’étiquette.`}</p>`
 heart();nutrition();alternatives(p);if(p.alcohol)calc();scrollTo(0,0)
 if(!p.g&&p.local&&!p.refreshed&&!p.updated&&window.Phone?.lookup){
  const r=await lookup(id)
  if(current===p&&r?.hits.length){
   const y=scrollYList
   let fresh=fromDisk(r.hits[0]);fresh.refreshed=true
   if(fresh.id===id){detail(id);scrollYList=y}
  }
 }
 if(!p.g&&!p.full){
  const res=await api(id,true)
  if(res?.product&&current===p){
   Object.assign(p,{allergens:res.product.allergens_tags||p.allergens,traces:res.product.traces_tags||p.traces,nova:res.product.nova_group,tags:res.product.additives_tags,count:res.product.additives_n,ingredients:res.product.ingredients_text_fr||res.product.ingredients_text||p.ingredients,full:true})
    $('.detail .score').outerHTML=score(p);$('#impact').innerHTML=breakdown(p);alternatives(p);$('#allergens').innerHTML=allergens(p);$('#add').innerHTML=additives(p);save('recent',recent)
  }
 }
}
home()
