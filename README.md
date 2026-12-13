# Miette 2.2 pour Android

Recherchez un aliment ou scannez son code-barres pour consulter sa composition, ses allergènes et sa note sur 100. Le catalogue hors connexion comprend 107 622 références et 300 lectures nutritionnelles en français.

**[Télécharger l’APK signé pour Android](https://github.com/zeranemesis/miette-android/releases/download/v2.2.0/Miette-V2.apk)** · [Inventaire détaillé](https://github.com/zeranemesis/miette-android/releases/download/v2.2.0/Inventaire-Miette-V2.html) · [Données de l’audit](Inventaire-V2.json)

Le dépôt contient la base dans `catalog.zip`. Le script `./build.ps1` l’extrait à la première compilation et vérifie son empreinte. Après un renouvellement des données, recréer cette archive avec `Compress-Archive -LiteralPath app/src/main/assets/catalog.db -DestinationPath catalog.zip -Force` avant de publier une nouvelle révision.

# Miette 2.2 · Android

Installer Miette-V2.apk sur Android 8 ou plus récent avec Android System WebView à jour. Pour conserver les données de la V1, installer par-dessus Miette.apk avec la même signature. Le paquet est signé avec une clé locale de test. L’application utilise environ 120 Mo supplémentaires pour la copie de la base lors de la première recherche. La copie suivante est vérifiée par SHA-256 avant remplacement.

## Additifs et alternatives

Les couleurs et pictogrammes indiquent la première fonction documentée. 61 entrées du dictionnaire, variantes comprises, comportent une synthèse de vigilance avec source. Les autres signalent que la synthèse manque. Les liens scientifiques et réglementaires sont accessibles dans chaque synthèse. Une absence de malus ne garantit aucune innocuité.

Le barème éditorial de Miette retire 20 points pour E171, 10 pour la famille E249 à E252, 5 pour les sulfites E220 à E228, 5 pour les colorants E102, E104, E110, E122, E124 et E129 et 5 pour les phosphates E338 à E341, E343 et E450 à E452. Une seule déduction par famille, plafonnée au total à 25 points et à la note nutritionnelle de départ. Le montant des retraits est un choix de conception sans validation clinique. Les données ne permettent pas de mesurer l’exposition individuelle. L’alcool reste à zéro. Les notes de 10 400 produits diminuent.

Sous 50, l’application recherche une alternative dans les 96 premières références de la catégorie locale, avec un meilleur score, une note nutritionnelle au moins égale, un malus au plus égal et au moins un progrès mesurable sur le sel, les sucres ou les graisses saturées. Certaines catégories disposent aussi d’une suggestion Ciqual pour un autre usage, dont l’eau pour les boissons. Vérifier les étiquettes, les portions et les allergies. Les catégories déclarées peuvent être erronées. Une meilleure note ne garantit pas un bénéfice individuel.

Le test node tools/test-suggestions.cjs reproduit la recherche sur le catalogue local sans accès réseau. Il vérifie le plafond, les doublons, les fiches incomplètes, le score des suggestions et le décompte des résultats.

## Bilan de la version du 13 décembre 2026

| Source | Fiches | Notées | Huit valeurs principales renseignées |
| --- | ---: | ---: | ---: |
| Anses Ciqual 2025 | 3 484 | 2 828 | 2 717 |
| Santé Canada FCÉN 2015 | 4 138 | 4 138 | 4 138 |
| Open Food Facts hors catégorie alcool retenue | 90 000 | 90 000 | 75 874 |
| Open Food Facts alcools | 10 000 | 10 000 | 880 |
| Total | 107 622 | 106 966 | 83 609 |

Le nombre d’aliments génériques correspond aux enregistrements des deux tables. Une recette peut apparaître sous plusieurs libellés. Les produits ont 100 000 codes distincts à somme de contrôle valide. Les 13 produits de l’accueil sont inclus. Les photos de ces 13 produits sont embarquées. Les autres photos nécessitent Internet.

La note maison est expliquée dans l’écran d’information. Les 10 046 fiches classées alcoolisées reçoivent zéro par convention. Parmi les 10 000 codes-barres de cette catégorie, seuls 4 943 disposent d’un degré dans l’export. Vérifier la bouteille et saisir son degré pour le calcul par verre. Les catégories et unités issues de données collaboratives peuvent comporter des erreurs. La couverture des notes est favorisée par le choix de produits bien renseignés. Les données manquantes et les traces ne valent pas zéro.

La recherche fonctionne par nom ou code-barres. Appuyer sur Entrée pour ouvrir un code. La caméra lit les codes EAN-8, EAN-13 et UPC-A. Les favoris et les 50 dernières fiches consultées restent dans le stockage local. Les recherches en ligne envoient le texte ou le code à Open Food Facts. Les images du scan restent locales.

Les micronutriments sont affichés lorsqu’ils sont disponibles. La quantité en grammes ou millilitres modifie le tableau. La note et les commentaires utilisent toujours la base de 100. Les glucides canadiens incluent les fibres. Le sel canadien est estimé par sodium × 2,5. Les valeurs sous un seuil sont affichées avec leur borne. Une fiche incomplète ne permet jamais d’exclure un allergène.

Le dictionnaire français contient 638 entrées. La fonction est documentée directement pour 508 entrées et par famille ou forme apparentée pour 17 autres. 153 entrées renvoient à une publication EFSA et 332 à une fiche JECFA directe ou associée. La documentation technique ne détermine ni le risque individuel ni le statut réglementaire français. L’absence de lien ne signifie pas l’absence d’évaluation.

Les 300 articles courts et interactifs répartis en 16 thèmes comparent 453 aliments Ciqual. Les titres, introductions et paires sont distincts. Les 600 valeurs principales portent les indices de confiance de la table (403 A, 33 B, 50 C, 114 D). Ils indiquent la confiance dans la composition et ne démontrent aucun effet clinique. Les 579 mesures distinctes ont été rapprochées du fichier XML d’origine.

La lecture d’une photo de code-barres fonctionne hors ligne. Les codes inconnus peuvent être conservés pour une nouvelle tentative ou une contribution. Pour l’alcool, les calories calculées par verre concernent uniquement l’éthanol. Les tests de migration, de recherche en ligne et hors ligne et de lecture d’une image synthétique ont été effectués sur émulateur Android 16. La caméra physique reste à tester.

## Compilation et mises à jour

Depuis la racine du dossier, avec PowerShell 7, JDK 21, Node.js 24, Android SDK Platform 35 et Build Tools 35.0.0, définir ANDROID_HOME puis lancer ./build.ps1. Les dépendances d’exécution et la base sont incluses. Le script génère une clé de test dans work si nécessaire. Pour mettre à jour une installation, conserver la clé de signature d’origine. La clé privée ne figure pas dans l’archive. Prévoir une signature de production pour la distribution.

- ./tools/update.ps1 reconstruit les données depuis les fichiers de travail ou les télécharge si absents. Utiliser -Refresh pour renouveler les exports. Prévoir plusieurs Go disponibles. Les exports publics évoluent. Conserver les fichiers source pour reproduire exactement une révision.
- La mise à jour du catalogue se fait par installation du nouvel APK signé avec la même clé. Il n’y a pas de téléchargement automatique du catalogue. La reconstruction avec les mêmes exports a reproduit à l’identique la base et les quatre fichiers JS de données.
- node tools/test-library.cjs vérifie les 300 lectures et 900 comparaisons avec Chrome et playwright-core. node tools/check-ciqual.cjs compare les valeurs au XML officiel après import (121 940 contrôles sans écart pour cette édition). node tools/inventory.cjs produit le bilan HTML à partir de l’audit.
- node tools/audit-v2.cjs relit le contenu de l’APK, vérifie l’empreinte SQLite et recompte les résultats en appliquant les fonctions de l’application.
- node tools/test-ui.cjs nécessite playwright-core et Chrome. Il vérifie les filtres locaux, les pages, les allergènes, les traces, les micronutriments et le dictionnaire. Le réseau est simulé dans ce test. Les essais Android sont séparés.
- tools/import-off.cjs parcourt le TSV compressé, filtre sur le marché français, exige une marque et un nom, et sélectionne selon la popularité et la qualité des données. Il exclut notamment les produits non alcoolisés sans les quatre données nécessaires à la note, sauf sélection d’accueil. Le champ invalid du manifeste regroupe plusieurs causes d’exclusion, dont l’absence de marque.

## Sources et licences

- Anses, table Ciqual 2025, Du Chaffaut, Oseredczuk et Gauvreau-Béziat, https://doi.org/10.57745/RDMHWY (Licence Ouverte 2.0). XML de contrôle https://entrepot.recherche.data.gouv.fr/api/access/datafile/666249 . Conversion via https://github.com/OlivierFitter/ciqual_2025_complete. Extrait et adaptation. Licence ouverte. Révision figée dans tools/update.ps1.
- Santé Canada, Fichier canadien sur les éléments nutritifs 2015, adaptation des descriptions françaises et données chiffrées. https://www.canada.ca/fr/sante-canada/services/aliments-nutrition/saine-alimentation/donnees-nutritionnelles/fichier-canadien-elements-nutritifs-fcen-2015.html. Données fournies telles quelles, sans garantie. https://www.canada.ca/fr/sante-canada/services/aliments-nutrition/saine-alimentation/donnees-nutritionnelles/directives-entourant-droit-auteur-fichier-canadien-elements-nutritifs.html . Cette adaptation indépendante ne bénéficie d’aucune approbation officielle.
- Produits et taxonomie des additifs © contributeurs Open Food Facts, https://fr.openfoodfacts.org/ . Base dérivée fournie dans app/src/main/assets/catalog.db sous ODbL 1.0, contenus DbCL, photos CC BY-SA. Voir https://opendatacommons.org/licenses/odbl/1-0/ . Les photos locales correspondent aux codes-barres de products.json. L’empreinte de l’export est enregistrée dans catalog.json.
- ZXing Core 3.5.3 (Apache 2.0) et icônes Lucide. Licences dans app/src/main/assets.
- Repères documentaires de l’OMS sur l’alcool et l’alimentation, Alcool Info Service, règlements européens 1924/2006, 432/2012, 1333/2008 et 1169/2011. Les coefficients de la note et seuils de vigilance sont propres à Miette.


- Additifs, identifiants et catégories techniques reformulées à partir de la base FAO/OMS JECFA https://apps.who.int/food-additives-contaminants-jecfa-database/ et de la taxonomie https://static.openfoodfacts.org/data/taxonomies/additives.json . Repères de nomenclature et de fonction de la Food Standards Agency https://www.food.gov.uk/business-guidance/approved-additives-and-e-numbers et de l’EFSA https://www.efsa.europa.eu/sites/default/files/2022-10/120215.pdf#page=4 . Les liens vers les évaluations sont intégrés aux fiches lorsqu’ils sont disponibles.

## Contrôle de la version 2.2

Sur 33 962 fiches sous 50, 16 352 disposent d’une suggestion dans la même catégorie et 15 088 d’une autre option, eau comprise. Les 2 522 restantes signalent qu’aucune alternative n’a été trouvée. Ces résultats portent sur le catalogue local et ne couvrent pas les produits obtenus exclusivement en ligne.

