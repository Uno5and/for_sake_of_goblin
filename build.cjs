const fs=require('node:fs')
const {checkLineLimit}=require('./.devtools/lines.cjs')
const js=require('./.devtools/node_modules/esbuild').buildSync({
 entryPoints:['main.mjs'],nodePaths:['.devtools/node_modules'],bundle:true,write:false,
 // Encode shader newlines as escape sequences in the offline bundle.
 supported:{'template-literal':false},
 format:'esm',minify:true,legalComments:'inline'
}).outputFiles[0].text
const html=fs.readFileSync('game.html','utf8')
 .replace('/*STYLE*/',()=>fs.readFileSync('style.css','utf8').replace('story.png',()=> 'data:image/png;base64,'+fs.readFileSync('story.png').toString('base64')))
 .replace('/*CODE*/',()=> '/*\n'+fs.readFileSync('THREE-LICENSE.txt','utf8')+'\n*/\n'+js.replace(/<\/script/gi,'<\\/script'))
checkLineLimit(html)
fs.writeFileSync('index.html',html)
