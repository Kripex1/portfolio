import {assets,valid} from './download-assets.mjs'
import {mkdir,readFile,copyFile} from 'node:fs/promises'
import {dirname} from 'node:path'
for(const a of assets)if(!valid(await readFile(a.file),a))throw Error('Checksum mismatch '+a.file)
for(const f of ['index.html','app.js','vendor/chess.js','game.js','vendor/peer.js','activity.js','desk.js','settings.js','style.css','fonts.css',...assets.map(a=>a.file)]){
 await mkdir('dist/'+dirname(f),{recursive:true})
 await copyFile(f,'dist/'+f)
}
console.log('Verified '+assets.length+' files and built dist/')
