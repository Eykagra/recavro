import React from 'react'

function Slab({y,top}){
  return <g transform={'translate(0 '+y+')'}>
    <path d="M-65 0v17q0 3 4 5l56 29q5 3 10 0l56-29q4-2 4-5V0" fill="url(#case)" stroke="#468bff" strokeWidth=".85"/>
    <path d="M0 34v18" stroke="#53baff"/>
    <path d="M-61 -4L-6 -33Q0 -36 6 -33L61 -4Q69 0 61 4L6 33Q0 36 -6 33L-61 4Q-69 0 -61 -4Z" fill="url(#top)" stroke="#76caff" strokeWidth="1.1"/>
    <path d="M-52 0 0 -27 52 0 0 27Z" fill={top?'url(#chip)':'#1993ff'} stroke="#508eff"/>
    <path d="M-60 9l54 28q6 3 12 0l54-28" fill="none" stroke="#51deff" opacity=".55" filter="url(#glow)"/>
    {[-53,-46,-39].map(x=><circle key={x} cx={x} cy={44+x*.52} r="1.65" fill="#80ffff"/>)}
    {Array.from({length:8},(_,i)=><path key={i} d={'M'+(16+i*5)+' '+(33-i*2.6)+'v7'} stroke="#327ce5" strokeWidth="2"/>)}
  </g>
}
function Disk({y,top}){
  return <g transform={'translate(0 '+y+')'}>
    <ellipse rx="48" ry="22" fill="#14b7ff" stroke="#5cffff" strokeWidth="2"/>
    <path d="M-53 0v23a53 23 0 0 0 106 0V0" fill="url(#drum)" stroke="#459bff"/>
    <ellipse rx="53" ry="23" fill="url(#top)" stroke="#67dfff" strokeWidth="1.2"/>
    <ellipse rx="46" ry="18" fill={top?'url(#chip)':'#19abff'} stroke="#529aff"/>
    <path d="M-50 10a51 24 0 0 0 100 0" stroke="#62e4ff" fill="none" filter="url(#glow)"/>
    <circle cx="-30" cy="29" r="1.85" fill="#80ffff"/>
    <path d="m-23 31 7 1.5" stroke="#80ffff" strokeWidth="2" strokeLinecap="round"/>
  </g>
}
const traces=[
'M-50 30 75 95 75 146 180 201 330 123 376 123 555 30',
'M-80 75 50 143 50 195 150 247 215 247 327 305 327 388 540 498',
'M-40 310 120 227 120 171 225 116 225 87 368 13',
'M-45 490 107 411 107 353 232 288 285 288 420 218',
'M-40 565 168 457 168 377 366 274 469 274',
'M-40 660 204 533 204 476 450 348',
'M-40 189 72 247 72 283 246 373 246 441 424 534',
'M-40 400 95 330 95 301 180 257 223 257 359 186 395 186 544 109'
]
function Network({right}){
  return <svg aria-hidden="true" className={'network '+(right?'right':'left')} viewBox="0 0 540 740" fill="none">
    <rect width="540" height="740" fill="url(#grid)"/>
    <g stroke="#2a7bec" strokeWidth="1">
      {traces.map((d,i)=><g key={i}>
        <path d={d} opacity={i%2?'.47':'.34'} strokeDasharray={i%3?'':'4 5'}/>
        <path className="pulse" d={d} stroke={i%2?'#5ffaff':'#519aff'} strokeDasharray="35 800" style={{animationDelay:-i*1.6+'s'}}/>
      </g>)}
    </g>
    {[[75,95],[225,116],[107,353],[168,457],[95,301],[204,533],[330,123],[232,288],[50,195],[359,186]].map(([x,y],i)=>
      <g key={x} transform={'translate('+x+' '+y+')'}><circle r="10" fill="#1a7aff" opacity=".48" filter="url(#glow)"/><path d="M-6 0 0-3 6 0 0 3Z" fill={i%2?'#357eff':'#63deff'} stroke="#69abff"/></g>)}
    <g transform={right?'translate(152 178)':'translate(152 158)'}>
      <ellipse cy="61" rx="118" ry="92" fill="url(#aura)"/>
      <path d="M-93 81 0 33 93 81 0 129Z" fill="#0d2758" fillOpacity=".6" stroke="#256ee6" strokeDasharray="4 4"/>
      <path d="M-83 81 0 38 83 81 0 124Z" fill="#103988" stroke="#428fff"/>
      <path d="M-68 79 0 44 68 79 0 114Z" fill="#147cff" filter="url(#glow)"/>
      <g className="hovering">{[2,1,0].map(i=>right?<Disk key={i} y={28*i} top={!i}/>:<Slab key={i} y={25*i} top={!i}/>)}</g>
    </g>
    <g transform={right?'translate(135 390)':'translate(178 418)'}>
      <path d="M-42 21 0 0 42 21 0 43Z" stroke="#348cff" strokeDasharray="3 3"/>
      <path d="M-24-14 0-26 24-14 0-2Z" fill="url(#top)" stroke="#6ccfff"/>
      <path d="M-24-14 0-2 24-14V14L0 26-24 14Z" fill="url(#case)" stroke="#398eff"/>
      <path d="M0-2V26" stroke="#61cdff"/>
    </g>
  </svg>
}
export function Backdrop(){
  return <div className="backdrop" aria-hidden="true">
    <svg className="defs" width="0" height="0"><defs>
      <pattern id="grid" width="100" height="52" patternUnits="userSpaceOnUse"><path d="M0 0 100 52 M0 52 100 0" stroke="#4384e3" strokeOpacity=".17" strokeWidth=".8" fill="none"/></pattern>
      <linearGradient id="case"><stop stopColor="#10285f"/><stop offset=".48" stopColor="#1451b4"/><stop offset=".51" stopColor="#10347e"/><stop offset="1" stopColor="#091a3f"/></linearGradient>
      <linearGradient id="top" x2="1" y2=".55"><stop stopColor="#2754b9"/><stop offset=".68" stopColor="#2477ea"/><stop offset="1" stopColor="#38b0ff"/></linearGradient>
      <linearGradient id="chip" x2=".75" y2="1"><stop stopColor="#0b2a72"/><stop offset="1" stopColor="#278aff"/></linearGradient>
      <linearGradient id="drum"><stop stopColor="#143a96"/><stop offset=".18" stopColor="#1d60d2"/><stop offset=".42" stopColor="#113680"/><stop offset=".78" stopColor="#071e52"/><stop offset="1" stopColor="#164baa"/></linearGradient>
      <radialGradient id="aura"><stop stopColor="#027bff"/><stop offset="1" stopColor="#1848fb" stopOpacity="0"/></radialGradient>
      <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="4"/></filter>
    </defs></svg>
    <Network/><Network right/>
  </div>
}
