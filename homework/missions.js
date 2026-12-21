
const images=new Proxy({},{get:(_,id)=>`assets/images/${id}.webp`})
const missions=['Do & Does Valley','Negative Factory','Monster Photo Studio','Question Factory','Secret Character House','The Final Boss']
const places=['Do & Does Valley','Negative Factory','Photo Studio','Question Factory','Secret House','Boss Lab']
const route=[0,1,2,3,4,5],numberOf=m=>m+1,cats=['DO','DOES']
const rooms=['a2','w1','w3','x0','w4','w2']
const shuffle=a=>{
 for(let j=a.length-1;j>0;j--){
 const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]
 }
 return a
}
function build(subject,verb,object,singular,question=false){
 const aux=singular?'Does':'Do',third=verb+(/(ch|o)$/.test(verb)?'es':'s')
 const words=question?[aux,subject,verb,object]:[subject,singular?"doesn't":"don't",verb,object]
 const key=words.join(' ')+(question?'?':'.')
 const line=[subject,singular?third:verb,object].join(' ')+'.'
 return {prompt:line[0].toUpperCase()+line.slice(1),key,words,verb,third,extra:[...(question?[]:[singular?"don't":"doesn't"]),...(singular||!question?[third]:[])]}
}
const tasks=[
 ['I','My sister','They','Tom and Ben','My dog','We'].map((prompt,i)=>({prompt,key:cats[+(i===1||i===4)]})),
 [['I','play','football'],['She','like','bananas',1],['They','watch','TV'],['Tom','go','to school by bus',1],['We','eat','fish'],['My cat','sleep','on my bed',1],['He','watch','cartoons',1],['My parents','work','on Sundays']].map(a=>build(...a)),
 [['Emma','play','football','She'],['Max','eat','bananas','He'],['Two monsters','drink','coffee','They'],['A cat','like','carrots','It'],['Ben','watch','TV','He'],['Anna and Kate','sing','','They']].map(([who,verb,obj,pron],i)=>{
 const tail=` ${pron==='They'?"don't":"doesn't"} ${verb}${obj?' '+obj:''}.`
 return {prompt:who+' · '+verb+' · ✗ '+(obj||'sing'),who,verb,key:who+tail,alts:[pron+tail,...(i===2?['The monsters'+tail,'The two monsters'+tail]:i===3?['The cat'+tail]:i===5?['Kate and Anna'+tail]:[])]}
 }),
 [['you','play','computer games'],['she','like','chocolate',1],['they','go','to school'],['Tom','play','tennis',1],['your parents','work','on Saturdays'],['your dog','sleep','in your room',1],['we','have','English on Monday'],['Anna','read','books',1],['he','watch','cartoons',1],['your friends','speak','English']].map(([s,v,o,n])=>build(s,v,o,n,true)),
 ...[[
 ...['like pizza','play football'].map((v,i)=>({prompt:'Ask about '+(i?'football':'pizza'),key:`Do you ${v}?`,words:['Do','you',...v.split(' ')],extra:['Does'],reply:i?"No, I don't.":'Yes, I do.',pic:i?'p8':'p7'})),
 ...[['Does Tom play football?','he',true,'p8'],['Does Emma play football?','she',false,'a5'],['Does the cat like fish?','it',true,'a10'],['Do the monsters drink coffee?','they',false,'a9'],['Do you play tennis?','I',true,'a4']].map(([question,p,yes,pic])=>{
 const choices=['do','does'].flatMap(a=>[`Yes, ${p} ${a}.`,`No, ${p} ${a}n't.`])
 return {prompt:(p==='I'?'You are Emma. ':'')+question,yes,pic,key:choices[(p==='I'||p==='they'?0:2)+Number(!yes)],extra:choices}
 })
 ]],
 [["She don't like milk.","She doesn't like milk."],['Does he plays football?','Does he play football?'],["They doesn't watch TV.","They don't watch TV."],['Do she speak English?','Does she speak English?'],["My dog doesn't likes cats.","My dog doesn't like cats."],['Does your mum works on Sundays?','Does your mum work on Sundays?'],['He play computer games every day.','He plays computer games every day.'],['Do your friends likes pizza?','Do your friends like pizza?']].map(([prompt,key])=>({prompt,key}))
]
const sizes=tasks.map(a=>a.length),starts=route.map(m=>sizes.slice(0,m).reduce((a,b)=>a+b,0))
const task=(m=level(),i=index())=>tasks[m][i]
function attempt(name){
 return {name,answers:[],draft:{},examples:[],ms:0,banks:tasks.flat().map(q=>shuffle([...(q.words||[]),...(q.extra||[])]))}
}
function normal(s){
 return s.toLowerCase().replace(/[’‘ʼ`´＇]/g,"'").replace(/\s*'\s*/g,"'").replace(/\s+/g,' ').trim().replace(/[.?!]+$/,'').trim().replace(/, */g,' ').replace(/\b(do|does)n't\b/g,'$1 not')
}
function grade(q,raw){return [q.key,...(q.alts||[])].some(a=>normal(a)===normal(raw))}

