function robot(count){
 const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${c})"/>`
 const ball=(x,y,r,c='aqua')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${c})"/>`
 const limb=(x,leg)=>leg?rect(x-9,167,18,38,7,'dark')+rect(x-13,182,26,22,6,'metal')+rect(x-19,197,38,19,9,'mint'):
 ball(x,123,14,'steel')+rect(x-7,124,14,39,6,'dark')+rect(x-11,134,22,21,6,'metal')+ball(x,164,15)
 const parts=[
 ['Head','40 25 120 84',rect(44,55,112,28,12,'metal')+rect(51,31,98,72,22,'mint')+rect(58,38,84,55,17,'metal')+rect(62,41,76,48,15,'screen')+`<g stroke="#ffdf6e" stroke-width="5" stroke-linecap="round" fill="none"><path d="M75 64q6-15 12 0m26 0q6-15 12 0"/><path d="M92 73q8 8 16 0" stroke-width="3"/></g>`],
 ['Body','51 90 98 99',rect(87,96,26,20,6,'dark')+rect(60,106,80,74,16,'mint')+rect(68,114,64,55,9,'metal')+ball(78,123,4,'gold')+ball(89,123,4,'steel')],
 ['Left arm','22 103 51 82',limb(47)],['Right arm','127 103 51 82',limb(153)],
 ['Left leg','54 163 47 57',limb(78,true)],['Right leg','99 163 47 57',limb(122,true)],
 ['Battery','73 122 54 49',rect(80,131,40,30,6,'screen')+[0,1,2].map(n=>rect(85+11*n,136,8,20,2,'amber')).join('')],
 ['Antenna','76 0 48 36',rect(97,10,6,23,3,'metal')+ball(100,12,10,'gold')]
 ]
 const gradients=Object.entries({mint:['#f5fff6','#80ded2','#308e89','#154a58'],metal:['#fffef1','#d4e4e6','#8c9ca2','#536472'],dark:['#6d8b8e','#273d4c','#0c1820'],screen:['#0c1820','#122638','#344b55'],amber:['#fff48c','#ffbe22','#f28804'],aqua:['white','#91eee3','#3aa7a0','#174154'],gold:['white','#ffcc44','#ff8212','#993901'],steel:['white','#bacbcb','#425767']}).map(([id,colors])=>{
 const radial=['aqua','gold','steel'].includes(id),tag=radial?'radialGradient':'linearGradient'
 return `<${tag} id="${id}" ${radial?'cx=".32" cy=".2" r=".8"':'x2=".35" y2="1"'}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</${tag}>`
 }).join('')
 return `<svg class="bot ${count===8?'dance':''}" viewBox="0 0 200 225" aria-label="Robot, ${count} of 8 parts"><defs>${gradients}</defs>${[4,5,2,3,1,6,7,0].map(n=>`<g class="part p${n} ${n>=count?'ghost':n===count-1?'built':''}">${parts[n][2]}</g>`).join('')}</svg>
 ${count<8?`<div class="parts">${parts.map(([name,box,shape],n)=>`<svg aria-label="${name}" viewBox="${box}" class="${n<count?'used':''}"><title>${name}</title>${shape}</svg>`).join('')}</div>`:''}`
}
