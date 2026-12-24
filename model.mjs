export const regions = ['Auto region','US East (N. Virginia)','US West (Oregon)','Asia Pacific (Mumbai)','Asia Pacific (Singapore)','Asia Pacific (Sydney)','Asia Pacific (Tokyo)','Europe (Ireland)','Europe (Frankfurt)','Europe (London)','South America (São Paulo)','Middle East (UAE)']
export const goals = ['Balanced','Lowest cost','High availability','Low latency']
export const scales = ['From description','Up to 1,000','1,000–10,000','10,000–100,000','100,000–1 million','Over 1 million']
export const providerNames = {mistral:'Mistral AI',openai:'OpenAI',gemini:'Google Gemini'}
export const defaults = {region:regions[0],goal:goals[0],scale:scales[0],budget:'',provider:'mistral'}
export function providerName(id='mistral'){
  return typeof id==='string'&&Object.hasOwn(providerNames,id)?providerNames[id]:'Unknown provider'
}
export const categories = ['Network','Compute','Storage','Database','Messaging','Security','Operations','AI']
export const briefLimit = 3000
export function totals(plan){
  return plan.services.reduce(([l,h],s)=>[l+s.low,h+s.high],[0,0])
}
export const usd = n => '$'+n.toLocaleString('en-US',{maximumFractionDigits:2})
export const range = ([l,h])=>usd(l)+' – '+usd(h)
export function isBrief(b){
  return typeof b?.description==='string' && b.description.trim().length>=6 && b.description.length<=briefLimit &&
    regions.includes(b.region) && scales.includes(b.scale) && goals.includes(b.goal) &&
    typeof b.budget==='string' && /^(?:[1-9][0-9]{0,7})?$/.test(b.budget)
}
const validText = x=>typeof x==='string' && x.trim().length>0 && x.length<=1500
export function isPlan(p){
  return !!p && [p.title,p.summary,p.region,p.assumptions,p.tradeoff].every(validText) &&
    ['security','practices','steps','savings'].every(k=>Array.isArray(p[k])&&p[k].length>=2&&p[k].length<=12&&p[k].every(validText)) &&
    Array.isArray(p.services) && p.services.length>=3 && p.services.length<=12 && p.services.every((s,i)=>
      s && [s.name,s.role,s.reason,s.usage].every(validText) && categories.includes(s.category) &&
      Number.isFinite(s.low)&&Number.isFinite(s.high)&&s.low>=0&&s.high>=s.low&&s.high<=1e10 &&
      Array.isArray(s.from) && s.from.length<=12 && s.from.every(n=>Number.isInteger(n)&&n>=0&&n<=i))
}
export function markdown(p,b){
  const section=(title,items,number=false)=>'## '+title+'\n\n'+items.map((s,i)=>(number?(i+1)+'. ':'- ')+s).join('\n')
  return ['# '+p.title,p.summary,'**Project** — '+b.description,'**Region** — '+p.region,
    '**Preferences** — '+b.goal+' · Monthly users: '+b.scale+(b.budget?' · '+usd(+b.budget)+'/month budget':''),
    '## Architecture',...p.services.map((s,i)=>'### '+(i+1)+'. '+s.name+'\n\n'+s.role+' '+s.reason+'\n\nIncoming from: '+(s.from.map(n=>n?p.services[n-1].name:'Users').join(', ')||'Independent service')),
    '**Trade-off** — '+p.tradeoff,'## Estimated monthly costs (USD)\n\n'+range(totals(p))+'\n\n'+p.assumptions,
    ...p.services.map(s=>'- '+s.name+' — '+range([s.low,s.high])+'. '+s.usage),
    section('Cost savings',p.savings),section('Security checks',p.security), section('Best practices',p.practices),section('Deployment plan',p.steps,true),
    'Generated with '+providerName(b.provider)+' in Recavro. Review the design and confirm prices with the AWS Pricing Calculator before deployment.'].join('\n\n')
}
