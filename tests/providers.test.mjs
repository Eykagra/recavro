import test from 'node:test'
import assert from 'node:assert/strict'
import {createProviders} from '../providers.mjs'
import {providerName} from '../model.mjs'

test('an unavailable provider cannot send requests with another key',()=>{
  const clients=createProviders({MISTRAL_API_KEY:'a',OPENAI_API_KEY:' '})
  assert.deepEqual([...clients.keys()],['mistral'])
  assert.equal(clients.get('gemini'),undefined)
  assert.equal(clients.get('constructor'),undefined)
  assert.equal(providerName(),'Mistral AI')
})
for(const [id,host] of Object.entries({
  mistral:'api.mistral.ai/v1',openai:'api.openai.com/v1',gemini:'generativelanguage.googleapis.com/v1beta/openai'
})){
  test(id+' routes plan and chat with isolated credentials',async()=>{
    const requests=[]
    const clients=createProviders({MISTRAL_API_KEY:'mistral',OPENAI_API_KEY:'openai',GEMINI_API_KEY:'gemini',[id.toUpperCase()+'_MODEL']:'override'},
      async(url,options)=>{
        assert.equal(url,'https://'+host+'/chat/completions')
        assert.equal(options.headers.Authorization,'Bearer '+id)
        assert.equal(options.redirect,'error')
        const body=JSON.parse(options.body)
        assert.equal(body.model,'override')
        requests.push(body)
        return Response.json({choices:[{message:{content:' ok '}}]})
      })
    const call=clients.get(id)
    const messages=[{role:'user',content:'Test'}]
    assert.equal(await call(messages,true),'ok')
    assert.equal(await call(messages,false),'ok')
    assert.deepEqual(requests[0].response_format,{type:'json_object'})
    assert.equal(requests[1].response_format,undefined)
    assert.deepEqual(requests[1].messages,messages)
    if(id==='openai')assert.equal(requests[0].store,false)
  })
}
test('do not retry a failed provider with another provider or disclose error contents',async()=>{
  let count=0
  const clients=createProviders({MISTRAL_API_KEY:'a',OPENAI_API_KEY:'b'},async()=>{
    count++
    return new Response('sensitive details',{status:401})
  })
  await assert.rejects(clients.get('openai')([],false),{message:'provider 401'})
  assert.equal(count,1)
})
