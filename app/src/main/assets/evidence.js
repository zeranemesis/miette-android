const extraRoles={
 'flavouring-agent':['Arôme','Apporte une note aromatique au produit.'],
 'colour-retention-agent':['Fixateur de couleur','Aide à préserver la couleur d’un aliment pendant sa préparation ou son stockage.'],
 'flour-treatment-agent':['Agent de traitement des farines','Modifie les propriétés de la farine ou de la pâte pendant la panification.'],
 'salt-substitute':['Substitut du sel','Peut remplacer une partie du sel de cuisine dans une formulation.'],
 'antifoaming-agent':['Antimoussant','Limite la mousse pendant la fabrication.'],
 'glazing-agent':['Agent d’enrobage','Forme une couche brillante ou protectrice en surface.'],
 lubricant:['Lubrifiant','Réduit le frottement pendant la mise en forme du produit.'],
 'release-agent':['Agent de démoulage','Facilite la séparation d’un aliment et de son moule.'],
 acid:['Acidifiant','Augmente l’acidité ou donne une saveur acidulée.'],
 'acidity-regulator':['Correcteur d’acidité','Ajuste ou maintient le pH de la recette.'],
 'raising-agent':['Poudre à lever','Libère du gaz pour faire gonfler une pâte.'],
 texturizer:['Agent de texture','Modifie la consistance du produit.'],
 'bulking-agent':['Agent de charge','Donne du volume à la préparation.'],
 'nutrient-supplement':['Apport nutritionnel','Permet d’incorporer un nutriment dans une recette.'],
 'yeast-food':['Nutriment pour levures','Apporte aux levures des éléments utiles à la fermentation.'],
 'firming-agent':['Affermissant','Aide notamment les morceaux de fruits ou de légumes à garder leur fermeté.'],
 'antioxidant-synergist':['Renfort antioxydant','Renforce l’action d’un autre antioxydant dans le produit.'],
 synergist:['Agent de synergie','Renforce l’effet technique d’un autre ingrédient.'],
 'anticaking-agent':['Antiagglomérant','Limite la formation de blocs dans les poudres ou les granulés.'],
 'bleaching-agent':['Agent de blanchiment','Atténue la couleur d’un ingrédient pendant sa préparation.'],
 'gelling-agent':['Gélifiant','Structure un liquide en gel.'],
 'freezing-agent':['Agent de congélation','Aide à abaisser la température lors de la fabrication.'],
 'chewing-gum-base-compound':['Constituant de gomme à mâcher','Participe à la texture de la base à mâcher.'],
 'clouding-agent':['Agent opacifiant','Donne un aspect trouble à une boisson.'],
 adjuvant:['Adjuvant','Facilite une étape de fabrication.'],
 'emulsifying-salt':['Sel de fonte','Aide à répartir les protéines et la matière grasse dans les fromages fondus.'],
 'extraction-solvent':['Solvant d’extraction','Sépare certains composants d’une matière première.'],
 'foaming-agent':['Agent moussant','Favorise la dispersion de bulles de gaz dans une préparation.'],
 'tableting-aid':['Auxiliaire de compression','Facilite la fabrication de comprimés.'],
 'filtering-aid':['Auxiliaire de filtration','Aide à retenir des particules lors de la filtration.'],
 'processing-aid':['Auxiliaire technologique','Intervient au cours du procédé de fabrication.']
}
// Barème éditorial par groupe, indépendant de la fonction technique.
const warnings=[
 ['171',20,'Sécurité remise en cause','L’EFSA ne peut exclure une atteinte au matériel génétique. Ce colorant ne peut plus être considéré comme sûr dans les aliments. Vérifiez la recette actuelle.','EFSA · 2021','https://www.efsa.europa.eu/en/news/titanium-dioxide-e171-no-longer-considered-safe-when-used-food-additive'],
 ['249 250 251 252',10,'Nitrites et nitrates','Dans les études de population, une exposition plus élevée, notamment via les viandes transformées, est associée à un risque accru de cancer colorectal. On ne peut pas chiffrer le risque d’une portion.','Anses · 2022','https://www.anses.fr/system/files/ERCA2020SA0106Ra.pdf'],
 ['102 104 110 122 124 129',5,'Attention chez l’enfant','Ces six colorants font l’objet d’un avertissement européen concernant un effet possible sur l’activité et l’attention des enfants. La sensibilité varie.','UE · Annexe V','https://eur-lex.europa.eu/legal-content/FR/TXT/PDF/?uri=CELEX:02008R1333-20241216'],
 ['220 221 222 223 224 225 226 227 228',5,'Exposition aux sulfites','Une forte consommation cumulée pourrait poser problème. En 2022, les données ne permettaient pas à l’EFSA de fixer une dose journalière admissible.','EFSA · 2022','https://www.efsa.europa.eu/en/news/sulfites-safety-concern-high-consumers-data-lacking'],
 ['338 339 340 341 343 450 451 452',5,'Apports en phosphates','L’apport total peut dépasser le repère journalier, notamment chez les enfants. Ce repère ne couvre pas les personnes ayant une insuffisance rénale modérée ou sévère. Toutes les sources de phosphore comptent.','EFSA · 2019','https://www.efsa.europa.eu/en/press/news/190612'],
 ['951',0,'Phénylcétonurie','L’aspartame fournit de la phénylalanine. En cas de phénylcétonurie, son apport doit être strictement contrôlé. La dose journalière admissible de la population générale ne s’applique pas dans ce cas.','EFSA · Aspartame','https://www.efsa.europa.eu/sites/default/files/corporate_publications/files/factsheetaspartame.pdf'],
 ['322',0,'Allergie au soja ou à l’œuf','Des réactions aux protéines résiduelles de certaines lécithines de soja ou d’œuf ont été rapportées. Le code seul ne précise pas l’origine. Vérifiez les allergènes de la recette.','EFSA · 2017','https://doi.org/10.2903/j.efsa.2017.4742'],
 ['120',0,'Allergie au carmin','Des réactions allergiques ont été rapportées avec ce colorant, en lien avec des résidus de protéines.','EFSA · Cas rapportés','https://www.efsa.europa.eu/sites/default/files/event/110920-m.pdf#page=5'],
 ['968',0,'Effet laxatif','À dose élevée, l’érythritol peut provoquer une diarrhée. La quantité consommée en une prise compte.','EFSA · 2023','https://www.efsa.europa.eu/en/plain-language-summary/re-evaluation-erythritol-e-968-food-additive']
]
const warningIndex=new Map(warnings.flatMap(row=>row[0].split(' ').map(code=>[code,row])))
function warningFor(tag){
 const code=/^(?:[a-z]{2}:)?e(\d+)([ivx]*)$/i.exec(tag)
 if(!code)return
 const group=warningIndex.get(code[1])
 if(group&&(!code[2]||group[0].startsWith('338')||code[1]==='322'))return group
}
function cautions(p){
 return [...new Set(uniqueTags(p.tags||[]).map(warningFor).filter(Boolean))]
}
function penalty(p){
 return Math.min(25,cautions(p).reduce((s,w)=>s+w[1],0))
}
function safetyNote(tag){
 const w=warningFor(tag)
 return w?`<div class="risk"><b>${icon('TriangleAlert',17)} ${w[2]}</b><p>${w[3]}</p><a href="${w[5]}">${w[4]}</a> · ${w[1]?'−'+w[1]+' pts par famille':'Sans malus général'}</div>`:'<div class="risk neutral"><b>Risques non détaillés</b><p>Miette ne propose pas encore de synthèse pour ce code. Cela ne garantit pas l’absence de risque.</p></div>'
}
function breakdown(p){
 if(p.g)return ''
 const list=cautions(p),base=nutritionGrade(p),cost=penalty(p)
 const missing=!p.tags?.length&&p.count!==0||p.count>new Set(p.tags||[]).size
 if(!list.length&&!missing&&!p.tags?.length)return ''
 return `<div class="impact"><b>${p.alcohol?'Alcool · note fixée à 0':base==null?'Note indisponible':cost?'Nutrition '+base+' − '+Math.min(base,cost)+' pts = '+grade(p)+'/100':'Aucun malus appliqué'}</b>
 ${list.map(w=>`<div>${w[2]} <strong>${w[1]&&!p.alcohol&&base!=null?'−'+w[1]+' pts':'Précaution'}</strong></div>`).join('')}
 ${cost&&base!=null&&!p.alcohol?'<small>Une fois par famille · retrait limité à 25 points et à la note de départ.</small>':''}
 ${missing?'<small>Liste absente ou incomplète. Seuls les codes connus sont pris en compte.</small>':''}
 ${p.tags?.length?'<a href="#add" onclick="document.getElementById(\'add\').scrollIntoView();return false">Voir les risques et les sources</a>':''}</div>`
}

function evidence(tag,d){
 const usage=additiveUse[tag]
 const who=d.who?`<p><a href="https://apps.who.int/food-additives-contaminants-jecfa-database/Home/Chemical/${d.who}">Comité FAO/OMS · JECFA</a>${d.example?' · exemple associé, '+esc(d.example):''}</p>`:''
 const seen=usage?`<p><b>Dans le catalogue</b> · code relevé dans ${usage.n.toLocaleString('fr-FR')} fiche${usage.n>1?'s':''} sur 100 000. ${esc(usage.examples.join(' · '))}</p>`:'<p class="muted">Code non relevé dans la sélection locale.</p>'
 const ref=d.uk?'<p><a href="https://www.food.gov.uk/business-guidance/approved-additives-and-e-numbers">Food Standards Agency · classification technique britannique</a></p>':d.eu?'<p><a href="https://www.efsa.europa.eu/sites/default/files/2022-10/120215.pdf#page=4">EFSA · catégorie technique, annexe 1 de 2012</a></p>':''
 return `${ref}${seen}${who}<p class="muted">Les fonctions décrivent des usages techniques. Les mentions du catalogue sont déclaratives. Sans concentration et sans fréquence de consommation, on ne peut pas estimer l’exposition individuelle.</p>`
}


