const catalog = {
  mistral: ['https://api.mistral.ai/v1/chat/completions','mistral-small-latest'],
  openai: ['https://api.openai.com/v1/chat/completions','gpt-5.4-mini'],
  gemini: ['https://generativelanguage.googleapis.com/v1beta/openai/chat/completions','gemini-3.8-flash']
}

export function createProviders(env,send=fetch){
  const clients=new Map()
  for (const [id,[url,fallback]] of Object.entries(catalog)){
    const prefix=id.toUpperCase()
    const key=env[prefix+'_API_KEY']?.trim()
    if(!key)continue
    const model=env[prefix+'_MODEL']?.trim()||fallback
    clients.set(id,async (messages,plan,signal)=>{
      // Google exposes an OpenAI-compatible Chat Completions route on its own host.
      const options=id==='openai'
        ? {max_completion_tokens:plan?6000:1600,store:false,reasoning_effort:'low'}
        : id==='gemini'
          ? {max_tokens:plan?6000:1600,reasoning_effort:'low'}
          : {max_tokens:plan?3600:700,temperature:0.2}
      const r=await send(url,{
        method:'POST',redirect:'error',signal,
        headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
        body:JSON.stringify({model,messages,...options,...(plan?{response_format:{type:'json_object'}}:{})})
      })
      if(!r.ok)throw Error('provider '+r.status)
      const choice=(await r.json()).choices?.[0]
      const text=choice?.message?.content
      if(choice?.finish_reason==='length'||typeof text!=='string'||!text.trim())throw Error('empty or truncated reply')
      return text.trim()
    })
  }
  return clients
}
