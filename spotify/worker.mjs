// Cache only a short, public projection of the current track. Keep both
// OAuth tokens and all user/device metadata out of the response.
let auth,cache
export async function currentTrack(env,request=fetch){
 const now=Date.now()
 if(cache?.until>now)return cache.track
 if(!auth||auth.until<=now){
  const r=await request('https://accounts.spotify.com/api/token',{
   method:'POST',headers:{Authorization:'Basic '+btoa(env.SPOTIFY_CLIENT_ID+':'+env.SPOTIFY_CLIENT_SECRET)},
   body:new URLSearchParams({grant_type:'refresh_token',refresh_token:auth?.refresh||env.SPOTIFY_REFRESH_TOKEN})
  })
  if(!r.ok)throw Error('Spotify authorization unavailable')
  const data=await r.json()
  auth={access:data.access_token,refresh:data.refresh_token||auth?.refresh,until:now+1000*(data.expires_in-60)}
 }
 const r=await request('https://api.spotify.com/v1/me/player/currently-playing',{
  headers:{Authorization:'Bearer '+auth.access}
 })
 if(r.status===401)auth=null
 if(!r.ok)throw Error('Spotify unavailable')
 const data=r.status===204?null:await r.json()
 const item=data?.item
 const track=data?.is_playing&&item?.type==='track'&&!item.is_local&&item.id
  ?{playing:true,id:item.id,title:item.name,artist:item.artists.map(a=>a.name).join(', ')}
  :{playing:false}
 cache={track,until:now+15000}
 return track
}
export default {
 async fetch(req,env){
  if(req.method!=='GET'||new URL(req.url).pathname!=='/')return new Response(null,{status:404})
  const headers={'Access-Control-Allow-Origin':'https://kripex1.github.io','Cache-Control':'public,max-age=15'}
  try{return Response.json(await currentTrack(env),{headers})}
  catch{return Response.json({error:'Unavailable'},{status:503,headers})}
 }
}
