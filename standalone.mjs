const style=await (await import('node:fs/promises')).readFile('style.css','utf8')
import {readFile,writeFile} from 'node:fs/promises'
import {assets} from './download-assets.mjs'
const read=f=>readFile(f,'utf8')
let html=await read('index.html'),fonts=await read('fonts.css'),js=await read('app.js')
for(const f of ["vendor/chess.js","vendor/peer.js","game.js","activity.js","settings.js","desk.js"]){
 const code=await read(f)
 html=html.replace('<script src="'+f+'"></script>',()=>"<script>"+code+"</script>")
}
const images={}
for(const {file} of assets){
 const b=(await readFile(file)).toString('base64')
 if(file.endsWith('.webm'))html=html.replace(file,'data:video/webm;base64,'+b)
 if(file.endsWith('.png'))images[file]='data:image/png;base64,'+b
 if(file.endsWith('.ttf'))fonts=fonts.replaceAll(file,'data:font/ttf;base64,'+b)
 if(file.endsWith('.webp'))images[file]='data:image/webp;base64,'+b
}
html=html.replace('assets/aqil.png',images['assets/aqil.png'])
delete images['assets/aqil.png']
html=html.replace('assets/laptop.webp',images['assets/laptop.webp'])
delete images['assets/laptop.webp']
js=js.replace(/(src=)('assets[^;\n]+?\.webp')/g,'$1images[$2]')
html=html.replace(/<link rel="stylesheet".*$/m,()=>'<style>'+fonts+'\n'+style+'</style>')
function embed(){return '<script>const images='+JSON.stringify(images)+';\n'+js+'</script>'}
await writeFile('Aqil.html',html.replace('<script src="app.js"></script>',embed))
