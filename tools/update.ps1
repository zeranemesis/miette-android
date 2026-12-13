# PowerShell 7, Node.js 24. Run from the project root.
param([switch]$Refresh)
$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
New-Item -ItemType Directory -Force work,work/canada | Out-Null
function Get-MietteSource([string]$Url,[string]$File){
 if($Refresh -or !(Test-Path -LiteralPath $File)){
  curl.exe -fsSL --retry 3 $Url -o "$File.part"
  Move-Item -Force -LiteralPath "$File.part" -Destination $File
 }
}
Get-MietteSource 'https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz' 'work/off.gz'
Get-MietteSource 'https://static.openfoodfacts.org/data/taxonomies/additives.json' 'work/additives.json'
Get-MietteSource 'https://www.canada.ca/content/dam/hc-sc/migration/hc-sc/fn-an/alt_formats/zip/nutrition/fiche-nutri-data/cnf-fcen-csv.zip' 'work/canada.zip'
Get-MietteSource 'https://raw.githubusercontent.com/OlivierFitter/ciqual_2025_complete/53315d0a6e4fa4372a722d72ecfe94a2a5f3ecab/ciqual_2025_complete.json.zip' 'work/ciqual.zip'
tar -xf work/canada.zip -C work/canada
tar -xf work/ciqual.zip -C work
node tools/generic.cjs
node tools/articles.cjs
Get-MietteSource 'https://entrepot.recherche.data.gouv.fr/api/access/datafile/666249' 'work/compo.xml'
node tools/check-ciqual.cjs
Get-MietteSource 'https://apps.who.int/food-additives-contaminants-jecfa-database/api/ChemicalData/GetBy/fun/-1' 'work/who-all.json'
node tools/jecfa.cjs
node --max-old-space-size=1800 tools/import-off.cjs
node tools/additives.cjs
& ./build.ps1
node tools/audit-v2.cjs




node tools/inventory.cjs
