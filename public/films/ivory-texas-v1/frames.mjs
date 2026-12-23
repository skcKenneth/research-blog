export const two = n=>String(n).padStart(2,'0')
export const stamp = seconds=>two(Math.floor(seconds/60))+':'+two(Math.floor(seconds%60))
export function stateAt(d, time, lang='both', params=null, lab=null){
  const t=Math.max(0,Math.min(time,d.duration-.00001))
  const i=params?lab.chapter:d.chapters.findIndex(c=>t<c.end)
  const ch=d.chapters[i], j=params?0:ch.cues.findIndex(c=>t<c.end)
  const q=ch.cues[j]
  return {chapter:i,cue:j,u:params?0:(t-q.start)/(q.end-q.start),
    p:params?0:(t-ch.start)/(ch.end-ch.start),t,duration:d.duration,lang,params}
}
// Native vector colours. Archived scenes use named semantic swatches from edition one.
// Resolve before each canvas operation, including alpha masks and gradient stops.
export const paper='#FBF6E9', edition='ivory-texas-v1'
const ink='#231F23',pale='#5E5256',rose='#A12B4B',wine='#7A1E3A'
const topic={networks:'#086C70',thermal:'#9B4421',ocean:'#155C8A',computation:'#514287',uncertainty:'#365E4A',geometry:'#494A90',signals:'#00647A'}
const assigned=['','computation','networks','ocean','thermal','thermal','networks','signals','computation','computation','signals','signals','computation','networks','signals','computation','networks','networks','geometry','networks','networks']
export function journalAccent(d){return topic[d.topicColour||assigned[Number(d.episode)]]||wine}
const pigments={
  '#17141c':paper,'#fff3e7':ink,'#c8c0cc':pale,'#c2b8ca':'#675A62','#7a1e3a':wine,'#ff88a4':rose,'#ffd27a':'#875607',
  '#bcacff':'#514287','#bca4ff':'#514287','#abacff':'#4B458B','#c5a4ff':'#62448B','#b5adfc':'#57488B',
  '#60ddca':'#086C70','#61ddca':'#086C70','#78dad5':'#086C70','#78e3d6':'#086C70','#8cffe5':'#00675D',
  '#72debb':'#246849','#73e4c4':'#176250','#73dadc':'#066669','#75e5d1':'#136959','#6ce2c2':'#146A58','#66e5c9':'#086C70',
  '#7fd1ec':'#135E82','#83ccff':'#155C8A','#9dbdff':'#24589B','#76d4ff':'#125477','#86c8ff':'#195D8A','#8bc7ff':'#195D8A',
  '#ffaa69':'#9B4421','#a6d389':'#365E4A','#70dad9':'#086C70',
  '#514658':'#BBAF9F','#493e49':'#BAAA9C','#392d3b':'#E5DCCD','#655563':'#AD9B8D','#655969':'#A69B91',
  '#332b38':'#E9DFD0','#342c36':'#D7C8B8','#63596f':'#AEA3A0','#463947':'#CFC2B7','#443943':'#C1B2A3',
  '#392a36':'#D7C8B8','#493b50':'#CCBCAE','#1b4563':'#235873','#185b85':'#185B85',
  '#cfebf5':'#DAEAF1','#4786ac':'#4786AC','#3d7a98':'#3D7A98','#7861b1':'#765296',
  '#000000':ink,'#0c080f':paper
}
const spectrum=['#1d1722','#211a28','#271c2d','#311f35','#3c203a','#51203e','#642340','#772343','#842444','#933052','#a23b61','#ae4c75','#b95e88','#c57497','#d188a1','#df9fb3','#edb9ca']
const colour=(a,b,u)=>'#'+[1,3,5].map(j=>Math.round((1-u)*parseInt(a.slice(j,j+2),16)+u*parseInt(b.slice(j,j+2),16)).toString(16).padStart(2,'0')).join('')
const ctxCache=new WeakMap(), shades=new Map()
function resolveTone(value,mode,d){
 if(typeof value!=='string')return value
 const key=d.episode+'|'+mode+'|'+value
 if(shades.has(key))return shades.get(key)
 const t=value.toLowerCase(),hex=t.slice(0,7),a=t.slice(7)
 let colourOut=value
 if(/^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(t)){
    let base=pigments[hex]
    const isPrimary=hex===d.accent.toLowerCase()
    if(isPrimary&&!['#ff88a4','#ffd27a'].includes(hex))base=journalAccent(d)
    if(d.episode==='18'&&spectrum.includes(hex))base=colour('#F0E6DA','#771D3A',spectrum.indexOf(hex)/16)
    if(!base){
      const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
      if(Math.max(r,g,b)<130){
        const hue=(g>r+6||b>r+38)?'#B1D2CF':r>g+17?'#DCA4AD':'#AD9C97'
        base=colour(paper,hue,Math.min(1,Math.max(.15,(Math.max(r,g,b)-16)/101)))
      } else if(d.episode==='03')base=hex
      else base=colour('#625463','#B89399',Math.min(1,Math.max(0,(r+g+b-350)/300)))
    }
    if(hex==='#7a1e3a'&&mode==='fillStyle'&&!a)base='#E6C8C7'
    colourOut=base+a
 }else if(t.startsWith('rgb(')){
    const r=Number(t.match(/[0-9]+/)[0])
    const u=Math.min(1,Math.max(0,(r-29)/216))
    colourOut=colour('#F2E5D7','#761633',d.episode==='09'?1-u:u)
 }
 if(shades.size<4096)shades.set(key,colourOut)
 return colourOut
}
export function journalContext(g,d){
 let prev=ctxCache.get(g)
 if(prev?.d===d)return prev.proxy
 const methods=new Map(),grads=new WeakMap()
 const wrapGradient=fn=>(...args)=>{
   const grad=fn.apply(g,args)
   const holder={addColorStop(stop,value){grad.addColorStop(stop,resolveTone(value,'gradient',d))}}
   grads.set(holder,grad)
   return holder
 }
 const proxy=new Proxy(g,{
   get(o,k){
     if(methods.has(k))return methods.get(k)
     const raw=o[k]
     if(typeof raw!=='function')return raw
     const func=k==='createLinearGradient'||k==='createRadialGradient'?wrapGradient(raw):raw.bind(o)
     methods.set(k,func);return func
   },
   set(o,k,value){
     o[k]=(k==='fillStyle'||k==='strokeStyle'||k==='shadowColor')?(grads.get(value)??resolveTone(value,k,d)):value
     return true
   }
 })
 ctxCache.set(g,{d,proxy})
 return proxy
}
function put(g,label,x,y,size,color,max,weight=400,align='left'){
  g.font=weight+' '+size+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol","PingFang TC",Arial,sans-serif'
  g.fillStyle=color
  g.textAlign=align
  g.textBaseline='middle'
  g.fillText(label,x,y,max)
}
export function paint(g,d,scene,time,lang='both',params=null,subs='both'){
  const s=stateAt(d,time,lang,params,scene.lab), ch=d.chapters[s.chapter], q=ch.cues[s.cue]
  g.save()
  g.fillStyle=paper;g.fillRect(0,0,1280,720)
  g.save()
  scene.draw(journalContext(g,d),s)
  g.restore()
  g.fillStyle=wine;g.fillRect(38,21,109,43)
  put(g,'№ '+d.episode,92,42,25,'#FFFAF0',94,700,'center')
  const heading=params?scene.lab.title:ch.title
  const n=two(s.chapter+1)+' / '+two(d.chapters.length)
  put(g,params?'LAB':n,171,43,22,rose,83,700)
  const cn=lang==='en'?1:0
  put(g,heading[cn],277,42,29,wine,lang==='both'?430:785,700)
  if(lang==='both'){
    let offset=301+Math.min(430,g.measureText(heading[0]).width)
    put(g,heading[1],offset,43,21,pale,1081-offset)
  }
  put(g,stamp(time)+'  /  '+stamp(d.duration),1242,43,21,pale,148,400,'right')
  g.fillStyle='#D7C8B8';g.fillRect(38,76,1204,2)
  if(!params){
    g.fillStyle=journalAccent(d); g.fillRect(38,76,1204*s.p,2)
    if(subs!=='off'){
      g.fillStyle='#F4ECDD';g.fillRect(0,607,1280,113)
      g.fillStyle='#D7C8B8';g.fillRect(38,607,1204,1.5)
      if(subs!=='en') put(g,q.text[0],640,subs==='both'?641:661,30,ink,1180,600,'center')
      if(subs!=='zh') put(g,q.text[1],640,subs==='both'?683:661,subs==='both'?25:29,subs==='both'?pale:ink,1180,400,'center')
    }
    g.fillStyle='#D7C8B8';g.fillRect(0,715,1280,5)
    g.fillStyle=rose;g.fillRect(0,715,1280*time/d.duration,5)
    g.fillStyle=paper
    for(const h of d.chapters)g.fillRect(Math.round(1280*h.start/d.duration),715,3,5)
  }
  g.restore()
  return {s,ch,q}
}
