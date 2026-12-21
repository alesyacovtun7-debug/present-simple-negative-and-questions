const paperStyle="*{box-sizing:border-box}\r\nbody{margin:0;color:#17385a;font-family:ui-rounded,'Trebuchet MS',system-ui,sans-serif}\r\n.logo{font-weight:1000;letter-spacing:2px;background:#fff7d5;border:3px solid white;border-radius:12px;box-shadow:0 4px 0 #326c51;padding:8px 12px;color:#246747}\r\n.document{background:#e6f5fd;padding:2vw}\r\n.report{max-width:950px;margin:auto;background:white;border-radius:26px;overflow-wrap:anywhere;box-shadow:0 8px 30px #16578622}\r\n.report header{display:flex;align-items:center;gap:18px;padding:24px;background:#fff4d8}\r\n.report h1{font-size:clamp(16px,3vw,26px);margin:0}\r\n.paper{padding:clamp(15px,4vw,36px);line-height:1.45;text-align:left}\r\n.paper h2,.paper summary{margin:0 0 15px;font-size:clamp(18px,3vw,23px);font-weight:bold;break-after:avoid}\r\n.paper section,.paper details{margin-top:26px;padding-top:22px;border-top:2px solid #e1edf5}\r\n.facts{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}\r\n.facts div,.focuslist b{padding:13px;border-radius:13px;background:#eef7ff;font-size:14px}\r\n.facts strong{display:block;font-size:18px;margin-top:3px}\r\n.resultline{display:grid;grid-template-columns:minmax(160px,35%) 1fr 60px;align-items:center;gap:15px;margin-top:12px}\r\n.resultline:last-child{padding-top:10px;border-top:1px solid #bad0da}\r\n.resultline div{height:12px;background:#e2eef7;border-radius:10px}\r\n.resultline b{text-align:right}\r\n.resultline i{background:#328bcf;display:block;height:100%;border-radius:10px}\r\n.record{border:1px solid #cadaeb;border-radius:16px;margin:12px 0;padding:16px;display:flow-root;break-inside:avoid}\r\n.record h4{display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;margin:0 0 10px;color:#185589}\r\n.record p{margin:5px 0}\r\n.record img{width:26%;float:right;margin:4px 0 10px 12px;border-radius:9px}\r\n.raw{white-space:pre-wrap}\r\n.yes{color:#146748}\r\n.no{color:#ac3442}\r\n.pending{color:#864715;background:#fff4d8;padding:6px 10px;border-radius:6px;display:block}\r\n.focuslist{display:flex;gap:10px;flex-wrap:wrap}\r\n.paper summary{cursor:pointer;color:#1165a5}\r\n@media(max-width:680px){\r\n.facts{grid-template-columns:repeat(2,minmax(0,1fr))}\r\n.resultline{font-size:14px;gap:7px;grid-template-columns:minmax(115px,44%) 1fr 50px}\r\n.record{padding:12px}\r\n}\r\n@page{size:A4;margin:14mm}\r\n@media print{\r\nhtml body{background:white!important;padding:0!important;font-size:10pt;print-color-adjust:exact;-webkit-print-color-adjust:exact}\r\nbody::before,body::after,.top,.tools,.celebrate,dialog,.restart,.sparkles{display:none!important}\r\nbody .report{margin:0;max-width:none;box-shadow:none;border:0}\r\n.report header{padding:5px 0 15px;background:white}\r\n.report h1{font-size:16pt}\r\n.paper{padding:0}\r\n.paper section,.paper details{margin-top:15px;padding-top:10px}\r\n.paper h2,.paper summary{font-size:14pt;margin:6px 0}\r\n.paper .facts{grid-template-columns:repeat(4,1fr)}\r\n.facts div,.focuslist b{padding:7px;font-size:9pt}\r\n.facts strong{font-size:11pt}\r\n.resultline{margin:6px 0}\r\n.summary,.facts,.record,.resultline{break-inside:avoid}\r\n.record{padding:9px;margin:8px 0}\r\n.record p{margin:2px 0}\r\n.record img{width:33mm}\r\n.paper details::details-content{display:block;content-visibility:visible}\r\n.paper summary{list-style:none}\r\n}\r\n\r\n"
const worksheet='THE MAGIC S — THE DO & DOES ADVENTURE'
const logo='<div class="logo">GURU</div>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

function totals(){
 const rows=tasks.flat().map((q,i)=>({...q,raw:state.answers[i],ok:grade(q,state.answers[i]),n:i+1}))
 const score=rows.filter(q=>q.ok).length,sec=Math.floor(state.ms/1000)
 return {rows,score,percent:Math.round(100*score/45),duration:`${Math.floor(sec/60)} min ${sec%60} sec`,lines:route.map(m=>`${missions[m]}   ${rows.slice(starts[m],starts[m]+sizes[m]).filter(q=>q.ok).length} / ${sizes[m]}`)}
}
function results(){
 const {rows,score,percent,duration,lines}=totals()
 const record=q=>`<article class="record"><h4>${q.n}. ${q.prompt}</h4><p>Your answer: <span class="${q.ok?'yes':'no'}">${esc(q.raw)}</span></p>${q.ok?'':`<p>Correct answer: <b class="yes">${q.key}</b></p>`}</article>`
 return header('My Results')+`<div class="report">
 <section class="celebrate">${img('w5')}<div>GURU HOMEWORK MISSION<h1>THE MAGIC S MASTER</h1><p>${esc(state.name)}</p>${score} / 45 · ${percent}% · ${duration}</div></section>
 <div class="tools">${btn('save','Download Results','primary')}${btn('print','Print / PDF','soft')}${btn('reset','Try Again','link')}</div>
 <div class="paper"><h2>THE MAGIC S MASTER · ${esc(state.name)}</h2><b>Completed: 100% · Correct: ${score} / 45 (${percent}%) · ${duration}</b>
 <section><h2>My missions</h2>${lines.map(l=>`<p>${l}</p>`).join('')}</section>
 <section><h2>My mistakes</h2>${rows.filter(q=>!q.ok).map(record).join('')||'All answers are correct!'}</section>
 <details id="answers"><summary>All 45 answers</summary>${rows.map(record).join('')}</details></div></div>`
}
function download(){
 const d=new Date(state.end),date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 const filename='GURU_Magic_S_'+(state.name.replace(/[^\p{L}\p{N}_-]/gu,'_')||'Student')+'_'+date+'.html'
 const page=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${worksheet} · ${esc(state.name)}</title><style>${paperStyle}</style></head>
 <body class="document"><main class="report"><header>${logo}<h1>${worksheet}</h1></header>${document.querySelector('.paper').outerHTML}</main></body></html>`
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}))
 a.download=filename
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}


