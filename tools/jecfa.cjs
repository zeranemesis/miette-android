// Link unambiguous English names and reviewed synonyms to WHO monographs.
// A link is documentary, not an assertion of authorisation or risk.
const off=require('../work/additives.json'),who=require('../work/who-all.json'),fs=require('fs')
const synonym={624:468,626:862,632:1803,622:4073,628:1801,620:668,630:566,627:822,631:2512,635:4140,634:2165,227:81,228:2445,555:3124,519:1353,1209:6192,623:3790,625:2708,621:2257,629:1527,633:83,223:1824,222:2269,224:2272}
const related={515:2482,904:1749,336:1695,351:1877,306:3027,1521:212,173:1756,150:423,307:3025,520:730,503:1215,514:3447,170:457,352:90,'352i':90,392:6311,428:1462,296:5163,579:1395,'927b':2658}
const clean=s=>s.toLowerCase().replace(/^e\d+[a-z]*\s*-\s*/,'').replace(/sulph/g,'sulf').replace(/[^a-z0-9]/g,'')
const byName=new Map()
for(const x of who){let k=clean(x.Name);byName.set(k,byName.has(k)?null:x)}
const result={}
const roleNames={stabilizer:'stabiliser',propellant:'propellent-gas','leavening-agent':'raising-agent','carrier-solvent':'carrier'}
for(const [tag,p] of Object.entries(off)){
 if(!/^(en|xx):e\d/.test(tag)||!p.name.fr||p.name.fr.length<9)continue
 const other=related[tag.slice(4)];const id=other||synonym[tag.slice(4)]
 const hit=id?who.find(x=>x.Id===id):byName.get(clean(p.name.en||''))
 if(!hit)continue
 const roles=hit.FunctionalClass.split(', ').map(t=>t.toLowerCase().replaceAll('_','-')).map(t=>roleNames[t]||t).filter(t=>!['food-additive','food additives'].includes(t))
 result[tag]={id:hit.Id,roles,example:other?hit.Name:undefined}
 if(id)console.log(p.name.en,'=>',hit.Name)
}
fs.writeFileSync('tools/links.json',JSON.stringify(result,null,2))
console.log('Liens',Object.keys(result).length)

