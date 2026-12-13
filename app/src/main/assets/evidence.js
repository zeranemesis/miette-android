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
function safetyNote(tag){
 let note
 if(/^en:e22[0-8]$/.test(tag))note=['EFSA, 2022','L’EFSA a relevé une préoccupation pour les grands consommateurs de sulfites. Les données disponibles restaient insuffisantes pour fixer une dose journalière admissible. La quantité réellement ingérée est ici inconnue.','https://www.efsa.europa.eu/fr/news/sulfites-safety-concern-high-consumers-data-lacking']
 if(/^en:e(249|250|251|252)$/.test(tag))note=['Anses, 2022','Des études observent une association entre l’exposition aux nitrites ou nitrates, notamment via la viande transformée, et le risque de cancer colorectal. Cette association à l’échelle de populations ne chiffre pas le risque d’une portion.','https://www.anses.fr/fr/system/files/ERCA2020SA0106Ra.pdf']
 if(tag==='en:e171')note=['EFSA, 2021','L’EFSA a conclu que le dioxyde de titane ne pouvait plus être considéré comme sûr comme additif alimentaire. Un effet sur le matériel génétique ne pouvait pas être exclu. Une ancienne fiche peut décrire une formulation retirée.','https://www.efsa.europa.eu/fr/news/titanium-dioxide-e171-no-longer-considered-safe-when-used-food-additive']
 if(tag==='en:e951')note=['JECFA, 2023','Le comité FAO/OMS a maintenu une dose journalière admissible de 0 à 40 mg par kg de poids corporel pour l’aspartame. Ce repère d’exposition sur la durée ne permet pas de déduire la quantité présente dans un produit.','https://apps.who.int/food-additives-contaminants-jecfa-database/Home/Chemical/1850']
 return note?`<div class="panel bad"><b>Évaluation publiée</b><p>${note[1]}</p><a href="${note[2]}">${note[0]}</a></div>`:''
}
function evidence(tag,d){
 const usage=additiveUse[tag]
 const who=d.who?`<p><a href="https://apps.who.int/food-additives-contaminants-jecfa-database/Home/Chemical/${d.who}">Comité FAO/OMS · JECFA</a>${d.example?' · exemple associé, '+esc(d.example):''}</p>`:''
 const seen=usage?`<p><b>Dans le catalogue</b> · code relevé dans ${usage.n.toLocaleString('fr-FR')} fiche${usage.n>1?'s':''} sur 100 000. ${esc(usage.examples.join(' · '))}</p>`:'<p class="muted">Code non relevé dans la sélection locale.</p>'
 const ref=d.uk?'<p><a href="https://www.food.gov.uk/business-guidance/approved-additives-and-e-numbers">Food Standards Agency · classification technique britannique</a></p>':d.eu?'<p><a href="https://www.efsa.europa.eu/sites/default/files/2022-10/120215.pdf#page=4">EFSA · catégorie technique, annexe 1 de 2012</a></p>':''
 return `${ref}${seen}${safetyNote(tag)}${who}<p class="muted">Les fonctions décrivent des usages techniques. Les mentions du catalogue sont déclaratives. Sans concentration et sans fréquence de consommation, on ne peut pas estimer l’exposition individuelle.</p>`
}


