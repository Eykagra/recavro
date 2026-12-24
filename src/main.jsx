import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {History,Sun,Moon,Sparkles,ArrowRight,ArrowUpRight,Globe2,ChevronDown,SlidersHorizontal,Shuffle,X,Check,ArrowUp,Trash2,LoaderCircle,Plus,Clock3,Cloud,TriangleAlert} from 'lucide-react'
import {templates} from './templates'
import {Backdrop} from './Backdrop'
import {Report} from './Report'
import {defaults,regions,scales,goals,briefLimit,isBrief,isPlan,totals,range,providerName,providerNames} from '../model.mjs'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'
import './report.css'

const initial={description:'',...defaults}
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('recavro:'+key))??fallback}catch{return fallback}
}
function save(key,value){
  try{localStorage.setItem('recavro:'+key,JSON.stringify(value));return true}catch{return false}
}
async function api(route,body,signal){
  const r=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal})
  const data=await r.json().catch(()=>null)
  if(!r.ok||!data)throw Error(data?.error||'The planner is unavailable. Please try again.')
  return data
}
function Dialog({name,title,close,children}){
  const ref=useRef(null)
  useEffect(()=>{const d=ref.current;d.showModal();return ()=>d.close()},[])
  return <dialog className={name} ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
    <div className="dialogInner">
      <div className="row spread dialogHeader"><h2>{title}</h2><button className="icon" aria-label="Close" onClick={close}><X/></button></div>
      {children}
    </div>
  </dialog>
}
function Preferences({brief,update,close,available}){
  const [form,set]=useState(brief)
  return <form className="pref" onSubmit={e=>{e.preventDefault();update(form);close()}}>
    {available.length>1&&<>
    <label>AI provider
      <select value={form.provider} onChange={e=>set({...form,provider:e.target.value})}>
        {available.map(id=><option key={id} value={id}>{providerName(id)}</option>)}
      </select>
    </label>
    <small>Your brief and follow-up questions go to the selected provider.</small>
    </>}
    {[['goal','Priority',goals],['scale','Monthly active users',scales],['region','AWS region',regions]].map(([k,label,options])=>
      <label key={k}>{label}<select value={form[k]} onChange={e=>set({...form,[k]:e.target.value})}>{options.map(x=><option key={x}>{x}</option>)}</select></label>)}
    <label>Monthly budget (USD)<input type="text" placeholder="No limit specified" inputMode="numeric" pattern="[1-9][0-9]{0,7}" maxLength="8" title="Enter a positive whole dollar amount" value={form.budget} onChange={e=>set({...form,budget:e.target.value})}/></label>
    <div className="row spread"><button type="button" onClick={()=>set({...form,...defaults,provider:available[0]||defaults.provider})}>Reset</button><button className="primary">Apply preferences</button></div>
  </form>
}
function Chat({brief,report,messages,setMessages,close}){
  const [question,setQuestion]=useState(''),[pending,wait]=useState(false),[error,fail]=useState('')
  const end=useRef(),abort=useRef()
  useEffect(()=>{end.current.scrollIntoView({block:'nearest'})},[messages,pending,error])
  useEffect(()=>()=>abort.current?.abort(),[])
  async function ask(q){
    if(!q.trim()||pending)return
    const next=[...messages,{role:'user',content:q.trim()}]
    wait(q.trim());fail('');setQuestion('')
    abort.current=new AbortController()
    try{
      const {answer}=await api('ask',{provider:brief.provider,messages:next.slice(-7),project:brief.description,plan:report?.plan},abort.current.signal)
      setMessages([...next,{role:'assistant',content:answer}])
    }catch(err){
      setQuestion(q);if(err.name!=='AbortError')fail(err.message)
    }finally{wait(false)}
  }
  return <Dialog name="drawer" title={<><Sparkles/> Ask AI</>} close={close}>
    <div className="scroll chat" aria-live="polite">
      <p>{report?'Ask about '+report.plan.title+'. I can explain services, compare alternatives or help lower your estimate.':'What would you like to know about building on AWS?'}</p>
      {!messages.length&&(report?['How can I lower my monthly costs?','What could fail under load?']:['How should I describe my project?','When should I choose Lambda over EC2?']).map(q=><button className="suggestion" key={q} onClick={()=>ask(q)}>{q}<ArrowUpRight/></button>)}
      {messages.map((m,i)=><div key={i} className={'bubble '+m.role}>{m.content.split(/\*\*([^*]+)\*\*/g).map((s,j)=>j%2?<strong key={j}>{s}</strong>:s)}</div>)}
      {pending&&<><div className="bubble user">{pending}</div><LoaderCircle className="spin"/></>}{error&&<p role="alert">{error}</p>}<div ref={end}/>
    </div>
    <form className="chatInput" onSubmit={e=>{e.preventDefault();ask(question)}}>
      <textarea aria-label="Ask about AWS" placeholder="Ask about AWS…" value={question} maxLength="1200" onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();ask(question)}}} onChange={e=>setQuestion(e.target.value)}/>
      <button className="primary icon" aria-label="Send question" disabled={!question.trim()||!!pending}><ArrowUp/></button>
    </form><small>Shared with {providerName(brief.provider)}. Keep credentials private.</small>
  </Dialog>
}
function Composer({brief,update,open,generate,error,clearError}){
  const input=useRef(),[offset,setOffset]=useState(0)
  const custom=brief.scale!==defaults.scale||brief.goal!==defaults.goal||!!brief.budget||brief.provider!==defaults.provider
  function example(text){
    update({...brief,description:text});clearError()
    input.current.focus()
  }
  return <main className="home">
    <Backdrop/>
    <section className="intro">
      <div className="eyebrow"><span/> <Cloud/> AI CLOUD ARCHITECT <span/></div>
      <h1>Design your <span>AWS architecture</span></h1>
      <p>Turn your project idea into a visual architecture, cost estimate, and deployment plan.</p>
    </section>
    <form className="composer" onSubmit={e=>{e.preventDefault();if(!isBrief(brief))input.current.focus();generate()}}>
      <textarea ref={input} aria-label="Describe your project" placeholder="Describe what you want to build…" maxLength={briefLimit} value={brief.description}
        onChange={e=>{update({...brief,description:e.target.value});clearError()}}
        onKeyDown={e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))e.currentTarget.form.requestSubmit()}}/>
      <div className="hint row spread"><span>{!brief.description?'Include your users, expected traffic, and key features.':'Shared with '+providerName(brief.provider)+'. Leave out passwords and API keys.'}</span>
        <span className="counter">{brief.description.length} / 3,000</span></div>
      <div className="toolbar row spread">
        <div className="row controls">
          <label className="control region"><Globe2/><span>{brief.region}</span><ChevronDown/>
            <select aria-label="AWS region" value={brief.region} onChange={e=>update({...brief,region:e.target.value})}>{regions.map(r=><option key={r}>{r}</option>)}</select>
          </label>
          <button type="button" className={'control '+(custom?'selected':'')} onClick={()=>open('preferences')}><SlidersHorizontal/>Preferences{custom&&<Check/>}</button>
        </div>
        <button className="primary generate"><Sparkles/>Generate architecture<ArrowRight/></button>
      </div>
    </form>
    {error&&<div role="alert" className="error"><TriangleAlert/>{error}</div>}
    <section className="examples">
      <div className="row spread"><h2>Start with an example</h2><button className="shuffle" onClick={()=>setOffset((offset+4)%templates.length)}><Shuffle/>Shuffle</button></div>
      <div className="exampleGrid">
        {templates.slice(offset,offset+4).map(([Icon,title,desc,text],i)=><button key={title} className={'example tint'+i} onClick={()=>example(text)}>
          <span className="row spread"><span className="badge"><Icon/></span><ArrowUpRight/></span>
          <strong>{title}</strong><span>{desc}</span>
        </button>)}
      </div>
    </section>
    <div className="credit"><Sparkles/>Powered by {providerName(brief.provider)}</div>
  </main>
}
function Loading({cancel}){
  const [step,set]=useState(0)
  useEffect(()=>{const id=setInterval(()=>set(i=>Math.min(3,i+1)),3400);return ()=>clearInterval(id)},[])
  return <main className="loading"><Backdrop/><img alt="" width="60" src="/logo.svg"/><h1>Designing your architecture</h1><p role="status"><LoaderCircle className="spin"/>{['Analyzing your requirements…','Mapping AWS services…','Estimating operating costs…','Preparing your deployment plan…'][step]}</p><button className="control" onClick={cancel}>Cancel</button></main>
}

