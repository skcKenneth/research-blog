import {paint,stamp,two,journalAccent} from './frames.mjs'
async function setup(root){
 const ep=root.dataset.researchFilm, lang=root.lang==='zh'?'zh':'en', ix=lang==='zh'?0:1
 const offline=root.hasAttribute('data-offline')
 if(!/^[0-9]{2}$/.test(ep))return
 const dir=new URL(ep+'/',import.meta.url), local=file=>new URL(file,dir).href
 const L=(a,b)=>ix?b:a, tr=pair=>pair[ix]
 const response=await fetch(local('timeline.json'))
 if(!response.ok)throw Error('Missing timeline')
 const d=await response.json()
 if(d.episode!==ep)throw Error('Version mismatch')
 const $=(tag,cls,parent,label)=>{
   const e=document.createElement(tag)
   e.className='rb-'+cls
   if(label!=null)e.textContent=label
   parent.append(e)
   return e
 }
 const button=(name,parent,text,fn)=>{
  const e=$('button',name,parent,text)
  e.type='button';e.onclick=fn;return e
 }
 root.replaceChildren()
 root.style.setProperty('--accent',journalAccent(d))
 root.setAttribute('role','region')
 root.setAttribute('aria-label',tr(d.title))
 const header=$('div','header',root)
 $('span','number',header,'№ '+ep)
 $('strong','heading',header,tr(d.title))
 $('span','tag',header,L('英語 AI 旁白','English AI narration'))
 const stage=$('div','stage',root),screen=$('div','screen',stage)
 const canvas=$('canvas','canvas',screen)
 canvas.width=1600;canvas.height=756
 const ctx=canvas.getContext('2d',{alpha:false})
 ctx.scale(1.25,1.25);canvas.setAttribute('role','img')
 const poster=$('img','poster',screen)
 poster.alt=tr(d.title);poster.src=local('poster.webp');poster.loading='lazy'
 const start=button('start',stage,L('▶  播放完整動畫','▶  Play full film'),()=>playFrom(-1))
 const captions=$('div','captions',root);captions.hidden=true
 const zh=$('span','zh',captions);zh.lang='zh-Hant'
 const en=$('span','en',captions);en.lang='en'
 const audio=$('audio','audio',root)
 audio.preload='none'; audio.src=local('sound.m4a')
 const deck=$('div','deck',root), track=$('div','track',deck)
 const play=button('play',track,L('播放','Play'),toggle)
 const seek=$('input','seek',track)
 seek.type='range'; seek.min=0;seek.max=d.duration;seek.step=.01;seek.value=0
 seek.setAttribute('aria-label',L('播放位置','Position'))
 const clock=$('output','clock',track,'00:00 / '+stamp(d.duration))
 clock.setAttribute('aria-live','off')
 seek.setAttribute('aria-valuetext',clock.textContent)
 const bar=$('div','bar',deck),subs=$('select','subs',bar)
 subs.setAttribute('aria-label',L('字幕','Captions'))
 for(const [key,label] of Object.entries({zh:'繁中',en:'English',both:'繁中 + English',off:L('關閉字幕','Captions off')}))subs.add(new Option(label,key))
 subs.value=lang
 const jump=$('select','chapter',bar)
 jump.setAttribute('aria-label',L('播放章節','Play a chapter'))
 jump.add(new Option(L('完整動畫','Full film'),'-1'))
 d.chapters.forEach((ch,i)=>jump.add(new Option(two(i+1)+'  '+tr(ch.title),i)))
 const openLab=button('try',bar,L('互動實驗','Experiment'),enter)
 const view=$('div','view',root)
 const panes=$('div','panes',root)
 panes.hidden=true
 for(const [i,name] of [L('左側','Left'),L('中央','Center'),L('右側','Right')].entries()){
   button('pan',panes,name,()=>{screen.scrollLeft=(screen.scrollWidth-screen.clientWidth)*i/2})
 }
 const zoom=button('zoom',view,L('放大圖形','Zoom diagram'),()=>{
   const z=screen.classList.toggle('rb-wide')
   panes.hidden=!z
   zoom.setAttribute('aria-expanded',String(z))
   zoom.textContent=z?L('還原大小','Fit diagram'):L('放大圖形','Zoom diagram')
   screen.scrollLeft=0
 })
 zoom.setAttribute('aria-expanded','false')

 const expand=button('full',view,L('全螢幕','Full screen'),async()=>{
   if(document.fullscreenElement===root){await document.exitFullscreen();return}
   if(root.classList.contains('rb-expanded')){root.classList.remove('rb-expanded');resize();return}
   try{await root.requestFullscreen()}catch{root.classList.add('rb-expanded');resize()}
 })
 const back=button('back',view,offline?L('返回章節','Back to chapters'):L('返回原文','Back to article'),()=>{
   ++intent
   audio.pause()
   if(document.fullscreenElement===root)document.exitFullscreen()
   root.classList.remove('rb-expanded');resize()
   anchor?.scrollIntoView({block:'center',behavior:'instant'});anchor?.focus({preventScroll:true})
 })
 back.hidden=true
 function resize(){expand.textContent=document.fullscreenElement===root||root.classList.contains('rb-expanded')?L('離開全螢幕','Exit full screen'):L('全螢幕','Full screen')}
 document.addEventListener('fullscreenchange',resize)
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){root.classList.remove('rb-expanded');resize()}})
 const panel=$('div','panel',root);panel.hidden=true
 const note=$('div','note',root);note.setAttribute('role','status')
 const details=$('details','details',root)
 $('summary','summary',details,L('章節、字幕與製作資料','Chapters, captions and credits'))
 const toc=$('div','toc',details)
 const chapters=d.chapters.map((ch,i)=>button('go',toc,stamp(ch.start)+'  '+tr(ch.title),()=>{playFrom(i);focusFilm()}))
 const read=$('div','credit',details)
 $('div','voice',read,L('美式英語 AI 旁白（德州口音） · 原創配樂《回潮》','AI narration in American English with a Texas accent · Original score “Returning Tide”'))
 for(const [name,key] of [['繁中','zh-Hant'],['English','en']]){
   const link=$('a','vtt',read,name+' VTT');link.href=local(key+'.vtt');link.download=key+'.vtt'
 }

 let scene=null,request=null,frame=0,params=null,saved=null,endsAt=d.duration,limited=-1,anchor=null,active=false,stopped=false
 function focusFilm(){root.scrollIntoView({block:'center',behavior:'instant'});play.focus({preventScroll:true})}
 async function prepare(){
   if(!scene){
      request??=import(local('scene.mjs'))
      try{scene=await request}catch(e){request=null;error();throw e}
   }
   active=true
   start.hidden=poster.hidden=true
   render()
 }
 function error(){
   audio.pause()
   note.textContent=offline?L('動畫未能載入，請重新開啟離線檔案。','Could not load the film. Please reopen the offline file.'):
     L('暫時未能載入。請重試，或繼續閱讀下文。','Could not load the film. Retry, or keep reading below.')
 }
 function render(){
   const t=stopped?Math.max(0,endsAt-.001):Math.min(audio.currentTime,d.duration)
   const position=stamp(t)+' / '+stamp(d.duration)
   if(clock.textContent!==position){
     clock.textContent=position
     seek.setAttribute('aria-valuetext',position)
   }
   seek.value=t
   if(!active)return
   const {s,ch,q}=paint(ctx,d,scene,t,lang,params,'off')
   if(canvas.getAttribute('aria-label')!==tr(ch.title))canvas.setAttribute('aria-label',tr(ch.title))
   if(zh.textContent!==q.text[0])zh.textContent=q.text[0]
   if(en.textContent!==q.text[1])en.textContent=q.text[1]
   captions.hidden=Boolean(params)||subs.value==='off'
   zh.hidden=subs.value==='en'
   en.hidden=subs.value==='zh'
   if(root.dataset.at!==String(s.chapter)){
     root.dataset.at=String(s.chapter)
     chapters.forEach((el,i)=>el.setAttribute('aria-current',String(i===s.chapter)))
   }
 }
 function tick(){
   cancelAnimationFrame(frame)
   if(!audio.paused&&limited>=0&&audio.currentTime>=endsAt-.012)finish()
   render()
   if(!audio.paused)frame=requestAnimationFrame(tick)
 }
 function finish(){
   stopped=true;audio.pause()
   audio.currentTime=Math.max(0,endsAt-.001)
   play.textContent=L('重播','Replay')
   render()
 }

 let intent=0
 async function listen(){
   const mine=++intent
   note.textContent=scene?'':L('正在載入動畫…','Loading the animation…')
   try{
     await prepare()
     if(mine!==intent||params)return
     note.textContent=''
     await audio.play()
   }catch(e){
     if(mine!==intent || e.name==='AbortError')return
     if(e.name==='NotAllowedError')note.textContent=L('請按播放開始講解。','Press Play to begin the narration.')
     else error()
   }
 }
 function select(i){
   jump.value=String(i);limited=i
   endsAt=i===-1?d.duration:d.chapters[i].end
   stopped=false
 }
 function playFrom(i){
   if(params)leave(false)
   select(i);audio.currentTime=i===-1?0:i===0&&d.introSeconds?d.introSeconds:d.chapters[i].start
   listen()
 }
 function toggle(){
   if(!audio.paused)audio.pause()
   else if(stopped||audio.ended)playFrom(limited)
   else listen()
 }
 audio.addEventListener('play',()=>{play.textContent=L('暫停','Pause');tick()})
 audio.addEventListener('pause',()=>{play.textContent=stopped?L('重播','Replay'):L('播放','Play');tick()})
 audio.addEventListener('ended',finish)
 audio.addEventListener('error',error)
 audio.addEventListener('timeupdate',()=>{if(!audio.paused&&limited>=0&&audio.currentTime>=endsAt)finish()})
 audio.addEventListener('seeked',render)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){++intent;audio.pause();note.textContent=''}})
 subs.onchange=render
 jump.onchange=()=>playFrom(+jump.value)
 seek.oninput=()=>{
   const t=+seek.value
   if(limited>=0&&(t<d.chapters[limited].start||t>=endsAt))select(-1)
   stopped=false;audio.currentTime=t
   if(audio.paused)play.textContent=L('播放','Play')
   prepare().catch(error)
 }
 for(const el of document.querySelectorAll('[data-rb-chapter]')){
   const i=Number(el.dataset.rbChapter)
   if(!d.chapters[i])continue
   el.onclick=()=>{
     anchor=el;back.hidden=false
     playFrom(i);focusFilm()
   }
 }

 async function enter(){
   const mine=++intent
   note.textContent=''
   audio.pause()
   saved={time:audio.currentTime,subs:subs.value,stopped}
   await prepare()
   if(mine!==intent)return
   audio.pause()
   const {lab}=scene
   deck.hidden=true; panel.hidden=false;panel.replaceChildren()
   $('strong','labhead',panel,tr(lab.title))
   $('div','intro',panel,tr(lab.intro))
   const fields=$('div','fields',panel)
   const inputs=[]
   const result=$('output','result',panel)
   result.setAttribute('aria-live','polite')
   const sync=key=>{
     if(key)lab.normalize?.(params,key)
     for(const {el,it,out} of inputs){
       const v=params[it.key]
       el.value=String(v)
       if(out){
         out.textContent=lab.format?.(it.key,v)??v
         el.setAttribute('aria-valuetext',out.textContent)
       }
     }
     result.textContent=tr(lab.readout(params))
     render()
   }
   for(const it of lab.controls){
     const wrap=$('label','wrap',fields)
     $('span','caption',wrap,tr(it.label))
     const el=$(it.options?'select':'input','field',wrap)
     el.name=it.key
     let out
     if(it.options)for(const [value,z,e] of it.options)el.add(new Option(L(z,e),value))
     else{
       el.type='range';el.min=it.min;el.max=it.max;el.step=it.step
       out=$('span','value',wrap)
     }
     el.oninput=()=>{params[it.key]=+el.value;sync(it.key)}
     inputs.push({it,el,out})
   }
   const reset=()=>{params=Object.fromEntries(lab.controls.map(it=>[it.key,it.value]));sync()}
   button('reset',panel,L('重設','Reset'),reset)
   button('resume',panel,L('繼續講解','Resume film'),()=>leave(true))
   reset()
   inputs[0].el.focus({preventScroll:true})
 }
 function leave(resume){
   panel.hidden=true;deck.hidden=false
   params=null;audio.currentTime=saved.time;subs.value=saved.subs;stopped=saved.stopped
   render()
   if(resume){play.focus({preventScroll:true});toggle()}
 }
 root.dataset.ready='true'
}
for(const root of document.querySelectorAll('[data-research-film]')){
 setup(root).catch(()=>{
   const zh=root.lang==='zh'
   root.textContent=root.hasAttribute('data-offline')?
     (zh?'動畫未能載入，請重新開啟離線檔案。':'Could not load the film. Please reopen the offline file.'):
     (zh?'動畫未能載入，請繼續閱讀下文。':'Film unavailable. You can continue reading below.')
 })
}
