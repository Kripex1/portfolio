// Run only on the owner's local computer. No credentials are written to disk.
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const {SPOTIFY_CLIENT_ID:id,SPOTIFY_CLIENT_SECRET:secret}=process.env
if(!id||!secret)throw Error('Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in the local environment')
const callback='http://127.0.0.1:8877/callback'
const state=randomBytes(24).toString('hex')
const query=new URLSearchParams({client_id:id,response_type:'code',redirect_uri:callback,state,scope:'user-read-currently-playing'})
function save(key,value){
 execFileSync('wrangler',['secret','put',key],{cwd:fileURLToPath(new URL('.',import.meta.url)),input:value,stdio:['pipe','inherit','inherit']})
}
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,callback)
 const code=url.searchParams.get('code')
 if(url.pathname!='/callback'||url.searchParams.get('state')!==state||!code){
  res.writeHead(400);res.end('Authorization not completed.');return
 }
 server.close()
 try{
  const response=await fetch('https://accounts.spotify.com/api/token',{
   method:'POST',headers:{Authorization:'Basic '+Buffer.from(id+':'+secret).toString('base64')},
   body:new URLSearchParams({grant_type:'authorization_code',code,redirect_uri:callback})
  })
  const token=await response.json()
  if(!response.ok||!token.refresh_token)throw Error()
  save('SPOTIFY_CLIENT_ID',id)
  save('SPOTIFY_CLIENT_SECRET',secret)
  save('SPOTIFY_REFRESH_TOKEN',token.refresh_token)
  res.end('Spotify connected. You can close this tab.')
 }catch{res.writeHead(500);res.end('Check Spotify settings and Wrangler login, then retry.')}
})
server.listen(8877,'127.0.0.1',()=>console.log('Open https://accounts.spotify.com/authorize?'+query))