function App(){
  const [available,setAvailable]=useState([])
  useEffect(()=>{
    fetch('/api/status').then(r=>r.json()).then(data=>{
      const ids=data.providers.filter(id=>Object.hasOwn(providerNames,id))
      setAvailable(ids)
      if(ids.length&&!ids.includes(defaults.provider))update(b=>b===initial?{...b,provider:ids[0]}:b)
    }).catch(()=>fail('Could not load the AI providers. Reload the page to try again.'))
  },[])
  const [mode,theme]=useState(()=>read('theme','dark')),[panel,open]=useState(''),[error,fail]=useState('')
  const [brief,update]=useState(initial),[report,show]=useState(null),[pending,wait]=useState(false)
  const [messages,setMessages]=useState([]),[stored,setStored]=useState(true)
  const [history,setHistory]=useState(()=>{const data=read('history',[]);return Array.isArray(data)?data.filter(h=>isPlan(h?.plan)&&isBrief(h?.brief)):[]})
  const abort=useRef()
  useEffect(()=>{document.documentElement.dataset.theme=mode;save('theme',mode)},[mode])
  function remember(data){setHistory(data);setStored(save('history',data))}
  function close(){open('')}
  function go(item,form=initial){
    const next=item?.brief||form
    const provider=next===initial?available[0]||defaults.provider:next.provider||defaults.provider
    close();show(item);update({...next,provider});fail('');setMessages([]);window.scrollTo(0,0)
  }
  async function generate(){
    if(!isBrief(brief)){fail('Describe your project in at least 6 characters.');return}
    const controller=new AbortController()
    abort.current=controller;wait(true);fail('');window.scrollTo(0,0)
    try{
      const plan=await api('plan',brief,controller.signal)
      if(!isPlan(plan))throw Error('Incomplete plan. Please try again.')
      const item={plan,brief,id:Date.now()}
      remember([item,...history].slice(0,15));go(item)
    }catch(err){if(err.name!=='AbortError')fail(err.message)}
    finally{wait(false)}
  }
  return <>
    <header><div className="bar row spread">
      <button className="brand" aria-label="Recavro home" disabled={pending} onClick={()=>{if(report)go(null)}}><img src="/logo.svg" alt=""/>Recavro</button>
      <nav className="row">
        <button className="historyButton" aria-label="History" disabled={pending} onClick={()=>open('history')}><History/><span>History</span></button>
        <button className="icon theme" aria-label={mode==='dark'?'Light theme':'Dark theme'} onClick={()=>theme(mode==='dark'?'light':'dark')}>{mode==='dark'?<Sun/>:<Moon/>}</button>
        <button className="ask" disabled={pending} onClick={()=>open('chat')}><Sparkles/>Ask AI</button>
      </nav>
    </div></header>
    {!stored&&<p role="alert" className="error">History can’t be saved in this browser. Export your plan to keep it.</p>}
    {pending?<Loading cancel={()=>abort.current.abort()}/>:report?<Report key={report.id} item={report} edit={()=>go(null,brief)} reset={()=>go(null)} ask={()=>open('chat')}/>:<Composer {...{brief,update,open,generate,error}} clearError={()=>fail('')}/>}
    {panel==='preferences'&&<Dialog name="preferences" title={<><SlidersHorizontal/>Preferences</>} close={close}><Preferences brief={brief} available={available} close={close} update={next=>{if(next.provider!==brief.provider)setMessages([]);update(next)}}/></Dialog>}
    {panel==='chat'&&<Chat {...{brief,report,messages,setMessages,close}}/>}
    {panel==='history'&&<Dialog name="drawer" title={<><History/>History</>} close={close}>
      <p>Your last 15 plans are saved only in this browser.</p>
      <div className="scroll">{!history.length?<div className="empty"><Clock3/><h3>No plans yet</h3><p>Generate a plan to see it here.</p></div>:history.map(h=>
        <div className="historyItem row" key={h.id}>
          <button onClick={()=>go(h)}><strong>{h.plan.title}</strong><small>{new Date(h.id).toLocaleDateString()} · {range(totals(h.plan))}/mo</small></button>
          <button className="icon" aria-label={'Delete '+h.plan.title} onClick={()=>remember(history.filter(item=>item.id!==h.id))}><Trash2/></button>
        </div>)}</div>
      <button className="primary" onClick={()=>go(null)}><Plus/>New project</button>
    </Dialog>}
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
