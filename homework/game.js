const $=s=>document.querySelector(s),root=$('#root'),modal=$('#modal')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let state=null,view='home',lastTick=0,sound=true,ctx,busy=false,selected=false,drag=null,clickStop=0
const paths={
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 arrow:'M4 12h16m-7-7 7 7-7 7',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
 flag:'M5 21V4q4-3 8-1t7 0v11q-3 2-7 0t-8 1',
 map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15m6-12v15',
 save:'M12 3v12m-5-5 5 5 5-5 M4 15v6h16v-6',
 camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 back:'M20 12H4m7-7-7 7 7 7',close:'M5 5l14 14m0-14L5 19'
}
const icon=k=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
const img=(id,alt='',cls='')=>`<img class="${cls}" src="${images[id]}" alt="${alt}" draggable="false">`
const btn=(a,t,c='',extra='')=>`<button type="button" class="${c}" data-act="${a}" ${extra}>${t}</button>`
const count=()=>state?.answers.length||0
const level=()=>route.findLast(m=>count()>=starts[m])
const index=()=>count()-starts[level()]
const blank=x=>!x?.trim()
const draft=()=>state.draft
function tick(){
 if(!state||state.end)return
 const now=Date.now()
 if(lastTick)state.ms+=Math.max(0,now-lastTick)
 lastTick=document.hidden||view==='home'?0:now
}
function save(){tick()}
document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('paused',document.hidden);save()})
function tone(notes=[480]){
 if(!sound)return
 try{
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 notes.forEach((f,i)=>{
 const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+i*.1
 osc.frequency.value=f;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.055,t+.016);gain.gain.exponentialRampToValueAtTime(.0001,t+.22)
 osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+.23)
 })
 }catch{}
}
function header(title,m){
 return `<header class="top">${logo}<div class="topname">${m==null?'':'<small>Mission '+numberOf(m)+' of 6</small>'}${title}</div>
 <div class="progress"><b>Completed: ${count()} / 45</b><div><i style="width:${100*count()/45}%"></i></div></div>
 ${['task','complete','example'].includes(view)?btn('map',icon('map')+'<span>Map</span>','round','aria-label="Mission map"'):''}
 ${btn('sound',icon(sound?'sound':'mute')+'<span>Sound '+(sound?'On':'Off')+'</span>','round','aria-label="Sound '+(sound?'On':'Off')+'"')}</header>`
}
function mapView(){
 const current=level(),saved=!!state,home=view==='home'
 const points=[[20,36],[50,26],[81,71],[50,90],[20,70],[80,37]]
 const pins=route.map(n=>{
 const name=places[n]
 const done=count()>=starts[n]+sizes[n],open=saved&&n===current&&!done
 return btn('pin'+n,`<b>${numberOf(n)}</b><span>${name}</span>${done?icon('flag'):open||(!saved&&!n)?'':icon('lock')}`,
 'pin '+(done?'done':open||(!saved&&!n)?'active':''),`style="left:${points[n][0]}%;top:${points[n][1]}%" aria-label="${name}${done?', completed':open?'':', locked'}"`)
 }).join('')
 return header(home?'Homework Mission':'Mission Map',saved&&!state.end?current:null)+
 `<section class="landing"><div class="intro">
 ${img('title','THE MAGIC S','title')}
 ${!saved?`<p><strong>The Do &amp; Does Adventure</strong><br>Help the monsters fix the robot!</p>
 <form id="signup" novalidate><label for="name">Your name:</label><div class="namefield">${icon('user')}<input id="name" maxlength="32" autocomplete="off" placeholder="First name" required aria-describedby="hint"></div><small id="hint" role="status"></small>
 <button class="primary" type="submit">START MISSION ${icon('arrow')}</button></form>`:
 `<p>${home?'Welcome back':'Your mission'}, ${esc(state.name)}!</p>
 <strong>${state.end?'My Results':missions[current]}</strong>
 ${btn('resume',(state.end?'MY RESULTS':'CONTINUE MISSION')+icon('arrow'),'primary')}
 ${btn('reset','START AGAIN','link')}`}
 </div><div class="island">${img('map','Mission map')}${pins}</div></section>`
}
function field(key,val='',label='Your sentence'){
 return `<input data-field="${key}" aria-label="${label}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="200" value="${esc(val)}">`
}
function scene(id,inner,cls=''){
 return `<div class="scene ${cls}">${img(id,'','backdrop')}${inner}</div>`
}

