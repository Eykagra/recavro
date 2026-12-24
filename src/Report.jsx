import React,{useRef,useState,useLayoutEffect} from 'react'
import {ArrowLeft,Plus,Download,Network,Coins,ShieldCheck,Rocket,Sparkles,Globe2,Server,HardDrive,Database,MessagesSquare,Activity,BrainCircuit,Users,Printer,Check,ArrowRight,Maximize2,Minimize2,ZoomIn,ZoomOut} from 'lucide-react'
import {markdown,range,totals,usd,providerName} from '../model.mjs'
const icons={Network:Globe2,Compute:Server,Storage:HardDrive,Database,Messaging:MessagesSquare,Security:ShieldCheck,Operations:Activity,AI:BrainCircuit}
const tabs=[[Network,'Architecture'],[Coins,'Costs'],[ShieldCheck,'Security & practices'],[Rocket,'Deployment']]

function download({plan,brief}){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([markdown(plan,brief)],{type:'text/markdown;charset=utf-8'}))
  link.download='recavro-'+plan.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,70)+'.md'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
function layout(services){
  const points=[{name:'Users',from:[],depth:0}]
  const counts=[1]
  services.forEach(s=>{
    const depth=1+Math.max(0,...s.from.map(n=>points[n].depth))
    points.push({...s,depth,index:counts[depth]||0})
    counts[depth]=(counts[depth]||0)+1
  })
  const height=Math.max(260,Math.max(...counts)*104+64)
  points.forEach(p=>{
    p.x=24+p.depth*220
    p.y=height/2-34+((p.index||0)-(counts[p.depth]-1)/2)*104
  })
  return {points,height,width:counts.length*220-4}
}
function Diagram({plan}){
  const [picked,pick]=useState(1),[zoom,scale]=useState(1),[wide,expand]=useState(false)
  const {points,width,height}=layout(plan.services)
  const viewport=useRef()
  function fit(){
    const el=viewport.current
    const target=Math.min(1,Math.max(el.clientWidth/width,Math.min(.75,el.clientWidth/428)))
    scale(target)
    el.scrollLeft=0
    el.scrollTop=Math.max(0,(height*target-el.clientHeight)/2)
  }
  useLayoutEffect(fit,[width,height,wide])
  const chosen=points[picked],Icon=icons[chosen.category]
  function select(n){
    pick(n)
    const {x,y}=points[n],el=viewport.current
    el.scrollTo({left:(x+84)*zoom-el.clientWidth/2,top:(y+34)*zoom-el.clientHeight/2,behavior:'smooth'})
  }
  return <>
    <div className={'panel diagram '+(wide?'wide':'')} onKeyDown={e=>{if(e.key==='Escape')expand(false)}}>
      <div className="row spread panelHeading"><h2>Service map</h2>
        <div className="row zoom">
          <button className="icon" aria-label="Zoom out" disabled={zoom<=0.5} onClick={()=>scale(zoom-.125)}><ZoomOut/></button>
          <button onClick={fit} aria-label="Reset zoom">{Math.round(zoom*100)}%</button>
          <button className="icon" aria-label="Zoom in" disabled={zoom>=1.5} onClick={()=>scale(zoom+.125)}><ZoomIn/></button>
          <button className="icon" aria-label={wide?'Minimize':'Expand'} onClick={()=>expand(!wide)}>{wide?<Minimize2/>:<Maximize2/>}</button>
        </div>
      </div>
      <div className="viewport" ref={viewport}>
        <div style={{width:width*zoom,height:height*zoom,margin:'auto'}}>
          <div className="map" style={{width,height,transform:'scale('+zoom+')'}}>
            <svg width={width} height={height} aria-hidden="true">
              <defs>{['normal','active'].map((id,i)=><marker key={id} id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10Z" fill={i?'#318aff':'#587998'}/></marker>)}</defs>
              {points.map((to,i)=>to.from.map((n,j)=>{
                const from=points[n],x=from.x+168,y=from.y+34,a=to.x-3,b=to.y+34
                const active=picked===i||picked===n
                const lane=12+((i+j)%5)*6
                const line=to.depth-from.depth===1?'C'+(x+28)+' '+y+' '+(a-28)+' '+b+' '+a+' '+b:
                  'H'+(x+18)+' V'+lane+' H'+(a-20)+' V'+b+' H'+a
                return <path key={j} d={'M'+x+' '+y+line} stroke={active?'#318aff':'#587998'} strokeWidth={active?2.4:1.5} fill="none" markerEnd={'url(#'+(active?'active':'normal')+')'}/>
              }))}
            </svg>
            {points.map(({x,y,name,category},i)=>{
              const Symbol=i?icons[category]:Users
              return <button key={i} disabled={!i} aria-pressed={i===picked} className={'node tint'+(i%4)} style={{left:x,top:y}} onClick={()=>select(i)}><Symbol/>{name}</button>
            })}
          </div>
        </div>
      </div>
      <div className="inspector" aria-live="polite">
        <div className="row spread"><h3><Icon/>{chosen.name}</h3><strong>{range([chosen.low,chosen.high])}/mo</strong></div>
        <p>{chosen.role}{/[.!?]$/.test(chosen.role)?' ':'. '}{chosen.reason}</p>
        <small>{chosen.from.length?'Receives from '+chosen.from.map(i=>points[i].name).join(', '):'Independent service'}</small>
      </div>
    </div>
    <div className="services">{plan.services.map((s,i)=><button key={i} aria-pressed={picked===i+1} onClick={()=>{select(i+1);viewport.current.closest('.diagram').scrollIntoView({block:'nearest'})}}>
      <strong>{s.name}</strong><p>{s.role}</p><span className="printOnly">{s.reason} {s.from.length?'Receives from '+s.from.map(n=>points[n].name).join(', '):''}</span>
    </button>)}</div>
    <p><b>Trade-off</b> · {plan.tradeoff}</p>
  </>
}
function List({title,items}){
  return <section className="panel list"><h2>{title}</h2><ul>{items.map((s,i)=><li key={i}><Check/>{s}</li>)}</ul></section>
}
function Costs({plan,budget}){
  const total=totals(plan)
  return <>
    <section className="panel costs">
      <h2>Estimated monthly cost</h2><div className="large">{range(total)} <small>USD</small></div>
      {budget&&<p>Budget of {usd(+budget)} · {total[0]>+budget?'Below the estimated range':total[1]>+budget?'May be exceeded':'Within budget'}</p>}
      <p>{plan.assumptions}</p>
      {plan.services.map((s,i)=><div key={i} className="costRow">
        <div className="row spread"><strong>{s.name}</strong><b>{range([s.low,s.high])}</b></div>
        <div className="track"><div style={{width:(100*s.high/(total[1]||1))+'%'}}/></div>
        <small>{s.usage}</small>
      </div>)}
      <p>AI estimates exclude any unlisted charges. Check current rates in the <a href="https://calculator.aws/" target="_blank" rel="noreferrer">AWS Pricing Calculator</a>.</p>
    </section>
    <List title="Ways to save" items={plan.savings}/>
  </>
}
function Deployment({plan}){
  const [done,set]=useState([])
  return <section className="panel list"><div className="row spread"><h2>Deployment checklist</h2><small>{done.length} / {plan.steps.length}</small></div>
    <p>Review each step before making changes in AWS. Recavro does not provision resources.</p>
    {plan.steps.map((step,i)=><label className="step" key={i}><input type="checkbox" checked={done.includes(i)} onChange={e=>set(e.target.checked?[...done,i]:done.filter(n=>n!==i))}/><span>{i+1}. {step}</span></label>)}
  </section>
}
export function Report({item,edit,reset,ask}){
  const {plan,brief}=item
  const [tab,setTab]=useState(0)
  return <main className="report">
    <div className="row spread tools">
      <button onClick={edit}><ArrowLeft/>Edit brief</button>
      <div className="row"><button aria-label="Print or save PDF" title="Print or save PDF" className="icon" onClick={()=>window.print()}><Printer/></button><button className="control" onClick={()=>download(item)}><Download/>Export</button><button className="primary" onClick={reset}><Plus/>New project</button></div>
    </div>
    <div className="summary"><small><Globe2/>{plan.region} &nbsp; · &nbsp; {brief.goal}</small>
      <h1>{plan.title}</h1><p>{plan.summary}</p>
      <button onClick={()=>setTab(1)}>{range(totals(plan))}/mo estimated <ArrowRight/></button>
    </div>
    <div className="row tabs">{tabs.map(([Icon,label],i)=><button key={label} aria-pressed={tab===i} onClick={()=>setTab(i)}><Icon/>{label}</button>)}</div>
    <div className="tabContent" hidden={tab!==0}><Diagram plan={plan}/></div>
    <div className="tabContent" hidden={tab!==1}><Costs plan={plan} budget={brief.budget}/></div>
    <div className="tabContent" hidden={tab!==2}><div className="lists"><List title="Security recommendations" items={plan.security}/><List title="AWS best practices" items={plan.practices}/></div></div>
    <div className="tabContent" hidden={tab!==3}><Deployment plan={plan}/></div>
    <div className="row spread reportEnd"><small>Generated by {providerName(brief.provider)}. Verify the design and estimates before use.</small><button className="ask" onClick={ask}><Sparkles/>Ask about this plan</button></div>
  </main>
}
