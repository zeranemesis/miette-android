const nutrients={
0:'L’énergie s’exprime ici en kilocalories. L’eau augmente le poids d’un aliment sans apporter de calories, ce qui compte quand on compare un aliment sec et un aliment réhydraté.',
1:'Les lipides comprennent plusieurs familles d’acides gras. Deux quantités identiques de lipides peuvent recouvrir des proportions très différentes de graisses saturées et insaturées.',
2:'Les graisses saturées font partie des lipides. Sur une étiquette, additionner les deux lignes reviendrait à les compter deux fois. L’OMS conseille de privilégier les graisses insaturées.',
3:'Les glucides comprennent notamment les sucres et l’amidon. La ligne des sucres seule ne suffit donc pas pour comparer deux féculents.',
4:'Les sucres totaux incluent ceux naturellement présents et ceux ajoutés. Une liste d’ingrédients peut indiquer la présence de sucre ajouté sans en préciser la quantité.',
5:'Les fibres se retrouvent dans les végétaux. L’OMS recommande de varier les sources, notamment les fruits, les légumes, les céréales complètes et les légumineuses.',
6:'Les protéines participent notamment au maintien des muscles. La quantité en grammes ne décrit ni la diversité des acides aminés ni l’ensemble des apports du repas.',
7:'Sur les étiquettes européennes, la teneur en sel correspond au sodium multiplié par 2,5. Elle inclut aussi le sodium naturellement présent. Un excès régulier favorise l’hypertension.',
8:'La quantité d’éthanol est exprimée en grammes. Le degré de la bouteille est un pourcentage en volume. Un verre standard français correspond à 10 g d’éthanol, quelle que soit la taille du récipient.',
9:'La vitamine C intervient notamment dans le fonctionnement du système immunitaire. La conservation et la préparation peuvent modifier les teneurs mesurées.',
10:'Le calcium participe à la constitution du squelette. La quantité indiquée ne précise pas la part que le corps absorbe effectivement.',
11:'Le fer intervient dans le transport de l’oxygène. La forme du fer et les autres composants du repas influencent son absorption.',
12:'Le potassium intervient dans le fonctionnement des muscles et du système nerveux. La comparaison porte sur la quantité contenue dans les deux aliments.',
13:'Le magnésium intervient dans de nombreuses réactions enzymatiques. La part prise par un aliment dépend aussi de la fréquence à laquelle on le mange.',
23:'Le bêta-carotène est un pigment que le corps peut transformer en vitamine A. Un microgramme de ce pigment et un microgramme de vitamine A ne sont pas équivalents.',
24:'La vitamine D joue un rôle dans le métabolisme du calcium. L’alimentation constitue une des sources de cette vitamine, également synthétisée par la peau.'
}
let reading=-1,bookQuery='',topic=-1,bookLimit=18,bookY=0,origin=null,readingList=JSON.parse(localStorage.getItem('readingList')||'[]'),onlySaved=false
function nutrientName(i){return i===2?'Graisses saturées':i===4?'Sucres':labels[i]}
function openLibrary(){
 serial++;clearTimeout(timer);waiting=false;current='library';reading=-1;origin=null
 nav()
 main.innerHTML=`<header><div class="logo">${icon('BookOpen',30)}Lectures</div><button class="round" aria-label="Lectures enregistrées" aria-pressed="${onlySaved}" onclick="onlySaved=!onlySaved;bookLimit=18;openLibrary()">${icon('Bookmark')}</button></header>
 <h1>${onlySaved?'Mes lectures':'Dans votre assiette'}</h1>
 <div class="search">${icon('Search')}<input type="search" value="${esc(bookQuery)}" placeholder="Aliment, nutriment ou sujet" oninput="bookQuery=this.value;bookLimit=18;renderBooks()"></div>
 <div class="h"><select id="topic" aria-label="Rubrique" onchange="topic=+this.value;bookLimit=18;renderBooks()"><option value="-1">Toutes les rubriques</option>${sections.map(([t],i)=>`<option value="${i}" ${topic===i?'selected':''}>${esc(t)}</option>`).join('')}</select><small id="bookCount"></small></div><section></section>`
 renderBooks();scrollTo(0,0)
}
function articleButton(i){
 const [g,a,b,k,title]=articles[i]
 return `<button class="item book" onclick="openArticle(${i})"><div class="desc"><small>${esc(sections[g][0])} · ${nutrientName(k)}</small><b>${esc(title.replace(/ \?$/, "\u00a0?"))}</b></div>${icon(readingList.includes(i)?'Bookmark':'ChevronRight',18)}</button>`
}
function renderBooks(){
 const words=norm(bookQuery).split(' ')
 const results=articles.map(([g,a,b,k,title],i)=>({i,g,key:norm([sections[g][0],db.get(a).name,db.get(b).name,nutrientName(k),title].join(' '))})).filter(o=>(!onlySaved||readingList.includes(o.i))&&(topic===-1||o.g===topic)&&words.every(w=>o.key.includes(w)))
 $('#bookCount').textContent=results.length+' article'+(results.length>1?'s':'')
 if(!bookQuery&&topic===-1&&!onlySaved)results.sort((a,b)=>(a.i%20)-(b.i%20)||a.g-b.g)
 $('section').innerHTML=results.slice(0,bookLimit).map(o=>articleButton(o.i)).join('')+(results.length>bookLimit?'<button class="primary" onclick="bookLimit+=24;renderBooks()">Afficher la suite</button>':'')+(!results.length?`<p class="empty">${onlySaved?'Utilisez le marque-page dans un article pour le retrouver ici.':'Aucun article trouvé. Essayez un autre terme.'}</p>`:'')
}
function related(p){
 const hits=articles.flatMap(([,a,b],i)=>a===p.id||b===p.id?[i]:[])
 return hits.length?`<h2>Pour aller plus loin</h2>${hits.slice(0,3).map(articleButton).join('')}`:''
}
function closeReading(){
 const old=origin;reading=-1;origin=null
 if(old){
  const y=scrollYList
  detail(old.id);scrollYList=y;scrollTo(0,bookY);nav()
 }else{openLibrary();scrollTo(0,bookY)}
}
function saveReading(){
 readingList=readingList.includes(reading)?readingList.filter(x=>x!==reading):[reading,...readingList]
 save('readingList',readingList);$('#mark').setAttribute('aria-pressed',String(readingList.includes(reading)))
}
function openArticle(i){
 bookY=scrollY;origin=current?.id?current:null;reading=i;current='article';nav()
 const [g,a,b,k,title,lead]=articles[i],unit=k===0?'kcal':microGrams.includes(k)?'µg':k>=9?'mg':'g'
 const pair=[db.get(a),db.get(b)]
 const meta=k===8?['OMS · Alcool','https://www.who.int/europe/fr/news/item/04-01-2023-no-level-of-alcohol-consumption-is-safe-for-our-health']:k>=9?['Anses · Vitamines et minéraux','https://www.anses.fr/fr/content/les-references-nutritionnelles-en-vitamines-et-mineraux']:['OMS · Alimentation','https://www.who.int/fr/news-room/fact-sheets/detail/healthy-diet']
 const amount=x=>`${typeof x==='string'?'&lt; ':''}${esc(fmt(val(x)))} ${unit}`
 const start=[100,50,25,100,150,50,40,100,100,30,100,80,50,25,150,100][g]
 main.innerHTML=`<header>${arrow}<b>${esc(sections[g][0])}</b><button class="round" id="mark" aria-label="Enregistrer cette lecture" aria-pressed="${readingList.includes(i)}" onclick="saveReading()">${icon('Bookmark')}</button></header>
 <article><h1>${esc(title.replace(/ \?$/, "\u00a0?"))}</h1><p>${esc(lead)}</p>
 <div class="panel"><h2>${nutrientName(k)} pour 100 g</h2>${pair.map((p,j)=>`<div class="line"><span><strong>${j?'B':'A'}</strong> · ${esc(p.name)}</span><b style="white-space:nowrap">${amount(p.v[k])}</b></div>`).join('')}
 <p style="margin-top:14px">${nutrients[k]}</p></div>
 <div class="panel"><h2>Comparez vos portions</h2><small>Exemples ajustables, sans recommandation de quantité.</small>
 ${pair.map((p,j)=>`<div style="margin:15px 0"><div class="row"><label for="mass${j}">${j?'B':'A'} · ${esc(p.name.split(',')[0])}</label><b id="out${j}" style="margin-left:auto;white-space:nowrap"></b></div><div class="row"><input type="range" min="1" max="500" aria-label="Portion ${j?'B':'A'} en grammes" id="mass${j}" value="${start}" oninput="compareMass()"><output id="grams${j}"></output></div><div class="bar"><div id="bar${j}"></div></div></div>`).join('')}
 <p id="diff"></p></div>
 <h2>Comment lire l’écart ?</h2><p>${sections[g][1]}</p>
 <div class="panel"><h2>Sources et limites</h2><p><b>Confiance Ciqual</b> · ${pair.map((p,j)=>esc(p.name.split(',')[0])+' ('+p.id.slice(1)+') · '+ciqualConfidence[i][j]).join('<br>')}</p><p class="muted">L’échelle va de A, la confiance la plus élevée, à D, la plus faible. Elle concerne la teneur mesurée, indépendamment de la note du produit. <a href="https://doi.org/10.57745/RDMHWY">Table source</a></p><p>Les chiffres sont des moyennes de composition, utiles pour comparer ces deux références. Ils ne mesurent pas un effet clinique individuel.</p>
 <p><a href="https://ciqual.anses.fr/">Anses · Ciqual 2025</a> · codes ${a.slice(1)} et ${b.slice(1)}<br><a href="${meta[1]}">${meta[0]}</a>${k===7?'<br><a href="https://eur-lex.europa.eu/eli/reg/2011/1169/oj?locale=fr">Règlement 1169/2011</a>':''}${k===8?'<br><a href="https://www.alcool-info-service.fr/">Alcool Info Service</a>':''}</p></div></article>`
 compareMass();scrollTo(0,0)
}
function compareMass(){
 const [,a,b,k]=articles[reading],unit=k===0?'kcal':microGrams.includes(k)?'µg':k>=9?'mg':'g'
 const raw=[db.get(a).v[k],db.get(b).v[k]]
 const values=raw.map((x,j)=>val(x)*Number($('#mass'+j).value)/100)
 const top=Math.max(...values)||1
 for(let j=0;j<2;j++){
  $('#grams'+j).textContent=$('#mass'+j).value+' g'
  $('#out'+j).textContent=(typeof raw[j]==='string'?'moins de '+(Math.ceil(values[j]*100)/100).toLocaleString('fr-FR'):fmt(values[j]))+' '+unit
  $('#bar'+j).style.width=values[j]/top*100+'%'
 }
 const delta=values[0]-values[1]
 $('#diff').textContent=raw.some(x=>typeof x==='string')?'Une des mesures est une limite supérieure. Sa barre montre cette borne. L’écart exact reste inconnu.':Math.abs(delta)<.005?'Les apports sont similaires à la précision affichée.':`La portion ${delta>0?'A':'B'} apporte environ ${fmt(Math.abs(delta))} ${unit} de plus pour cet indicateur.`
}