function ready(){
 const d=draft()
 return task().words?d.words?.length===task().words.length:!!d.choice||!blank(d.text)
}
function next(){
 return btn('next',(task().reply?'Ask':count()===44?'Finish':'Next')+icon('arrow'),'primary',ready()?'':'disabled')
}
function puzzleTray(){
 const q=task(),words=draft().words||[],bank=state.banks[count()]
 const tile=w=>btn('word',w,'tile',`data-word="${w}"`)
 return `<div class="tray" data-zone="tray">${words.map(tile).join('')}${'<i></i>'.repeat(q.words.length-words.length)}<b>${q.key.at(-1)}</b></div>
 <div class="bank" data-zone="bank">${bank.filter(w=>!words.includes(w)).map(tile).join('')}</div>
 <div class="actions">${btn('clear','Clear','soft',words.length?'':'disabled')}${next()}</div>`
}
const portrait=(id,yes,label='')=>`<div class="snap">${img(id,label)}<b class="${yes?'green':'red'}">${yes?'✓':'✗'}</b></div>`
const secretFace=()=>`<div class="mystery">${img('a3')}<b>?</b></div>`
function guide(){
 const m=level()
 const verb=view==='example'?['','like','eat','like','swim','run'][m]:task().verb||(m===4?['like','play','play','play','like','drink','play'][index()]:'play')
 const ending=/(ch|o)$/.test(verb)?'es':'s'
 return `<div id="guide">${img('a1','Does')}<span>${verb}<b>${ending}</b></span></div>`
}
function snatch(target,source){
 if(!target||!$('#guide')||reduced.matches)return
 const origin=source||$('#guide b'),face=$('#guide img')
 const center=e=>{let b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height*.56]}
 const [x,y]=center(origin),[u,v]=center(face),[a,b]=center(target)
 const letter=document.createElement('span')
 letter.className='magic';letter.textContent='S'
 Object.assign(letter.style,{left:x+'px',top:y+'px'})
 document.body.append(letter)
 origin.animate([{opacity:0},{opacity:0,offset:.94},{opacity:1}],{duration:1650})
 if(view==='example'||target.closest('.tray')){
 const helper=face.cloneNode(true)
 helper.className='helperFlight'
 Object.assign(helper.style,{left:u+'px',top:v+'px'})
 document.body.append(helper)
 helper.animate([{transform:'translate(-50%,-50%)'},{transform:`translate(calc(-50% + ${a-u}px),calc(-50% + ${b-v-43}px))`,offset:.78},{opacity:0,transform:`translate(calc(-50% + ${a-u}px),calc(-50% + ${b-v-43}px))`}],{duration:850,delay:480,easing:'ease-in-out',fill:'backwards'}).onfinish=()=>helper.remove()
 }
 letter.animate([{transform:'translate(-50%,-50%) scale(.6)'},{transform:`translate(calc(-50% + ${u-x}px),calc(-50% + ${v-y}px)) scale(1.3)`,offset:.52},{transform:`translate(calc(-50% + ${a-x}px),calc(-50% + ${b-y}px)) scale(.35)`,opacity:.1}],{duration:1050,easing:'ease-in-out'}).onfinish=()=>letter.remove()
 face.animate([{filter:'none'},{filter:'drop-shadow(0 0 12px gold)'},{filter:'none'}],1000)
}
function play(){
 const m=level(),i=index(),q=task(),d=draft()
 let art,controls,title
 if(!m){
 title='Tap a card, then a monster. Or drag it!'
 art=`<div class="pair">${cats.map((c,j)=>btn('feed'+j,img('a'+j,c)+`<span>${c}</span>`,'monster '+(d.choice===c?'chosen':''))).join('')}</div>`
 controls=`<div class="feedbox">${btn('card',q.prompt,'card '+(selected?'selected':''))}<div class="decision">${d.choice||'Choose a monster'}</div></div>${next()}`
 }else if(q.words){
 title=q.reply?'Ask the secret friend.':m===1?'Make it negative.':'Make a question.'
 art=scene(rooms[m],q.reply?secretFace()+`<div id="speech">Hello!</div>`:`<div class="factoryLine">${q.prompt.replace(q.third+' ',q.verb+'<em>'+q.third?.slice(q.verb.length)+'</em> ')}</div>`)
 controls=`${q.reply?`<div class="bubble">${q.prompt}.</div>`:''}<small>Tap or drag the words. Tap again to remove.</small><div id="puzzle">${puzzleTray()}</div>`
 }else if(m===4){
 title='Look and choose the short answer.'
 art=scene('w4',portrait(q.pic,q.yes))
 controls=`<div class="bubble">${q.prompt}</div><div class="options">${state.banks[count()].map(w=>btn('choose',w,'option '+(d.choice===w?'chosen':''),`data-word="${w}"`)).join('')}</div>${next()}`
 }else{
 title=m===2?'Look at ✗. Write a negative sentence.':'Fix the robot’s sentence.'
 art=m===2?scene('w3',`<div class="photos">${portrait('a'+(4+2*i),true)}${portrait('a'+(5+2*i),false)}</div>`):scene('w2',robot(i))
 controls=`<div class="bubble">${m===2?q.who+' · '+q.verb:q.prompt}</div>${field('text',d.text)}${next()}`
 }
 return header(missions[m],m)+`<section class="level m${m}"><div class="playarea"><div class="art">${art}${m?guide():''}</div><div class="controls">
 <div class="eyebrow">${places[m]} · ${i+1} / ${sizes[m]}</div><h2>${title}</h2>${controls}</div></div>
 <div class="helpers">${btn('example','Show example','link')}${i?btn('history'+m,'Previous answers','link'):''}</div></section>`
}
function example(){
 const m=level()
 const rules=[
 ['I / You / We / They → DO<br>He / She / It → DOES','Один человек или предмет — как he, she, it. Несколько — как they.','Lily and Tim → They','Lily and Tim → DO'],
 ["I / You / We / They + don't + verb<br>He / She / It + doesn't + verb","После doesn’t глагол без -s. DOES забирает S!","I like pizza. → I don't like pizza.<br>She like<em>s</em> pizza.","She <strong>doesn't</strong> like pizza."],
 ['Look at ✗. Use the verb.','Напиши, чего герой не делает. После don’t и doesn’t глагол без -s.','Leo · eat · ✗ pizza',"Leo <strong>doesn't</strong> eat pizza."],
 ['Do + I / you / we / they + verb?<br>Does + he / she / it + verb?','Do или Does ставим в начало. После Does глагол без -s.','You like pizza. → Do you like pizza?<br>He like<em>s</em> pizza.' ,'<strong>Does</strong> he like pizza?'],
 ['Ask a question. Then give short answers.','В коротком ответе повтори do или does. Для «нет» добавь not.','Do you like music? → Yes, I do.<br>Does Leo swim? ✗',"No, he <strong>doesn't</strong>."],
 ['Fix one mistake.','В утверждении с he, she, it добавь -s. В вопросе и отрицании S забирает DOES.','She runs. → Does she run?<br>He doesn’t run<em>s</em>.','He <strong>doesn’t</strong> run.']
 ][m]
 const art=m===0?`<div class="pair demoPair">${cats.map((c,j)=>`<div>${img('a'+j)}<b>${c}</b>${(j?['He','She','It']:['I','You','We','They']).join('<br>')}</div>`).join('')}</div>`:scene(rooms[m],m===5?robot(3):m===4?secretFace():m===2?portrait('p7',false):`<div class="factoryLine">${img('a'+(m===1?1:0))}${m===1?"DOESN'T":"DO / DOES"}</div>`)
 return header(missions[m],m)+`<section class="level demo"><div class="playarea"><div class="art">${art}${m?guide():''}</div><div class="controls">
 <span class="demoTitle">Watch first</span><h2>${rules[0]}</h2><div class="ru" lang="ru">${rules[1]}</div>
 <div class="sample">${rules[2]}</div><div class="demoResult">${rules[3]}</div>
 <div class="actions">${btn('replay','↻ Replay','soft')}${btn('begin','Your turn '+icon('arrow'),'primary')}</div></div></div></section>`
}
function complete(){
 const m=state.end?5:level()-1
 return header(missions[m],m)+`<section class="level"><div class="playarea">${scene(rooms[m],m===5?robot(8):m===4?img('a3','Pip','reveal'):'')}
 <div class="controls"><div class="eyebrow">${sizes[m]} / ${sizes[m]}</div><h1>${m===4?'Meet Pip, the detective!':m===5?'The robot is alive!':'Mission complete!'}</h1>
 <p>${m===5?'You are a Magic S Master!':'Next stop · '+missions[m+1]}</p>${btn('continue',(m===5?'My results':'Continue')+icon('arrow'),'primary')}</div></div></section>`
}
function answer(){
 const d=draft()
 return task().words?d.words.join(' ')+task().key.at(-1):d.choice||d.text
}
async function commit(){
 if(view!=='task'||!ready()||busy)return
 busy=true
 const m=level(),value=answer()
 if(m===0){
 fly($('.card'),$('.monster.chosen'),.05)
 $('.card').style.visibility='hidden'
 await pause(450)
 }
 if(task().reply){
 $('#speech').textContent=task().reply
 $('#speech').classList.add('talk')
 tone([392,523]);await new Promise(r=>setTimeout(r,1750))
 }
 state.answers.push(value);state.draft={}
 if(count()===45){tick();state.end=Date.now();lastTick=0}
 const done=state.end||level()!==m
 if(done)tone([523,659,784])
 switchTo(done?'complete':'task')
}
function render(scroll=true){
 document.body.dataset.view=view
 root.innerHTML=({home:mapView,map:mapView,task:play,example,complete,results})[view]()
 if(scroll)window.scrollTo(0,0)
 if(view==='complete'||view==='results')confetti()
 if(view==='example'){
 const target=$('.demoResult strong')
 if(target)setTimeout(()=>{if(target.isConnected)snatch(target,$('.sample em'))},550)
 }
 if(view==='task'&&level()>=4&&/\bdoes/i.test(task().prompt))snatch($('.bubble'))
 if(view==='example'&&!level()){
 const snack=$('.sample')
 setTimeout(()=>{if(snack.isConnected)fly(snack,$('.demoPair img'),.2)},480)
 }
}
function switchTo(target){
 document.querySelectorAll('.magic,.helperFlight').forEach(e=>e.remove())
 view=target==='task'&&!state.examples.includes(level())?'example':target;selected=false;busy=false
 if(state&&view!=='home')state.status=view
 save();render()
}
function confetti(){
 if(reduced.matches)return
 const div=document.createElement('div')
 div.className='sparkles'
 div.innerHTML=Array.from({length:42},(_,n)=>`<i style="left:${Math.random()*100}%;background:${['#ffd055','#ff9186','#73d0eb','#a686fa'][n%4]};animation-delay:${Math.random()*.6}s"></i>`).join('')
 root.append(div);setTimeout(()=>div.remove(),3000)
}
function popup(body){
 modal.innerHTML=btn('close',icon('close'),'close','aria-label="Close"')+body
 modal.showModal();modal.scrollTop=0
}
function historyOf(m){
 const rows=state.answers.slice(starts[m],starts[m]+sizes[m])
 popup(`<h2>${missions[m]}</h2><p>Your answers · Read only</p>`+rows.map((raw,i)=>{
 const q=task(m,i)
 return `<div class="past"><b>${i+1}. ${q.prompt}</b><div class="raw">${esc(raw)}</div></div>`
 }).join(''))
}
function pause(ms){return new Promise(r=>setTimeout(r,reduced.matches?0:ms))}
function fly(el,target,scale=.12,x=.5,y=.5,duration=420){
 if(reduced.matches)return
 const a=el.getBoundingClientRect(),b=target.getBoundingClientRect()
 const ghost=el.cloneNode(true)
 ghost.classList.add('flying')
 Object.assign(ghost.style,{width:a.width+'px',height:a.height+'px',top:a.top+'px',left:a.left+'px'})
 document.body.append(ghost)
 const dx=b.left+b.width*x-a.left-a.width/2,dy=b.top+b.height*y-a.top-a.height/2
 ghost.animate([{transform:'none'},{transform:`translate(${dx}px,${dy}px) scale(${scale})`}],{duration,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>ghost.remove()
}
function puzzleMove(w,toTray,position){
 const a=draft().words||[],max=task().words.length
 if(toTray&&!a.includes(w)&&a.length>=max)return
 const old=a.indexOf(w)
 if(old!==-1)a.splice(old,1)
 if(toTray)a.splice(position==null?a.length:position-(old>=0&&old<position?1:0),0,w)
 draft().words=a;save();$('#puzzle').innerHTML=puzzleTray()
 if(toTray&&/^does/i.test(w))snatch([...document.querySelectorAll('.tray .tile')].find(t=>t.textContent===w),$('.factoryLine em'))
}
function feed(j){
 
 draft().choice=cats[j];selected=false;save();render(false)
}
function onAction(a,el){
 if(busy)return
 if(a==='sound'){
 sound=!sound
 el.innerHTML=icon(sound?'sound':'mute')+'<span>Sound '+(sound?'On':'Off')+'</span>'
 el.setAttribute('aria-label','Sound '+(sound?'On':'Off'));tone();return
 }
 tone()
 if(a==='close')return modal.close()
 if(a==='reset')return popup('<h2>Start a new mission?</h2><p>Your current progress will be deleted.</p><div class="actions">'+btn('close','Cancel','soft')+btn('erase','Start again','primary')+'</div>')
 if(a==='erase'){
 modal.close();state=null;lastTick=0;
 switchTo('home');return
 }
 if(a.startsWith('pin')){
 const n=+a.slice(3)
 if(!state){$('#name').focus();return}
 if(count()>=starts[n]+sizes[n])return historyOf(n)
 if(n===level())return switchTo('task')
 return popup('<h2>'+places[n]+'</h2><p>Complete Mission '+(numberOf(n)-1)+' to open this location.</p>'+btn('close','Back to map','soft'))
 }
 if(a==='resume')return switchTo(state.end?'results':'task')
 if(a==='example'||a==='replay')return switchTo('example')
 if(a==='begin'){
 if(!state.examples.includes(level()))state.examples.push(level())
 return switchTo('task')
 }
 if(a==='map')return switchTo(state.end?'results':'map')
 if(a==='continue')return switchTo(state.end?'results':'map')
 if(a.startsWith('history'))return historyOf(+a.at(-1))

 if(a==='save')return download()
 if(a==='print')return window.print()
 if(view!=='task')return
 const d=draft()
 if(a==='next')return commit()
 if(a==='card'){selected=true;el.classList.add('selected');el.setAttribute('aria-pressed','true');$('.decision').textContent='Choose a monster';return}
 if(a.startsWith('feed'))return feed(+a.at(-1))

 if(a==='choose'){
 d.choice=el.dataset.word;render(false)
 if(/does/i.test(d.choice))snatch($('.chosen'))
 return
 }
 if(a==='word')return puzzleMove(el.dataset.word,!!el.closest('.bank'))
 if(a==='clear'){d.words=[];save();$('#puzzle').innerHTML=puzzleTray();return}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]')
 if(el&&!(e.detail&&performance.now()<clickStop))onAction(el.dataset.act,el)
})
root.addEventListener('submit',e=>{
 e.preventDefault()
 if(state)return
 if(blank($('#name').value)){$('#hint').textContent='Enter your first name.';$('#name').focus();return}
 state=attempt($('#name').value.trim());;tone([440,660]);switchTo('task')
})
root.addEventListener('input',e=>{
 if(e.target.id==='name'){$('#hint').textContent='';return}
 const k=e.target.dataset.field
 if(k==null||view!=='task')return
 if(/\bdoes(?:n['’]t)?$/i.test(e.target.value))snatch(e.target)
 draft()[k]=e.target.value;save()
 $('[data-act="next"],[data-act="finish"]').disabled=!ready()
})
root.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.card,.tile')
 if(!el||busy||!e.isPrimary||e.button!==0)return
 el.setPointerCapture(e.pointerId)
 drag={el,x:e.clientX,y:e.clientY,id:e.pointerId}
})
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const {x,y,el}=drag
 if(!drag.copy&&Math.hypot(x-e.clientX,y-e.clientY)<7)return
 if(!drag.copy){
 drag.copy=el.cloneNode(true);drag.copy.classList.add('flying')
 document.body.append(drag.copy);el.classList.add('moving')
 }
 const copy=drag.copy
 copy.style.left=e.clientX-copy.offsetWidth/2+'px';copy.style.top=e.clientY-copy.offsetHeight/2+'px'
})
function drop(e){
 if(!drag||drag.id!==e.pointerId)return
 const {copy,el}=drag;drag=null
 if(!copy)return
 el.classList.remove('moving');copy.remove();clickStop=performance.now()+120
 if(e.type==='pointercancel')return
 const target=document.elementFromPoint(e.clientX,e.clientY)
 if(!target)return
 const monster=target.closest('.monster'),zone=target.closest('[data-zone]')
 if(el.matches('.card')&&monster){selected=true;feed(+monster.dataset.act.at(-1));tone()}
 if(el.matches('.tile')&&zone){
 let pos
 const tile=target.closest('.tile')
 if(tile){const b=tile.getBoundingClientRect();pos=[...zone.children].indexOf(tile)+(e.clientX>b.left+b.width/2?1:0)}
 puzzleMove(el.dataset.word,zone.dataset.zone==='tray',pos);tone()
 }
}
document.addEventListener('pointerup',drop)
document.addEventListener('pointercancel',drop)
let wasOpen=false
addEventListener('beforeprint',()=>{const a=$('#answers');if(a){wasOpen=a.open;a.open=true}})
addEventListener('afterprint',()=>{if($('#answers'))$('#answers').open=wasOpen})
render()





