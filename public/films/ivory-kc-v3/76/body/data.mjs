// Illustrative one-hour road cohort followed by four one-hour parking intervals.
import {rows} from './data-archive.mjs'
export const names=[['首段','First'],['最光','Brightest'],['中間兩段','Middle two'],['平均四段','All four'],['混合','Blend']]
export const fractions=[[1,0,0,0],[0,0,1,0],[0,.5,.5,0],[.25,.25,.25,.25],[.15,.35,.35,.15]]
export const defaults={flow:1000,share:50,sun:100,mode:2}
export const time=flow=>20*(1+.15*(flow/1000)**4)
export const dominates=(a,b)=>a.every((x,j)=>x<=b[j])&&a.some((x,j)=>x<b[j])
export const survivors=values=>values.map((v,i)=>i).filter(i=>!values.some(w=>dominates(w,values[i])))
export const kept=survivors(rows)
export function balance(load,solar){
 const used=load.map((v,i)=>Math.min(v,solar[i]))
 const grid=load.map((v,i)=>v-used[i]),spill=solar.map((v,i)=>v-used[i])
 const sum=a=>a.reduce((x,y)=>x+y,0)
 return {load,solar,used,grid,spill,peak:Math.max(...grid),buy:sum(grid),energy:sum(load),capture:sum(used),excess:sum(spill)}
}
export function model(input={}){
 const {flow,share,sun,mode}={...defaults,...input}
 const electric=flow*share/100,need=4*electric
 const solar=[0,400,800,0].map(v=>v*sun/100)
 const scenarios=fractions.map(f=>balance(f.map(v=>Math.round(need*v*1e8)/1e8),solar))
 return {flow,share,sun,mode,electric,need,minutes:time(flow),scenarios,...scenarios[mode]}
}
export const ranking=(input={})=>survivors(model(input).scenarios.map(z=>[z.peak,z.buy]))
