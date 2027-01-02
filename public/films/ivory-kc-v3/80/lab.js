/* Recorded cases only. A geometry change reselects data; a model change keeps observations. */
(async()=>{
"use strict";
const $=id=>document.getElementById("lab-"+id);
const zh=document.documentElement.lang!=="en",t=(a,b)=>zh?a:b;
const {get,moveRod}=window.labView;
const n=(x,k=4)=>Number.isFinite(x)?Number(x).toFixed(k):"—";
const metal=document.querySelector(".lab .rod");
const shifts=[...document.querySelectorAll("[data-shift]")].filter(x=>x.tagName==="BUTTON");
const controls=["scenario","noise","model","raw"].map($);
let data;
try{
 data=await get("results","/research-blog/films/ivory-kc-v3/80/showcase.json");
 if(!data||!Array.isArray(data.cases)||data.cases.length===0)throw Error("No cases");
}catch{
 $("status").textContent=t("未能讀取案例。請檢查 results/showcase.json，然後重新整理頁面。","Cannot load the cases. Check results/showcase.json and reload.");
 $("reset").disabled=true;return;
}
$("status").hidden=true;
$("body").hidden=false;
const {cases,time,summary}=data;
const seed=(record)=>record.seed?t("樣本 ","Draw ")+record.seed:t("無噪聲","Noise-free");
let held=false,d=0,revealed=false,record,fit,model,tag,point=50,timer;
const p=Number;
const fixedRange=(field)=>{
 const ys=cases.flatMap(c=>field==="u"?[...c.u1,...c.u2]:[...c[field],...["amp","curve","raw"].flatMap(m=>c[m]?.ok?c[m][field]:[])]);
 const step=field==="u"?.08:field==="q"?.04:.2;
 return [Math.floor(Math.min(...ys)/step)*step,Math.ceil(Math.max(...ys)/step)*step];
};
const ranges=Object.fromEntries(["u","f","q"].map(v=>[v,fixedRange(v)]));
const color=["#7a1e3a","#10685f"];
function plot(k,a,b,label){
 const u=k==="u";
 const w=Math.max(264,Math.round(u?$("observed").clientWidth:$("fits").clientWidth/(matchMedia("(max-width:690px)").matches?1:2)-8));
 const h=u?Math.max(190,Math.min(242,Math.floor(w*.47))):173;
 const left=43, right=w-14,bot=h-27,top=12;
 const X=i=>left+i*(right-left)/100;
 const [min,max]=ranges[k];
 const Y=v=>bot-(bot-top)*(v-min)/(max-min);
 const fmt=(x)=>Number(x.toFixed(2));
 const line=ar=>ar.map((v,i)=>fmt(X(i))+","+fmt(Y(v))).join(" ");
 const focus=held;
 let svg=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><g font-size="12" fill="#44554b">`;
 if(focus)svg+=`<rect x="${X(37.5)}" y="${top}" width="${X(62.5)-X(37.5)}" height="${bot-top}" fill="#c8833922"/>`;
 for(let j=0;j<=4;j++){
  const x=X(j*25),val=min+(max-min)*j/4,y=Y(val);
  svg+=`<path d="M${x} ${top}V${bot}M${left} ${y}H${right}" fill="none" stroke="#d5d9d2" stroke-width=".9"/>
     <text text-anchor="end" x="${left-6}" y="${y+4}">${n(val,2)}</text>
     <text text-anchor="middle" x="${x}" y="${bot+17}">${j/4}</text>`;
 }
 if(!u)svg+=`<polygon points="${line(a)} ${line(b).split(" ").reverse().join(" ")}" fill="#b971422f" fill-rule="evenodd"/>`;
 else svg+=`<path d="M${left} ${Y(1)}H${right}" stroke="#849488" stroke-dasharray="2 4"/>`;
 svg+=`<path d="M${left} ${top}V${bot}H${right}" fill="none" stroke="#738074"/>
 <polyline points="${line(a)}" stroke="${u?color[0]:"#182923"}" stroke-width="${u?2:2.2}" ${u?"":'stroke-dasharray="6 4"'} stroke-linejoin="round" fill="none"/>
 <polyline points="${line(b)}" stroke="${u?color[1]:color[0]}" stroke-width="2.2" ${u?'stroke-dasharray="6 4"':""} stroke-linejoin="round" fill="none"/>
 <path d="M${X(point)} ${top}V${bot}" stroke="#53402e" stroke-width="1.25" stroke-dasharray="2 3"/>
 <circle cx="${X(point)}" cy="${Y(a[point])}" r="5.3" fill="white" stroke="${u?color[0]:"#182923"}" stroke-width="2.4"/>
 <rect x="${X(point)-3.5}" y="${Y(b[point])-3.5}" width="7" height="7" fill="${u?color[1]:color[0]}" stroke="#fffefa" stroke-width=".9"/>
 <text x="${left-14}" y="${bot+17}" font-family="Georgia,serif" font-style="italic">s</text></g></svg>`;
 return svg;
}
function draw(){
 if(!record||timer)return;
 const u=record.u1[point],v=record.u2[point];
 for (const [key,val] of [["a",u],["b",v]]){
    const mercury=154-72*(val-ranges.u[0])/(ranges.u[1]-ranges.u[0]);
    metal.querySelector(".p-"+key+" .mercury").setAttribute("d","M0 162V"+mercury.toFixed(2));
 }
 $("clock").value=n(time[point],2);
 $("time").setAttribute("aria-valuetext",n(time[point],2));
 $("readout").innerHTML=`<span>● ${record.positions[0]} cm　${n(u)}</span><span>■ ${record.positions[1]} cm　${n(v)}</span><span>|Δu|　${n(Math.abs(u-v))}</span>`;
 $("observed").innerHTML=plot("u",record.u1,record.u2,t("兩支探頭的觀測溫差比隨時間變化","Observed excess ratio at the two probes over time"));
 if(revealed && fit?.ok){
  $("fits").innerHTML=["f","q"].map(k=>{
   const label=k==="f"?t("加熱強度 f","Heating f"):t("冷卻係數 q","Cooling q");
   return `<div><h4>${label}</h4>${plot(k,record[k],fit[k],label)}
    <div class="sample-fit"><span>${t("真值","True")} ${n(record[k][point])}</span><span>${t("估計","Fit")} ${n(fit[k][point])}</span></div></div>`;
  }).join("");
 }
}
function updateAnswer(){
 $("answer").hidden=!revealed;
 $("reveal").setAttribute("aria-expanded",String(revealed));
 $("reveal").textContent=revealed?t("隱藏答案","Hide answer"):t("揭示真值和估計","Reveal truth and fit");
 $("prompt").textContent=revealed?t("淺色區域表示估計與真值的差距。","Shading marks the gap between fit and truth."):held?t("平滑限制會讓我們漏掉回落嗎？","Will smoothing hide a dip?"):t("你猜加熱還是冷卻較難估計？","Which input will be harder to recover?");
 $("fits").replaceChildren();
 if(!revealed)return;
 const group=summary.groups.find(g=>g.offset===d&&g.scenario===record.scenario&&g.tag===tag&&g.noise===record.noise&&g.parameterization===model);
 if(fit?.ok){
   const definitions=`<span>E<sub>f</sub> <strong>${n(fit.ef,5)}</strong></span><span>E<sub>q</sub> <strong>${n(fit.eq,5)}</strong></span><span>S <strong>${n(fit.score,5)}</strong></span>`;
   const amplitude=model==="amp"?`<span>a = ${n(fit.a)}　b = ${n(fit.b)}</span>`:"";
   $("scores").innerHTML=definitions+amplitude;
 }else{
   $("scores").textContent=t("這筆記錄未能完成擬合。保留原讀數。","This fit failed. The original readings are still shown.");
 }
 const note=t("E 為標準化曲線均方根誤差，S 取較大者，愈小愈好。","E denotes scaled RMS error. S is the larger error. Lower is better.");
 const count=group?group.n+" / "+group.total:"";
 const mark=held&&group?t("　檢出回落 "+group.detected+" / "+group.n+" 次。"," Dips detected in "+group.detected+" of "+group.n+" fits."):"";
 $("summary").textContent=note+(group&&record.noise?t("同一設定下，完成 "+count+" 次，平均 S = "+n(group.meanScore,5)+"。"," The fit converged in "+count+" runs with these settings. Mean S = "+n(group.meanScore,5)+"."):t("無噪聲只計一次。"," The noise-free case has one fit."))+mark;
}
function update(transition=false){
 clearTimeout(timer);timer=0;
 const options=[...$("scenario").options];
 for (const opt of options)opt.disabled=opt.hidden=held!==["dip","flat"].includes(opt.value);
 $("noise").disabled=held;$("model").disabled=held;
 $("main").setAttribute("aria-pressed",String(!held)); $("dip").setAttribute("aria-pressed",String(held));
 const noise=p($("noise").value),scenario=$("scenario").value;
 model=$("model").value;
 record=cases.find(c=>c.scenario===scenario&&c.offset===d&&c.noise===noise);
 if(!record){$("status").hidden=false;$("status").textContent=t("未計算這種組合。請重設。","This combination is unavailable. Reset the experiment.");return}
 $("status").hidden=true;
 for(const b of shifts){
   b.setAttribute("aria-pressed",String(p(b.dataset.shift)===d));
   b.disabled=!cases.some(c=>c.scenario===scenario&&c.offset===p(b.dataset.shift)&&c.noise===noise);
 }
 moveRod(metal,d);
 const canRaw=!!record.raw&&model==="curve";
 $("raw").disabled=!canRaw;
 if(!canRaw)$("raw").checked=false;
 fit=record[$("raw").checked?"raw":model];
 tag=held?"held":noise===0?"clean":$("raw").checked?"raw":"main";
 const why=held?t("保留對照固定為兩條曲線、2% 噪聲和預選平滑強度，只測兩個主位置。","The dip test uses curves, 2% noise and the selected penalty at the two main placements."):model==="amp"?t("已給定時間形狀 h，只估計兩個幅度。","The time shape h is given. Only two amplitudes are fitted."):t("不給定時間形狀，用 14 個節點值重建兩條曲線。","The shapes are unknown. The fit estimates 14 interior knot values.");
 const restrictions=canRaw||held?"":t("　無正則化對照只限兩項同變、2% 噪聲、0 或 5 cm 偏移的兩條曲線。"," The penalty switch requires both changes, two curves, 2% noise and a 0 or 5 cm shift.");
 $("explain").textContent=why+(fit?.ok&&model==="curve"?" λ = "+fit.lambda+".":"")+restrictions;
 $("sample").textContent=seed(record)+t("　·　每支 100 筆讀數","  ·  100 readings per probe");
 $("body").dataset.observation=[scenario,d,noise,record.seed].join("/");
 $("body").dataset.method=$("raw").checked?"raw":model;
 document.getElementById("legend-a").textContent=record.positions[0]+" cm";
 document.getElementById("legend-b").textContent=record.positions[1]+" cm";
 const ready=()=>{timer=0;$("body").classList.remove("shifting");updateAnswer();draw()};
 if((transition||$("body").classList.contains("shifting"))&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
   $("body").classList.add("shifting");timer=setTimeout(ready,460);
 }else ready();
}
function go(mode){
 const old=d;held=mode==="dip";d=0;revealed=false;point=50;
 $("scenario").value=held?"dip":"both";$("noise").value="2";
 $("model").value=mode==="main"?"amp":"curve";$("raw").checked=false;$("time").value=point;update(old!==0);
}
controls.forEach(input=>input.onchange=()=>{revealed=false;update()});
shifts.forEach(b=>b.onclick=()=>{const old=d;d=p(b.dataset.shift);update(d!==old)});
$("reset").onclick=()=>go("main");$("main").onclick=()=>go("main");$("dip").onclick=()=>go("dip");
$("reveal").onclick=()=>{revealed=!revealed;updateAnswer();draw()};
$("time").oninput=()=>{point=p($("time").value);draw()};
document.querySelector("[data-dip]")?.addEventListener("click",()=>go("dip"));
document.querySelector("[data-curve]")?.addEventListener("click",()=>{if(held)go("curve");else{$("model").value="curve";$("raw").checked=false;revealed=false;update()}});
go("main");
if(window.ResizeObserver)new ResizeObserver(draw).observe($("observed"));
else addEventListener("resize",draw);
})();
