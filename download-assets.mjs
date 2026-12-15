import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {dirname} from 'node:path'
export const assets=JSON.parse(await readFile('assets.json'))
export function valid(data,a){
 return data?.length===a.bytes && createHash('sha256').update(data).digest('hex')===a.sha256
}
if(process.argv[1].endsWith('download-assets.mjs')){
 for(const a of assets){
  if(valid(await readFile(a.file).catch(()=>null),a))continue
  if(!a.url)throw Error('Missing or changed local file '+a.file)
  const r=await fetch(a.url)
  const data=Buffer.from(await r.arrayBuffer())
  if(!r.ok||!valid(data,a))throw Error('Could not verify '+a.url)
  await mkdir(dirname(a.file),{recursive:true})
  await writeFile(a.file,data)
 }
}
