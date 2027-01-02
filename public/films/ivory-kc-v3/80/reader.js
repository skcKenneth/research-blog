/* Bilingual player and one-click figure reader. */
(()=>{
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const zh=document.documentElement.lang!=="en", t=(a,b)=>zh?a:b;
const video=$("#video"), cc=$("#captions");
const get=async(name,path)=>{

 const r=await fetch(path); if(!r.ok) throw Error(r.status+" "+path);
 return r.json();
};
function moveRod(el,d){
 el.dataset.shift=String(d);
 el.querySelector(".read-a").textContent=(35+d)+" cm";
 el.querySelector(".read-b").textContent=(65+d)+" cm";
 el.setAttribute("aria-label",t("兩支探頭位於 ","Probes at ")+(35+d)+t(" 及 "," and ")+(65+d)+" cm");
}
window.labView={get,moveRod};
const plate=$(".plate"),heroButton=$("#rod-switch"),field=$("#field");
let shifted=false;
const syncPlate=()=>{
 const d=shifted?5:0;
 const svg=plate.querySelector(".rod");
 if(svg)moveRod(svg,d);
 if(field){
    for(const group of field.querySelectorAll("[data-placement]")) group.setAttribute("visibility",Number(group.dataset.placement)===d?"visible":"hidden");
    field.setAttribute("aria-label",t("雙變化合成溫度場，探頭在 ","Simulated temperature field with both inputs changing. Probes at ")+(35+d)+t(" 及 "," and ")+(65+d)+" cm");
 }
 $("#rod-label").textContent=shifted?t("偏移後　·　40 / 70 cm","Shifted  ·  40 / 70 cm"):t("對稱　·　35 / 65 cm","Symmetric  ·  35 / 65 cm");
 heroButton.querySelector("span").textContent=shifted?t("返回對稱位置","Restore symmetry"):t("一起右移 5 cm","Shift 5 cm right");
};
if(heroButton){heroButton.onclick=()=>{shifted=!shifted;syncPlate()};syncPlate()}
const chapterButtons=$$("#scenes [data-watch]"),notice=$("#film-notice");
const error=msg=>{notice.hidden=false;notice.textContent=msg};
const clock=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0");
let settings=0,chapters=[],cursor=-1;
const captionBar=$("#caption-bar");
function printCaptions(){
 const current=tracks.find(t=>t.track.mode==="showing");
 const active=current?.track.activeCues;
 captionBar.dataset.code=current?.dataset.vtt||"off";
 captionBar.lang=captionBar.dataset.code==="zh"?"zh-Hant":captionBar.dataset.code==="en"?"en":"mul";
 captionBar.hidden=!current||(!video.currentTime&&video.paused)||video.ended;
 captionBar.textContent=active?[...active].map(c=>c.text).join("\n"):"";
}
video.classList.add("inline-captions");
for(const name of ["play","ended","seeked","loadedmetadata"])video.addEventListener(name,printCaptions);
const selectTrack=()=>{
 settings++;
 for(const tr of video.querySelectorAll("track"))tr.track.mode=tr.dataset.vtt===cc.value?"showing":"disabled";
 printCaptions();setTimeout(()=>{settings=Math.max(settings-1,0)},75);
};
const tracks=$$("#video track");
for(const k of tracks){
 const code=k.dataset.vtt;
 k.track.addEventListener("cuechange",printCaptions);
 k.src="/research-blog/films/ivory-kc-v3/80/"+(code==="zh"?"zh-Hant":code)+".vtt";
 k.addEventListener("error",()=>error(t("無法載入字幕，請檢查 VTT 檔案。","Could not load a subtitle track. Check the VTT files.")));
}
cc.addEventListener("change",selectTrack);
video.textTracks.addEventListener("change",()=>{
 printCaptions();if(settings) return;
 const visible=tracks.find(k=>k.track.mode==="showing");
 cc.value=visible?visible.dataset.vtt:"off";
});
selectTrack();
video.addEventListener("error",()=>error(t("影片未能載入。請檢查影片連線，仍可閱讀文章及操作實驗。","The film is unavailable. Check the connection. The text and experiment are independent.")));
video.addEventListener("loadedmetadata",()=>{$("#duration").textContent=clock(video.duration);selectTrack()});
function currentScene(){
 let j=chapters.findLastIndex(c=>c.start<=video.currentTime);
 if(j===cursor)return;
 chapterButtons.forEach((b,i)=>{if(i===j)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")});cursor=j;
}
video.addEventListener("timeupdate",currentScene);
const loaded=get("chapters","/research-blog/films/ivory-kc-v3/80/chapters.json").then(v=>{
 if(!v||v.length!==7)throw Error("Chapters");
 chapters=v;
 chapterButtons.forEach((b,i)=>{b.querySelector("time").textContent=clock(chapters[i].start);b.title=zh?chapters[i].zh:chapters[i].en;});
 if(!Number.isFinite(video.duration)) $("#duration").textContent=clock(chapters.at(-1).end);
 currentScene();
}).catch(()=>error(t("章節時間未能載入。","Chapter times unavailable.")));
const moveTo=target=>{
 if(window===top) history.replaceState(null,"","#"+target.id);
 target.scrollIntoView({block:"start"});
};
let wasPlaying=false;
function halt(){
 if(!video.paused){wasPlaying=true;video.pause()}
}
async function go(index){
 moveTo($("#research-film"));
 if(index!==null && !chapters.length)await loaded;
 if(index!==null && chapters[index])video.currentTime=Number(chapters[index].start)+.01;
 wasPlaying=false;
 video.focus({preventScroll:true});
 try{await video.play();notice.hidden=true}catch(e){if(e.name!=="AbortError")error(t("請直接按播放器的播放鍵。","Use the play button in the video."))}
}
$$("[data-watch]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();go(Number(el.dataset.watch))}));
$("[data-start]")?.addEventListener("click",e=>{e.preventDefault();go(0)});
$$('a[href="#lab"],a[href="#article"],.chapter-links a').forEach(a=>a.addEventListener('click',()=>{halt();if(a.closest(".contents-phone"))$(".contents-phone").open=false}));
$$("[data-resume]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();if(wasPlaying)go(null);else{moveTo($("#research-film"));video.focus({preventScroll:true})}}));
const mobile=$(".contents-phone");
const mainLinks=$$(".chapter-links a"),blocks=$$("article .chapter,#sources,#lab");
let scrollScheduled=false,prevId="";
function readingProgress(){
 scrollScheduled=false;
 const line=Math.min(200,innerHeight*.29);
 let id=location.hash.slice(1);
 for (const x of blocks){const pos=x.getBoundingClientRect();if(pos.top<=line&&pos.bottom>line) id=x.id||x.getAttribute("aria-labelledby")}
 if(prevId!==id){
  mainLinks.forEach(a=>{if(a.hash==="#"+id)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")});prevId=id;

 }
}
addEventListener("scroll",()=>{if(!scrollScheduled){scrollScheduled=true;requestAnimationFrame(readingProgress)}},{passive:true});
readingProgress();
const dialog=$("#enlarge"),scroller=$(".dialog-scroll");
$$(".graphic").forEach(a=>a.addEventListener("click",e=>{
 if(!dialog?.showModal ||e.metaKey||e.ctrlKey)return;
 e.preventDefault();const img=dialog.querySelector("img");
 img.src=a.href;img.alt=a.querySelector("img").alt;
 dialog.querySelector("strong").textContent=a.dataset.number;
 dialog.querySelector("a").href=a.href;
 dialog.showModal();scroller.scrollLeft=0;scroller.scrollTop=0;
}));
if(dialog)dialog.querySelector("button").onclick=()=>dialog.close();
if(dialog)dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
function checkTables(){
 for(const node of $$(".table-scroll"))node.classList.toggle("can-scroll",node.scrollWidth>node.clientWidth+1);
}
document.fonts.ready.then(checkTables);addEventListener("resize",checkTables);
let previouslyOpen;
addEventListener("beforeprint",()=>{previouslyOpen=$$(".depth").filter(x=>!x.open);previouslyOpen.forEach(x=>x.open=true)});
addEventListener("afterprint",()=>previouslyOpen?.forEach(x=>x.open=false));
})();
