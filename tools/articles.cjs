const fs=require('fs'),base='app/src/main/assets/'
const raw=fs.readFileSync(base+'data.js','utf8')
const foods=JSON.parse(raw.slice(raw.indexOf('=')+1))[0]
const refs=new Map(foods.slice(0,3484).map(f=>[String(f[0]),f]))
const articles=[],sections=[],seen=new Set()
for(let line of fs.readFileSync('tools/articles.txt','utf8').trim().split(/\r?\n/)){
 if(line.startsWith('#')){sections.push(line.slice(1).split('|'));continue}
 if(!line)continue
 const [head,text]=line.split('|'),[a,b,i,...words]=head.split(' '),title=words.join(' ')
 let p=refs.get(a),q=refs.get(b),key=[a,b].sort().join('-')
 if(!p||!q||!title||!text||seen.has(key)||seen.has(title)||seen.has(text))throw Error(line)
 seen.add(key);seen.add(title);seen.add(text)
 if(![p,q].every(f=>typeof f[4+(+i)]==="number"||/^< *[0-9.]+$/.test(f[4+(+i)])))throw Error("Valeur non exploitable "+line)
 articles.push([sections.length-1,'c'+p[0],'c'+q[0],+i,title,text])
}
console.log(articles.length,'articles',sections.length,'rubriques')
fs.writeFileSync(base+'readings.js','const [sections,articles]='+JSON.stringify([sections,articles]))

