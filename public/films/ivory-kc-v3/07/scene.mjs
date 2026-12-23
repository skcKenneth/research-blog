// Independent from the research animation itself. Only the selected work is
// drawn after the answer, and the still is never replayed during a lab.
import * as story from './story.mjs'
import {notes,sections} from './timing.mjs'
import {fade,line,glow,step,mix,text,wine,ink,teal,gold} from './identity.mjs'
export const nativePalette=true,lab=story.lab
const refs=notes.endReferences
const last=sections[1]+sections[2].at(-1)+notes.answerHold
export function draw(g,s){
 if(s.params || !refs.length || s.t<=last+1.25)return story.draw(g,s)
 const elapsed=s.t-last
 const i=Math.min(refs.length-1,Math.floor((elapsed-1.25)/12.5))
 const ref=refs[i],t=elapsed-12.5*i
 if(!i && t<2.62)fade(g,1-step(t,1.25,2.62),()=>story.draw(g,s))
 const exit=i===refs.length-1?1:1-step(t,12.9,13.72)
 const u=step(t,1.6,3.06),x=mix(640,865,u)
 fade(g,u*exit,()=>{
    line(g,[1280-x,127],[x,127],gold,2.7)
    fade(g,1-step(t,2.66,3.16),()=>glow(g,[x,127],gold,6))
 })
 fade(g,step(t,2.36,3.05)*exit,()=>text(g,'參考文獻   ·   Reference',640,76,37,wine,'center','sans'))
 const who=ref.authors+'  ('+ref.year+')'
 const split=who.length>60?who.indexOf(',',Math.floor(who.length*.38)):-1
 fade(g,step(t,2.63,3.39)*exit,()=>{
    if(split<0)text(g,who,640,188,ref.authors.length>46?33:41,wine,'center','serif',1172)
    else{
      text(g,who.slice(0,split+1),640,171,37,wine,'center','serif',1172)
      text(g,who.slice(split+1).trim(),640,219,37,wine,'center','serif',1172)
    }
 })
 const n=ref.lines.length
 ref.lines.forEach((part,j)=>fade(g,step(t,2.98+j*.18,3.72+j*.18)*exit,()=>{
    text(g,part,640,342+59*(j-(n-1)/2),n>3?41:46,ink,'center','serif',1150)
 }))
 fade(g,step(t,3.80,4.69)*exit,()=>text(g,ref.identifier,640,519,39,teal,'center','serif',1112))
}
