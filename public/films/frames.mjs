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
const ink='#FFF3E7',pale='#C8C0CC',rose='#FF88A4',wine='#7A1E3A'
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
  g.fillStyle='#17141C';g.fillRect(0,0,1280,720)
  g.save()
  scene.draw(g,s)
  g.restore()
  g.fillStyle=wine;g.fillRect(38,21,109,43)
  put(g,'№ '+d.episode,92,42,25,ink,94,700,'center')
  const heading=params?scene.lab.title:ch.title
  const n=two(s.chapter+1)+' / '+two(d.chapters.length)
  put(g,params?'LAB':n,171,43,22,rose,83,700)
  const cn=lang==='en'?1:0
  put(g,heading[cn],277,42,29,ink,lang==='both'?430:785,700)
  if(lang==='both'){
    let offset=301+Math.min(430,g.measureText(heading[0]).width)
    put(g,heading[1],offset,43,21,pale,1081-offset)
  }
  put(g,stamp(time)+'  /  '+stamp(d.duration),1242,43,21,pale,148,400,'right')
  g.fillStyle='#392A36';g.fillRect(38,76,1204,2)
  if(!params){
    g.fillStyle=d.accent; g.fillRect(38,76,1204*s.p,2)
    if(subs!=='off'){
      g.fillStyle='#211B24';g.fillRect(0,607,1280,113)
      if(subs!=='en') put(g,q.text[0],640,subs==='both'?641:661,30,ink,1180,600,'center')
      if(subs!=='zh') put(g,q.text[1],640,subs==='both'?683:661,subs==='both'?25:29,subs==='both'?pale:ink,1180,400,'center')
    }
    g.fillStyle='#493742';g.fillRect(0,715,1280,5)
    g.fillStyle=rose;g.fillRect(0,715,1280*time/d.duration,5)
    g.fillStyle='#17141C'
    for(const h of d.chapters)g.fillRect(Math.round(1280*h.start/d.duration),715,3,5)
  }
  g.restore()
  return {s,ch,q}
}
