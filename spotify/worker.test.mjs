import test from 'node:test'
import assert from 'node:assert/strict'

for(const scenario of ['playing','paused','private','idle']){
 test(scenario,async()=>{
  const {currentTrack}=await import('./worker.mjs?'+scenario)
  let calls=0
  const mock=async(url,options)=>{
   calls++
   if(url.includes('api/token')){
    assert.equal(options.body.get('grant_type'),'refresh_token')
    return Response.json({access_token:'sample',expires_in:3600})
   }
   assert.equal(options.headers.Authorization,'Bearer sample')
   if(scenario==='idle')return new Response(null,{status:204})
   return Response.json({is_playing:scenario!=='paused',item:{type:'track',is_local:scenario==='private',id:'example',name:'Track',artists:[{name:'Artist'}],private_field:true}})
  }
  const result=await currentTrack({},mock)
  assert.deepEqual(result,scenario==='playing'?{playing:true,title:'Track',artist:'Artist',id:'example'}:{playing:false})
  assert.deepEqual(await currentTrack({},mock),result)
  assert.equal(calls,2)
 })
}
