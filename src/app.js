"use strict";
/* ===== קליפ חכם · חי אפליקציות ===== */
const $=s=>document.querySelector(s);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const uid=()=>Math.random().toString(36).slice(2,9);
const fmt=t=>{t=Math.max(0,t);const m=Math.floor(t/60),s=Math.floor(t%60);return m+":"+String(s).padStart(2,"0")};
function toast(m,ms){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("on"),ms||2600)}

const RATIOS={"16:9":16/9,"9:16":9/16,"1:1":1,"4:5":4/5,"4:3":4/3,"3:4":3/4,"21:9":21/9};
const RATIO_N={"auto":"אוטומטי<small>מתאים לבד לתמונות ולסרטונים</small>","16:9":"יוטיוב<small>לרוחב 16:9</small>","9:16":"שורטס · סטטוס<small>לאורך 9:16</small>","1:1":"ריבוע<small>1:1</small>","4:5":"אינסטגרם<small>4:5</small>","4:3":"מסך קלאסי<small>לרוחב 4:3</small>","3:4":"תמונה לאורך<small>3:4</small>","21:9":"קולנוע<small>רחב 21:9</small>","free":"מידה חופשית<small>רוחב × גובה</small>"};
/* צורת מסך: אחת מהרשימה, או מידה חופשית שנשמרת כ"רוחב:גובה" */
function ratioVal(r){if(RATIOS[r])return RATIOS[r];const m=/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(r||"");if(!m)return 0;const w=+m[1],h=+m[2];if(!(w>0&&h>0))return 0;return Math.min(4,Math.max(.25,w/h))}
const isFree=r=>!RATIOS[r]&&ratioVal(r)>0;
/* שורת "מידה חופשית": שני מספרים, רוחב וגובה */
function freeRow(host,cur,on){const m=/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(cur||"")||[0,"1920","1080"];const r=el("div","row freeR");
  const mk=v=>{const i=el("input");i.type="number";i.inputMode="numeric";i.min="1";i.value=v;return i};const w=mk(m[1]),h=mk(m[2]);
  const go=()=>{const a=+w.value,b=+h.value;if(a>0&&b>0)on(a+":"+b)};w.oninput=go;h.oninput=go;
  r.appendChild(el("span",null,"רוחב"));r.appendChild(w);r.appendChild(el("span","x","×"));r.appendChild(el("span",null,"גובה"));r.appendChild(h);host.appendChild(r);
  const n=el("div","freeN","כותבים את המידות שרוצים (למשל 1920 על 1080), והקליף ייצא בדיוק ביחס הזה.");host.appendChild(n);return r}
const STYLES={
  calm:{n:"🌿 רגוע",img:4.6,T:.9,vmax:15,cat:"🌿 רגוע",fx:[],fxp:0,end:"fadeOut",set:["fade","blur","memory","glow","leak","ink","drop","white","circle","fade","cover","flood"]},
  happy:{n:"🎉 שמח",img:3.3,T:.6,vmax:12,cat:"🎉 שמח",fx:["sparkle","confetti","bokeh"],fxp:.2,end:"irisOut",set:["fade","pushL","pushR","pushU","zoomIn","circle","wipe","cover","cube","blinds","blur","door","heart","star","clock","windmill","pane","page","roll","glow","leak","memory","rotY","fastL","fastR"]},
  energy:{n:"⚡ אנרגטי",img:2.2,T:.35,vmax:8,cat:"⚡ אנרגטי",fx:["heart","rgb","dazzle","shake","ghost"],fxp:.45,end:"whiteOut",set:["zoomIn","zoomOut","flash","glitch","spin","spinL","radial","swirlR","swirlL","scanR","scanL","fastL","fastR","fastU","fastD","diagDR","diagUL","cube","pixels","rotX"]},
  soul:{n:"🕯️ נשמה",img:4.8,T:1,vmax:15,cat:"🕯️ ניגוני נשמה",fx:["leak","bokeh","soul"],fxp:.3,end:"fadeOut",set:["fade","memory","glow","leak","blur","white","drop","ink","flood"]},
  moving:{n:"💖 מרגש",img:4.1,T:.9,vmax:14,cat:"💖 מרגש וחגיגי",fx:["sparkle","bokeh","leak"],fxp:.35,end:"irisOut",set:["fade","memory","glow","heart","leak","white","blur","circle","star","page"]},
  kids:{n:"🧒 ילדים",img:3,T:.55,vmax:10,cat:"🧒 ילדים",fx:["confetti","hearts","sparkle","heart"],fxp:.4,end:"irisOut",set:["heart","star","circle","pushL","pushR","cube","blinds","pane","windmill","page","clock","drop"]},
  funny:{n:"😂 מצחיק",img:2.6,T:.4,vmax:9,cat:"😂 מצחיק ומתיחות",fx:["shake","heart","sway","rgb"],fxp:.35,end:"irisOut",set:["fastL","fastR","fastU","spin","spinL","zoomIn","glitch","flash","pixels","swirlR","radial"]}
};
const TR=[["none","חיתוך חד","✂️",-1,"בסיסי"],["fade","דעיכה","🌫️",0,"בסיסי"],["black","דרך שחור","⚫",1,"בסיסי"],["white","דרך לבן","⚪",19,"בסיסי"],["blur","טשטוש","💧",15,"בסיסי"],["memory","זיכרון","💭",20,"בסיסי"],
["pushL","דחיפה שמאלה","⬅️",3,"החלקה"],["pushR","דחיפה ימינה","➡️",4,"החלקה"],["pushU","דחיפה למעלה","⬆️",5,"החלקה"],["pushD","דחיפה למטה","⬇️",6,"החלקה"],["cover","כיסוי","📄",16,"החלקה"],["door","דלת לצדדים","🚪",17,"החלקה"],["openV","דלת למעלה-למטה","↕️",23,"החלקה"],["roll","גלגול סרט","🎞️",35,"החלקה"],["page","דפדוף דף","📖",26,"החלקה"],
["circle","עיגול נפתח","⭕",10,"צורות"],["circle2","עיגול נסגר","🔘",29,"צורות"],["heart","לב","❤️",30,"צורות"],["star","כוכב","⭐",34,"צורות"],["clock","שעון","🕐",31,"צורות"],["windmill","טחנת רוח","🌬️",21,"צורות"],["pane","חלונות","🪟",22,"צורות"],["blinds","תריסים","📶",11,"צורות"],["wipe","ניגוב","🧹",12,"צורות"],["pixels","פיקסלים","🧩",13,"צורות"],["ink","דיו","🖋️",24,"צורות"],["drop","טיפת מים","💦",25,"צורות"],["blink","מצמוץ","👁️",27,"צורות"],
["cube","קוביה","🧊",18,"תלת־ממד"],["rotX","היפוך אנכי","🔃",32,"תלת־ממד"],["rotY","היפוך אופקי","🔄",33,"תלת־ממד"],
["zoomIn","זום פנימה","🔍",7,"אנרגטי"],["zoomOut","זום החוצה","🔭",8,"אנרגטי"],["spin","סחרור ימינה","🌀",9,"אנרגטי"],["spinL","סחרור שמאלה","🌪️",52,"אנרגטי"],["radial","פיצוץ מהמרכז","💥",36,"אנרגטי"],["swirlR","מערבולת ימינה","🍥",37,"אנרגטי"],["swirlL","מערבולת שמאלה","🌊",38,"אנרגטי"],["glitch","גליץ'","📺",14,"אנרגטי"],["scanR","סריקה ימינה","📡",39,"אנרגטי"],["scanL","סריקה שמאלה","🛰️",40,"אנרגטי"],["flash","הבזק","⚡",2,"אנרגטי"],
["fastL","מהיר שמאלה","⏪",41,"ספורט"],["fastR","מהיר ימינה","⏩",42,"ספורט"],["fastU","מהיר למעלה","⏫",43,"ספורט"],["fastD","מהיר למטה","⏬",44,"ספורט"],["diagDR","אלכסון ימינה-מטה","↘️",45,"ספורט"],["diagDL","אלכסון שמאלה-מטה","↙️",46,"ספורט"],["diagUR","אלכסון ימינה-מעלה","↗️",47,"ספורט"],["diagUL","אלכסון שמאלה-מעלה","↖️",48,"ספורט"],
["glow","זוהר","🌟",49,"אור"],["leak","דליפת אור","🌅",50,"אור"],["flood","שטף אור","🔦",28,"אור"]];
const FX=[["none","בלי אפקט",0,"בסיסי"],
["heart","פעימת לב",1,"קצב"],["sway","נדנוד",2,"קצב"],["soul","נשמה",3,"קצב"],["ghost","רוחות",4,"קצב"],["rgb","פיצול צבע",5,"קצב"],["dazzle","הבזקים",6,"קצב"],["shake","רעידה",28,"קצב"],
["irisIn","פתיחה בעיגול",31,"בסיסי"],["irisOut","הסוף (עיגול נסגר)",7,"בסיסי"],["fadeIn","כניסה משחור",11,"בסיסי"],["fadeOut","יציאה לשחור",12,"בסיסי"],["whiteIn","כניסה מלבן",9,"בסיסי"],["whiteOut","יציאה ללבן",10,"בסיסי"],["open","וילון נפתח",13,"בסיסי"],["close","וילון נסגר",14,"בסיסי"],["fisheye","עין הדג",8,"בסיסי"],["mirrorH","מראה לצדדים",32,"בסיסי"],["mirrorV","מראה למעלה-למטה",33,"בסיסי"],
["paper","מסגרת נייר קרוע",15,"סרט"],["oldfilm","סרט ישן",16,"סרט"],["vhs","וידאו ישן",17,"סרט"],["leak","דליפת אור",29,"סרט"],
["sparkle","נצנוצים",18,"אווירה"],["bokeh","בועות אור",19,"אווירה"],["confetti","קונפטי",20,"אווירה"],["snow","שלג",21,"אווירה"],["fireworks","זיקוקים",22,"אווירה"],["disco","דיסקו",23,"אווירה"],["scan","פס אור מבריק",24,"אווירה"],["hearts","לבבות",25,"אווירה"],
["zoomIn","זום איטי פנימה",26,"תנועה"],["zoomOut","זום איטי החוצה",27,"תנועה"]];
const FXK=Object.fromEntries(FX.map(t=>[t[0],t[2]]));
const TRK=Object.fromEntries(TR.map(t=>[t[0],t[3]]));
const FILT={none:["מקורי",{}],bright:["בהיר",{br:.08,co:.15,sa:.3}],warm:["חם",{wa:.9,sa:.12,br:.02,sp:.25,shc:[.45,.35,.3],hic:[1,.75,.45]}],cool:["קריר",{wa:-.9,co:.1,sa:-.05,sp:.25,shc:[.2,.35,.55],hic:[.75,.9,1]}],
  story:["סיפור",{fa:.3,wa:.45,sa:-.3,vi:.45,co:.1,sp:.3,shc:[.35,.28,.22],hic:[1,.88,.7]}],vintage:["וינטג'",{ta:.55,tint:[1.12,.96,.72],fa:.35,vi:.6,co:.1}],bw:["שחור לבן",{sa:-1,co:.3,vi:.25}],
  drama:["דרמטי",{co:.5,sa:-.35,vi:.75,br:-.06,sp:.35,shc:[.15,.3,.4],hic:[1,.8,.6]}],gold:["זהוב",{wa:1.1,sa:.3,co:.15,vi:.3,ta:.2,tint:[1.15,.98,.6]}],dream:["חלומי",{fa:.3,br:.1,sa:.25,ta:.2,tint:[1.05,.92,1.1],vi:.2}],
  cine:["קולנוע",{co:.25,sa:.1,sp:.55,shc:[.05,.4,.5],hic:[1,.7,.4],vi:.4}],noir:["נואר",{sa:-1,co:.7,vi:.9,br:-.05}],summer:["קיץ",{wa:.5,sa:.45,br:.06,co:.1}],winter:["חורף",{wa:-.7,sa:-.35,br:.08,fa:.15}],
  pink:["ורוד רך",{ta:.3,tint:[1.12,.9,1.05],fa:.2,br:.06,sa:.1}],retro:["רטרו 80",{sp:.6,shc:[.4,.1,.6],hic:[1,.6,.4],sa:.3,co:.2}],pop:["צבעוני חזק",{sa:.7,co:.3}]};
const MOT={none:"בלי תנועה",in:"זום פנימה",out:"זום החוצה",left:"תזוזה שמאלה",right:"תזוזה ימינה",up:"תזוזה למעלה",down:"תזוזה למטה"};
const ADJ=[["br","בהירות"],["co","ניגודיות"],["sa","רוויה"],["wa","חמימות"],["vi","הצללת פינות"],["fa","דהייה"]];

/* ספריית המנגינות המובנות (הקבצים בתיקייה music) */
const LIB=[
  {id:"nigun-arba-bavot",n:"ניגון ארבע בבות",cat:"🕯️ ניגוני נשמה",dur:132},
  {id:"nigun-breslov-2",n:"ניגון ברסלב 2",cat:"🕯️ ניגוני נשמה",dur:139},
  {id:"nigun-haneshamot",n:"ניגון הנשמות",cat:"🕯️ ניגוני נשמה",dur:119},
  {id:"shabat",n:"שבת",cat:"🕯️ ניגוני נשמה",dur:115},
  {id:"nigun",n:"ניגון",cat:"🕯️ ניגוני נשמה",dur:120},
  {id:"shkia-shketa",n:"שקיעה שקטה",cat:"🌿 רגוע",dur:126},
  {id:"zichronot",n:"זיכרונות",cat:"🌿 רגוע",dur:134},
  {id:"yom-yafe",n:"יום יפה",cat:"🎉 שמח",dur:128},
  {id:"chagiga",n:"חגיגה משפחתית",cat:"🎉 שמח",dur:113},
  {id:"kol-hakoach",n:"כל הכוח",cat:"⚡ אנרגטי",dur:122},
  {id:"rikud",n:"ריקוד",cat:"⚡ אנרגטי",dur:129},
  {id:"chupa",n:"חופה",cat:"💖 מרגש וחגיגי",dur:112},
  {id:"rega-gadol",n:"רגע גדול",cat:"💖 מרגש וחגיגי",dur:127},
  {id:"mischak",n:"משחק",cat:"🧒 ילדים",dur:124},
  {id:"yeladim-vechayot",n:"ילדים וחיות",cat:"🧒 ילדים",dur:117},
  {id:"balagan",n:"בלגן",cat:"😂 מצחיק ומתיחות",dur:112},
  {id:"matzlema-nisteret",n:"מצלמה נסתרת",cat:"😂 מצחיק ומתיחות",dur:68},
  {id:"pasposim",n:"פספוסים",cat:"😂 מצחיק ומתיחות",dur:126},
  {id:"hitganvut",n:"התגנבות",cat:"😂 מצחיק ומתיחות",dur:120},
  {id:"mashehu-omed",n:"משהו עומד לקרות",cat:"😂 מצחיק ומתיחות",dur:64},
  {id:"mirdaf",n:"מרדף",cat:"😂 מצחיק ומתיחות",dur:80},
  {id:"kishalon",n:"כישלון מפואר",cat:"😂 מצחיק ומתיחות",dur:94}
];
const M=new Map();              // קבצי המדיה
let P=newProject();             // הפרויקט
function newProject(){return{v:1,ratio:"auto",style:"happy",clips:[],tracks:[],opts:{xf:2.5,mvol:1}}}
let sel=-1,playing=false,pos=0,t0=0,exporting=false;
let L={s:[],T:[],total:0};

/* ---------- אייקונים תלת־ממדיים במקום אימוג'י ---------- */
const ICO={"➕":"add","🆕":"newclip","🎲":"dice","📐":"ratio","🎵":"music","📊":"viz","⏱️":"dur","⏱":"dur","✂️":"split","✂":"split","🔀":"trans","🖼️":"bg","🖼":"bg","🎚️":"adj","🎚":"adj","🔮":"filt","🪄":"fx","🎥":"mot","⏩":"speed","🔊":"vol","🗣️":"vol","🗣":"vol","⟳":"rot","⇋":"flip","⧉":"dup","🗑️":"del","🗑":"del","⬇️":"export","🏠":"home","📁":"folder","💿":"libs","🔄":"update",
 "🎬":"clapper","✨":"sparkles","📤":"share","💾":"save","🔇":"mute","✏️":"pencil","✏":"pencil","↩️":"back","↩":"back","💡":"bulb","🌐":"globe","⭐":"star","🎼":"clef","🌿":"leaf","🎉":"party","⚡":"bolt","🕯️":"candle","🕯":"candle","💖":"heart","💜":"heart","🧒":"bear","😂":"jack","📺":"tv","🍃":"leafnote","💥":"burst","🎻":"violin","📻":"radio","💧":"drop","🪞":"mirror","🎨":"palette","⛶":"expand","↶":"undo","↷":"redo","✕":"close","🎞️":"clapper","🎞":"clapper","⏪":"back","🔉":"vol","📥":"export"};
const TXT_RE=/([▶◀↗↔⬆⬇⏺⏸↑➜])(?!\uFE0E)\uFE0F?/g;
const ICO_RE=new RegExp("("+Object.keys(ICO).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")\uFE0F?","g");
function iconize(root){if(root.nodeType===1){const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const ts=[];while(tw.nextNode())ts.push(tw.currentNode);for(const n of ts){const p=n.parentNode;if(!p||p.nodeName==="SCRIPT"||p.nodeName==="STYLE")continue;TXT_RE.lastIndex=0;if(TXT_RE.test(n.nodeValue)){TXT_RE.lastIndex=0;const v=n.nodeValue.replace(TXT_RE,"$1\uFE0E");if(v!==n.nodeValue)n.nodeValue=v}}}const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;if(!p||p.nodeName==="SCRIPT"||p.nodeName==="STYLE"||p.nodeName==="TITLE")return 2;ICO_RE.lastIndex=0;return ICO_RE.test(n.nodeValue)?1:2}});const list=[];while(w.nextNode())list.push(w.currentNode);
  for(const n of list){const f=document.createDocumentFragment();let last=0;const t=n.nodeValue;ICO_RE.lastIndex=0;let m;
    while((m=ICO_RE.exec(t))){if(m.index>last)f.appendChild(document.createTextNode(t.slice(last,m.index)));const im=document.createElement("img");im.className="i3";im.alt="";im.src="icons/"+ICO[m[1]]+".png";f.appendChild(im);last=m.index+m[0].length}
    if(last<t.length)f.appendChild(document.createTextNode(t.slice(last)));n.parentNode.replaceChild(f,n)}}
iconize(document.body);new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData"){if(m.target.parentNode)iconize(m.target.parentNode)}else for(const x of m.addedNodes){if(x.nodeType===1)iconize(x);else if(x.nodeType===3&&x.parentNode)iconize(x.parentNode)}}}).observe(document.body,{childList:true,subtree:true,characterData:true});
/* ---------- שמירה בטלפון (IndexedDB) ---------- */
let dbp=null;
function db(){return dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open("klip-chacham",1);r.onupgradeneeded=()=>{r.result.createObjectStore("files");r.result.createObjectStore("kv")};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))}
async function idb(store,mode,fn){try{const d=await db();return await new Promise((ok,no)=>{const tx=d.transaction(store,mode);const q=fn(tx.objectStore(store));tx.oncomplete=()=>ok(q&&q.result);tx.onerror=tx.onabort=()=>no(tx.error)})}catch(e){console.warn("idb",e);return null}}
let saveH=0;
let PID=uid(),PIDX=[];   // הפרויקט הפתוח, ורשימת כל הקליפים השמורים
const pname=()=>{const d=new Date();return"קליפ "+d.getDate()+"/"+(d.getMonth()+1)+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
function saveNow(){clearTimeout(saveH);if(!PID)return Promise.resolve();let e=PIDX.find(x=>x.id===PID);if(!M.size&&!e)return Promise.resolve();
  if(!e){e={id:PID,name:P.name||pname()};PIDX.unshift(e)}P.name=e.name;const vis=[...M.values()].filter(m=>m.kind!=="audio");layout();
  e.upd=Date.now();e.n=M.size;e.dur=P.clips.length?L.total:0;e.thumb=((P.clips[0]&&media(P.clips[0]))||vis[0]||{}).thumb||"";
  return idb("kv","readwrite",s=>{s.put(JSON.stringify(P),"proj:"+PID);s.put(JSON.stringify(PIDX),"projects");s.put(PID,"cur")})}
function saveSoon(){clearTimeout(saveH);saveH=setTimeout(saveNow,700)}
async function filesOf(pid){try{const d=await db();return await new Promise(ok=>{const out=[];const cur=d.transaction("files").objectStore("files").openCursor();cur.onsuccess=()=>{const c=cur.result;if(c){if(pid===null||c.value.pid===pid)out.push([c.key,c.value]);c.continue()}else ok(out)};cur.onerror=()=>ok(out)})}catch(e){return[]}}

/* ---------- קליטת קבצים ---------- */
function kindOf(f){const t=f.type||"",n=(f.name||"").toLowerCase();
  if(t.startsWith("image/")||/\.(jpe?g|png|webp|gif|bmp|avif)$/.test(n))return"image";
  if(t.startsWith("video/")||/\.(mp4|mov|webm|mkv|3gp|m4v)$/.test(n))return"video";
  if(t.startsWith("audio/")||/\.(mp3|m4a|wav|ogg|aac|flac|opus)$/.test(n))return"audio";return null}
const once=(e,ev,ms)=>new Promise((ok,no)=>{const f=()=>{clearTimeout(h);e.removeEventListener(ev,f);e.removeEventListener("error",g);ok()},g=()=>{clearTimeout(h);e.removeEventListener(ev,f);e.removeEventListener("error",g);no(new Error("media"))};e.addEventListener(ev,f);e.addEventListener("error",g);const h=setTimeout(f,ms||8000)});
function thumbOf(src,w,h){const s=96/Math.min(w,h),c=el("canvas");c.width=Math.max(2,Math.round(w*s));c.height=Math.max(2,Math.round(h*s));c.getContext("2d").drawImage(src,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.7)}
async function importFile(file,id,persist){
  const kind=kindOf(file);if(!kind)throw new Error("סוג קובץ לא נתמך");
  const m={id:id||uid(),kind,name:file.name||kind,file,url:URL.createObjectURL(file),date:file.lastModified||Date.now()};
  if(kind==="image"){const b=await createImageBitmap(file,{imageOrientation:"from-image"});m.w=b.width;m.h=b.height;m.thumb=thumbOf(b,b.width,b.height);b.close()}
  else if(kind==="video"){const v=el("video");v.muted=true;v.playsInline=true;v.preload="auto";v.src=m.url;await once(v,"loadedmetadata");
    if(!v.videoWidth)throw new Error("לא הצלחתי לפתוח את הסרטון");m.w=v.videoWidth;m.h=v.videoHeight;m.dur=isFinite(v.duration)?v.duration:0;
    try{v.currentTime=Math.min(.4,m.dur/2);await once(v,"seeked",4000);m.thumb=thumbOf(v,m.w,m.h)}catch(e){m.thumb=""}
    v.removeAttribute("src");v.load();if(m.dur<.3)throw new Error("הסרטון קצר מדי")}
  else{const ab=await file.arrayBuffer();const oc=new OfflineAudioContext(2,1,48000);m.buf=await oc.decodeAudioData(ab);m.dur=m.buf.duration;const bt=detectBeats(m.buf);m.beats=bt.beats;m.bpm=bt.bpm}
  M.set(m.id,m);
  if(persist)await idb("files","readwrite",s=>s.put({blob:file,name:m.name,type:file.type,date:m.date,pid:PID},m.id));
  return m}
async function addFiles(files,intoEditor){
  files=[...files].filter(kindOf);if(!files.length){toast("לא נמצאו תמונות, סרטונים או שירים");return[]}
  busy("מכין את הקבצים…","");const out=[];let bad=0;
  for(let i=0;i<files.length;i++){busyP(i/files.length,(i+1)+" מתוך "+files.length);
    try{const m=await importFile(files[i],null,true);out.push(m);if(m.kind==="audio")await libPut(files[i],m.dur)}catch(e){bad++;console.warn(e)}}
  busyOff();if(bad)toast(bad+" קבצים לא נפתחו ודילגתי עליהם");
  if(intoEditor&&out.length){pushUndo();const st=STYLES[P.style];
    for(const m of out){if(m.kind==="audio")P.tracks.push({m:m.id,a:0,b:m.dur,vol:1});else P.clips.splice(sel>=0?++sel:P.clips.length,0,mkClip(m,st,P.clips.length))}
    changed(true)}
  saveSoon();renderStart();if(!intoEditor)setTimeout(askVideoSound,350);return out}
function askVideoSound(){if(P.opts.vAsked)return;const all=[...M.values()];if(!all.some(m=>m.kind==="audio")||!all.some(m=>m.kind==="video"&&m.id!==P.outro))return;
  const b=sheet("🔊 מה לעשות עם הקול של הסרטונים?","העלית גם שיר וגם סרטונים. לפעמים בסרטון יש מוזיקה או דיבור משלו. בחר מה יישמע בקליף:");
  const pick=k=>{P.opts.vmode=k;P.opts.vAsked=true;P.vm={};P.clips.forEach(c=>{if(isVid(c)&&!c.outro)c.vol=defVol(media(c))});saveSoon();closeSheet();renderStart();
    toast(k==="off"?"🔇 הסרטונים מושתקים – שומעים רק את השיר":k==="on"?"🔊 השיר וקול הסרטונים יחד":"🎵 השיר מתנגן, וכשמדברים בסרטון הוא יורד",3500)};
  for(const[k,t,d]of[["off","🔇 להשתיק את הסרטונים","שומעים רק את השיר שהעלית. הכי מתאים כשבסרטון יש מוזיקה אחרת."],["on","🔊 לשלב את השיר עם קול הסרטונים","שומעים את שניהם ביחד."],["auto","🎵 אוטומטי + רגעי דיבור","השיר מתנגן, ובמקומות שמדברים בסרטון השיר יורד ושומעים את הדיבור."]]){
    const bt=el("button","btn"+(k==="off"?" pri":""));bt.style.cssText="width:100%;text-align:right;margin:6px 0;padding:12px 14px;display:block";const a=el("div","",t);a.style.cssText="font-weight:800;font-size:16px";const z=el("div","",d);z.style.cssText="font-size:13px;opacity:.8;margin-top:3px";bt.append(a,z);bt.onclick=()=>pick(k);b.appendChild(bt)}
  const n=el("div","row");n.style.cssText="font-size:12.5px;color:var(--mut);margin-top:6px";n.textContent="אפשר לשנות אחר כך לכל סרטון בנפרד, בכפתור הרמקול שעל התמונה הקטנה שלו.";b.appendChild(n)}

/* ---------- זיהוי קצב ---------- */
function detectBeats(buf){
  try{const sr=buf.sampleRate,hop=512,n=Math.min(Math.floor(buf.length/hop),Math.floor(150*sr/hop));if(n<200)return{bpm:0,beats:[]};
    const a=buf.getChannelData(0),b=buf.numberOfChannels>1?buf.getChannelData(1):a,env=new Float32Array(n),on=new Float32Array(n);
    for(let i=0;i<n;i++){let s=0;const o=i*hop;for(let j=0;j<hop;j+=2){const x=(a[o+j]+b[o+j])*.5;s+=x*x}env[i]=Math.log(1+2000*s/hop)}
    for(let i=1;i<n;i++)on[i]=Math.max(0,env[i]-env[i-1]);
    const fps=sr/hop,l0=Math.floor(fps*60/180),l1=Math.ceil(fps*60/70);let best=0,bl=l0;const sc=[];
    for(let lag=l0;lag<=l1;lag++){let s=0;for(let i=0;i+lag<n;i++)s+=on[i]*on[i+lag];const bpm=60*fps/lag,w=Math.exp(-.5*Math.pow(Math.log2(bpm/120)/.8,2));s*=w;sc[lag]=s;if(s>best){best=s;bl=lag}}
    let per=bl;if(bl>l0&&bl<l1){const y0=sc[bl-1],y1=sc[bl],y2=sc[bl+1],d=y0-2*y1+y2;if(d)per=bl+.5*(y0-y2)/d}
    let bp=0,bs=-1;for(let ph=0;ph<per;ph++){let s=0;for(let t=ph;t<n;t+=per)s+=on[Math.round(t)]||0;if(s>bs){bs=s;bp=ph}}
    const beats=[],tot=buf.length/hop;for(let t=bp;t<tot;t+=per)beats.push(t*hop/sr);
    return{bpm:Math.round(60*fps/per),beats}}catch(e){return{bpm:0,beats:[]}}}

/* ---------- ציר הזמן ---------- */
const media=c=>M.get(c.m);
const isVid=c=>{const m=media(c);return m&&m.kind==="video"};
const lpN=c=>Math.max(1,Math.round(c.loop||1)),segD=c=>(c.b-c.a)/c.speed;
// וריאציות מהירות לכל סיבוב של לופ: כל סיבוב מנגן את כל הקטע לפי תבנית אחרת, לפי הסדר
const LVARS=[["n","רגיל",[1]],["n-s-n","רגיל ← איטי ← רגיל",[1,.35,1]],["f-s-f","מהיר ← איטי ← מהיר",[2.5,.4,2.5]],["s-n","איטי ← רגיל",[.4,1]],["n-f","רגיל ← מהיר",[1,2.5]],["f-n-s","מהיר ← רגיל ← איטי",[2.5,1,.35]],["n-s-f","רגיל ← איטי ← מהיר",[1,.35,2.5]],["s","הכל איטי",[.4]],["f","הכל מהיר",[2.5]]];
const LPC=new WeakMap();
function lplan(c){const vs=(c.vars||[]).map(k=>LVARS.find(x=>x[0]===k)).filter(Boolean),n=lpN(c),len=Math.max(.05,c.b-c.a),sp=c.speed||1;
  const key=[c.a,c.b,sp,n,c.pp?1:0,vs.map(v=>v[0]).join(",")].join("|");const h=LPC.get(c);if(h&&h.key===key)return h;
  const pats=vs.length?vs.map(v=>v[2]):[[1]];const its=[];let T=0;
  for(let k=0;k<n;k++){const pat=pats[k%pats.length],w=pat.map(x=>x<1?.6:1),W=w.reduce((a,b)=>a+b,0);let s0=0,d0=0;const parts=pat.map((x,j)=>{const l=len*w[j]/W,e=x*sp,d=l/e,pt={s0,len:l,sp:e,t0:d0,d};s0+=l;d0+=d;return pt});
    its.push({t0:T,d:d0,parts,back:!!c.pp&&k%2===1,pat:k%pats.length});T+=d0}
  const r={key,its,total:T};LPC.set(c,r);return r}
const cdur=c=>isVid(c)?Math.max(.2,lplan(c).total):c.dur;
function layout(){const n=P.clips.length,s=[],T=[];let t=0;
  for(let i=0;i<n;i++){s[i]=t;const c=P.clips[i];let d=0;
    if(i<n-1&&c.tr&&c.tr.t!=="none")d=Math.max(0,Math.min(c.tr.d,.45*cdur(c),.45*cdur(P.clips[i+1])));
    T[i]=d;t+=cdur(c)-d}
  L={s,T,total:n?t:0};return L}
function frameAt(t){const n=P.clips.length;if(!n)return null;t=clamp(t,0,Math.max(0,L.total-1e-4));
  let i=0;for(let k=n-1;k>=0;k--)if(L.s[k]<=t){i=k;break}
  if(i>0&&L.T[i-1]>0&&t<L.s[i]+L.T[i-1])return{a:i-1,b:i,p:(t-L.s[i])/L.T[i-1],t};
  return{a:i,b:-1,p:0,t}}
function outAspect(){return ratioVal(P.ratio)||9/16}
/* אוטומטי: הצורה שהכי קרובה לרוב התמונות והסרטונים, כדי שכמה שפחות ייחתך או יקבל שוליים */
function autoRatio(){const C=["16:9","9:16","1:1","4:5","4:3","3:4"],v={};let any=0;
  for(const m of M.values()){if(m.kind==="audio"||!(m.w>0&&m.h>0))continue;const a=Math.log(m.w/m.h);let best=C[0],bd=9;for(const k of C){const d=Math.abs(a-Math.log(RATIOS[k]));if(d<bd){bd=d;best=k}}v[best]=(v[best]||0)+(m.kind==="video"?2:1);any=1}
  if(!any)return"9:16";return Object.entries(v).sort((a,b)=>b[1]-a[1])[0][0]}
function effAspect(c,raw){const m=media(c);let a=m.w/m.h;a=c.rot%2?1/a:a;const k=raw?null:crq(c);return k?a*k[2]/k[3]:a}
// גזירה: c.cr=[שמאל,למעלה,ימין,למטה] – כמה חלק נחתך מכל צד (כפי שרואים על המסך). מחזיר [x0,y0,w,h] במרחב הציור
let cropEdit=null;
function crq(c){if(cropEdit===c.id)return null;const r=c.cr;if(!r||!(r[0]||r[1]||r[2]||r[3]))return null;return[r[0],CR_YFLIP?r[1]:r[3],1-r[0]-r[2],1-r[1]-r[3]]}
const CR_YFLIP=true;
function autoFit(c){const r=effAspect(c)/outAspect();c.fit=(r>.78&&r<1.28)?"fill":"fit"}
const byDate=(x,y)=>(x.date-y.date)||x.name.localeCompare(y.name,undefined,{numeric:true});
function orderVis(){const o=P.order||[],ix=id=>{const i=o.indexOf(id);return i<0?1e9:i};return[...M.values()].filter(m=>m.kind!=="audio"&&m.id!==P.outro).sort(byDate).sort((a,b)=>ix(a.id)-ix(b.id))}
function defVol(m){const vm=P.vm||{};if(vm[m.id]!=null)return vm[m.id];const md=P.opts.vmode||"auto";return md==="on"?1:md==="off"?0:((P.tracks.length||[...M.values()].some(x=>x.kind==="audio"))?0:1)}
function setMediaVol(mid,v){(P.vm||(P.vm={}))[mid]=v;P.clips.forEach(c=>{if(c.m===mid)c.vol=v})}
const vLen=(m,st)=>P.opts.full?m.dur:Math.min(m.dur,st.vmax);
function mkClip(m,st,i){const c={id:uid(),m:m.id,dur:st.img,a:0,b:m.kind==="video"?vLen(m,st):0,speed:1,fit:"fit",fa:true,bg:"blur",col:"#000000",scale:1,rot:0,flip:false,motion:"none",adj:{},filt:"none",fx:"none",vol:m.kind==="video"?defVol(m):1,tr:{t:"fade",d:st.T}};
  autoFit(c);if(m.kind==="image")c.motion=pickMotion(c,i);c.tr.t=st.set[Math.floor(Math.random()*st.set.length)];return c}
function pickMotion(c,i){const a=c.fit==="fill"?["in","out","left","right","in","out"]:["in","out"];return a[(i+Math.floor(Math.random()*2))%a.length]}

/* ---------- המוח: בניית קליפ אוטומטית ---------- */
function autoBuild(keepOrder){
  const st=STYLES[P.style]||STYLES.happy;P.clips=P.clips.filter(c=>!c.outro&&!(keepOrder&&c.rep));
  if(!ratioVal(P.ratio))P.ratio=autoRatio();
  if(!keepOrder){const au=[...M.values()].filter(m=>m.kind==="audio");P.tracks=au.map(m=>({m:m.id,a:0,b:m.dur,vol:1}));
    const vis=orderVis();
    P.clips=vis.map((m,i)=>mkClip(m,st,i))}
  else P.clips.forEach((c,i)=>{const m=media(c);c.dur=st.img;if(m.kind==="video"){c.a=0;c.speed=1;c.b=vLen(m,st)}else c.motion=pickMotion(c,i);if(c.fa)autoFit(c)});
  let last="";P.clips.forEach((c,i)=>{let t;do{t=st.set[Math.floor(Math.random()*st.set.length)]}while(t===last&&st.set.length>2);last=t;c.tr={t,d:st.T};c.vol=isVid(c)?defVol(media(c)):1;c.fx=(st.fx&&st.fx.length&&Math.random()<st.fxp)?st.fx[Math.floor(Math.random()*st.fx.length)]:"none";c.fxs=1;c.fxi=1});
  if(P.clips.length>1&&st.end){const z=P.clips[P.clips.length-1];if(z.fx==="none")z.fx=st.end}if(P.clips.length&&P.clips[0].fx==="none")P.clips[0].fx="fadeIn";
  fitToMusic(st)}
/* ממלא את כל אורך השיר: הקטעים חוזרים על עצמם לפי הסדר עד שהשיר נגמר, והאחרון מתקצר בדיוק לסוף */
function fillToMusic(){P.clips=P.clips.filter(c=>!c.outro);layout();const ML0=musicLen(),om=outroMedia(),OL=om?(om.kind==="video"?om.dur:4)-.8:0,ML=Math.max(0,ML0-OL);if(ML0<=0||!P.clips.filter(c=>!c.rep).length){addOutro();return 0}
  P.clips=P.clips.filter(c=>!c.rep);layout();if(L.total>=ML-.05){addOutro();return 0}
  const base=P.clips.slice();let k=0,added=0;
  const st=STYLES[P.style]||STYLES.happy,vary=base.length<3||base.every(c=>c.tr&&base[0].tr&&c.tr.t===base[0].tr.t);let lt=base[base.length-1].tr?base[base.length-1].tr.t:"";
  const endFx=FX_EDGE.includes(base[base.length-1].fx)?base[base.length-1].fx:"";
  const SOFT=["fade","blur","glow","memory","fade","leak"],hasV=base.some(isVid);
  while(L.total<ML-.05&&added<600){const bi=k%base.length,r=Math.floor(k/base.length);k++;const c=JSON.parse(JSON.stringify(base[bi]));c.id=uid();c.rep=1;
    if(FX_EDGE.includes(c.fx))c.fx="none";                                   // פתיחה וסיום שייכים רק לתחילת הקליף ולסופו
    if(hasV){// שכפול "שקוף": כל חזרה נראית כמו צילום אחר – היפוך, זום, מיקום, מהירות וקטע אחר מהסרטון, עם מעבר רך וארוך
      const sc=[1.08,1.16,1.04,1.2,1.12][r%5];c.flip=r%2===0?!base[bi].flip:!!base[bi].flip;c.scale=(base[bi].scale||1)*sc;c.ox=((r*.61)%1-.5)*.5*(sc-1)/sc*2;c.oy=((r*.37)%1-.5)*.4*(sc-1)/sc*2;
      if(isVid(c)){const m=media(c),len=c.b-c.a;c.speed=[.9,1.1,.85,1,1.15][r%5];c.loop=1;c.vars=[];c.pp=false;if(m.dur>len+.5){const a=((r+1)*.382%1)*(m.dur-len);c.a=a;c.b=a+len}}
      else c.motion=["in","out","left","right"][r%4];
      c.fx="none";c.tr={t:SOFT[(k+r)%SOFT.length],d:1.2};if(bi===base.length-1||base.length===1){}if(base[bi].tr)base[bi].tr={t:base.length===1?"fade":base[bi].tr.t,d:Math.max(base[bi].tr.d||.6,base.length===1?1.2:.6)}}
    else if(vary&&c.tr){let t,g=0;do{t=st.set[Math.floor(Math.random()*st.set.length)]}while(t===lt&&g++<20);c.tr.t=t;lt=t}
    P.clips.push(c);added++;layout()}
  if(added){for(const c of base)if(c!==base[0]&&FX_EDGE.includes(c.fx))c.fx="none";if(base.length===1&&base[0].fx!=="fadeIn"&&FX_EDGE.includes(base[0].fx))base[0].fx="fadeIn";
    if(vary&&base[base.length-1].tr&&base.length===1){/* המעבר הראשון נשאר כפי שנבחר */}
    if(endFx&&endFx!=="fadeIn")P.clips[P.clips.length-1].fx=endFx;else if(st.end)P.clips[P.clips.length-1].fx=st.end}
  // הקטע האחרון נגמר יחד עם השיר
  for(let g=0;g<3;g++){const over=L.total-ML;if(over<=.02)break;const z=P.clips[P.clips.length-1];
    if(cdur(z)-over>=.8){if(isVid(z))z.b-=over*(z.b-z.a)/Math.max(.05,cdur(z));else z.dur-=over}
    else if(z.rep&&P.clips.length>1){P.clips.pop();added--}else break;
    layout()}
  addOutro();return added}
/* סרטון סיום (פרסומת/לוגו): תמיד נכנס רק בסוף, אחרי מעבר רך */
function outroMedia(){return P.outro&&M.has(P.outro)?M.get(P.outro):null}
function addOutro(){P.clips=P.clips.filter(c=>!c.outro);const m=outroMedia();if(!m||!P.clips.length){layout();return}
  const st=Object.assign({},STYLES[P.style]||STYLES.happy,{img:4,vmax:9999});const c=mkClip(m,st,P.clips.length);c.outro=1;c.fx="none";c.motion="none";if(isVid(c)){c.a=0;c.b=m.dur;c.speed=1;c.vol=P.opts.outroMute?0:1;if(P.tracks.length&&c.vol>0)c.duck=true}
  const pv=P.clips[P.clips.length-1];if(FX_EDGE.includes(pv.fx))pv.fx="none";pv.tr={t:"fade",d:.9};c.tr={t:"fade",d:.6};P.clips.push(c);layout()}
function musicLen(){const X=xf();let s=0;P.tracks.forEach(t=>s+=t.b-t.a);return Math.max(0,s-X*Math.max(0,P.tracks.length-1))}
function xf(){let mn=1e9;P.tracks.forEach(t=>mn=Math.min(mn,t.b-t.a));return P.tracks.length>1?Math.max(0,Math.min(P.opts.xf,mn/3)):0}
function fitToMusic(st,noStretch){st=st||STYLES[P.style]||STYLES.happy;layout();
  const ML=musicLen();const imgs=P.clips.filter(c=>!isVid(c));
  if(!noStretch&&ML>0&&imgs.length){let it=0;imgs.forEach(c=>it+=c.dur);const need=(ML-(L.total-it))/it;const f=clamp(need,1,1.6);if(f>1.01)imgs.forEach(c=>c.dur*=f)}
  layout();
  // חיתוכים על הביט
  const beats=beatGrid(L.total+20);if(beats.length<4)return;
  let S=0;for(let i=0;i<P.clips.length-1;i++){const c=P.clips[i];let T=L.T[i];const mid=S+cdur(c)-T/2;
    let b=nearest(beats,mid),d=b-mid;if(Math.abs(d)<=.7){
      if(!isVid(c)){if(c.dur+d>=1.2)c.dur+=d}
      else if(!P.opts.full){const nb=c.b+d*(c.b-c.a)/Math.max(.05,cdur(c));if(nb<=media(c).dur&&nb-c.a>=1.5*c.speed)c.b=nb}}
    layout();S=L.s[i+1]}
  layout()}
function nearest(arr,x){let lo=0,hi=arr.length-1;while(hi-lo>1){const md=(lo+hi)>>1;if(arr[md]<x)lo=md;else hi=md}return Math.abs(arr[lo]-x)<Math.abs(arr[hi]-x)?arr[lo]:arr[hi]}
function musicSegs(total){const segs=[],n=P.tracks.length;if(!n||total<=0)return segs;const X=xf();let at=0,i=0;
  while(at<total&&i<400){const tr=P.tracks[i%n],m=M.get(tr.m),len=tr.b-tr.a;if(!m||len<.5){i++;if(i>n*2&&!segs.length)break;continue}
    segs.push({m,at,off:tr.a,dur:len,fi:segs.length?X:.05,fo:X,vol:tr.vol});at+=len-X;i++}
  for(const s of segs)if(s.at+s.dur>total){s.dur=total-s.at;s.fo=Math.min(2.5,s.dur/2)}
  if(segs.length){const z=segs[segs.length-1];if(z.fo<.5)z.fo=Math.min(2.5,z.dur/2)}
  return segs.filter(s=>s.dur>.05)}
function beatGrid(total){const out=[];for(const s of musicSegs(total)){const bb=s.m.beats||[];for(const b of bb){if(b<s.off)continue;if(b>s.off+s.dur)break;out.push(s.at+b-s.off)}}return out.sort((a,b)=>a-b)}

/* ---------- WebGL ---------- */
const cv=$("#cv");let gl,PR={},TA,TB,TC,S1,S2,quad,vtex=[],curT=0,vizTex=null,vizEdit=false,vizSz=null;
const FS_IMG="precision mediump float;varying vec2 v;uniform sampler2D uS;void main(){gl_FragColor=texture2D(uS,v);}";
const VS="attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
const FS_CLIP=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D uS,uBl;uniform float uOA,uZoom,uPx;uniform vec2 uFg,uPan;uniform mat2 uM;uniform int uBg;uniform vec3 uCol,uTint;uniform vec4 uCr;
uniform float uBr,uCo,uSa,uWa,uVi,uFa,uTa,uSp;uniform vec3 uShc,uHic;
vec3 adj(vec3 c){c+=uBr;c=(c-.5)*(1.+uCo)+.5;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.+uSa);c*=vec3(1.+.22*uWa,1.+.05*uWa,1.-.28*uWa);
l=clamp(dot(c,vec3(.299,.587,.114)),0.,1.);c=mix(c,vec3(l)*uTint,uTa);c+=uSp*((1.-l)*(uShc-.5)*.55+l*(uHic-.5)*.45);c=mix(c,(c-.5)*.62+.56,uFa);return clamp(c,0.,1.);}
void main(){vec2 p=(v-.5)*vec2(uOA,1.);vec2 q=(p-uPan)/uZoom;vec2 s=q/(2.*uFg);vec2 d=(abs(s)-.5)*2.*uFg*uZoom;float od=max(d.x,d.y);
vec2 sc=uCr.xy+(s+.5)*uCr.zw-.5;vec3 fg=adj(texture2D(uS,uM*sc+.5).rgb);vec3 bg=uCol;
if(uBg==1){vec2 b=(v-.5)/1.1+.5;bg=texture2D(uBl,vec2(b.x,1.-b.y)).rgb*.7;}
else if(uBg==3){vec2 m=1.-abs(mod(s+.5,2.)-1.);bg=adj(texture2D(uS,uM*(uCr.xy+m*uCr.zw-.5)+.5).rgb)*.62;}
if(uBg!=0)bg*=1.-exp(-max(od,0.)*42.)*.5;
float a=1.-smoothstep(-uPx,uPx,od);vec3 c=mix(bg,fg,a);
float r=length(v-.5)*1.41;c*=1.-clamp(uVi*1.25,0.,1.)*smoothstep(.25,1.05,r);gl_FragColor=vec4(c,1.);}`;
const FS_COVER="#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;uniform sampler2D uS;uniform mat2 uM;uniform vec2 uSc;uniform vec4 uCr;void main(){gl_FragColor=texture2D(uS,uM*(uCr.xy+((v-.5)*uSc+.5)*uCr.zw-.5)+.5);}";
const FS_BLUR="#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;uniform sampler2D uS;uniform vec2 uD;void main(){vec2 u=vec2(v.x,1.-v.y);vec4 c=texture2D(uS,u)*.227;c+=(texture2D(uS,u+uD*1.385)+texture2D(uS,u-uD*1.385))*.3162;c+=(texture2D(uS,u+uD*3.231)+texture2D(uS,u-uD*3.231))*.0703;gl_FragColor=c;}";
const FS_TR=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D uA,uB;uniform float uP,uOA;uniform int uT;
vec2 mr(vec2 u){return 1.-abs(mod(u,2.)-1.);}
vec4 TA(vec2 u){return texture2D(uA,vec2(u.x,1.-u.y));}
vec4 TB(vec2 u){return texture2D(uB,vec2(u.x,1.-u.y));}
vec4 S(float w,vec2 u){return w<.5?TA(u):TB(u);}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec4 zoomS(float w,vec2 u,float sc,float bl){vec4 c=vec4(0.);for(int i=0;i<8;i++){float f=float(i)/7.;c+=S(w,mr(.5+(u-.5)/(sc*(1.+bl*f))));}return c/8.;}
vec4 rotS(float w,vec2 u,float a,float bl,float sc){vec4 c=vec4(0.);for(int i=0;i<6;i++){float aa=a+bl*(float(i)/5.-.5);vec2 d=(u-.5)*vec2(uOA,1.);d=vec2(d.x*cos(aa)-d.y*sin(aa),d.x*sin(aa)+d.y*cos(aa))/sc;c+=S(w,mr(d/vec2(uOA,1.)+.5));}return c/6.;}
void main(){float p=clamp(uP,0.,1.);float e=p*p*(3.-2.*p);float bell=sin(p*3.14159);vec4 c;
if(uT==0)c=mix(TA(v),TB(v),p);
else if(uT==1)c=p<.5?TA(v)*(1.-2.*p):TB(v)*(2.*p-1.);
else if(uT==2){c=mix(TA(v),TB(v),smoothstep(.4,.6,p));c+=pow(bell,3.)*.9;}
else if(uT<=6){vec2 d=uT==3?vec2(1.,0.):(uT==4?vec2(-1.,0.):(uT==5?vec2(0.,1.):vec2(0.,-1.)));vec2 ua=v+d*e,ub=v+d*(e-1.);c=(ua.x>=0.&&ua.x<=1.&&ua.y>=0.&&ua.y<=1.)?TA(ua):TB(ub);}
else if(uT==7){if(p<.5){float k=p*2.;c=zoomS(0.,v,1.+k*k*1.4,k*.35);}else{float k=(1.-p)*2.;c=zoomS(1.,v,1.-k*k*.45,k*.35);}}
else if(uT==8){if(p<.5){float k=p*2.;c=zoomS(0.,v,1.-k*k*.45,k*.35);}else{float k=(1.-p)*2.;c=zoomS(1.,v,1.+k*k*1.4,k*.35);}}
else if(uT==9){float a=(p<.5?e:e-1.)*3.14159;c=rotS(p<.5?0.:1.,v,a,bell*.5,1.+bell*.35);}
else if(uT==10){float r=length((v-.5)*vec2(uOA,1.));float R=e*length(vec2(uOA,1.))*.54;c=mix(TA(v),TB(v),1.-smoothstep(R-.03,R,r));}
else if(uT==11){float f=fract(v.y*7.);c=mix(TA(v),TB(v),1.-smoothstep(e*1.15-.15,e*1.15,f));}
else if(uT==12){float x=v.x*.85+v.y*.15;c=mix(TA(v),TB(v),1.-smoothstep(e*1.2-.2,e*1.2,x));}
else if(uT==13){float n=hash(floor(v*vec2(36.*uOA,36.)));c=mix(TA(v),TB(v),1.-smoothstep(e*1.2-.2,e*1.2,n));}
else if(uT==14){float row=floor(v.y*18.);float off=(hash(vec2(row,floor(p*14.)))-.5)*.22*bell;vec2 u=mr(v+vec2(off,0.));float w=p<.5?0.:1.;float sh=.025*bell;c=vec4(S(w,mr(u+vec2(sh,0.))).r,S(w,u).g,S(w,mr(u-vec2(sh,0.))).b,1.);}
else if(uT==15){vec4 a=vec4(0.),b=vec4(0.);float r=bell*.04;for(int i=0;i<12;i++){float an=float(i)*.5236;float rr=r*(.4+.6*fract(float(i)*.618));vec2 o=vec2(cos(an)/uOA,sin(an))*rr;a+=TA(mr(v+o));b+=TB(mr(v+o));}c=mix(a,b,p)/12.;}
else if(uT==16){float x0=1.-e;if(v.x>=x0)c=TB(vec2(v.x-x0,v.y));else{c=TA(v)*(1.-.45*e);c*=1.-exp(-(x0-v.x)*30.)*.5;}}
else if(uT==17){vec2 ua=v+vec2(v.x<.5?e*.5:-e*.5,0.);bool vis=v.x<.5?ua.x<.5:ua.x>=.5;c=vis?TA(ua):TB(mr(.5+(v-.5)/(.85+.15*e)))*(.55+.45*e);}
else{float x0=1.-e;if(v.x<x0){float ux=v.x/max(x0,.0001);float y=.5+(v.y-.5)*(1.+e*.35*(1.-ux));c=(y<0.||y>1.)?vec4(0.):TA(vec2(ux,y))*(1.-e*.5);}else{float ux=(v.x-x0)/max(e,.0001);float y=.5+(v.y-.5)*(1.+(1.-e)*.35*ux);c=(y<0.||y>1.)?vec4(0.):TB(vec2(ux,y))*(.5+.5*e);}}
gl_FragColor=vec4(c.rgb,1.);}`;
const GL_COMMON=`
vec2 mr(vec2 u){return 1.-abs(mod(u,2.)-1.);}
float sq(float x){return x*x;}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
vec3 pal(float h){return .5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));}
float heartS(vec2 q){q.y=-q.y+.3;q*=1.25;float a=q.x*q.x+q.y*q.y-1.;return a*a*a-q.x*q.x*q.y*q.y*q.y;}
`;
const FS_TR2=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D uA,uB;uniform float uP,uOA;uniform int uT;`+GL_COMMON+`
vec4 TA(vec2 u){return texture2D(uA,vec2(u.x,1.-u.y));}
vec4 TB(vec2 u){return texture2D(uB,vec2(u.x,1.-u.y));}
vec4 S(float w,vec2 u){return w<.5?TA(u):TB(u);}
bool in01(vec2 u){return u.x>=0.&&u.x<=1.&&u.y>=0.&&u.y<=1.;}
vec4 zoomS(float w,vec2 u,float sc,float bl){vec4 c=vec4(0.);for(int i=0;i<8;i++){float f=float(i)/7.;c+=S(w,mr(.5+(u-.5)/(sc*(1.+bl*f))));}return c/8.;}
vec4 rotS(float w,vec2 u,float a,float bl,float sc){vec4 c=vec4(0.);for(int i=0;i<6;i++){float aa=a+bl*(float(i)/5.-.5);vec2 d=(u-.5)*vec2(uOA,1.);d=vec2(d.x*cos(aa)-d.y*sin(aa),d.x*sin(aa)+d.y*cos(aa))/sc;c+=S(w,mr(d/vec2(uOA,1.)+.5));}return c/6.;}
vec2 twirl(vec2 u,float k){vec2 d=(u-.5)*vec2(uOA,1.);float r=length(d);float a=k*max(0.,1.-r/.9);a*=a*sign(k);d=vec2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a));return mr(d/vec2(uOA,1.)+.5);}
void main(){float p=clamp(uP,0.,1.);float e=p*p*(3.-2.*p);float bell=sin(p*3.14159);vec4 c;vec2 pc=(v-.5)*vec2(uOA,1.);float r=length(pc);float dg=length(vec2(uOA,1.))*.5;
if(uT==19){c=p<.5?mix(TA(v),vec4(1.),p*2.):mix(vec4(1.),TB(v),p*2.-1.);}
else if(uT==20){c=mix(zoomS(0.,v,1.+e*.6,e*.5),zoomS(1.,v,1.+(1.-e)*.6,(1.-e)*.5),e);c+=bell*.12;}
else if(uT==21){float f=fract((atan(pc.y,pc.x)/6.2832+.5)*4.);c=mix(TA(v),TB(v),1.-smoothstep(e*1.06-.06,e*1.06,f));}
else if(uT==22){vec2 f=fract(v*vec2(3.,3.))-.5;float d=max(abs(f.x),abs(f.y))*2.;c=mix(TA(v),TB(v),1.-smoothstep(e*1.1-.1,e*1.1,d));}
else if(uT==23){vec2 ua=v+vec2(0.,v.y<.5?e*.5:-e*.5);bool vis=v.y<.5?ua.y<.5:ua.y>=.5;c=vis?TA(ua):TB(mr(.5+(v-.5)/(.85+.15*e)))*(.55+.45*e);}
else if(uT==24){float th=vn(v*vec2(4.*uOA,4.))*.55+vn(v*vec2(11.*uOA,11.))*.25+r/dg*.3;float m=1.-smoothstep(e*1.3-.1,e*1.3,th);c=mix(TA(v),TB(v),m);c.rgb*=1.-m*(1.-m)*1.7;}
else if(uT==25){vec2 dir=r>0.?pc/r:vec2(0.);float w=sin(r*30.-p*20.)*bell*.012*smoothstep(0.,.25,p*2.5-r+.2);vec2 u=mr(v+dir*w/vec2(uOA,1.));c=mix(TA(u),TB(u),e);}
else if(uT==26){float x0=1.25-e*1.75+(1.-v.y)*.22;float ed=v.x-x0;if(ed<0.)c=TA(v);else if(ed<.13){float k=ed/.13;c=TA(vec2(x0-ed*.9,v.y));c.rgb=mix(c.rgb,vec3(1.),.45+.3*k)*(1.-.35*k);}else{c=TB(v);c.rgb*=1.-.45*exp(-(ed-.13)*14.);}}
else if(uT==27){float k=1.-abs(2.*p-1.);float w=p<.5?0.:1.;vec4 a=vec4(0.);float bl=k*.03;for(int i=0;i<10;i++){float an=float(i)*.6283;a+=S(w,mr(v+vec2(cos(an)/uOA,sin(an))*bl*(.4+.6*fract(float(i)*.618))));}c=a/10.;float lid=.52*(1.-k*k)*sqrt(max(0.,1.-sq((v.x-.5)*1.2)))+.02*(1.-k);c.rgb*=1.-smoothstep(lid-.04,lid,abs(v.y-.5));}
else if(uT==28){c=mix(TA(v),TB(v),smoothstep(.35,.65,p));c.rgb+=bell*bell*vec3(1.,.92,.72)*(.95-length(v-vec2(.5,.15))*.8);}
else if(uT==29){float R=(1.-e)*dg*1.08;c=mix(TA(v),TB(v),smoothstep(R-.03,R,r));}
else if(uT==30){float sc=e*e*2.6+.0001;float h=heartS(pc/sc);c=mix(TA(v),TB(v),1.-smoothstep(-.05,.05,h));}
else if(uT==31){float a=fract(atan(pc.x,-pc.y)/6.2832);c=mix(TA(v),TB(v),1.-smoothstep(e*1.03-.012,e*1.03,a));}
else if(uT==32||uT==33){float sc=max(abs(cos(p*3.14159)),.001);float w=p<.5?0.:1.;vec2 u=v;if(uT==32){u.y=.5+(v.y-.5)/sc;u.x=.5+(v.x-.5)*(1.+(v.y-.5)*(1.-sc)*.5*(p<.5?1.:-1.));}else{u.x=.5+(v.x-.5)/sc;u.y=.5+(v.y-.5)*(1.+(v.x-.5)*(1.-sc)*.5*(p<.5?1.:-1.));}c=in01(u)?S(w,u)*(.45+.55*sc):vec4(0.);}
else if(uT==34){float a=atan(pc.x,-pc.y);float st=.5+.5*cos(a*5.);float R=e*e*dg*2.9*(.42+.58*pow(st,1.6));c=mix(TA(v),TB(v),1.-smoothstep(R-.02,R,r));}
else if(uT==35){c=vec4(0.);for(int i=0;i<14;i++){float f=float(i)/13.-.5;float y=v.y+e+bell*.09*f;c+=y<1.?TA(vec2(v.x,max(y,0.))):TB(vec2(v.x,y-1.));}c/=14.;}
else if(uT==36){float w=p<.5?0.:1.;float b=bell*.6,z=1.+bell*.25;c=vec4(zoomS(w,v,z*1.03,b).r,zoomS(w,v,z,b).g,zoomS(w,v,z*.97,b).b,1.);c.rgb+=pow(bell,4.)*.25;}
else if(uT==37||uT==38){float k=(uT==37?1.:-1.)*bell*2.6;vec2 u=twirl(v,k);c=mix(TA(u),TB(u),e);}
else if(uT==39||uT==40){float x=uT==39?v.x:1.-v.x;float x0=e*1.24-.12;float band=exp(-sq((x-x0)*9.));float off=(hash(vec2(floor(v.y*70.),floor(p*20.)))-.5)*.12*band;vec2 u=mr(v+vec2(off,0.));float w=x<x0?1.:0.;c=vec4(S(w,mr(u+vec2(.02*band,0.))).r,S(w,u).g,S(w,mr(u-vec2(.02*band,0.))).b,1.);c.rgb+=vec3(.5,.9,1.)*exp(-sq((x-x0)*60.))*.8;}
else if(uT>=41&&uT<=48){vec2 d=uT==41?vec2(1.,0.):uT==42?vec2(-1.,0.):uT==43?vec2(0.,1.):uT==44?vec2(0.,-1.):uT==45?vec2(-1.,-1.):uT==46?vec2(1.,-1.):uT==47?vec2(-1.,1.):vec2(1.,1.);float e2=e*e*(3.-2.*e);c=vec4(0.);for(int i=0;i<16;i++){float f=float(i)/15.-.5;float pos=clamp(e2+bell*.16*f,0.,1.);vec2 ua=v+d*pos;c+=in01(ua)?TA(ua):TB(mr(v+d*(pos-1.)));}c/=16.;}
else if(uT==49){c=mix(TA(v),TB(v),e);c.rgb+=bell*(.55*c.rgb*c.rgb+vec3(.16,.13,.08));}
else if(uT==50){c=mix(TA(v),TB(v),e);float q=v.x*.7+v.y*.3;float l1=exp(-sq((q-(p*1.7-.35))*3.2));float l2=exp(-sq((q-(p*1.7-.6))*4.5));c.rgb+=(vec3(1.,.5,.12)*l1+vec3(.9,.15,.5)*l2*.6)*bell*1.1;}
else{float a=-(p<.5?e:e-1.)*3.14159;c=rotS(p<.5?0.:1.,v,a,bell*.5,1.+bell*.35);}
gl_FragColor=vec4(c.rgb,1.);}`;
const FS_FX=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D uS;uniform float uT,uD,uB,uOA,uI;uniform int uFx;`+GL_COMMON+`
vec3 T(vec2 u){return texture2D(uS,vec2(u.x,1.-u.y)).rgb;}
vec3 Z(vec2 u,float sc){return T(mr(.5+(u-.5)/sc));}
float spark(vec2 uv,float n,float t,float sd){vec2 g=uv*vec2(n*uOA,n);vec2 id=floor(g);vec2 f=fract(g)-.5;float h=hash(id+sd);if(h<.28)return 0.;vec2 d=f-(vec2(hash(id+sd+1.3),hash(id+sd+2.7))-.5)*.5;float tw=pow(max(0.,sin(t*(1.5+h*3.)+h*40.)),6.);float sz=.6+h;d/=sz;return (exp(-dot(d,d)*190.)+.6*(exp(-abs(d.x)*70.)*exp(-abs(d.y)*7.)+exp(-abs(d.y)*70.)*exp(-abs(d.x)*7.)))*tw;}
float bok(vec2 uv,float n,float t,float sd){uv.y+=t;vec2 g=uv*vec2(n*uOA,n);vec2 id=floor(g);vec2 f=fract(g)-.5;float h=hash(id+sd);if(h<.5)return 0.;float r=length(f-(vec2(hash(id+sd+1.3),hash(id+sd+2.7))-.5)*.4);float R=.12+.14*hash(id+sd+4.1);return smoothstep(R,R-.03,r)*(.35+.65*smoothstep(R-.09,R,r))*(.55+.45*sin(uT*2.*h+h*30.));}
float dots(vec2 uv,float n,float t,float sd){uv.y-=t;uv.x+=sin(uv.y*6.+sd)*.02;vec2 g=uv*vec2(n*uOA,n);vec2 id=floor(g);vec2 f=fract(g)-.5;float h=hash(id+sd);if(h<.4)return 0.;float r=length(f-(vec2(hash(id+sd+1.3),hash(id+sd+2.7))-.5)*.6);float R=.07+.11*h;return smoothstep(R,R*.2,r)*(.6+.4*h);}
vec4 conf(vec2 uv,float n,float t,float sd){float col=floor(uv.x*n*uOA);float sp=.22+.3*hash(vec2(col,sd));vec2 g=vec2(uv.x*n*uOA,(uv.y-t*sp)*n*.6+hash(vec2(col,sd+3.))*7.);vec2 id=floor(g);vec2 f=fract(g)-.5;float h=hash(id+sd);if(h<.55)return vec4(0.);float a=t*(2.+h*4.)+h*20.;vec2 d=vec2(f.x*cos(a)-f.y*sin(a),f.x*sin(a)+f.y*cos(a));float hy=.03+.1*abs(cos(t*3.+h*9.));return vec4(pal(h*7.)*(.75+.25*cos(t*3.+h*9.)),step(abs(d.x),.24)*step(abs(d.y),hy));}
float hrt(vec2 uv,float n,float t,float sd){uv.y+=t;uv.x+=sin(uv.y*5.+sd)*.03;vec2 g=uv*vec2(n*uOA,n);vec2 id=floor(g);vec2 f=fract(g)-.5;float h=hash(id+sd);if(h<.5)return 0.;vec2 d=(f-(vec2(hash(id+sd+1.3),hash(id+sd+2.7))-.5)*.4)/(.15+.12*h);return 1.-smoothstep(-.1,.1,heartS(d));}
vec3 fw(vec2 p,float t){vec3 c=vec3(0.);for(int b=0;b<3;b++){float fb=float(b);float tt=t/1.7+fb*.37;float id=floor(tt);float lt=fract(tt);vec2 ctr=vec2((hash(vec2(id,fb))-.5)*uOA*.7,(hash(vec2(id,fb+5.))-.5)*.5-.1);vec3 col=pal(hash(vec2(id,fb+9.)));float rad=(1.-exp(-lt*4.))*.3;float fade=(1.-lt)*(1.-lt)*min(1.,lt*9.);for(int i=0;i<18;i++){float fi=float(i);float a=fi*.349+hash(vec2(id,fi))*.3;float rr=rad*(.55+.45*hash(vec2(fi,id+fb)));vec2 q=ctr+vec2(cos(a),sin(a))*rr+vec2(0.,lt*lt*.07);float d=length(p-q);c+=col*fade*.00013/(d*d+.00007);}}return c;}
void main(){vec2 p=(v-.5)*vec2(uOA,1.);float r=length(p);float dg=length(vec2(uOA,1.))*.5;float bt=exp(-uB*3.2);float te=uD-uT;vec3 c;
if(uFx==1){float sc=1.+.15*bt;c=vec3(Z(v,sc+.03*bt).r,Z(v,sc).g,Z(v,sc-.02*bt).b);c*=1.+.12*bt;}
else if(uFx==2){float a=sin(uT*2.3)*.07;vec2 d=vec2(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a))/1.1;c=T(mr(d/vec2(uOA,1.)+.5+vec2(sin(uT*1.7)*.01,0.)));}
else if(uFx==3){c=mix(T(v),Z(v,1.+uB*.5),(1.-uB)*(1.-uB)*.75)*(1.+.15*bt);}
else if(uFx==4){float o=.05*sin(uT*3.)+.03*bt;c=T(v)*.42+T(mr(v+vec2(o,o*.3)))*.3+T(mr(v-vec2(o,o*.3)))*.28;}
else if(uFx==5){float o=.006+.04*bt;c=vec3(T(mr(v+vec2(o,0.))).r,T(v).g,T(mr(v-vec2(o,0.))).b);}
else if(uFx==6){c=T(v);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.+.6*bt)*(1.+1.1*exp(-uB*6.));}
else if(uFx==7||uFx==31){float k=uFx==7?clamp(te/1.3,0.,1.):clamp(uT/1.1,0.,1.);float R=k*k*dg*1.1;c=T(v)*(1.-smoothstep(R-.02,R,r));c+=vec3(.55,.45,1.)*exp(-abs(r-R)*45.)*.6*(1.-k)*step(.001,k);}
else if(uFx==8){vec2 d=v-.5;c=T(mr(.5+d*(1.+.75*r*r)/1.22));c*=1.-smoothstep(dg*.8,dg*1.05,r)*.7;}
else if(uFx==9){c=mix(vec3(1.),T(v),smoothstep(0.,.9,uT));}
else if(uFx==10){c=mix(vec3(1.),T(v),smoothstep(0.,.9,te));}
else if(uFx==11){c=T(v)*smoothstep(0.,.9,uT);}
else if(uFx==12){c=T(v)*smoothstep(0.,.9,te);}
else if(uFx==13||uFx==14){float k=uFx==13?smoothstep(0.,.9,uT):smoothstep(0.,.9,te);float h=.5*k;c=T(v)*(1.-smoothstep(h-.004,h+.004,abs(v.y-.5)));}
else if(uFx==15){vec2 e2=min(v,1.-v)*vec2(uOA,1.);float d=min(e2.x,e2.y);float n=(vn(v*vec2(30.*uOA,30.))-.5)*.02+(vn(v*vec2(8.*uOA,8.))-.5)*.028+(vn(v*vec2(90.*uOA,90.))-.5)*.006;vec3 paper=vec3(.97,.95,.9)*(.88+.12*vn(v*vec2(160.*uOA,160.)));c=T(mr(.5+(v-.5)/.9));c=mix(paper,c,smoothstep(.058+n,.064+n,d));c=mix(vec3(.02),c,smoothstep(.026+n*.7,.03+n*.7,d));}
else if(uFx==16){float t=floor(uT*16.);c=T(v+vec2(0.,(hash(vec2(t,1.))-.5)*.004));float l=dot(c,vec3(.3,.59,.11));c=mix(c,l*vec3(1.08,.95,.76),.7);c+=(hash(v*vec2(640.,360.)+t)-.5)*.16;float x0=hash(vec2(t,7.));c+=.3*smoothstep(.0018,0.,abs(v.x-x0))*step(.55,hash(vec2(t,3.)));c*=(.88+.12*hash(vec2(t,5.)))*(1.-r*r*.55);}
else if(uFx==17){float ft=floor(uT*30.);float off=(hash(vec2(floor(v.y*240.),ft))-.5)*.004;float yb=fract(uT*.27);float bi=smoothstep(.07,0.,abs(v.y-yb));off+=bi*.035*(hash(vec2(floor(v.y*90.),ft))-.3);c=vec3(T(mr(v+vec2(off+.005,0.))).r,T(mr(v+vec2(off,0.))).g,T(mr(v+vec2(off-.005,0.))).b);c*=.9+.1*sin(v.y*700.);c+=(hash(v*300.+ft)-.5)*.08+bi*.08;}
else if(uFx==18){c=T(v);float s=spark(v,5.,uT,1.)*1.3+spark(v+.13,8.,uT*1.3,7.)+spark(v+.31,13.,uT*1.7,13.)*.75;c+=vec3(1.,.92,.65)*s*3.;c*=.94;}
else if(uFx==19){c=T(v);float b=bok(v,3.,uT*.09,1.)*.95+bok(v+.2,5.,uT*.13,5.)*.8+bok(v+.4,8.,uT*.17,9.)*.6;c=1.-(1.-c*.9)*(1.-vec3(1.,.9,.7)*clamp(b,0.,1.));}
else if(uFx==20){c=T(v);vec4 a=conf(v,9.,uT,1.);vec4 b=conf(v+.37,14.,uT*1.2,6.);c=mix(c,b.rgb,b.a*.9);c=mix(c,a.rgb,a.a);}
else if(uFx==21){c=T(v);float s=dots(v,5.,uT*.14,1.)*1.2+dots(v+.3,9.,uT*.2,4.)+dots(v+.6,15.,uT*.28,8.)*.8;c=mix(c*vec3(.92,.96,1.05),vec3(1.),clamp(s*1.4,0.,1.));}
else if(uFx==22){c=T(v)*.82+fw(p,uT);}
else if(uFx==23){c=T(v);vec3 l=vec3(0.);for(int i=0;i<5;i++){float fi=float(i);vec2 q=vec2(sin(uT*(.7+fi*.23)+fi*2.)*.45*uOA,cos(uT*(.9+fi*.17)+fi)*.42);l+=pal(fi*.2+uT*.07)*exp(-dot(p-q,p-q)*7.)*(.4+.5*bt);}c=1.-(1.-c)*(1.-clamp(l,0.,1.));}
else if(uFx==24){c=T(v);float q=v.x+v.y*.45;float x0=fract(uT/2.4)*2.2-.4;c+=vec3(1.,.97,.9)*(exp(-sq((q-x0)*9.))*.5+exp(-sq((q-x0)*40.))*.5);}
else if(uFx==25){c=T(v);float h=hrt(v,3.5,uT*.12,1.)+hrt(v+.3,6.,uT*.16,6.)*.9;c=mix(c,vec3(1.,.22,.48),clamp(h,0.,1.)*.95);}
else if(uFx==26){c=Z(v,1.+.28*clamp(uT/max(uD,.01),0.,1.));}
else if(uFx==27){c=Z(v,1.28-.28*clamp(uT/max(uD,.01),0.,1.));}
else if(uFx==28){float t=floor(uT*24.);vec2 o=(vec2(hash(vec2(t,1.)),hash(vec2(t,2.)))-.5)*(.012+.03*bt);c=Z(v+o,1.06);}
else if(uFx==29){c=T(v);float q=v.x*.7+v.y*.3;float ph=fract(uT/4.);float l1=exp(-sq((q-(ph*1.8-.4))*2.6));float l2=exp(-sq((q-(ph*1.8-.75))*4.));c=1.-(1.-c)*(1.-clamp(vec3(1.,.5,.12)*l1*.7+vec3(.9,.15,.5)*l2*.4,0.,1.));}
else if(uFx==32){c=T(vec2(v.x<.5?v.x:1.-v.x,v.y));}
else if(uFx==33){c=T(vec2(v.x,v.y<.5?v.y:1.-v.y));}
else c=T(v);
gl_FragColor=vec4(clamp(mix(T(v),c,uI),0.,1.),1.);}`;
const FS_VIZ=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D uV;uniform vec4 uR;uniform float uOA,uOp,uN,uT,uBass,uRef,uGl,uSym;uniform int uSt,uCo;
vec3 pal(float h){return .5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));}
float sq(float x){return x*x;}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float val(float x){return texture2D(uV,vec2(clamp(x,.01,.99),.5)).r;}
float vs(float x){return val(uSym>.5?abs(x*2.-1.)*.92:x);}
vec3 base(float x,float y){y=clamp(y,0.,1.);
if(uCo==0)return y<.55?mix(vec3(.1,.95,.25),vec3(1.,.9,.1),y/.55):mix(vec3(1.,.9,.1),vec3(1.,.12,.08),(y-.55)/.45);
if(uCo==1)return pal(x*.85+.02);
if(uCo==2)return mix(vec3(.6,.36,.04),vec3(1.,.9,.5),y);
if(uCo==3)return mix(vec3(.4,.44,.54),vec3(.95,.97,1.),y);
if(uCo==4)return mix(vec3(0.,.9,1.),vec3(1.,.1,.92),x);
if(uCo==5)return mix(vec3(1.,.95,.5),vec3(1.,.14,0.),y);
if(uCo==6)return vec3(1.);
if(uCo==7)return mix(vec3(.55,.36,.96),vec3(.93,.28,.6),x);
if(uCo==8)return mix(vec3(.55,.78,1.),vec3(.86,.7,1.),x)+.16*pal(x*3.+y);
return mix(vec3(0.,.5,1.),vec3(.65,1.,1.),y);}
// f: across the bar 0..1, yy: height 0..1, h: bar height
vec4 shade(float x,float f,float yy,float h){vec3 c=base(x,uCo==5?yy/max(h,.05):yy);float a=1.;
float edge=smoothstep(0.,.2,f)*smoothstep(1.,.8,f);float spec=exp(-sq((f-.3)*6.));float cap=smoothstep(h-.04,h,yy);
if(uCo==2||uCo==3){c=c*(.48+.52*edge)+spec*vec3(1.,.98,.9)*.6;c*=.88+.12*sin(yy*26.+x*9.);c+=cap*.35;}
else if(uCo==4){float b=max(max(smoothstep(.22,.08,f),smoothstep(.78,.92,f)),max(smoothstep(h-.05,h-.015,yy),smoothstep(.04,.01,yy)));c=mix(c,vec3(1.),b*.55);a=.13+.87*b;}
else if(uCo==8){float b=max(smoothstep(.24,.05,f),smoothstep(.76,.95,f));c=c*.72+b*.6+spec*.4+cap*.45;a=.5+.5*b;}
else if(uCo==5){a=1.-smoothstep(.65,1.,yy/max(h,.05))*.65;c+=spec*.15;}
else c=c*(.8+.12*edge)+spec*.28+cap*.12;
return vec4(c,a);}
void main(){vec2 q=(v-uR.xy)/uR.zw+.5;float a=0.;vec3 c=vec3(1.);bool inr=q.x>=0.&&q.x<=1.&&q.y>=0.&&q.y<=1.;
if(uSt==5){vec2 p=(v-uR.xy)*vec2(uOA,1.)/uR.w;float r=length(p);float x=abs(fract(atan(p.x,-p.y)/6.2832)*2.-1.);float fx=x*uN;float i=floor(fx),f=fract(fx);float h=max(val((i+.5)/uN),.05);float r0=.24;float rr=(r-r0)/.26;
if(r>=r0&&rr<=h&&f>.16&&f<.84){vec4 sc=shade(x,(f-.16)/.68,rr,h);c=sc.rgb;a=sc.a;}
float d=abs(r-r0+.014);float ring=smoothstep(.01,.004,d);if(ring>a){c=mix(base(x,.6),vec3(1.),.5);a=ring;}
float g=exp(-max(0.,rr-h)*9.)*step(r0,r)*uGl*.45+exp(-d*45.)*uGl*.5;if(g>a){c=mix(c,base(x,.7),step(a,.01));a=max(a,g*.8);}}
else if(uSt==8){vec2 p=(v-uR.xy)*vec2(uOA,1.)/uR.w;float r=length(p);vec3 cc=vec3(0.);float aa=0.;
for(int k=0;k<6;k++){float fk=float(k);float b=val((fk+.5)/6.);float rk=.1+fk*.07+uBass*.012*(fk+1.);float w=.003+.012*b;float d=abs(r-rk);float m=smoothstep(w+.004,w,d)+exp(-d*55.)*(.25+.9*b)*uGl;vec3 bc=mix(base(fk/5.,.4+.6*b),vec3(1.),smoothstep(w,0.,d)*.6);cc+=bc*m;aa+=m;}
c=cc/max(aa,.001);a=aa;}
else if(inr){
if(uSt==0||uSt==4||uSt==6){float by=uRef>.5?.74:1.;float yy=(by-q.y)/by;float fx=q.x*uN;float i=floor(fx),f=fract(fx);float x=(i+.5)/uN;float h=max(vs(x),.035);
if(uCo==5)h*=.8+.45*vn(vec2(x*37.+f*2.5,uT*7.));float fb=(f-.14)/.72;bool inb=fb>=0.&&fb<=1.;float R=uSt==6?max(4.,floor(uR.w*by/(uR.z*uOA/uN))):16.;
if(yy>=0.){if(inb||uSt==6){if(uSt==6){float fy=fract(yy*R)-.5;float row=(floor(yy*R)+.5)/R;float dd=length(vec2(f-.5,fy));float dot=smoothstep(.4,.3,dd)*step(yy,1.);vec4 sc=shade(x,.5,row,1.);c=sc.rgb*(1.15-dd);a=dot*(row<=h?1.:.14);}
else if(yy<=h){vec4 sc=shade(x,fb,yy,h);c=sc.rgb;a=sc.a;if(uSt==4)a*=step(.22,fract(yy*R));}}
if(uSt!=6){float dy=max(0.,yy-h),dx=max(0.,max(-fb,fb-1.));float g=exp(-(dy*10.+dx*2.2))*uGl*.42;if(g>a){c=base(x,min(yy,h));a=g;}}}
else if(uRef>.5&&inb){float yr=-yy*by/(1.-by);float y2=-yy*1.5;if(y2<=h){vec4 sc=shade(x,fb,y2,h);c=sc.rgb;a=sc.a*.42*sq(1.-yr);if(uSt==4)a*=step(.22,fract(y2*R));if(uSt==6)a*=.6;}}}
else if(uSt==1){float fx=q.x*uN;float i=floor(fx),f=fract(fx);float x=(i+.5)/uN;float h=max(vs(x),.04);float yy=abs(q.y-.5)*2.;float fb=(f-.14)/.72;
if(fb>=0.&&fb<=1.&&yy<=h){vec4 sc=shade(x,fb,yy,h);c=sc.rgb;a=sc.a;}
float g=exp(-(max(0.,yy-h)*9.+max(0.,max(-fb,fb-1.))*2.2))*uGl*.42;if(g>a){c=base(x,min(yy,h));a=g;}}
else if(uSt==2){float h=max(vs(q.x),.03)*sin(3.14159*q.x)*(.82+.18*sin(q.x*9.+uT*3.));float cy=uRef>.5?.42:.5;float hh=uRef>.5?.4:.5;float yy=abs(q.y-cy)/hh;float t=clamp(yy/max(h,.03),0.,1.);
float m=smoothstep(h+.025,h-.01,yy);c=base(q.x,t)*(.5+.5*t*t)+pow(t,7.)*.75+exp(-sq((t-.45)*5.))*.18;a=m*(.55+.45*t);
float g=exp(-max(0.,yy-h)*11.)*uGl*.4;if(g>a){c=base(q.x,1.);a=g;}
if(uRef>.5&&q.y>cy+hh*.55){float y2=abs((cy+hh*1.25-q.y)+hh*.0)/hh;float m2=smoothstep(h*.6+.02,h*.6-.01,abs(q.y-(cy+hh*1.1))/hh);float fa=m2*.3;if(fa>a){c=base(q.x,.8);a=fa;}}}
else if(uSt==3){float tp=sin(3.14159*q.x);float g0=q.x*uN-.5;float i=floor(g0),f=fract(g0);float s1=mod(i,2.)<.5?1.:-1.;float a1=s1*val((i+.5)/uN),a2=-s1*val((i+1.5)/uN);
float y0=.5+mix(a1,a2,f)*.46*tp;float sl=(a2-a1)*.46*tp*uN*uR.w/(uR.z*uOA);float d=abs(q.y-y0)*uR.w/sqrt(1.+sl*sl);
a=smoothstep(.0065,.0025,d)+exp(-d*65.)*uGl*.8;c=mix(base(q.x,.5+abs(y0-.5)),vec3(1.),smoothstep(.004,0.,d)*.75);}
else{vec2 e=min(q,1.-q);vec2 ep=e*vec2(uR.z*uOA,uR.w);bool hz=ep.y<ep.x;float along=hz?q.x:q.y;float dist=hz?ep.y:ep.x;float len=hz?uR.z*uOA:uR.w;
float nn=max(4.,floor(uN*len/max(uR.z*uOA,.01)));float fx=along*nn;float i=floor(fx),f=fract(fx);float x=abs((i+.5)/nn*2.-1.);float h=max(val(x),.05)*min(uR.w,uR.z*uOA)*.24;
float bm=step(.2,f)*step(f,.8);float line=smoothstep(.0055,.002,dist);if(bm>.5&&dist<=h){vec4 sc=shade(x,(f-.2)/.6,dist/max(h,.001),1.);c=sc.rgb;a=1.;}
float g=exp(-max(0.,dist-h)*55.)*bm*uGl*.45;if(g>a){c=base(x,.9);a=g;}if(line>a){c=mix(base(x,.6),vec3(1.),.4);a=line;}}}
gl_FragColor=vec4(c,clamp(a,0.,1.)*uOp);}`;
function prog(fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
  gl.bindAttribLocation(p,0,"p");gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}}
function mkTex(){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
function mkTarget(w,h){const tex=mkTex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return{fb,tex,w,h}}
function freeTarget(t){if(t){gl.deleteFramebuffer(t.fb);gl.deleteTexture(t.tex)}}
function initGL(){gl=cv.getContext("webgl",{alpha:false,antialias:false,premultipliedAlpha:false,powerPreference:"high-performance"});if(!gl)throw new Error("המכשיר לא תומך בגרפיקה הנדרשת");
  PR={clip:prog(FS_CLIP),cover:prog(FS_COVER),blur:prog(FS_BLUR),tr:prog(FS_TR),tr2:prog(FS_TR2),fx:prog(FS_FX),viz:prog(FS_VIZ),img:prog(FS_IMG)};vizTex=mkTex();
  quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  S1=mkTarget(96,96);S2=mkTarget(96,96);vtex=[mkTex(),mkTex()];TA=TB=TC=null;TX.clear();sizeTargets()}
function sizeTargets(){if(TA&&TA.w===cv.width&&TA.h===cv.height)return;freeTarget(TA);freeTarget(TB);freeTarget(TC);TA=mkTarget(cv.width,cv.height);TB=mkTarget(cv.width,cv.height);TC=mkTarget(cv.width,cv.height)}
function pass(pr,target,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,target?target.fb:null);gl.viewport(0,0,target?target.w:w,target?target.h:h);gl.useProgram(pr.p)}
function bindTex(unit,tex,loc){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(loc,unit)}
const quadDraw=()=>gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
cv.addEventListener("webglcontextlost",e=>{e.preventDefault()});
cv.addEventListener("webglcontextrestored",()=>{try{initGL();redraw()}catch(e){}});

/* טקסטורות של תמונות (נטענות לפי הצורך, נשמרות רק האחרונות) */
const TX=new Map();
function imgTex(m){let e=TX.get(m.id);if(e){e.last=performance.now();return e}
  e={tex:null,ready:false,last:performance.now()};TX.set(m.id,e);
  const mx=1600,s=Math.min(1,mx/Math.max(m.w,m.h)),o={imageOrientation:"from-image"};if(s<1){o.resizeWidth=Math.round(m.w*s);o.resizeHeight=Math.round(m.h*s);o.resizeQuality="high"}
  e.p=createImageBitmap(m.file,o).then(b=>{if(TX.get(m.id)!==e){b.close();return}e.tex=mkTex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);b.close();e.ready=true;if(!playing&&!exporting)redraw()}).catch(()=>{e.fail=true});
  if(TX.size>8){const arr=[...TX.entries()].sort((a,b)=>a[1].last-b[1].last);for(const[id,x]of arr){if(TX.size<=7)break;if(x.ready){gl.deleteTexture(x.tex);TX.delete(id)}}}
  return e}
/* נגני וידאו (רק של הקטעים הקרובים) */
const VE=new Map();
function vel(c){let e=VE.get(c.id);if(!e){e=el("video");e.playsInline=true;e.preload="auto";e.src=media(c).url;e.muted=true;VE.set(c.id,e)}return e}
function gcVideos(keep){for(const[id,e]of VE)if(!keep.has(id)){try{e.pause();e.removeAttribute("src");e.load()}catch(x){}VE.delete(id)}}
// לופים: הקטע [a,b] חוזר lpN פעמים; בבומרנג כל חזרה שנייה הולכת אחורה
// מחזיר [מיקום בתוך הקטע בשניות מקור (קדימה), האם הולך אחורה, מהירות רגעית]
function loopU(c,tau){const pl=lplan(c),its=pl.its;let i=0;while(i<its.length-1&&tau>=its[i].t0+its[i].d)i++;const it=its[i];let r=clamp(tau-it.t0,0,it.d);
  let j=0;while(j<it.parts.length-1&&r>=it.parts[j].t0+it.parts[j].d)j++;const pt=it.parts[j];const u=pt.s0+clamp(r-pt.t0,0,pt.d)*pt.sp,len=c.b-c.a;
  return[it.back?len-u:u,it.back,pt.sp]}
const backAt=(c,tau)=>!!c.rev!==loopU(c,tau)[1];
const srcT=(c,tau)=>{const u=loopU(c,tau)[0];return c.rev?c.b-u:c.a+u};
function syncVideo(c,tau,active){const e=vel(c),m=media(c);const st=clamp(srcT(c,tau),0,Math.max(0,m.dur-.04));
  const bk=backAt(c,tau),v=active&&!bk?effV(c):0;e.muted=v<=0||exporting;if(!e.muted)e.volume=v;
  if(playing&&active&&!bk){const rt=clamp(loopU(c,tau)[2],.1,8);if(Math.abs(e.playbackRate-rt)>.001)e.playbackRate=rt;if(e.paused){if(Math.abs(e.currentTime-st)>.06)e.currentTime=st;e.play().catch(()=>{})}else if(Math.abs(e.currentTime-st)>(lpN(c)>1?.25:.4))e.currentTime=st}
  else{if(!e.paused)e.pause();if(!e.seeking&&Math.abs(e.currentTime-st)>.04)e.currentTime=st}}
async function seekExact(c,tau){const e=vel(c),m=media(c);if(e.readyState<1)await once(e,"loadedmetadata",6000);
  const st=clamp(srcT(c,tau),0,Math.max(0,m.dur-.05));
  if(Math.abs(e.currentTime-st)>.001||e.readyState<2){await new Promise(res=>{let dn=false;const f=()=>{if(dn)return;dn=true;e.removeEventListener("seeked",f);res()};e.addEventListener("seeked",f);e.currentTime=st;setTimeout(f,3000)})}
  for(let i=0;i<60&&e.readyState<2;i++)await sleep(25)}

/* ---------- ייצוא מהיר: קוראים את הסרטון ברצף (בלי לקפוץ בו לכל תמונה) ----------
   פותחים את קובץ ה-MP4, מוצאים איפה יושבת כל תמונה, ומפענחים אותן אחת אחרי השנייה ברכיב הווידאו של המכשיר.
   כל סרטון שלא נפתח כך (סוג קובץ אחר, סרטון הפוך, מכשיר בלי תמיכה) ממשיך בשיטה הרגילה, לאט אבל בטוח. */
let FAST_EXPORT=true;try{FAST_EXPORT=localStorage.getItem("klip.fast")!=="0"}catch(e){}
const h2=n=>n.toString(16).padStart(2,"0").toUpperCase();
async function mp4Info(m){if(m.mp4!==undefined)return m.mp4;m.mp4=null;try{m.mp4=await mp4Parse(m.file)}catch(e){console.warn("mp4",e)}return m.mp4}
async function mp4Parse(file){
  const size=file.size,rd=async(o,n)=>new DataView(await file.slice(o,o+n).arrayBuffer()),s4=(v,o)=>String.fromCharCode(v.getUint8(o),v.getUint8(o+1),v.getUint8(o+2),v.getUint8(o+3));
  let o=0,mv=null;
  for(let g=0;g<400&&o+8<=size;g++){const h=await rd(o,16);if(h.byteLength<8)break;let n=h.getUint32(0),hs=8;const t=s4(h,4);if(n===1){if(h.byteLength<16)break;n=h.getUint32(8)*4294967296+h.getUint32(12);hs=16}else if(n===0)n=size-o;
    if(n<hs)return null;if(t==="moov"){if(n>120e6)return null;mv=await rd(o+hs,n-hs);break}o+=n}
  if(!mv)return null;
  const kids=(a,b)=>{const r=[];let q=a;while(q+8<=b){let n=mv.getUint32(q),hs=8;if(n===1){n=mv.getUint32(q+8)*4294967296+mv.getUint32(q+12);hs=16}else if(n===0)n=b-q;if(n<hs||q+n>b)break;r.push({t:s4(mv,q+4),a:q+hs,b:q+n});q+=n}return r};
  const find=(L,t)=>L.find(x=>x.t===t);
  const top=kids(0,mv.byteLength),mvhd=find(top,"mvhd");const mts=mvhd?mv.getUint32(mvhd.a+(mv.getUint8(mvhd.a)===1?20:12)):1000;
  for(const tr of top.filter(x=>x.t==="trak")){const K=kids(tr.a,tr.b),mdia=find(K,"mdia");if(!mdia)continue;const MK=kids(mdia.a,mdia.b),hdlr=find(MK,"hdlr");if(!hdlr||s4(mv,hdlr.a+8)!=="vide")continue;
    const mdhd=find(MK,"mdhd"),minf=find(MK,"minf");if(!mdhd||!minf)return null;const ts=mv.getUint32(mdhd.a+(mv.getUint8(mdhd.a)===1?20:12));if(!ts)return null;
    const stbl=find(kids(minf.a,minf.b),"stbl");if(!stbl)return null;const S=kids(stbl.a,stbl.b),stsd=find(S,"stsd"),stts=find(S,"stts"),ctts=find(S,"ctts"),stsc=find(S,"stsc"),stsz=find(S,"stsz"),stco=find(S,"stco"),co64=find(S,"co64"),stss=find(S,"stss");
    if(!stsd||!stts||!stsc||!stsz||!(stco||co64))return null;if(mv.getUint32(stsd.a+4)!==1)return null;
    // סוג הדחיסה
    const en=stsd.a+8,fmt=s4(mv,en+4),w=mv.getUint16(en+32),h=mv.getUint16(en+34),EK=kids(en+86,en+mv.getUint32(en));let codec="",desc=null;
    const pay=b=>new Uint8Array(mv.buffer,mv.byteOffset+b.a,b.b-b.a).slice();
    if(fmt==="avc1"||fmt==="avc3"){const c=find(EK,"avcC");if(!c)return null;const d=pay(c);codec=fmt+"."+h2(d[1])+h2(d[2])+h2(d[3]);desc=d}
    else if(fmt==="hvc1"||fmt==="hev1"){const c=find(EK,"hvcC");if(!c)return null;const d=pay(c);const sp=d[1]>>6,tier=(d[1]>>5)&1,pi=d[1]&31;let cf=((d[2]<<24)|(d[3]<<16)|(d[4]<<8)|d[5])>>>0,rv=0;for(let i=0;i<32;i++){rv=(rv<<1|(cf&1))>>>0;cf>>>=1}
      const cons=[...d.slice(6,12)];while(cons.length&&cons[cons.length-1]===0)cons.pop();codec=fmt+"."+["","A","B","C"][sp]+pi+"."+rv.toString(16).toUpperCase()+"."+(tier?"H":"L")+d[12]+cons.map(x=>"."+h2(x)).join("");desc=d}
    else if(fmt==="vp09"){const c=find(EK,"vpcC");if(!c)return null;const d=pay(c),p2=n=>String(n).padStart(2,"0");codec="vp09."+p2(d[4])+"."+p2(d[5])+"."+p2(d[6]>>4)}
    else if(fmt==="av01"){const c=find(EK,"av1C");if(!c)return null;const d=pay(c);codec="av01."+(d[1]>>5)+"."+String(d[1]&31).padStart(2,"0")+((d[2]>>7)?"H":"M")+"."+((d[2]>>6&1)?((d[2]>>5&1)?"12":"10"):"08");desc=d}
    else return null;
    if(!(w>0&&h>0))return null;
    // סיבוב (סרטון שצולם כשהטלפון עומד)
    let rot=0;const tk=find(K,"tkhd");if(tk){const mo=tk.a+(mv.getUint8(tk.a)===1?52:40);const a=mv.getInt32(mo)/65536,b=mv.getInt32(mo+4)/65536;rot=((Math.round(Math.atan2(b,a)*180/Math.PI/90)*90)%360+360)%360}
    // טבלת התמונות: מיקום, גודל, זמן
    const n=mv.getUint32(stsz.a+8),fix=mv.getUint32(stsz.a+4);if(!n||n>4e6)return null;
    const sz=new Uint32Array(n),off=new Float64Array(n),pts=new Float64Array(n),key=new Uint8Array(n);
    for(let i=0;i<n;i++)sz[i]=fix||mv.getUint32(stsz.a+12+i*4);
    const nc=mv.getUint32((stco||co64).a+4),co=i=>stco?mv.getUint32(stco.a+8+i*4):mv.getUint32(co64.a+8+i*8)*4294967296+mv.getUint32(co64.a+12+i*8);
    {const ne=mv.getUint32(stsc.a+4);let si=0;for(let e=0;e<ne&&si<n;e++){const fc=mv.getUint32(stsc.a+8+e*12),spc=mv.getUint32(stsc.a+12+e*12),nx=e+1<ne?mv.getUint32(stsc.a+8+(e+1)*12):nc+1;
        for(let ch=fc;ch<nx&&ch<=nc&&si<n;ch++){let q=co(ch-1);for(let k=0;k<spc&&si<n;k++){off[si]=q;q+=sz[si];si++}}}if(si<n)return null}
    {const ne=mv.getUint32(stts.a+4);let si=0,t=0;for(let e=0;e<ne;e++){const cnt=mv.getUint32(stts.a+8+e*8),dl=mv.getUint32(stts.a+12+e*8);for(let k=0;k<cnt&&si<n;k++){pts[si++]=t;t+=dl}}if(si<n)return null}
    if(ctts){const ne=mv.getUint32(ctts.a+4);let si=0;for(let e=0;e<ne;e++){const cnt=mv.getUint32(ctts.a+8+e*8),of=mv.getInt32(ctts.a+12+e*8);for(let k=0;k<cnt&&si<n;k++)pts[si++]+=of}}
    if(stss){const ne=mv.getUint32(stss.a+4);for(let e=0;e<ne;e++){const k=mv.getUint32(stss.a+8+e*4)-1;if(k>=0&&k<n)key[k]=1}}else key.fill(1);
    if(!key[0])return null;
    // נקודת ההתחלה של הסרטון (כמו שהנגן רואה אותה)
    let shift=0,lead=0;const ed=find(K,"edts"),el1=ed&&find(kids(ed.a,ed.b),"elst");
    if(el1){const v1=mv.getUint8(el1.a)===1,ne=mv.getUint32(el1.a+4);let q=el1.a+8;for(let e=0;e<ne;e++){const sd=v1?mv.getUint32(q)*4294967296+mv.getUint32(q+4):mv.getUint32(q),mt=v1?mv.getInt32(q+8)*4294967296+mv.getUint32(q+12):mv.getInt32(q+4);q+=v1?20:12;if(mt<0)lead+=sd/mts;else{shift=mt;break}}}
    else{let mn=Infinity;for(let i=0;i<Math.min(n,64);i++)if(pts[i]<mn)mn=pts[i];shift=mn}
    for(let i=0;i<n;i++)pts[i]=(pts[i]-shift)/ts+lead;
    return{codec,desc,w,h,rot,n,sz,off,pts,key,colr:!!find(EK,"colr")}}
  return null}
const VD=new Map();
function vdFree(d){d.live=false;try{if(d.dec&&d.dec.state!=="closed")d.dec.close()}catch(e){}d.dec=null;for(const f of d.q)try{f.close()}catch(e){}d.q=[];if(d.cur){try{d.cur.close()}catch(e){}d.cur=null}}
function gcDec(keep){for(const[id,d]of VD)if(!keep.has(id)){vdFree(d);VD.delete(id)}}
function vdStart(d){try{if(d.dec&&d.dec.state!=="closed")d.dec.close()}catch(e){}for(const f of d.q)try{f.close()}catch(e){}d.q=[];d.fl=false;d.eof=false;
  const dec=new VideoDecoder({output:f=>{if(d.dec!==dec){f.close();return}let i=d.q.length;while(i>0&&d.q[i-1].timestamp>f.timestamp)i--;d.q.splice(i,0,f);d.got++;if(d.wake)d.wake()},error:e=>{if(d.dec===dec){d.err=e||new Error("decode");if(d.wake)d.wake()}}});
  dec.configure(d.cfg);d.dec=dec}
async function vdOpen(c){const m=media(c);if(!FAST_EXPORT||m.noDec||c.rev||(c.pp&&lpN(c)>1)||!("VideoDecoder" in window)||!m.file)return null;const I=await mp4Info(m);if(!I){m.noDec=true;return null}
  const cfg={codec:I.codec,codedWidth:I.w,codedHeight:I.h};if(I.desc)cfg.description=I.desc;
  if(!I.colr&&I.h<720)cfg.colorSpace={matrix:"smpte170m",primaries:"smpte170m",transfer:"smpte170m",fullRange:false};   // סרטון קטן בלי תיוג צבע: אותם צבעים שהנגן מציג
  try{const r=await VideoDecoder.isConfigSupported(cfg);if(!r||!r.supported){m.noDec=true;return null}}catch(e){m.noDec=true;return null}
  const d={m,I,cfg,q:[],cur:null,next:0,fl:false,eof:false,err:null,live:true,wake:null,got:0,buf:null,bufO:0,dirty:false,curT:-1};
  d.cv=el("canvas");d.cv.width=I.rot%180?I.h:I.w;d.cv.height=I.rot%180?I.w:I.h;d.cx=d.cv.getContext("2d");vdStart(d);VD.set(c.id,d);return d}
async function vdBytes(d,i){const o=d.I.off[i],n=d.I.sz[i];if(!d.buf||o<d.bufO||o+n>d.bufO+d.buf.byteLength){const len=Math.max(n,Math.min(4<<20,d.m.file.size-o));d.buf=new Uint8Array(await d.m.file.slice(o,o+len).arrayBuffer());d.bufO=o;if(d.buf.byteLength<n)throw new Error("read")}
  return d.buf.subarray(o-d.bufO,o-d.bufO+n)}
/* מביא אל d.cv את התמונה שמוצגת בסרטון בזמן st (שניות) */
async function vdAt(d,st){const I=d.I,tol=.002;
  const ahead=I.pts[Math.min(d.next,I.n-1)];
  if(d.curT<0||st<d.curT-1e-4||st>ahead+3){            // התחלה, חזרה אחורה או קפיצה גדולה קדימה: מתחילים מתמונת המפתח הקרובה
    let bi=-1,bp=-Infinity,mi=0;for(let i=0;i<I.n;i++){const p=I.pts[i];if(p<=st+tol&&p>bp){bp=p;bi=i}if(p<I.pts[mi])mi=i}if(bi<0)bi=mi;
    let k=bi;while(k>0&&!(I.key[k]&&I.pts[k]<=I.pts[bi]+tol))k--;
    vdStart(d);d.next=k;if(d.cur){try{d.cur.close()}catch(e){}d.cur=null}d.curT=-1}
  let idle=0;
  for(;;){if(d.err)throw d.err;if(!d.live)throw new Error("closed");
    while(d.q.length&&(d.q[0].timestamp/1e6<=st+tol||!d.cur)){if(d.cur)d.cur.close();d.cur=d.q.shift();d.dirty=true}
    if(d.q.length&&d.cur)break;if(d.eof)break;
    const g0=d.got;
    if(d.next<I.n){let k=0;while(d.next<I.n&&k<6&&d.dec.decodeQueueSize<10){const i=d.next++,b=await vdBytes(d,i);d.dec.decode(new EncodedVideoChunk({type:I.key[i]?"key":"delta",timestamp:Math.round(I.pts[i]*1e6),data:b}));k++}}
    else if(!d.fl){d.fl=true;const dec=d.dec;dec.flush().then(()=>{if(d.dec===dec){d.eof=true;if(d.wake)d.wake()}},e=>{if(d.dec===dec){d.err=e||new Error("flush");if(d.wake)d.wake()}})}
    if(d.got===g0&&!d.q.length&&!d.eof)await new Promise(res=>{d.wake=res;setTimeout(res,25)});d.wake=null;
    if(d.got===g0){if(++idle>400)throw new Error("stall")}else idle=0}
  if(!d.cur)throw new Error("noframe");
  if(d.dirty){const f=d.cur,x=d.cx,W=d.cv.width,H=d.cv.height,r=I.rot;x.save();if(r===90){x.translate(W,0);x.rotate(Math.PI/2)}else if(r===180){x.translate(W,H);x.rotate(Math.PI)}else if(r===270){x.translate(0,H);x.rotate(-Math.PI/2)}
    x.drawImage(f,0,0,I.w,I.h);x.restore();d.dirty=false}
  d.curT=st}
async function decSeek(c,tau){let d=VD.get(c.id);const m=media(c);
  try{if(!d){d=await vdOpen(c);if(!d)return false}if(!d.live)return false;
    await vdAt(d,clamp(srcT(c,tau),0,Math.max(0,m.dur-.05)));return true}
  catch(e){console.warn("fast export off for",m.name,e);m.noDec=true;if(d){vdFree(d)}return false}}

function rotM(c){const k=((c.rot%4)+4)%4;const R=[[1,0,0,1],[0,-1,1,0],[-1,0,0,-1],[0,1,-1,0]][k];let[a,b,cc,d]=R;if(c.flip){a=-a;b=-b}return new Float32Array([a,b,cc,d])}
function motionAt(c,p,fill,oa){const mk=c.mk==null?1:c.mk,k=(fill?1:.8)*mk;const zb=fill?1+.3*mk:1;p=p*p*(3-2*p)*.5+p*.5;switch(c.motion){
  case"in":return[1+.38*k*p,0,0];case"out":return[1+.38*k*(1-p),0,0];
  case"left":return[zb,(.5-p)*.26*oa*k,0];case"right":return[zb,(p-.5)*.26*oa*k,0];
  case"up":return[zb,0,(.5-p)*.26*k];case"down":return[zb,0,(p-.5)*.26*k];default:return[1,0,0]}}
function hex3(h){const n=parseInt((h||"#000000").slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
/* מצייר קטע אחד אל יעד */
function renderClip(c,tau,target,slot){const m=media(c);let tex=null;
  if(m.kind==="image"){const e=imgTex(m);if(e.ready)tex=e.tex}
  else{const d=exporting&&VD.get(c.id),fast=!!(d&&d.live&&d.cur),e=fast?d.cv:vel(c);if(fast||e.readyState>=2){tex=vtex[slot];gl.bindTexture(gl.TEXTURE_2D,tex);try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,e)}catch(x){tex=null}}}
  gl.bindFramebuffer(gl.FRAMEBUFFER,target.fb);
  if(!tex){gl.viewport(0,0,target.w,target.h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return false}
  const ce=cropEdit===c.id&&!exporting,oa=target.w/target.h,sa=effAspect(c),Mx=rotM(c);let hw,hh;const fill=ce?false:c.fit==="fill";
  if((sa>oa)!==fill){hw=oa/2;hh=hw/sa}else{hh=.5;hw=hh*sa}
  if(ce){hw*=.92;hh*=.92;CROP_RECT={w:2*hw/oa,h:2*hh}}else{hw*=c.scale;hh*=c.scale}const ox=ce?0:(c.ox||0)*hw,oy=ce?0:(c.oy||0)*hh;const covers=hw-Math.abs(ox)>=oa/2-.002&&hh-Math.abs(oy)>=.498;
  const[z,px,py]=ce?[1,0,0]:motionAt(c,clamp(tau/cdur(c),0,1),covers,oa);
  let bg=ce?2:covers?0:(c.bg==="blur"?1:c.bg==="mirror"?3:2);const cq=crq(c)||[0,0,1,1];
  if(bg===1){let u=PR.cover.u;pass(PR.cover,S1);bindTex(0,tex,u.uS);gl.uniformMatrix2fv(u.uM,false,Mx);gl.uniform2f(u.uSc,sa>oa?oa/sa:1,sa>oa?1:sa/oa);gl.uniform4fv(u.uCr,cq);quadDraw();
    u=PR.blur.u;for(let i=0;i<2;i++){pass(PR.blur,S2);bindTex(0,S1.tex,u.uS);gl.uniform2f(u.uD,(1+i)/96,0);quadDraw();pass(PR.blur,S1);bindTex(0,S2.tex,u.uS);gl.uniform2f(u.uD,0,(1+i)/96);quadDraw()}}
  const fxk=FXK[c.fx]||0,dst=fxk?TC:target;const u=PR.clip.u;pass(PR.clip,dst);bindTex(0,tex,u.uS);bindTex(1,S1.tex,u.uBl);
  gl.uniform1f(u.uOA,oa);gl.uniform1f(u.uZoom,z);gl.uniform1f(u.uPx,1/dst.h);gl.uniform2f(u.uFg,hw,hh);gl.uniform2f(u.uPan,px+ox,py+oy);gl.uniformMatrix2fv(u.uM,false,Mx);gl.uniform1i(u.uBg,bg);
  gl.uniform3fv(u.uCol,ce?[.06,.05,.1]:hex3(c.col));gl.uniform4fv(u.uCr,cq);
  const f=FILT[c.filt]?FILT[c.filt][1]:{},a=c.adj||{},g=k=>(f[k]||0)+(a[k]||0);
  gl.uniform1f(u.uBr,g("br")*.5);gl.uniform1f(u.uCo,g("co"));gl.uniform1f(u.uSa,Math.max(-1,g("sa")));gl.uniform1f(u.uWa,g("wa"));gl.uniform1f(u.uVi,clamp(g("vi"),0,1));gl.uniform1f(u.uFa,clamp(g("fa"),0,1));
  gl.uniform1f(u.uTa,clamp((f.ta||0)+(a.ta||0),0,1));gl.uniform3fv(u.uTint,f.tint||[1,1,1]);gl.uniform1f(u.uSp,f.sp||0);gl.uniform3fv(u.uShc,f.shc||[.5,.5,.5]);gl.uniform3fv(u.uHic,f.hic||[.5,.5,.5]);quadDraw();
  if(fxk){const x=PR.fx.u;pass(PR.fx,target);bindTex(0,TC.tex,x.uS);const fs=c.fxs||1;gl.uniform1f(x.uT,tau*fs);gl.uniform1f(x.uD,cdur(c)*fs);gl.uniform1f(x.uI,c.fxi==null?1:c.fxi);gl.uniform1f(x.uB,beatPhase(curT));gl.uniform1f(x.uOA,oa);gl.uniform1i(x.uFx,fxk);quadDraw()}
  return true}
let BG={k:"",a:[]};
function beatPhase(t){const k=P.tracks.map(x=>x.m+":"+x.a+":"+x.b).join("|")+"|"+P.opts.xf+"|"+Math.ceil(L.total);if(BG.k!==k)BG={k,a:beatGrid(L.total+1)};const a=BG.a;if(a.length<2)return(t/.5)%1;
  if(t<a[0]){const per=a[1]-a[0];return(((t-a[0])/per)%1+1)%1}let lo=0,hi=a.length-1;while(hi-lo>1){const md=(lo+hi)>>1;if(a[md]<=t)lo=md;else hi=md}if(a[hi]<=t)lo=hi;const nx=lo+1<a.length?a[lo+1]:a[lo]+(a[lo]-a[lo-1]);return clamp((t-a[lo])/Math.max(.05,nx-a[lo]),0,1)}
function drawFrame(t){if(!gl)return;sizeTargets();const f=frameAt(t);curT=t;
  if(!f){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return}
  const A=P.clips[f.a];renderClip(A,f.t-L.s[f.a],TA,0);let k=0,p=0;
  if(f.b>=0){const B=P.clips[f.b];renderClip(B,f.t-L.s[f.b],TB,1);k=TRK[A.tr.t];if(k==null||k<0)k=0;p=f.p}
  const pr=k>=19?PR.tr2:PR.tr,u=pr.u;pass(pr,null,cv.width,cv.height);bindTex(0,TA.tex,u.uA);bindTex(1,(f.b>=0?TB:TA).tex,u.uB);gl.uniform1f(u.uP,p);gl.uniform1f(u.uOA,cv.width/cv.height);gl.uniform1i(u.uT,k);quadDraw();drawViz(t);drawTexts(t)}
/* ---------- גלי קול: ניתוח המוזיקה וציור ---------- */
const VIZ_T=[["none","בלי"],["bars","עמודות"],["mirror","עמודות כפולות"],["wave","גל"],["line","קו דופק"],["led","אקולייזר קלאסי"],["circle","עיגול"],["dots","נקודות"],["frame","מסגרת"],["rings","טבעות"]];
const VIZ_C=[["classic","קלאסי"],["rainbow","צבעוני"],["gold","זהב"],["silver","כסף"],["neon","ניאון"],["fire","אש"],["white","לבן"],["brand","סגול"],["crystal","קריסטל"],["ice","קרח"]];
const VB=48;
const VZ=()=>P.viz||(P.viz={type:"none",col:"classic",x:.5,y:.82,w:.86,h:.2,op:1,n:32});
function specOf(m){if(m.spec)return m.spec;const buf=m.buf,sr=buf.sampleRate,N=1024,fps=30,hop=sr/fps,frames=Math.max(1,Math.floor((buf.length-N)/hop));
  const a=buf.getChannelData(0),b=buf.numberOfChannels>1?buf.getChannelData(1):a,win=new Float32Array(N),cs=new Float32Array(N/2),sn=new Float32Array(N/2),rev=new Uint16Array(N);
  for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/(N-1));for(let i=0;i<N/2;i++){cs[i]=Math.cos(2*Math.PI*i/N);sn[i]=-Math.sin(2*Math.PI*i/N)}
  for(let i=0,bits=Math.log2(N);i<N;i++){let r=0;for(let k=0;k<bits;k++)r|=((i>>k)&1)<<(bits-1-k);rev[i]=r}
  const edges=[];for(let k=0;k<=VB;k++)edges.push(Math.max(1,Math.min(N/2-1,Math.round(55*Math.pow(7500/55,k/VB)/sr*N))));
  const re=new Float32Array(N),im=new Float32Array(N),data=new Float32Array(frames*VB);
  for(let f=0;f<frames;f++){const o=Math.floor(f*hop);for(let i=0;i<N;i++){re[rev[i]]=(a[o+i]+b[o+i])*.5*win[i];im[rev[i]]=0}
    for(let sz=2;sz<=N;sz<<=1){const h=sz>>1,st=N/sz;for(let i=0;i<N;i+=sz)for(let j=0,k=0;j<h;j++,k+=st){const xr=re[i+j+h]*cs[k]-im[i+j+h]*sn[k],xi=re[i+j+h]*sn[k]+im[i+j+h]*cs[k];re[i+j+h]=re[i+j]-xr;im[i+j+h]=im[i+j]-xi;re[i+j]+=xr;im[i+j]+=xi}}
    for(let k=0;k<VB;k++){let lo=edges[k],hi=Math.max(lo+1,edges[k+1]),s2=0;for(let i=lo;i<hi;i++)s2+=Math.hypot(re[i],im[i]);data[f*VB+k]=Math.log10(1+s2/(hi-lo)*(1+k*.12))}}
  for(let k=0;k<VB;k++){const col=[];for(let f=0;f<frames;f+=3)col.push(data[f*VB+k]);col.sort((x,y)=>x-y);const mx=col[Math.floor(col.length*.97)]||1e-6;let pv=0;
    for(let f=0;f<frames;f++){let x=Math.min(1,data[f*VB+k]/mx);x=Math.pow(x,1.5);pv=Math.max(x,pv*.8);data[f*VB+k]=pv}}
  return m.spec={fps,frames,data}}
const vizBuf=new Uint8Array(VB);
function drawViz(t){const z=P.viz;if(!z||z.type==="none"||!P.tracks.length)return;vizBuf.fill(0);
  for(const s of musicSegs(L.total)){const rel=t-s.at;if(rel<0||rel>=s.dur)continue;const sp=specOf(s.m),f=Math.min(sp.frames-1,Math.floor((s.off+rel)*sp.fps)),g=envAt(s,rel);
    for(let k=0;k<VB;k++){const x=Math.round(sp.data[f*VB+k]*g*255);if(x>vizBuf[k])vizBuf[k]=x}}
  const u=PR.viz.u;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(PR.viz.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,vizTex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,VB,1,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,vizBuf);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.uniform1i(u.uV,0);
  const zs=z.s||1;if(z.type==="frame")gl.uniform4f(u.uR,.5,.5,1,1);else gl.uniform4f(u.uR,z.x,z.y,z.w*zs,z.h*zs);gl.uniform1f(u.uOA,cv.width/cv.height);gl.uniform1f(u.uOp,z.op);gl.uniform1f(u.uN,z.n);gl.uniform1f(u.uT,t);let bs=0;for(let k=0;k<6;k++)bs+=vizBuf[k];gl.uniform1f(u.uBass,bs/1530);gl.uniform1f(u.uRef,z.ref===false?0:1);gl.uniform1f(u.uSym,z.sym===false?0:1);gl.uniform1f(u.uGl,z.glow==null?.7:z.glow);
  gl.uniform1i(u.uSt,Math.max(0,VIZ_T.findIndex(x=>x[0]===z.type)-1));gl.uniform1i(u.uCo,Math.max(0,VIZ_C.findIndex(x=>x[0]===z.col)));
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);quadDraw();gl.disable(gl.BLEND)}
/* מכין את מה שצריך סביב זמן t (וידאו במקום הנכון, התמונה הבאה נטענת) */
function prepare(t){const f=frameAt(t);if(!f)return;const keep=new Set(),n=P.clips.length;
  const act=[f.a];if(f.b>=0)act.push(f.b);const nx=(f.b>=0?f.b:f.a)+1;
  for(const i of act){const c=P.clips[i];if(isVid(c)){keep.add(c.id);syncVideo(c,f.t-L.s[i],true)}else imgTex(media(c))}
  if(nx<n){const c=P.clips[nx];if(isVid(c)){keep.add(c.id);if(!exporting)syncVideo(c,0,false)}else imgTex(media(c))}
  gcVideos(keep)}
async function prepareExact(t){const f=frameAt(t);if(!f)return;const keep=new Set();const act=[f.a];if(f.b>=0)act.push(f.b);
  for(const i of act){const c=P.clips[i];if(isVid(c)){keep.add(c.id);if(!(await decSeek(c,f.t-L.s[i])))await seekExact(c,f.t-L.s[i])}else{const e=imgTex(media(c));if(!e.ready&&!e.fail)await e.p}}
  gcVideos(keep);gcDec(keep)}

/* ---------- ניגון ---------- */
let AC=null,nodes=[];
function ac(){try{if(navigator.audioSession&&navigator.audioSession.type!=="playback")navigator.audioSession.type="playback"}catch(e){}
  if(AC&&(AC.state==="closed"||AC.state==="interrupted")){try{AC.close()}catch(e){}AC=null}
  if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)({latencyHint:"playback"});return AC}
// באייפון: מתג השקט משתיק את הקול של הדפדפן. נגן שקט קטן מעביר את הדפדפן למצב "ניגון מדיה" וכך המוזיקה נשמעת
let silentEl=null;function silentWav(){const sr=8000,n=sr,b=new ArrayBuffer(44+n*2),v=new DataView(b);const w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
  w(0,"RIFF");v.setUint32(4,36+n*2,true);w(8,"WAVE");w(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*2,true);
  return URL.createObjectURL(new Blob([b],{type:"audio/wav"}))}
function audioUnlock(){try{const a=ac();if(a.state!=="running")a.resume().catch(()=>{});
  if(!silentEl){silentEl=new Audio(silentWav());silentEl.loop=true;silentEl.setAttribute("playsinline","");silentEl.preload="auto"}
  if(silentEl.paused)silentEl.play().catch(()=>{})}catch(e){}}
for(const ev of["pointerdown","touchend","click","keydown"])document.addEventListener(ev,audioUnlock,{capture:true,passive:true});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&AC&&AC.state!=="running"&&!playing){try{AC.resume().catch(()=>{})}catch(e){}}});
function now(){return playing?Math.min(L.total,AC.currentTime-t0):pos}
function envAt(s,x){let g=1;if(s.fi>0)g=Math.min(g,x/s.fi);if(s.fo>0)g=Math.min(g,(s.dur-x)/s.fo);return clamp(g,0,1)}
const mG=()=>P.opts.mute?0:(P.opts.mvol==null?1:P.opts.mvol);
const vG=()=>P.opts.mute?0:(P.opts.vvol==null?1:P.opts.vvol);
const effV=c=>c.rev?0:clamp((c.vol||0)*vG(),0,1);
function gainAt(s,x){return envAt(s,x)*s.vol*mG()}
function scheduleMusic(ctx,dest,from,base,total,keep){dest=duckNode(ctx,dest,from,base);for(const s of musicSegs(total)){if(s.at+s.dur<=from+.01)continue;const rel=Math.max(0,from-s.at),when=base+s.at+rel;
    const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=s.m.buf;src.connect(g);g.connect(dest);
    g.gain.setValueAtTime(gainAt(s,rel),when);for(const x of[s.fi,s.dur-s.fo,s.dur])if(x>rel+.001)g.gain.linearRampToValueAtTime(gainAt(s,x),base+s.at+x);
    src.start(when,s.off+rel,s.dur-rel);if(keep)keep.push(src)}}
async function play(){if(!P.clips.length||exporting)return;layout();if(pos>=L.total-.05)pos=0;audioUnlock();try{await Promise.race([ac().resume(),sleep(1500)])}catch(e){}if(AC.state!=="running"&&P.tracks.length&&!play.warned){play.warned=1;toast("🔈 אם לא שומעים מוזיקה – לוחצים ⏸ ואז ▶ שוב",4000)}t0=AC.currentTime+.05-pos;nodes=[];scheduleMusic(AC,AC.destination,pos,t0,L.total,nodes);playing=true;$("#playB").textContent="⏸";loop()}
function pause(){if(!playing)return;pos=clamp(now(),0,L.total);playing=false;nodes.forEach(n=>{try{n.stop()}catch(e){}});nodes=[];for(const e of VE.values())e.pause();$("#playB").textContent="▶";redraw()}
function seek(t){const w=playing;if(w)pause();pos=clamp(t,0,L.total);if(w)play();else redraw()}
let raf=0;
function loop(){cancelAnimationFrame(raf);const f=()=>{if(!playing)return;const t=now();if(t>=L.total-.01){pause();pos=L.total;updTransport(pos);return}prepare(t);drawFrame(t);updTransport(t);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
let rdH=0;
function redraw(){if(exporting||playing)return;layout();pos=clamp(pos,0,L.total);prepare(pos);drawFrame(pos);updTransport(pos);
  // וידאו שעדיין זז למקום: מציירים שוב כשהוא מוכן
  clearTimeout(rdH);const f=frameAt(pos);if(f){const ids=[f.a,f.b].filter(i=>i>=0).map(i=>P.clips[i]).filter(isVid);if(ids.some(c=>{const e=vel(c);return e.seeking||e.readyState<2}))rdH=setTimeout(redraw,120)}}
function updTransport(t){$("#tm").textContent=fmt(t)+" / "+fmt(L.total);if(!seeking)$("#seek").value=L.total?Math.round(t/L.total*1000):0;const tt=$("#tlT");if(tt)tt.innerHTML="<b>"+t.toFixed(1)+"</b><span>סה״כ "+fmt(L.total)+"</span>";if(!tlUser)tlScroll(t);
  const f=frameAt(t),cur=f?(f.b>=0&&f.p>.5?f.b:f.a):-1;if(cur!==updTransport.c){updTransport.c=cur;document.querySelectorAll(".cl").forEach((e,i)=>e.classList.toggle("cur",i===cur))}}
let seeking=false;

/* ---------- ביטול / חזרה ---------- */
let undo=[],redo=[];
function snap(){return JSON.stringify(P)}
function pushUndo(s){undo.push(s||snap());if(undo.length>40)undo.shift();redo=[];updUndo()}
function restore(s){P=JSON.parse(s);sel=clamp(sel,-1,P.clips.length-1);changed(true)}
function updUndo(){$("#undoB").disabled=!undo.length;$("#redoB").disabled=!redo.length}
function changed(tl){layout();if(tl)renderTL();renderTools();renderMusicBar();fitCanvas();if(playing)pause();redraw();saveSoon();updUndo()}

/* ---------- מסך הפתיחה ---------- */
function chipRow(host,items,cur,on){host.innerHTML="";for(const[k,n]of items){const b=el("button","chip"+(k===cur?" on":""),n);b.onclick=()=>on(k);host.appendChild(b)}}
function renderStart(){const all=[...M.values()].filter(m=>m.id!==P.outro),im=all.filter(m=>m.kind==="image").length,vi=all.filter(m=>m.kind==="video").length,au=all.filter(m=>m.kind==="audio").length;
  $("#have").hidden=!all.length;$("#start").classList.toggle("has",all.length>0);startPoster();renderOutroT();$("#count").textContent=[im&&im+" תמונות",vi&&vi+" סרטונים",au&&au+" שירים"].filter(Boolean).join(" · ");
  const g=$("#grid");g.innerHTML="";for(const m of[...orderVis(),...all.filter(x=>x.kind==="audio")]){const d=el("div","th"+(m.kind==="audio"?" au":""));if(m.kind!=="audio")d.dataset.id=m.id;
    if(m.kind==="audio")d.innerHTML="🎵<span></span>",d.querySelector("span").textContent=m.name;else d.innerHTML='<img draggable="false" src="'+m.thumb+'">'+(m.kind==="video"?'<span class="k">▶ '+fmt(m.dur)+"</span>":"");
    if(m.kind==="video"){const on=defVol(m)>0,sb=el("button","snd",on?"🔊":"🔇");sb.title=on?"השתק סרטון זה":"השמע את קול הסרטון";sb.onclick=e=>{e.stopPropagation();setMediaVol(m.id,defVol(m)>0?0:1);saveSoon();renderStart();toast(defVol(m)>0?"הסרטון יושמע עם קול":"הסרטון הושתק")};d.appendChild(sb)}
    if(m.kind!=="audio")d.appendChild(el("span","ed","✏️"));
    const x=el("button","x","✕");x.onclick=()=>removeMedia(m.id);d.appendChild(x);g.appendChild(d)}
  let p=0,l=0;for(const m of all){if(m.kind==="audio")continue;if(m.w>m.h*1.1)l++;else p++}
  const tip=$("#tipOri");tip.hidden=!(p&&l);if(p&&l)tip.textContent="💡 יש כאן "+p+" לאורך ו-"+l+" לרוחב. קליפ יוצא הכי יפה כשכולם באותו כיוון, אבל אל דאגה: אני משלים רקע מתאים לכל תמונה שלא מתאימה.";
  chipRow($("#styleC"),Object.entries(STYLES).map(([k,s])=>[k,s.n]),P.style,k=>{P.style=k;renderStart()});
  // הבחירה כאן חלה מיד גם על קליף שכבר נבנה (ולא רק על קליף חדש)
  const useRatio=()=>{if(!P.clips.length)return;P.ratio=ratioVal(startRatio)?startRatio:autoRatio();P.clips.forEach(q=>{if(q.fa)autoFit(q)});fitCanvas();layout();saveSoon()};
  chipRow($("#ratioC"),Object.entries(RATIO_N).map(([k,v])=>[k,v.replace(/<small>.*<\/small>/,"").split(" · ")[0]+(k.includes(":")?" "+k:"")]),isFree(startRatio)?"free":startRatio,k=>{startRatio=k==="free"?(isFree(startRatio)?startRatio:"1920:1080"):k;useRatio();renderStart()});
  {const fh=$("#ratioFree");fh.innerHTML="";if(isFree(startRatio))freeRow(fh,startRatio,x=>{startRatio=x;useRatio()})}
  $("#lenSec").hidden=!vi;chipRow($("#lenC"),[["short","מקוצר חכם"],["full","מלא"]],P.opts.full?"full":"short",k=>{P.opts.full=k==="full";saveSoon();renderStart()});
  $("#dragTip").hidden=(im+vi)<2;renderOutro();
  chipRow($("#vmodeC"),[["auto","אוטומטי"],["on","עם קול"],["off","בלי קול"]],P.opts.vmode||"auto",k=>{P.opts.vmode=k;P.vm={};P.clips.forEach(c=>{if(isVid(c))c.vol=defVol(media(c))});saveSoon();renderStart()});
  $("#go").disabled=!(im+vi);$("#manB").disabled=!(im+vi);$("#eyeB").hidden=!(im+vi)||$("#start").hidden;$("#resume").hidden=!P.clips.length;renderProjects()}
let startRatio="auto";
function renderOutro(bx){bx=bx||$("#outroBox");if(!bx)return;bx.innerHTML="";const m=outroMedia();
  const h=el("div","row");h.style.cssText="font-weight:800;font-size:15px;margin-bottom:6px";h.textContent="🎬 סרטון סיום (פרסומת / לוגו)";bx.appendChild(h);
  if(m){const r=el("div","row");r.style.cssText="gap:10px;align-items:center";const im=el("img");im.src=m.thumb;im.style.cssText="width:74px;height:74px;object-fit:cover;border-radius:12px";
    const t=el("div");t.style.flex="1";t.innerHTML="";const a=el("div","",m.name);a.style.cssText="font-weight:700;font-size:14px;word-break:break-all";const z=el("div","",(m.kind==="video"?"סרטון · "+fmt(m.dur):"תמונה · 4 שניות")+" · תמיד בסוף הקליף");z.style.cssText="font-size:12.5px;color:var(--mut)";t.append(a,z);
    const x=el("button","btn sm","🗑️ הסר");x.onclick=async()=>{const id=P.outro;P.outro="";P.clips=P.clips.filter(c=>!c.outro);await removeMedia(id);toast("סרטון הסיום הוסר");if(!$("#sheet").hidden)closeSheet()};r.append(im,t,x);bx.appendChild(r);
    if(m.kind==="video"){const cr=el("div","chips");cr.style.marginTop="8px";bx.appendChild(cr);chipRow(cr,[["on","🔊 עם הקול של הסרטון"],["off","🔇 בלי קול"]],P.opts.outroMute?"off":"on",k=>{P.opts.outroMute=k==="off";P.clips.forEach(c=>{if(c.outro){c.vol=P.opts.outroMute?0:1;c.duck=c.vol>0&&P.tracks.length>0}});saveSoon();renderOutro(bx);renderOutroT()})}}
  else{const b=el("button","btn","➕ הוסף סרטון סיום");b.style.width="100%";b.onclick=()=>{const p=$("#pickOutro");p.value="";p.click()};bx.appendChild(b)}
  const n=el("div","row");n.style.cssText="font-size:12.5px;color:var(--mut);margin-top:6px";n.textContent="סרטון הסיום לא נכנס באמצע: הוא תמיד מגיע בשניות האחרונות, אחרי מעבר רך, והשיר נגמר יחד איתו.";bx.appendChild(n)}
function renderOutroT(){const b=$("#outroT");if(!b)return;const m=outroMedia();b.classList.toggle("on",!!m);b.style.backgroundImage=m?"url('"+m.thumb+"')":"";b.innerHTML=m?"<span>🎬 סיום</span>":"סרטון<br>סיום<br>+"}
function outroSheet(){const b=sheet("🎬 סרטון סיום","סרטון הסיום נכנס תמיד בסוף הקליף, אחרי מעבר רך, והשיר נגמר יחד איתו.");renderOutro(b);const r=el("button","btn","🔄 החלף סרטון סיום");r.style.cssText="width:100%;margin-top:8px";r.onclick=()=>{closeSheet();const p=$("#pickOutro");p.value="";p.click()};b.appendChild(r)}
function startPoster(){const p=$("#spvPoster");if(!p)return;const m=orderVis()[0];p.innerHTML=m?'<div class="b" style="background-image:url(\''+m.thumb+'\')"></div><div class="f" style="background-image:url(\''+m.thumb+'\')"></div>':"";$("#spvHint").textContent=P.clips.length?"הקליף שבעריכה":"כך ייראה הקליף"}
$("#outroT").onclick=()=>{if(outroMedia())outroSheet();else{const p=$("#pickOutro");p.value="";p.click()}};
$("#stripAdd").onclick=()=>pickFiles(false);
$("#libT").onclick=()=>$("#libB").click();$("#projT").onclick=()=>$("#projB").click();
$("#spv").appendChild($("#pv"));$("#spvPlay").onclick=()=>openPreview();
$("#start").addEventListener("click",e=>{if(pvOpen&&!e.target.closest("#spv"))closePreview(false)},true);
$("#pickOutro").onchange=async e=>{const f=e.target.files[0];if(!f)return;const k=kindOf(f);if(k!=="video"&&k!=="image"){toast("בחר סרטון או תמונה");return}
  busy("מכין את סרטון הסיום…","");try{if(P.outro&&M.has(P.outro)){const old=P.outro;P.outro="";await removeMedia(old)}const m=await importFile(f,null,true);P.outro=m.id;P.order=(P.order||[]).filter(x=>x!==m.id);
    if(P.clips.length){P.clips=P.clips.filter(c=>c.m!==m.id);addOutro()}toast("🎬 סרטון הסיום נוסף. הוא ייכנס תמיד בסוף הקליף",3500)}catch(err){toast("הקובץ לא נפתח")}busyOff();saveSoon();renderStart()};
async function removeMedia(id){const m=M.get(id);if(!m)return;M.delete(id);if(P.outro===id)P.outro="";URL.revokeObjectURL(m.url);idb("files","readwrite",s=>s.delete(id));
  P.clips=P.clips.filter(c=>c.m!==id);P.tracks=P.tracks.filter(t=>t.m!==id);saveSoon();renderStart()}
function unload(){if(playing)pause();libStop();closeSheet();gcVideos(new Set());for(const x of TX.values())if(x.tex)try{gl.deleteTexture(x.tex)}catch(e){}TX.clear();
  for(const m of M.values())try{URL.revokeObjectURL(m.url)}catch(e){}M.clear();sel=-1;pos=0;undo=[];redo=[];BG={k:"",a:[]};updUndo()}
async function loadProject(id){await saveNow();unload();PID=id;P=newProject();startRatio="auto";const recs=await filesOf(id);
  if(recs.length){busy("טוען את הקליפ…","");let i=0;for(const[k,r]of recs){busyP(i++/recs.length);try{await importFile(new File([r.blob],r.name,{type:r.type,lastModified:r.date}),k,false)}catch(e){}}busyOff()}
  const pj=await idb("kv","readonly",s=>s.get("proj:"+id));if(pj){try{const q=JSON.parse(pj);q.clips=(q.clips||[]).filter(c=>M.has(c.m));q.tracks=(q.tracks||[]).filter(t=>M.has(t.m));P=q;if(ratioVal(P.ratio))startRatio=P.ratio}catch(e){}}
  await idb("kv","readwrite",s=>s.put(PID,"cur"));layout();renderStart()}
async function newClip(){await saveNow();const st=P.style;unload();PID=uid();P=newProject();P.style=st;startRatio="auto";await idb("kv","readwrite",s=>s.put(PID,"cur"));layout();renderStart();$("#projBox").hidden=true;toast("קליפ חדש נפתח. הקליפ הקודם נשמר ב״הקליפים שלי״",3500)}
async function delProject(id,msg){if(!confirm(msg||"למחוק את הקליפ הזה עם כל הקבצים שלו? אי אפשר לבטל את זה."))return;clearTimeout(saveH);
  const recs=await filesOf(id);await idb("files","readwrite",s=>{for(const[k]of recs)s.delete(k)});PIDX=PIDX.filter(x=>x.id!==id);
  await idb("kv","readwrite",s=>{s.delete("proj:"+id);s.put(JSON.stringify(PIDX),"projects")});
  if(id===PID){const st=P.style;unload();PID=uid();P=newProject();P.style=st;layout();await idb("kv","readwrite",s=>s.put(PID,"cur"))}renderStart();toast("הקליפ נמחק")}
async function renameProject(id){const e=PIDX.find(x=>x.id===id);if(!e)return;const n=prompt("שם הקליפ:",e.name);if(!n||!n.trim())return;e.name=n.trim().slice(0,40);if(id===PID)P.name=e.name;
  await idb("kv","readwrite",s=>{s.put(JSON.stringify(PIDX),"projects");if(id===PID)s.put(JSON.stringify(P),"proj:"+PID)});renderStart()}
/* קליף שכבר יוצא ונשמר בגלריה (באפליקציית האנדרואיד): אפשר לשתף אותו שוב בלי לייצא, או לפתוח אותו בסטודיו חכם */
const STUDIO_PKG="com.chaiapps.studio",STUDIO_APK="https://github.com/emona501-prog/studio-chacham/releases/latest/download/studio-chacham.apk";
const canShareEx=()=>!!(window.KlipApp&&KlipApp.shareUri);
function shareExported(ex,pkg){const A=window.KlipApp;if(!canShareEx()||!ex||!ex.u)return false;
  if(pkg&&A.hasApp&&!A.hasApp(pkg)){if(confirm("כדי לפתוח את הקליף בסטודיו חכם (כיווץ, קריוקי, שינוי טון ועוד) צריך להתקין פעם אחת את אפליקציית סטודיו חכם.\n\nלהוריד אותה עכשיו?"))A.openUrl(STUDIO_APK);return true}
  if(!A.shareUri(ex.u,"video/mp4",pkg||"")){toast("הקובץ כבר לא נמצא בגלריה. פותחים את הקליף ומייצאים אותו שוב",6000);return false}return true}
function renderProjects(){const cur=PIDX.find(x=>x.id===PID);$("#projB").textContent="📁 הקליפים שלי"+(PIDX.length?" ("+PIDX.length+")":"");$("#projN").textContent=PIDX.length||"";
  const box=$("#projBox");box.innerHTML="";if(!PIDX.length){box.appendChild(el("div","row","עדיין אין קליפים שמורים. כל קליפ שתיצור יישמר כאן לבד."));return}
  for(const e of[...PIDX].sort((a,b)=>(b.upd||0)-(a.upd||0))){const r=el("div","trk"),im=el("img"),nm=el("span"),d=new Date(e.upd||Date.now());
    im.src=e.thumb||"icon-192.png";im.style.cssText="width:46px;height:46px;border-radius:9px;object-fit:cover;flex:none";
    nm.innerHTML="<b></b><br><small></small>";nm.querySelector("b").textContent=e.name+(e.id===PID?" · פתוח עכשיו":"");nm.querySelector("small").textContent=(e.n||0)+" קבצים"+(e.dur?" · "+fmt(e.dur):"")+" · "+d.getDate()+"/"+(d.getMonth()+1);
    nm.style.whiteSpace="normal";if(e.id===PID)r.style.outline="2px solid var(--a2)";
    const ed=el("button","q","✏️"),rm=el("button","q","🗑️");ed.onclick=ev=>{ev.stopPropagation();renameProject(e.id)};rm.onclick=ev=>{ev.stopPropagation();delProject(e.id)};
    r.onclick=()=>{if(e.id!==PID)loadProject(e.id).then(()=>{$("#projBox").hidden=true;toast("נפתח: "+e.name)})};r.style.cursor="pointer";r.append(im,nm,ed,rm);box.appendChild(r);
    if(e.ex&&canShareEx()){const x=el("div","row exrow");const s1=el("button","btn sm pri","📤 שתף את הקליף המוכן"),s2=el("button","btn sm","🎚️ פתח בסטודיו חכם");
      s1.onclick=()=>shareExported(e.ex);s2.onclick=()=>shareExported(e.ex,STUDIO_PKG);x.append(s1,s2);box.appendChild(x)}}}
$("#projB").onclick=()=>{const b=$("#projBox");b.hidden=!b.hidden;if(!b.hidden)navGuard();if(!b.hidden)saveNow().then(renderProjects)};
$("#newB").onclick=()=>{if(!M.size){toast("זה כבר קליפ חדש וריק. בחר קבצים כדי להתחיל");return}newClip()};
$("#clearB").onclick=()=>{if(!M.size&&!P.clips.length)return;if(PIDX.find(x=>x.id===PID))delProject(PID,"למחוק את הקליפ הפתוח עם כל התמונות, הסרטונים והשירים שלו? שאר הקליפים השמורים לא ייפגעו. אי אפשר לבטל את זה.");else{if(confirm("לנקות את כל הקבצים שבחרת?")){filesOf(PID).then(r=>idb("files","readwrite",s=>{for(const[k]of r)s.delete(k)}));const st=P.style;unload();P=newProject();P.style=st;renderStart()}}};
function show(scr){libStop();if(scr==="edit")navGuard();$("#eyeB").hidden=scr!=="start"||![...M.values()].some(m=>m.kind!=="audio");$("#start").hidden=scr!=="start";$("#edit").hidden=scr!=="edit";if(scr==="edit"){if(sel<0&&P.clips.length)sel=0;fitCanvas();changed(true)}else{if(playing)pause();closeSheet();renderStart()}}

/* ---------- קנבס ---------- */
function fitCanvas(){const oa=outAspect(),sh=720;let w,h;if(oa>=1){h=sh;w=Math.round(sh*oa/2)*2}else{w=sh;h=Math.round(sh/oa/2)*2}
  if(!exporting&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h}
  const st=$("#stage"),bw=st.clientWidth-20,bh=st.clientHeight-8;if(bw<=0||bh<=0)return;let cw=bw,ch=cw/oa;if(ch>bh){ch=bh;cw=ch*oa}cv.style.width=Math.floor(cw)+"px";cv.style.height=Math.floor(ch)+"px"}
addEventListener("resize",()=>{fitCanvas();redraw()});

/* ---------- ציר הקטעים ---------- */
/* ציר זמן בסגנון רצועת סרט: כל קטע ברוחב לפי האורך שלו, הסמן קבוע באמצע, וגלילה = מעבר בזמן */
let PPS=36,tlSync=false,tlUser=false;
function renderTL(){const h=$("#tl");h.innerHTML="";layout();const n=P.clips.length;
  const tot=L.total||1;PPS=clamp(Math.round(2400/Math.max(8,tot)),14,60);
  h.appendChild(el("div","tlpad"));const row=el("div","tlrow");h.appendChild(row);
  P.clips.forEach((c,i)=>{const m=media(c),w=Math.max(18,((i<n-1?L.s[i+1]:L.s[i]+cdur(c))-L.s[i])*PPS);const d=el("button","cl"+(i===sel?" sel":"")+(c.outro?" out":""));d.style.width=w+"px";
    d.style.backgroundImage="url('"+(m.thumb||"")+"')";
    d.innerHTML=(c.outro?'<span class="v">🎬</span>':m.kind==="video"?'<span class="v">🎞️</span>':"")+(isVid(c)&&lpN(c)>1?'<span class="lp">×'+lpN(c)+'</span>':"")+(i===sel?'<span class="d">'+cdur(c).toFixed(1)+"s</span>":"");
    d.onclick=()=>{sel=i;renderTL();renderTools();if(!(now()>=L.s[i]&&now()<L.s[i]+cdur(c)-(L.T[i]||0)))seek(L.s[i]+(i>0?L.T[i-1]:0)+.01)};row.appendChild(d);
    if(i<n-1){const t=TR.find(x=>x[0]===c.tr.t)||TR[0],wrap=el("div","trw"),b=el("button","trb"+(c.tr.t==="none"?" off":""),'<img src="icons/tr/'+t[0]+'.jpg" alt="">');b.title=t[1];b.onclick=e=>{e.stopPropagation();sel=i;renderTL();renderTools();openTool("trans")};wrap.appendChild(b);row.appendChild(wrap)}});
  h.appendChild(el("div","tlpad"));updTransport.c=-2;updTransport(now());tlScroll(now())}
function tlScroll(t){const h=$("#tl");if(!h||!h.firstChild)return;tlSync=true;h.scrollLeft=t*PPS;requestAnimationFrame(()=>tlSync=false)}
$("#tl").addEventListener("scroll",()=>{if(tlSync)return;const t=clamp($("#tl").scrollLeft/PPS,0,L.total||0);if(playing)pause();pos=t;tlUser=true;redraw();tlUser=false},{passive:true});
$("#tlAdd").onclick=()=>pickFiles(true);
function renderMusicBar(){const n=P.tracks.length;$("#musicTx").textContent=n?(n===1?(M.get(P.tracks[0].m)||{}).name:n+" שירים")+" · "+fmt(musicLen()):"בלי מוזיקה · הקש כדי להוסיף שיר"}
const TOOLS=[["add","➕","הוסף",1],["auto","🎲","סידור חכם",1],["ratio","📐","צורת מסך",1],["music","🎵","מוזיקה",1],["mix","🔉","קול",1],["viz","📊","גלי קול",1],["text","✏️","טקסט",1],0,
  ["dur","⏱️","אורך"],["split","✂️","פיצול"],["trans","🔀","מעבר"],["crop","⛶","גזירה"],["bg","🖼️","גודל וחיתוך"],["adj","🎚️","התאמה"],["filt","🔮","פילטר"],["fx","🪄","אפקט"],["mot","🎥","תנועה"],["speed","⏩","מהירות"],["loop","🔄","לופ"],["rot","⟳","סיבוב"],["flip","⇋","היפוך"],["dup","⧉","שכפול"],["mvL","◀","הזז"],["mvR","▶","הזז"],["del","🗑️","מחיקה"]];
function renderTools(){const h=$("#tools");h.innerHTML="";const c=P.clips[sel];for(const t of TOOLS){if(!t){h.appendChild(el("div","sepv"));continue}
    const b=el("button","tool"+(t[3]?" g":""),"<i>"+t[1]+"</i>"+t[2]);let off=!t[3]&&!c;
    if(c){const v=isVid(c);if(t[0]==="speed"||t[0]==="vol"||t[0]==="loop")off=!v;if(t[0]==="mvL")off=sel<=0;if(t[0]==="mvR")off=sel>=P.clips.length-1;if(t[0]==="trans")off=sel>=P.clips.length-1}
    b.disabled=off;b.onclick=()=>openTool(t[0]);h.appendChild(b)}}

/* ---------- חלון הכלים ---------- */
let shSnap=null;
let curOpen=null,sheetNow=null,sheetTrail=[],trailBack=false;
function sheet(title,help){const was=!$("#sheet").hidden;
  if(was){if(!trailBack&&sheetNow&&curOpen&&sheetNow.id!==curOpen.id){if(!sheetTrail.length||sheetTrail[sheetTrail.length-1].id!==sheetNow.id)sheetTrail.push(sheetNow)}closeSheet(true)}else sheetTrail=[];
  sheetNow=curOpen;trailBack=false;navGuard();$("#shBack").hidden=false;shSnap=snap();$("#shT").textContent=title;$("#shHelp").textContent=help||"";$("#shHelp").hidden=true;$("#shQ").hidden=!help;const b=$("#shB");b.innerHTML="";$("#sheet").hidden=false;$("#edit").classList.add("sh");requestAnimationFrame(shFit);return b}
function shFit(){const o=!$("#sheet").hidden;$("#edit").style.paddingBottom=o?$("#sheet").offsetHeight+"px":"";fitCanvas()}
try{new ResizeObserver(shFit).observe($("#sheet"))}catch(e){}
function closeSheet(keepTrail){if(!keepTrail){sheetTrail=[];sheetNow=null}libStop();vizEdit=false;cv.style.touchAction="";if(cropEdit)cropEnd();if(txOv)txEnd();if($("#sheet").hidden)return;$("#sheet").hidden=true;$("#edit").classList.remove("sh");shFit();if(shSnap&&shSnap!==snap()){undo.push(shSnap);if(undo.length>40)undo.shift();redo=[];updUndo();renderTL()}shSnap=null}
$("#shClose").onclick=()=>closeSheet();
function sheetBack(){if(sheetTrail.length){const p=sheetTrail.pop();trailBack=true;curOpen=p;p.f();return}closeSheet()}
$("#shBack").onclick=sheetBack;$("#shQ").onclick=()=>{$("#shHelp").hidden=!$("#shHelp").hidden};
function slider(host,label,min,max,step,val,show,on,fine){const r=el("div","row"),a=el("span",null,label),i=el("input"),v=el("span","val",show(val));i.type="range";i.min=min;i.max=max;i.step=fine?Math.min(step,fine):step;i.value=val;
  i.oninput=()=>{const x=+i.value;v.textContent=show(x);on(x);v.textContent=show(+i.value)};
  if(fine){r.classList.add("fine");const mk=(sg,t)=>{const bt=el("button","fb",t);let tm=null,n=0;const dec=Math.max(0,-Math.floor(Math.log10(fine)+1e-9));
      const stepOnce=()=>{const k=n>25?100:n>10?10:1;let x=clamp(+i.value+sg*fine*k,min,max);x=+x.toFixed(dec);i.value=x;i.oninput();n++};
      const stop=()=>{if(tm){clearTimeout(tm);clearInterval(tm);tm=null;n=0;i.onchange&&i.onchange()}};
      bt.addEventListener("pointerdown",e=>{e.preventDefault();n=0;stepOnce();tm=setTimeout(()=>{tm=setInterval(stepOnce,70)},420)});
      for(const ev of["pointerup","pointerleave","pointercancel"])bt.addEventListener(ev,stop);bt.oncontextmenu=e=>e.preventDefault();return bt};
    r.append(a,mk(-1,"−"),i,mk(1,"+"),v)}else r.append(a,i,v);host.appendChild(r);return i}
function chipGrid(host,items,cur,on){const g=el("div","gridc");for(const[k,n]of items){const b=el("button","chip"+(k===cur?" on":""),n);b.dataset.k=k;b.onclick=()=>{g.querySelectorAll(".chip").forEach(x=>x.classList.remove("on"));b.classList.add("on");on(k)};g.appendChild(b)}host.appendChild(g);return g}
function chipGroups(host,items,gi,cur,on){const gs=[];for(const it of items)if(!gs.includes(it[gi]))gs.push(it[gi]);const all=[];for(const g of gs){const h=el("div","row");h.style.cssText="margin:10px 0 4px;font-weight:700;font-size:13.5px;color:var(--mut)";h.textContent=g;host.appendChild(h);const gr=chipGrid(host,items.filter(it=>it[gi]===g).map(it=>[it[0],it.lbl]),cur,k=>{all.forEach(x=>x.querySelectorAll(".chip").forEach(q=>{if(q.dataset.k!==k)q.classList.remove("on")}));on(k)});all.push(gr)}}
function btnRow(host,items){const r=el("div","row");r.style.flexWrap="wrap";for(const[n,f,pri]of items){const b=el("button","btn sm"+(pri?" pri":""),n);b.onclick=f;r.appendChild(b)}host.appendChild(r);return r}
const live=()=>{layout();if(playing)pause();redraw();saveSoon();renderMusicBar()};
function previewTrans(i){layout();if(i<0||i>=P.clips.length-1)return;const st=Math.max(0,L.s[i+1]-.9);if(playing)pause();pos=st;play().then(()=>{const end=L.s[i+1]+L.T[i]+.9;const h=setInterval(()=>{if(!playing){clearInterval(h);return}if(now()>=end){clearInterval(h);pause()}},60)})}
/* מיקס אוטומטי: מעבר אחר בכל קטע (מתוך הסגנון של הקליף), ואפקטים מגוונים */
function mixTrans(){const st=STYLES[P.style]||STYLES.happy;let last="";P.clips.forEach(x=>{let t,g=0;do{t=st.set[Math.floor(Math.random()*st.set.length)]}while(t===last&&g++<20);last=t;x.tr={t,d:(x.tr&&x.tr.d)||st.T}})}
const FX_EDGE=["irisIn","irisOut","fadeIn","fadeOut","whiteIn","whiteOut","open","close"];
function mixFx(){const st=STYLES[P.style]||STYLES.happy,pool=[...new Set([...(st.fx||[]),"sparkle","bokeh","leak","scan","zoomIn","zoomOut"])],n=P.clips.length;let last="";
  P.clips.forEach(x=>{let f="none";if(Math.random()<.7){let g=0;do{f=pool[Math.floor(Math.random()*pool.length)]}while(f===last&&g++<20);last=f}x.fx=f;x.fxs=1;x.fxi=1});
  if(n){P.clips[0].fx="fadeIn";if(n>1&&st.end)P.clips[n-1].fx=st.end}}
function openTool(k){curOpen={id:"t:"+k,f:()=>openTool(k)};const c=P.clips[sel],i=sel;
  if(k==="add")return pickFiles(true);
  if(k==="rot"){pushUndo();c.rot=(c.rot+1)%4;if(c.fa)autoFit(c);return changed(true)}
  if(k==="flip"){pushUndo();c.flip=!c.flip;return changed(false)}
  if(k==="dup"){pushUndo();const d=JSON.parse(JSON.stringify(c));d.id=uid();P.clips.splice(i+1,0,d);sel=i+1;return changed(true)}
  if(k==="del"){pushUndo();P.clips.splice(i,1);sel=Math.min(i,P.clips.length-1);closeSheet();return changed(true)}
  if(k==="mvL"||k==="mvR"){const j=i+(k==="mvL"?-1:1);if(j<0||j>=P.clips.length)return;pushUndo();[P.clips[i],P.clips[j]]=[P.clips[j],P.clips[i]];sel=j;return changed(true)}
  if(k==="split"){const t=now(),tau=t-L.s[i];if(!(tau>.3&&cdur(c)-tau>.3)){toast("עמוד עם הסמן באמצע הקטע שרוצים לפצל");return}if(isVid(c)&&(lpN(c)>1||(c.vars&&c.vars.length))){toast("בסרטון עם לופים או וריאציות אי אפשר לפצל. החזר קודם את הלופים ל־1 ובטל את הוריאציות",4500);return}
    pushUndo();const d=JSON.parse(JSON.stringify(c));d.id=uid();if(isVid(c)){if(c.rev){const x=c.b-tau*c.speed;c.a=x;d.b=x}else{c.b=c.a+tau*c.speed;d.a=c.b}}else{d.dur=c.dur-tau;c.dur=tau}c.tr={t:"none",d:c.tr.d};P.clips.splice(i+1,0,d);return changed(true)}
  if(k==="dur"){const m=media(c);
    if(m.kind==="image"){const b=sheet("⏱️ כמה זמן התמונה מוצגת","גוררים כדי לקצר או להאריך את התמונה. הקליפ מתעדכן מיד.");slider(b,"אורך",.5,15,.1,c.dur,x=>x.toFixed(3)+" שנ'",x=>{c.dur=x;live()},.001)}
    else{const b=sheet("⏱️ חיתוך הסרטון","בוחרים מאיפה הסרטון מתחיל ואיפה הוא נגמר. התמונה קופצת למקום שבחרת כדי שתראה בדיוק.");
      const mode=localStorage.getItem("klip.trimMode")||"drag";chipGrid(b,[["drag","✂️ גרירה"],["sl","⏱️ סרגלים מדויקים"]],mode,k=>{try{localStorage.setItem("klip.trimMode",k)}catch(e){}openTool("dur")});
      if(mode==="drag"){trimDrag(b,c,m);return}
      const s1=slider(b,"התחלה",0,m.dur,.05,c.a,fmtMs,x=>{c.a=Math.min(x,c.b-.3);s1.value=c.a;live();pos=L.s[sel]+(sel>0?L.T[sel-1]:0)+.01;redraw();inf()},.001);
      const s2=slider(b,"סוף",0,m.dur,.05,c.b,fmtMs,x=>{c.b=Math.max(x,c.a+.3);s2.value=c.b;live();pos=Math.max(0,L.s[sel]+cdur(c)-.05);redraw();inf()},.001);
      const info=el("div","row");b.appendChild(info);const inf=()=>info.textContent="אורך הקטע בקליפ: "+cdur(c).toFixed(3)+" שניות (מתוך "+m.dur.toFixed(3)+")";inf()}return}
  if(k==="trans"){const b=sheet("🔀 המעבר לקטע הבא","בוחרים איך עוברים מהקטע הזה לקטע שאחריו. כל בחירה מתנגנת מיד כדי שתראה אותה.");
    slider(b,"משך המעבר",.2,2.5,.05,c.tr.d,x=>x.toFixed(3)+" שנ'",x=>{c.tr.d=x;live()},.001);
    btnRow(b,[["🎲 מיקס אוטומטי: מעבר אחר בכל קטע",()=>{mixTrans();live();renderTL();openTool("trans");toast("כל קטע קיבל מעבר אחר. לחיצה נוספת מערבבת שוב",3500);previewTrans(sel)},1]]);
    btnRow(b,[["החל את המעבר הזה על כל הקטעים",()=>{P.clips.forEach(x=>x.tr={t:c.tr.t,d:c.tr.d});live();renderTL();toast("הוחל על כל הקליפ")}],["⏱️ החל את המשך הזה על כל המעברים",()=>{P.clips.forEach(x=>{if(x.tr)x.tr.d=c.tr.d});live();renderTL();toast("משך המעבר הוחל על כל הקליפ")}]]);
    TR.forEach(t=>t.lbl='<img class="trth" src="icons/tr/'+t[0]+'.jpg" alt="">'+t[1]);chipGroups(b,TR,4,c.tr.t,x=>{c.tr.t=x;live();renderTL();previewTrans(sel)});
    return}
  if(k==="bg"){const b=sheet("🖼️ רקע, גודל וחיתוך","כשהתמונה לא ממלאת את המסך (למשל תמונה לרוחב בקליפ לאורך), בוחרים מה יהיה מסביב: רקע מטושטש מאותה תמונה, שיקוף שממשיך אותה, צבע, או למלא את כל המסך.");
    {const cb=el("button","btn pri","⛶ גזירה במספריים – גוררים מהפינות ומהצדדים");cb.style.cssText="width:100%;margin:0 0 10px";cb.onclick=()=>openTool("crop");b.appendChild(cb)}
    const cur=c.fit==="fill"?"fill":c.bg;chipGrid(b,[["blur","💧 רקע מטושטש"],["mirror","🪞 שיקוף"],["color","🎨 צבע"],["fill","⛶ מילוי מסך"]],cur,x=>{c.fa=false;if(x==="fill")c.fit="fill";else{c.fit="fit";c.bg=x}live()});
    const hc=el("div","row");hc.style.cssText="margin:12px 0 2px;font-weight:700;font-size:15px";hc.textContent="✂️ חיתוך המסגרת (זום ומיקום)";b.appendChild(hc);
    const nc=el("div","row");nc.style.cssText="font-size:12.5px;color:var(--mut)";nc.textContent="מגדילים את \"גודל\" כדי לחתוך את השוליים, ואז מזיזים ימינה/שמאלה ולמעלה/למטה כדי לבחור איזה חלק מהתמונה נשאר על המסך.";b.appendChild(nc);
    const zs=slider(b,"גודל",.5,4,.01,c.scale,x=>Math.round(x*100)+"%",x=>{c.scale=x;live()},.005);
    const xs=slider(b,"ימינה / שמאלה",-1,1,.01,c.ox||0,x=>Math.round(x*100)+"",x=>{c.ox=x;live()},.005);
    const ys=slider(b,"למעלה / למטה",-1,1,.01,c.oy||0,x=>Math.round(x*100)+"",x=>{c.oy=x;live()},.005);
    btnRow(b,[["⛶ מלא את המסך (חיתוך אוטומטי)",()=>{c.fa=false;c.fit="fill";c.scale=1;c.ox=0;c.oy=0;zs.value=1;xs.value=0;ys.value=0;zs.oninput();xs.oninput();ys.oninput();live()}],["↺ אפס",()=>{c.scale=1;c.ox=0;c.oy=0;zs.value=1;xs.value=0;ys.value=0;zs.oninput();xs.oninput();ys.oninput();live()}],
      ["החל חיתוך על כל הקטעים",()=>{P.clips.forEach(x=>{x.scale=c.scale;x.ox=c.ox||0;x.oy=c.oy||0;x.fit=c.fit;x.fa=false});live();toast("הוחל על כל הקליפ")}]]);
    const hr=el("div","row");hr.style.cssText="font-size:12.5px;color:var(--mut);margin-top:6px";hr.textContent="רוצה לשנות את גודל המסך של כל הקליפ (למשל מידה חופשית ברוחב × גובה)? זה בכלי \"📐 צורת מסך\" בשורת הכלים, או ב\"צורת המסך\" במסך הראשי.";b.appendChild(hr);
    const r=el("div","row");r.appendChild(el("span",null,"צבע רקע"));for(const col of["#000000","#ffffff","#1f1b2e","#f5e6c8","#7c3aed","#ec4899","#0ea5e9","#16a34a","#b45309"]){const s=el("button","sw"+(c.col===col?" on":""));s.style.background=col;s.onclick=()=>{c.col=col;c.fit="fit";c.bg="color";c.fa=false;r.querySelectorAll(".sw").forEach(x=>x.classList.remove("on"));s.classList.add("on");live()};r.appendChild(s)}b.appendChild(r);
    btnRow(b,[["החל את הרקע על כל הקטעים",()=>{P.clips.forEach(x=>{x.bg=c.bg;x.col=c.col;if(c.fit==="fill"){x.fit="fill";x.fa=false}});live();toast("הוחל על כל הקליפ")}]]);return}
  if(k==="adj"){const b=sheet("🎚️ התאמת התמונה","משנים בהירות, צבע ועוד. גוררים ורואים את השינוי מיד.");const sl=[];
    for(const[key,n]of ADJ){const lo=(key==="vi"||key==="fa")?0:-1;sl.push(slider(b,n,lo,1,.01,c.adj[key]||0,x=>Math.round(x*100),x=>{c.adj[key]=x;live()}))}
    btnRow(b,[["↺ איפוס",()=>{c.adj={};sl.forEach(s=>{s.value=0;s.oninput()});live()}],["החל על כל הקטעים",()=>{P.clips.forEach(x=>x.adj={...c.adj});live();toast("הוחל על כל הקליפ")}]]);return}
  if(k==="filt"){const b=sheet("✨ פילטר","מראה מוכן בלחיצה אחת.");chipGrid(b,Object.entries(FILT).map(([k2,f])=>[k2,f[0]]),c.filt,x=>{c.filt=x;live()});
    btnRow(b,[["החל על כל הקטעים",()=>{P.clips.forEach(x=>x.filt=c.filt);live();toast("הוחל על כל הקליפ")}]]);return}
  if(k==="fx"){const b=sheet("🪄 אפקט על הקטע","אפקט שרץ על כל הקטע: נצנוצים, קונפטי, מסגרת נייר, פעימה לפי קצב המוזיקה ועוד. כל בחירה מתנגנת מיד. אפקטי \"קצב\" פועמים לפי הביט של השיר.");
    btnRow(b,[["🎲 מיקס אוטומטי: אפקטים שונים לאורך הקליף",()=>{mixFx();live();renderTL();openTool("fx");toast("האפקטים פוזרו לאורך הקליף. לחיצה נוספת מערבבת שוב",3500)},1]]);
    btnRow(b,[["החל את האפקט הזה על כל הקטעים",()=>{P.clips.forEach(x=>{x.fx=c.fx;x.fxs=c.fxs;x.fxi=c.fxi});live();toast("הוחל על כל הקליפ")}],["הסר מכל הקטעים",()=>{P.clips.forEach(x=>x.fx="none");live();toast("האפקטים הוסרו")}]]);
    slider(b,"מהירות",.25,3,.05,c.fxs||1,x=>"x"+x.toFixed(2),x=>{c.fxs=x;live()});slider(b,"עוצמה",0,2,.02,c.fxi==null?1:c.fxi,x=>Math.round(x*100)+"%",x=>{c.fxi=x;live()});
    FX.forEach(t=>t.lbl=t[1]);chipGroups(b,FX,3,c.fx||"none",x=>{c.fx=x;live();pos=L.s[sel]+(sel>0?L.T[sel-1]:0)+.01;play()});return}
  if(k==="mot"){const b=sheet("🎥 תנועה","תנועה עדינה שנותנת חיים לתמונה: התקרבות, התרחקות או תזוזה לצד.");slider(b,"עוצמת התנועה",0,3,.05,c.mk==null?1:c.mk,x=>Math.round(x*100)+"%",x=>{c.mk=x;live()});chipGrid(b,Object.entries(MOT),c.motion,x=>{c.motion=x;live();pos=L.s[sel]+(sel>0?L.T[sel-1]:0)+.01;play()});
    btnRow(b,[["החל את העוצמה על כל הקטעים",()=>{P.clips.forEach(x=>x.mk=c.mk);live();toast("הוחל על כל הקליפ")}]]);return}
  if(k==="speed"){const b=sheet("⏩ מהירות וכיוון הסרטון","פחות מ-1 זה הילוך איטי, יותר מ-1 זה מהיר. \"הפוך\" מנגן את הסרטון מהסוף להתחלה. סרטון הפוך מתנגן בלי קול, ובתצוגה המקדימה הוא עלול לקפץ מעט; בקובץ המיוצא הוא חלק.");
    const sl=slider(b,"מהירות",.1,8,.05,c.speed,x=>"x"+x.toFixed(2),x=>{c.speed=x;live();renderTL()},.01);
    btnRow(b,[.25,.5,1,2,4].map(x=>["x"+x,()=>{c.speed=x;sl.value=x;sl.oninput()}]));
    chipGrid(b,[["f","▶️ רגיל"],["r","⏪ הפוך (מהסוף להתחלה)"]],c.rev?"r":"f",x=>{c.rev=x==="r";live();pos=L.s[sel]+(sel>0?L.T[sel-1]:0)+.01;play()});speedBox(b,c);return}
  if(k==="loop"){const m=media(c);const b=sheet("🔄 לופ – חזרה על קטע","בוחרים קטע מתוך הסרטון (התחלה ואורך), ואז כמה פעמים הוא יחזור. \"בומרנג\" מנגן קדימה ואחורה לסירוגין, בלי קפיצה.");
    const info=el("div","row");info.style.cssText="font-size:14px;margin:4px 0 8px;font-weight:600";b.appendChild(info);
    const upd=()=>{const vs=(c.vars||[]).map(k=>LVARS.find(x=>x[0]===k)).filter(Boolean),n=lpN(c);let t="קטע של "+(c.b-c.a).toFixed(3)+" שנ׳ מקור × "+n+" סיבובים = "+fmt(cdur(c))+" בקליף";
      if(vs.length>1||(vs.length===1&&vs[0][0]!=="n")){const cnt=vs.map((v,i)=>Math.floor(n/vs.length)+(i<n%vs.length?1:0));t+=" · "+vs.map((v,i)=>cnt[i]+"× "+v[1]).filter((x,i)=>cnt[i]>0).join(" · ")}info.textContent=t};
    const go=()=>{live();renderTL();upd();pos=L.s[sel]+(sel>0?L.T[sel-1]:0)+.01;play()};
    const sa=slider(b,"התחלת הקטע",0,Math.max(0,m.dur-.3),.05,c.a,x=>x.toFixed(3)+" שנ׳",x=>{const len=c.b-c.a;c.a=x;c.b=Math.min(m.dur,x+len);if(c.b-c.a<.3)c.b=Math.min(m.dur,c.a+.3);sl.value=c.b-c.a;sl.oninput()},.001);
    const sl=slider(b,"אורך הקטע",.3,Math.max(.3,m.dur),.05,c.b-c.a,x=>x.toFixed(3)+" שנ׳",x=>{c.b=Math.min(m.dur,c.a+x);upd()},.001);
    sa.onchange=go;sl.onchange=go;
    const sp=slider(b,"מהירות",.1,8,.05,c.speed,x=>"x"+x.toFixed(2),x=>{c.speed=x;upd()},.01);sp.onchange=go;
    btnRow(b,[.25,.5,1,2,4].map(x=>["x"+x,()=>{c.speed=x;sp.value=x;sp.oninput();go()}]));
    const n=slider(b,"כמה פעמים",1,50,1,lpN(c),x=>"×"+Math.round(x),x=>{c.loop=Math.round(x);upd()});n.onchange=go;
    btnRow(b,[1,2,3,5,10,20,50].map(x=>["×"+x,()=>{c.loop=x;n.value=x;n.oninput();go()}]));
    chipGrid(b,[["r","🔄 רגיל – שוב מההתחלה"],["p","בומרנג – הלוך וחזור"]],c.pp?"p":"r",x=>{c.pp=x==="p";go()});
    const nt=el("div","row");nt.style.cssText="font-size:12.5px;color:var(--mut)";nt.textContent="בבומרנג, בחלק שהולך אחורה אין קול.";b.appendChild(nt);upd();
    const vh=el("div","row");vh.style.cssText="margin:14px 0 2px;font-weight:700;font-size:15px";vh.textContent="⏩ וריאציות מהירות לסיבובים (אפשר לבחור כמה)";b.appendChild(vh);
    const vn=el("div","row");vn.style.cssText="font-size:12.5px;color:var(--mut);margin-bottom:6px";vn.textContent="כל סיבוב של הלופ מנגן את כל הקטע לפי וריאציה, והן מתחלפות לפי הסדר שבחרת. למשל 20 סיבובים עם 2 וריאציות = 10 מכל אחת. האורך הכולל מחושב לבד.";b.appendChild(vn);
    const vg=el("div","gridc");vg.style.gridTemplateColumns="1fr 1fr";const drawV=()=>{vg.innerHTML="";const cur=c.vars||[];for(const v of LVARS){const k=cur.indexOf(v[0]);const bt=el("button","chip"+(k>=0?" on":""),(k>=0?(k+1)+". ":"")+v[1]);bt.onclick=()=>{const a=(c.vars||[]).slice(),x=a.indexOf(v[0]);if(x>=0)a.splice(x,1);else a.push(v[0]);c.vars=a;drawV();go()};vg.appendChild(bt)}};drawV();b.appendChild(vg);
    btnRow(b,[["נקה וריאציות",()=>{c.vars=[];drawV();go()}]]);return}
  if(k==="text")return textList();
  if(k==="crop")return cropStart(c);
  if(k==="vol"||k==="mix")return mixSheet(k==="vol"&&c?c.m:null);
  if(k==="ratio"){const b=sheet("📐 צורת המסך","יוטיוב הוא מסך מלא לרוחב. שורטס וסטטוס הם לאורך. אפשר גם לכתוב מידה חופשית משלך.");
    const setR=x=>{P.ratio=x;P.clips.forEach(q=>{if(q.fa)autoFit(q)});fitCanvas();live();renderTL()};const fh=el("div");
    const g=chipGrid(b,Object.entries(RATIO_N).filter(x=>x[0]!=="auto"),isFree(P.ratio)?"free":P.ratio,x=>{fh.innerHTML="";if(x==="free"){const v=isFree(P.ratio)?P.ratio:"1920:1080";setR(v);freeRow(fh,v,setR)}else setR(x)});g.classList.add("gridr");
    b.appendChild(fh);if(isFree(P.ratio))freeRow(fh,P.ratio,setR);return}
  if(k==="auto"){const b=sheet("🎲 סידור חכם מחדש","האפליקציה בוחרת מחדש אורכים, מעברים ותנועה לפי הסגנון, ומתאימה את החיתוכים לקצב המוזיקה. סדר הקטעים שלך נשמר.");
    chipGrid(b,Object.entries(STYLES).map(([k2,s])=>[k2,s.n]),P.style,x=>{P.style=x});
    if(P.clips.some(isVid))chipGrid(b,[["short","✂️ סרטונים מקוצרים"],["full","🎬 סרטונים מלאים"]],P.opts.full?"full":"short",x=>{P.opts.full=x==="full"});
    btnRow(b,[["✨ סדר לי מחדש",()=>{autoBuild(true);addOutro();changed(true);toast("סודר מחדש");pos=0;play()},1],["🎵 רק התאם לקצב המוזיקה",()=>{fitToMusic();changed(true);toast("החיתוכים הותאמו לקצב")}]]);
    if(P.tracks.length)btnRow(b,[["🔁 מלא עד סוף השיר",()=>{pushUndo();const n=fillToMusic();changed(true);toast(n?"הקטעים חוזרים עד סוף השיר ("+fmt(L.total)+")":"הקליפ כבר באורך השיר")}]]);return}
  if(k==="viz"){if(!P.tracks.length){toast("גלי הקול נעים לפי המוזיקה. קודם מוסיפים שיר או מנגינה",4000);return musicSheet()}
    const z=VZ(),b=sheet("📊 גלי קול","גלי קול שנעים לפי קצב המוזיקה ומופיעים על כל הקליפ. בוחרים צורה וצבע, וגוררים אותם באצבע על התמונה למקום שרוצים.");vizEdit=true;cv.style.touchAction="none";
    const go=()=>{live();if(!playing&&z.type!=="none")play()};
    chipGrid(b,VIZ_T,z.type,x=>{z.type=x;go()});
    vizSz=slider(b,"גודל",.2,3,.01,z.s||1,x=>Math.round(x*100)+"%",x=>{z.s=x;live()});
    const hp=el("div","row");hp.style.cssText="font-size:13px;color:var(--mut);margin-top:-4px";hp.textContent="אפשר גם להגדיל ולהקטין בשתי אצבעות על התמונה, ולגרור באצבע אחת.";b.appendChild(hp);
    const h1=el("div","row");h1.style.cssText="margin:10px 0 4px;font-weight:700;font-size:13.5px;color:var(--mut)";h1.textContent="צבע";b.appendChild(h1);
    chipGrid(b,VIZ_C,z.col,x=>{z.col=x;go()});
    const h2=el("div","row");h2.style.cssText="margin:10px 0 4px;font-weight:700;font-size:13.5px;color:var(--mut)";h2.textContent="מיקום (אפשר גם לגרור על התמונה)";b.appendChild(h2);
    btnRow(b,[["⬆️ למעלה",()=>{z.x=.5;z.y=.16;live()}],["⏺ באמצע",()=>{z.x=.5;z.y=.5;live()}],["⬇️ למטה",()=>{z.x=.5;z.y=.84;live()}]]);
    slider(b,"זוהר",0,1.5,.01,z.glow==null?.7:z.glow,x=>Math.round(x*100)+"%",x=>{z.glow=x;live()});
    chipGrid(b,[["1","🪞 עם השתקפות על הרצפה"],["0","בלי השתקפות"]],z.ref===false?"0":"1",x=>{z.ref=x==="1";live()});
    chipGrid(b,[["1","↔️ סימטרי (הבס באמצע)"],["0","רגיל (הבס בצד)"]],z.sym===false?"0":"1",x=>{z.sym=x==="1";live()});
    slider(b,"רוחב",.15,1,.01,z.w,x=>Math.round(x*100)+"%",x=>{z.w=x;live()});
    slider(b,"גובה",.04,.7,.01,z.h,x=>Math.round(x*100)+"%",x=>{z.h=x;live()});
    slider(b,"מספר עמודות",8,64,1,z.n,x=>String(x),x=>{z.n=x;live()});
    slider(b,"שקיפות",.1,1,.01,z.op,x=>Math.round(x*100)+"%",x=>{z.op=x;live()});return}
  if(k==="music")return musicSheet()}
const fmtS=x=>x.toFixed(1)+" שנ'",fmtMs=x=>x.toFixed(3)+" שנ'";
/* ---------- ספריות המוזיקה: הספרייה שלי, המנגינות המובנות, וקישור לספריית יוטיוב ---------- */
let libA=null,libCur="",libUrl="",MYLIB=[],pickLib=false,libInto=false;const LIBPID="__lib";
const noExt=n=>String(n||"").replace(/\.[a-z0-9]{2,5}$/i,"");
function libStop(){if(libA){try{libA.pause()}catch(e){}libA=null}if(libUrl){try{URL.revokeObjectURL(libUrl)}catch(e){}libUrl=""}libCur=""}
const libSave=()=>idb("kv","readwrite",s=>s.put(JSON.stringify(MYLIB),"mylib"));
async function libPut(file,dur){if(MYLIB.some(x=>x.name===file.name&&x.size===file.size))return false;const id="L"+uid();
  await idb("files","readwrite",s=>s.put({blob:file,name:file.name,type:file.type||"audio/mpeg",date:Date.now(),pid:LIBPID},id));MYLIB.unshift({id,name:file.name,dur:dur||0,size:file.size});await libSave();return true}
async function libFile(id){const r=await idb("files","readonly",s=>s.get(id));return r?new File([r.blob],r.name,{type:r.type||"audio/mpeg",lastModified:Date.now()}):null}
const audDur=f=>new Promise(ok=>{const a=new Audio(),u=URL.createObjectURL(f);const done=d=>{URL.revokeObjectURL(u);ok(d)};a.onloadedmetadata=()=>done(isFinite(a.duration)?a.duration:0);a.onerror=()=>done(0);setTimeout(()=>done(0),5000);a.src=u});
async function addSong(getFile,name,intoEditor){libStop();busy("מוסיף את השיר…",name);$("#bar").hidden=true;
  try{const f=await getFile();if(!f)throw new Error("nofile");const m=await importFile(f,null,true);
    if(intoEditor){pushUndo();P.tracks.push({m:m.id,a:0,b:m.dur,vol:1});if(P.tracks.length===1&&(P.opts.vmode||"auto")==="auto")P.clips.forEach(c=>{if(isVid(c)&&(P.vm||{})[c.m]==null)c.vol=0});fitToMusic();changed(true)}
    busyOff();saveSoon();toast("״"+name+"״ נוסף"+(intoEditor?" והקליפ הותאם לקצב שלו":""));renderStart();return true}
  catch(e){busyOff();toast("לא הצלחתי להוסיף את השיר. אם זו מנגינה מהספרייה המובנית, בדוק את החיבור לאינטרנט",4500);return false}}
function libRow(host,name,dur,getUrl,getFile,intoEditor,scr,onDel){const r=el("div","trk"),pl=el("button","q","▶"),nm=el("span"),ad=el("button","btn sm pri","הוסף");nm.textContent=name;
  pl.onclick=async()=>{const was=libCur===name;host.querySelectorAll(".q").forEach(q=>{if(q.textContent==="⏸")q.textContent="▶"});libStop();if(was)return;if(playing)pause();
    const u=await getUrl();if(!u){toast("לא הצלחתי להשמיע");return}libA=new Audio(u);libCur=name;pl.textContent="⏸";libA.onended=()=>{pl.textContent="▶";libCur=""};libA.onerror=()=>{pl.textContent="▶";libCur="";toast("לא הצלחתי להשמיע. בדוק את החיבור")};libA.play().catch(()=>{})};
  ad.onclick=async()=>{ad.disabled=true;const ok=await addSong(getFile,name,intoEditor);ad.disabled=false;if(ok){ad.textContent="✓ נוסף";if(scr)musicSheet()}};
  r.append(pl,nm,el("small",null,dur?fmt(dur):""),ad);if(onDel){const rm=el("button","q","🗑️");rm.onclick=onDel;r.appendChild(rm)}host.appendChild(r)}
const SOURCES=[
  {n:"יוטיוב – ספריית אודיו",i:"📺",u:"https://www.youtube.com/audiolibrary",d:"מוזיקה ואפקטים בחינם. צריך חשבון גוגל. חלק מהשירים דורשים קרדיט (מסומן שם)."},
  {n:"Pixabay – מוזיקה",i:"🍃",u:"https://pixabay.com/music/",d:"מוזיקה בחינם, בלי הרשמה ובלי חובת קרדיט."},
  {n:"Pixabay – אפקטים קוליים",i:"💥",u:"https://pixabay.com/sound-effects/",d:"צלילים קצרים: בום, צחוק, שריקה ועוד. בלי חובת קרדיט."},
  {n:"Incompetech",i:"🎻",u:"https://incompetech.com/music/royalty-free/music.html",d:"אלפי מנגינות לפי סגנון ומצב רוח. חובה לתת קרדיט ליוצר."},
  {n:"Free Music Archive",i:"📻",u:"https://freemusicarchive.org/",d:"מאגר ענק של מוזיקה עצמאית. הרישיון שונה מכל שיר לשיר, צריך לבדוק."}];
let libTab="mine";
function libSheet(intoEditor){curOpen={id:"lib",f:()=>libSheet(intoEditor)};libInto=intoEditor;const scr=!$("#edit").hidden;const b=scr?sheet("🎼 ספריות המוזיקה","שלוש לשוניות: הספרייה הפרטית שלך (כל שיר שהעלית נשמר בה לבד), המנגינות של האפליקציה, ורשימת מאגרים חינמיים להורדת שירים. ▶ משמיע, ״הוסף״ מכניס את השיר לקליפ."):null;
  const host=b||$("#libBox");host.innerHTML="";
  chipGrid(host,[["mine","⭐ הספרייה שלי"],["app","🎼 מנגינות"],["free","🌐 מאגרים חינמיים"]],libTab,x=>{libTab=x;libStop();libSheet(intoEditor)});
  const head=t=>{const h=el("div","row");h.style.cssText="margin:12px 0 2px;font-weight:700";h.textContent=t;host.appendChild(h)};
  if(libTab==="mine"){head("⭐ הספרייה שלי"+(MYLIB.length?" ("+MYLIB.length+")":""));
    if(!MYLIB.length){const e=el("div","row");e.style.cssText="font-size:13.5px;color:var(--mut)";e.textContent="עדיין ריקה. כל שיר שתעלה מהטלפון יישמר כאן לבד, ויחכה לך בקליפים הבאים.";host.appendChild(e)}
    for(const t of MYLIB)libRow(host,noExt(t.name),t.dur,async()=>{const f=await libFile(t.id);if(!f)return"";libUrl=URL.createObjectURL(f);return libUrl},()=>libFile(t.id),intoEditor,scr,
      async()=>{if(!confirm("להסיר את ״"+noExt(t.name)+"״ מהספרייה שלך? קליפים שכבר משתמשים בשיר לא ייפגעו."))return;libStop();await idb("files","readwrite",s=>s.delete(t.id));MYLIB=MYLIB.filter(x=>x.id!==t.id);await libSave();libSheet(intoEditor)});
    btnRow(host,[["➕ הוסף שירים מהטלפון לספרייה שלי",()=>{pickLib=true;const p=$("#pick");p.accept="audio/*";p.value="";p.click()}]]);return}
  if(libTab==="app"){const cats=[];LIB.forEach(t=>{if(!cats.includes(t.cat))cats.push(t.cat)});
    for(const c of cats){head(c);for(const t of LIB.filter(x=>x.cat===c))libRow(host,t.n,t.dur,async()=>"music/"+t.id+".mp3",async()=>{const r=await fetch("music/"+t.id+".mp3");if(!r.ok)throw new Error("http");return new File([await r.blob()],t.n,{type:"audio/mpeg",lastModified:Date.now()})},intoEditor,scr,null)}return}
  head("🌐 מאגרים חינמיים");
  const hw=el("div","row");hw.style.cssText="font-size:13.5px;color:var(--mut);display:block;line-height:1.6";hw.innerHTML="1. בוחרים מאגר ופותחים אותו.<br>2. מורידים משם שיר לטלפון.<br>3. חוזרים לכאן, ללשונית ״⭐ הספרייה שלי״, ולוחצים ״הוסף שירים מהטלפון״.";host.appendChild(hw);
  for(const x of SOURCES){const r=el("button","trk");r.style.cssText="width:100%;text-align:right;cursor:pointer";const ic=el("span",null,x.i);ic.style.cssText="flex:none;display:grid;place-items:center";
    const tx=el("span");tx.style.whiteSpace="normal";tx.innerHTML="<b></b><br><small></small>";tx.querySelector("b").textContent=x.n;tx.querySelector("small").textContent=x.d;r.append(ic,tx,el("b",null,"↗"));
    r.onclick=()=>window.open(x.u,"_blank","noopener");host.appendChild(r)}
  const nt=el("div","row");nt.style.cssText="font-size:12.5px;color:var(--mut);margin-top:8px";nt.textContent="המאגרים שייכים לאתרים חיצוניים. האחריות לבדוק את תנאי השימוש של כל שיר היא של המשתמש.";host.appendChild(nt)}
function musicSheet(){curOpen={id:"t:music",f:()=>musicSheet()};const b=sheet("🎵 מוזיקה","השירים מתנגנים לפי הסדר, עם מעבר חלק מאחד לשני. אם הקליפ ארוך מהמוזיקה היא מתחילה שוב, ובסוף הקליפ היא דועכת בעדינות.");
  const draw=()=>{b.innerHTML="";P.tracks.forEach((t,i)=>{const m=M.get(t.m),r=el("div","trk");const s=el("span");s.textContent=m?m.name:"?";r.appendChild(s);r.appendChild(el("small",null,fmt(t.b-t.a)+(m&&m.bpm?" · "+m.bpm+" BPM":"")));
      const up=el("button","q","↑"),rm=el("button","q","✕");up.disabled=!i;up.onclick=()=>{[P.tracks[i-1],P.tracks[i]]=[P.tracks[i],P.tracks[i-1]];live();draw()};rm.onclick=()=>{P.tracks.splice(i,1);live();draw()};r.append(up,rm);b.appendChild(r)});
    if(!P.tracks.length)b.appendChild(el("div","row","עדיין אין מוזיקה בקליפ."));
    btnRow(b,[["💿 ספריות המוזיקה",()=>libSheet(true),1],["➕ שיר משלי",()=>pickFiles(true,"audio/*")],["🎵 התאם את הקליפ למוזיקה",()=>{fitToMusic();changed(true);toast("אורך הקליפ והחיתוכים הותאמו למוזיקה")}]]);
    slider(b,"עוצמת מוזיקה",0,1,.01,P.opts.mvol,x=>Math.round(x*100)+"%",x=>{P.opts.mvol=x;live()});
    if(P.tracks.length>1)slider(b,"מעבר בין שירים",0,6,.1,P.opts.xf,fmtS,x=>{P.opts.xf=x;live()});
    btnRow(b,[["🔉 מיקסר קול: מוזיקה מול קול הסרטונים",()=>mixSheet(null)]])};draw();musicSheet.draw=draw}

/* ---------- מיקסר קול: מוזיקה מול קול הסרטונים ---------- */
function mixSheet(focus){curOpen={id:"t:mix",f:()=>mixSheet(focus)};const b=sheet("🔉 מיקסר קול","כאן מחליטים מה שומעים: המוזיקה, הקול של הסרטונים, או את שניהם. אפשר להשתיק הכול בלחיצה אחת, או לשנות כל סרטון בנפרד.");
  const draw=()=>{b.innerHTML="";const vids=orderVis().filter(m=>m.kind==="video"&&P.clips.some(c=>c.m===m.id));
    const mt=el("button","btn"+(P.opts.mute?" pri":""),P.opts.mute?"🔇 הכול מושתק · לחץ להחזרת הקול":"🔇 השתק הכול");mt.style.cssText="width:100%;margin-bottom:6px";mt.onclick=()=>{P.opts.mute=!P.opts.mute;live();draw()};b.appendChild(mt);
    const hd=t=>{const x=el("div","row");x.style.cssText="margin:10px 0 2px;font-weight:700;font-size:14px;color:var(--mut)";x.textContent=t;b.appendChild(x)};
    hd("מצבים מהירים");
    btnRow(b,[["🎵 רק מוזיקה",()=>{P.opts.mute=false;P.opts.mvol=P.opts.mvol||1;vids.forEach(m=>setMediaVol(m.id,0));live();draw();toast("רק המוזיקה")}],
      ["🎬 רק קול הסרטונים",()=>{P.opts.mute=false;P.opts.mvol=0;P.opts.vvol=P.opts.vvol||1;vids.forEach(m=>setMediaVol(m.id,1));live();draw();toast("רק קול הסרטונים")}],
      ["🎚️ שניהם",()=>{P.opts.mute=false;P.opts.mvol=.45;P.opts.vvol=1;vids.forEach(m=>setMediaVol(m.id,1));live();draw();toast("מוזיקה ברקע וקול הסרטונים מעליה")}]]);
    hd("עוצמה כללית");
    if(P.tracks.length)slider(b,"🎵 מוזיקה",0,1,.01,P.opts.mvol==null?1:P.opts.mvol,x=>Math.round(x*100)+"%",x=>{P.opts.mvol=x;live()});
    if(vids.length)slider(b,"🎬 סרטונים",0,1,.01,P.opts.vvol==null?1:P.opts.vvol,x=>Math.round(x*100)+"%",x=>{P.opts.vvol=x;live()});
    if(P.tracks.length&&P.clips.some(c=>c.duck))slider(b,"🗣️ מוזיקה ברגעי דיבור",0,.6,.01,duckLv(),x=>Math.round(x*100)+"%",x=>{P.opts.duck=x;live()});
    if(!vids.length){const n=el("div","row");n.style.cssText="font-size:13.5px;color:var(--mut)";n.textContent="אין סרטונים בקליף, ולכן יש כאן רק את המוזיקה.";b.appendChild(n);return}
    hd("כל סרטון בנפרד");
    for(const m of vids){const cs=P.clips.filter(c=>c.m===m.id),v=cs[0].vol||0,r=el("div","trk");if(m.id===focus)r.style.outline="2px solid var(--a2)";
      const im=el("img");im.src=m.thumb||"";im.style.cssText="width:42px;height:42px;border-radius:9px;object-fit:cover;flex:none";
      const mb=el("button","q",v>0?"🔊":"🔇");mb.onclick=()=>{setMediaVol(m.id,v>0?0:1);live();draw()};
      const sl=el("input");sl.type="range";sl.min=0;sl.max=1;sl.step=.01;sl.value=v;sl.style.cssText="flex:1;direction:ltr";const vl=el("small",null,Math.round(v*100)+"%");
      sl.oninput=()=>{setMediaVol(m.id,+sl.value);vl.textContent=Math.round(sl.value*100)+"%";mb.textContent=+sl.value>0?"🔊":"🔇";iconize(mb);live()};
      const dk=cs.some(c=>c.duck),db=el("button","q",dk?"🗣️ דיבור ✓":"🗣️ דיבור");db.title="רגע דיבור: המוזיקה יורדת בזמן הסרטון הזה";db.style.cssText="width:auto;padding:0 8px;font-size:12px;"+(dk?"background:var(--a2);color:#fff":"");db.onclick=()=>{cs.forEach(c=>{c.duck=!dk;if(!dk&&!(c.vol>0))c.vol=1});if(!dk)setMediaVol(m.id,Math.max(cs[0].vol||0,1));live();draw();toast(dk?"הוסר רגע הדיבור":"🗣️ בזמן הסרטון הזה המוזיקה תרד ונשמע אותו",3000)};
      r.append(im,mb,db,sl,vl);b.appendChild(r);if(m.id===focus)setTimeout(()=>r.scrollIntoView({block:"nearest"}),50)}
    if(P.tracks.length){const n=el("div","row");n.style.cssText="font-size:12.5px;color:var(--mut)";n.textContent="🗣️ דיבור = רגע שבו המוזיקה יורדת בעדינות, שומעים את הסרטון, ואז המוזיקה חוזרת.";b.appendChild(n)}
    if(P.clips.some(c=>c.rev)){const n=el("div","row");n.style.cssText="font-size:12.5px;color:var(--mut)";n.textContent="סרטון שמתנגן הפוך תמיד שקט.";b.appendChild(n)}};
  draw();mixSheet.draw=draw}
/* ---------- ייצוא ---------- */
function busy(t,n,btns){$("#busy").hidden=false;$("#busyT").textContent=t;$("#busyNote").textContent=n||"";$("#bar").hidden=false;busyP(0);const h=$("#busyBtns");h.innerHTML="";(btns||[]).forEach(([n2,f,pri])=>{const b=el("button","btn"+(pri?" pri":""),n2);b.onclick=f;h.appendChild(b)})}
function busyP(p,n){$("#bar i").style.width=Math.round(clamp(p,0,1)*100)+"%";if(n!=null)$("#busyNote").textContent=n}
function busyOff(){$("#busy").hidden=true}
function exportSheet(){curOpen={id:"exp",f:()=>exportSheet()};if(!P.clips.length)return;if(playing)pause();const b=sheet("📥 ייצוא הקליפ","הקליפ נבנה בתוך הטלפון ונשמר כקובץ MP4. איכות גבוהה לוקחת יותר זמן ויוצרת קובץ גדול יותר. בזמן הייצוא משאירים את האפליקציה פתוחה.");
  let q=+(localStorage.getItem("klip.q")||1080);chipGrid(b,[[720,"HD 720 · מהיר"],[1080,"Full HD 1080 · איכותי"]],q,x=>{q=x;localStorage.setItem("klip.q",x)});
  b.appendChild(el("div","row","אורך הקליפ: "+fmt(L.total)+" · "+P.clips.length+" קטעים"));
  if(P.clips.some(isVid)&&"VideoDecoder" in window){const h=el("div","row");h.style.cssText="margin:10px 0 4px;font-weight:700;font-size:13.5px;color:var(--mut)";h.textContent="שיטת הייצוא";b.appendChild(h);
    chipGrid(b,[["1","⚡ מהיר<small>קורא את הסרטון ברצף</small>"],["0","רגיל<small>איטי יותר, לגיבוי</small>"]],FAST_EXPORT?"1":"0",x=>{FAST_EXPORT=x==="1";try{localStorage.setItem("klip.fast",x)}catch(e){}}).classList.add("gridr")}
  btnRow(b,[["🎬 התחל ייצוא",()=>{shSnap=null;closeSheet();doExport(q)},1]])}
async function pickVideoCfg(w,h,br){if(typeof VideoEncoder==="undefined")return null;
  for(const[codec,mx]of[["avc1.640033","avc"],["avc1.4d0033","avc"],["avc1.640028","avc"],["avc1.42002a","avc"],["avc1.42001f","avc"],["vp09.00.40.08","vp9"]])for(const hw of["prefer-hardware","no-preference"]){
    const cfg={codec,width:w,height:h,bitrate:br,framerate:30,hardwareAcceleration:hw,latencyMode:"quality"};if(mx==="avc")cfg.avc={format:"avc"};
    try{const r=await VideoEncoder.isConfigSupported(cfg);if(r&&r.supported)return{cfg,mx}}catch(e){}}return null}
async function pickAudioCfg(){if(typeof AudioEncoder==="undefined")return null;for(const[codec,mx,sr]of[["mp4a.40.2","aac",48000],["mp4a.40.2","aac",44100]].concat(isApple&&recMime()?[]:[["opus","opus",48000]]))for(const br of(mx==="opus"?[256000,192000,160000]:[320000,256000,192000,160000])){const cfg={codec,sampleRate:sr,numberOfChannels:2,bitrate:br};try{const r=await AudioEncoder.isConfigSupported(cfg);if(r&&r.supported)return{cfg,mx,sr}}catch(e){}}return null}
async function mixAudio(total,note,SR){SR=SR||48000;const vids=P.clips.map((c,i)=>({c,i})).filter(x=>isVid(x.c)&&effV(x.c)>0);if(!P.tracks.length&&!vids.length)return null;
  for(const{c}of vids){const m=media(c);if(m.abuf===undefined){note("קורא את הקול של הסרטונים…");await vAudio(m)}}
  const oc=new OfflineAudioContext(2,Math.ceil(total*SR),SR);scheduleMusic(oc,oc.destination,0,0,total);
  for(const{c,i}of vids){const m=media(c);if(!m.abuf)continue;const g=oc.createGain();g.connect(oc.destination);
    const s=L.s[i],d=cdur(c),fi=Math.max(.03,i>0?L.T[i-1]:0),fo=Math.max(.03,L.T[i]||0);const ev=effV(c);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(ev,s+fi);g.gain.setValueAtTime(ev,Math.max(s+fi,s+d-fo));g.gain.linearRampToValueAtTime(0,s+d);
    for(const it of lplan(c).its){if(it.back)continue;for(const pt of it.parts){const src=oc.createBufferSource();src.buffer=m.abuf;src.playbackRate.value=pt.sp;src.connect(g);src.start(s+it.t0+pt.t0,c.a+pt.s0,Math.max(.02,pt.len))}}}
  return await oc.startRendering()}
/* ---------- קול לקובץ כשאין מקודד AAC (אייפון): מקליטים את הקול ב־MediaRecorder ושולפים ממנו את ה־AAC ---------- */
const isApple=/iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent)&&!/Android/.test(navigator.userAgent);
function recMime(){if(typeof MediaRecorder==="undefined"||!MediaRecorder.isTypeSupported)return"";for(const t of["audio/mp4;codecs=mp4a.40.2","audio/mp4"])try{if(MediaRecorder.isTypeSupported(t))return t}catch(e){}return""}
async function recAAC(buf,note){const mime=recMime();if(!mime)return null;const a=ac();try{await a.resume()}catch(e){}
  const dst=a.createMediaStreamDestination(),src=a.createBufferSource();src.buffer=buf;src.connect(dst);
  const rec=new MediaRecorder(dst.stream,{mimeType:mime,audioBitsPerSecond:160000}),parts=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
  const done=new Promise(r=>rec.onstop=r);const st=new Promise(r=>rec.onstart=r);rec.start(1000);await Promise.race([st,sleep(1000)]);const t0=a.currentTime;src.start();
  const tot=buf.duration;while(a.currentTime-t0<tot+.3){if(cancelExp){break}note&&note((a.currentTime-t0)/tot);await sleep(250)}
  try{src.stop()}catch(e){}rec.stop();await done;if(cancelExp)return null;
  const ab=await new Blob(parts,{type:mime}).arrayBuffer();return parseMp4Audio(new Uint8Array(ab))}
// קורא MP4 (רגיל או מקוטע) ומוציא דגימות AAC + הגדרות
function parseMp4Audio(u){const dv=new DataView(u.buffer,u.byteOffset,u.byteLength);const r32=o=>dv.getUint32(o),typ=o=>String.fromCharCode(u[o],u[o+1],u[o+2],u[o+3]);
  function boxes(s,e){const out=[];let o=s;while(o+8<=e){let sz=r32(o),hd=8;if(sz===1){sz=Number(dv.getBigUint64(o+8));hd=16}else if(sz===0)sz=e-o;if(sz<8||o+sz>e)break;out.push({t:typ(o+4),s:o,d:o+hd,e:o+sz});o+=sz}return out}
  const find=(s,e,path)=>{let cur=[{d:s,e}];for(const p of path){const nx=[];for(const b of cur)for(const c of boxes(b.d,b.e))if(c.t===p)nx.push(c);cur=nx;if(!cur.length)return[]}return cur};
  const top=boxes(0,u.length),moov=top.find(b=>b.t==="moov");if(!moov)return null;
  let trak=null;for(const t of find(moov.d,moov.e,["trak"])){const h=find(t.d,t.e,["mdia","hdlr"])[0];if(h&&typ(h.d+8)==="soun"){trak=t;break}}if(!trak)return null;
  const tkhd=find(trak.d,trak.e,["tkhd"])[0],tid=tkhd?r32(tkhd.d+(u[tkhd.d]===1?20:12)):1;
  const mdhd=find(trak.d,trak.e,["mdia","mdhd"])[0],ts=r32(mdhd.d+(u[mdhd.d]===1?20:12));
  const stbl=find(trak.d,trak.e,["mdia","minf","stbl"])[0],stsd=find(stbl.d,stbl.e,["stsd"])[0];
  // stsd → mp4a → esds
  const ent=stsd.d+8;if(typ(ent+4)!=="mp4a")return null;const ch=dv.getUint16(ent+8+16),sr=dv.getUint16(ent+8+24);let asc=null;
  for(let o=ent+8+28;o+8<stsd.e;){const sz=r32(o);if(typ(o+4)==="esds"){let p=o+12;const end=o+sz;const len=()=>{let n=0,b;do{b=u[p++];n=(n<<7)|(b&127)}while(b&128);return n};
      while(p<end){const tag=u[p++],l=len();if(tag===3){p+=3;continue}if(tag===4){p+=13;continue}if(tag===5){asc=u.slice(p,p+l);break}p+=l}break}if(sz<8)break;o+=sz}
  const S=[];// {o,size,dur}
  const stsz=find(stbl.d,stbl.e,["stsz"])[0];
  if(stsz&&r32(stsz.d+8)>0){const fix=r32(stsz.d+4),n=r32(stsz.d+8),sizes=[];for(let i=0;i<n;i++)sizes.push(fix||r32(stsz.d+12+i*4));
    const stco=find(stbl.d,stbl.e,["stco"])[0],co64=find(stbl.d,stbl.e,["co64"])[0],offs=[];if(stco){const k=r32(stco.d+4);for(let i=0;i<k;i++)offs.push(r32(stco.d+8+i*4))}else if(co64){const k=r32(co64.d+4);for(let i=0;i<k;i++)offs.push(Number(dv.getBigUint64(co64.d+8+i*8)))}
    const stsc=find(stbl.d,stbl.e,["stsc"])[0],sc=[];{const k=r32(stsc.d+4);for(let i=0;i<k;i++)sc.push([r32(stsc.d+8+i*12),r32(stsc.d+12+i*12)])}
    const stts=find(stbl.d,stbl.e,["stts"])[0],durs=[];{const k=r32(stts.d+4);for(let i=0;i<k;i++){const c=r32(stts.d+8+i*8),d=r32(stts.d+12+i*8);for(let j=0;j<c;j++)durs.push(d)}}
    let si=0;for(let c=0;c<offs.length&&si<n;c++){let per=sc[0][1];for(const[f,p]of sc)if(c+1>=f)per=p;let o=offs[c];for(let j=0;j<per&&si<n;j++){S.push({o,size:sizes[si],dur:durs[si]||1024});o+=sizes[si];si++}}}
  else{// מקוטע: moof/traf/trun
    let defDur=1024,defSize=0;const trex=find(moov.d,moov.e,["mvex","trex"]).find(b=>r32(b.d+4)===tid);if(trex){defDur=r32(trex.d+12)||1024;defSize=r32(trex.d+16)}
    for(const mf of top.filter(b=>b.t==="moof"))for(const tf of find(mf.d,mf.e,["traf"])){const th=find(tf.d,tf.e,["tfhd"])[0];if(!th||r32(th.d+4)!==tid)continue;const fl=r32(th.d)&0xffffff;let q=th.d+8,base=mf.s;
      if(fl&1){base=Number(dv.getBigUint64(q));q+=8}if(fl&2)q+=4;let dd=defDur,ds=defSize;if(fl&8){dd=r32(q);q+=4}if(fl&16){ds=r32(q);q+=4}
      for(const tr of find(tf.d,tf.e,["trun"])){const f2=r32(tr.d)&0xffffff,n=r32(tr.d+4);let q2=tr.d+8,o=base;if(f2&1){o=base+dv.getInt32(q2);q2+=4}if(f2&4)q2+=4;
        for(let i=0;i<n;i++){let d=dd,s=ds;if(f2&0x100){d=r32(q2);q2+=4}if(f2&0x200){s=r32(q2);q2+=4}if(f2&0x400)q2+=4;if(f2&0x800)q2+=4;S.push({o,size:s,dur:d});o+=s}}}}
  if(!S.length)return null;
  if(!asc){const si=[96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000].indexOf(sr);asc=new Uint8Array([(2<<3)|(Math.max(0,si)>>1),((Math.max(0,si)&1)<<7)|(ch<<3)])}
  return{asc,sr:sr||ts,ch:ch||2,ts,S,u}}

let cancelExp=false;
async function doExport(q){try{await Promise.race([Promise.all([...new Set((P.texts||[]).map(x=>x.f))].map(fontLoad)),sleep(8000)])}catch(e){}layout();const total=L.total,oa=outAspect(),fps=30;let w,h;if(oa>=1){h=q;w=Math.round(q*oa/2)*2}else{w=q;h=Math.round(q/oa/2)*2}
  const vc=await pickVideoCfg(w,h,q>=1080?8e6:4.5e6);if(!vc){toast("המכשיר הזה לא תומך בייצוא וידאו. נסה לעדכן את האפליקציה או את Chrome",5000);return}
  if((P.tracks.length&&mG()>0||P.clips.some(c=>isVid(c)&&effV(c)>0))&&!(await pickAudioCfg())&&!recMime()&&!confirm("שים לב: הדפדפן הזה לא יודע להכניס קול לקובץ הווידאו, ולכן הקליף ייצא בלי מוזיקה.\n\nבאייפון: צריך לעדכן את ה־iPhone לגרסה החדשה ביותר (iOS 26 ומעלה) ולפתוח בספארי.\nבאנדרואיד: לפתוח בכרום.\n\nלייצא בכל זאת בלי קול?"))return;
  exporting=true;cancelExp=false;let lock=null;try{lock=await navigator.wakeLock.request("screen")}catch(e){}
  busy("יוצר את הקליפ…","מכין את הקול…",[["ביטול",()=>{cancelExp=true}]]);const pw=cv.width,ph=cv.height;let blob=null,err=null;const t1=performance.now();
  try{
    const acfg=await pickAudioCfg();const rm=!acfg&&recMime();const mixed=(acfg||rm)?await mixAudio(total,n=>busyP(0,n),acfg?acfg.sr:48000):null;const SR=acfg?acfg.sr:48000;
    let ra=null;if(rm&&mixed){ra=await recAAC(mixed,f=>busyP(clamp(f,0,1)*.25,"מכין את הקול לקובץ… (לוקח כאורך הקליף)"));if(cancelExp)throw new Error("cancel");if(!ra&&!cancelExp)toast("לא הצלחתי להכין את הקול לקובץ, הקליף ייצא בלי קול",5000)}
    const target=new Mp4Muxer.ArrayBufferTarget();
    const mux=new Mp4Muxer.Muxer({target,video:{codec:vc.mx,width:w,height:h,frameRate:fps},audio:acfg&&mixed?{codec:acfg.mx,numberOfChannels:2,sampleRate:SR}:ra?{codec:"aac",numberOfChannels:ra.ch,sampleRate:ra.sr}:undefined,fastStart:"in-memory",firstTimestampBehavior:"offset"});
    if(ra){let t=0;ra.S.forEach((x,i)=>{const d=x.dur/ra.ts*1e6;if(t>total*1e6)return;mux.addAudioChunkRaw(ra.u.subarray(x.o,x.o+x.size),"key",Math.round(t),Math.round(d),i?undefined:{decoderConfig:{codec:"mp4a.40.2",sampleRate:ra.sr,numberOfChannels:ra.ch,description:ra.asc}});t+=d})}
    if(acfg&&mixed){let ae=null;const enc=new AudioEncoder({output:(c,m)=>mux.addAudioChunk(c,m),error:e=>ae=e});enc.configure(acfg.cfg);
      const N=mixed.length,ch0=mixed.getChannelData(0),ch1=mixed.numberOfChannels>1?mixed.getChannelData(1):ch0,CH=9600;
      for(let o=0;o<N;o+=CH){const n=Math.min(CH,N-o),data=new Float32Array(n*2);data.set(ch0.subarray(o,o+n),0);data.set(ch1.subarray(o,o+n),n);
        const ad=new AudioData({format:"f32-planar",sampleRate:SR,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(o/SR*1e6),data});enc.encode(ad);ad.close();if(enc.encodeQueueSize>20)await sleep(5);if(ae)throw ae}
      await enc.flush();enc.close()}
    cv.width=w;cv.height=h;sizeTargets();
    let ve=null;const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>ve=e});enc.configure(vc.cfg);
    const N=Math.max(1,Math.round(total*fps));
    for(let f=0;f<N;f++){if(cancelExp)throw new Error("cancel");if(ve)throw ve;const t=Math.min(total-.001,f/fps);
      await prepareExact(t);drawFrame(t);
      const vf=new VideoFrame(cv,{timestamp:Math.round(f*1e6/fps),duration:Math.round(1e6/fps)});enc.encode(vf,{keyFrame:f%60===0});vf.close();
      while(enc.encodeQueueSize>5)await sleep(4);
      if(f%6===0){const el2=(performance.now()-t1)/1000,left=f>20?el2/(f+1)*(N-f):0;busyP(f/N,Math.round(f/N*100)+"%"+(left?" · נשארו בערך "+fmt(left):""));await sleep(0)}}
    await enc.flush();enc.close();mux.finalize();blob=new Blob([target.buffer],{type:"video/mp4"})
  }catch(e){err=e}
  exporting=false;gcDec(new Set());cv.width=pw;cv.height=ph;sizeTargets();try{lock&&lock.release()}catch(e){}redraw();
  if(err){busyOff();if(err.message!=="cancel"){console.error(err);toast("הייצוא נכשל: "+(err.message||err),6000)}else toast("הייצוא בוטל");return}
  const d=new Date(),name="klip-chacham-"+d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")+"-"+String(d.getHours()).padStart(2,"0")+String(d.getMinutes()).padStart(2,"0")+".mp4";
  // באפליקציית האנדרואיד: הקובץ עובר לטלפון פעם אחת (עם אחוזים), נשמר בגלריה, והשיתוף משתמש באותו קובץ שמור
  let savedP=null,ex=null;
  const save=()=>{if(window.__appSave){if(save.busy)return savedP;save.busy=true;const bn=$("#busyNote"),t0=bn.textContent;
      savedP=window.__appSave(blob,name,"save",p=>{bn.textContent="שומר בגלריה… "+Math.round(p*100)+"%"}).then(async n=>{if(!n)throw 0;bn.textContent=t0;toast("הקליפ נשמר בגלריה 🎬",4000);
        try{const u=KlipApp.lastSaved?KlipApp.lastSaved():"";if(u){ex={u,name:n,size:blob.size,t:Date.now()};await saveNow();const e=PIDX.find(x=>x.id===PID);if(e){e.ex=ex;await idb("kv","readwrite",s=>s.put(JSON.stringify(PIDX),"projects"));renderProjects()}}}catch(e){}return true}).catch(()=>{bn.textContent=t0;toast("השמירה לא הצליחה. בדוק שיש מספיק מקום פנוי בטלפון",7000);return false}).finally(()=>{save.busy=false});return savedP}
    const a=el("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove()};
  const share=async()=>{if(window.KlipApp&&KlipApp.shareSaved&&window.__appSave){if(save.busy)toast("רגע, הקליפ עוד נשמר בגלריה… השיתוף ייפתח מיד בסיום",5000);const ok=await(savedP||save());if(!ok)return;if(ex?shareExported(ex):KlipApp.shareSaved())return}
    try{const f=new File([blob],name,{type:"video/mp4"});await navigator.share({files:[f]})}catch(e){if(e&&e.name!=="AbortError")save()}};
  busy("🎉 הקליפ מוכן!",fmt(total)+" · "+(blob.size/1048576).toFixed(1)+" MB · "+w+"×"+h+" · נוצר ב־"+fmt((performance.now()-t1)/1000),[["📤 שתף ליוטיוב, לוואטסאפ ועוד",share,1],...(canShareEx()?[["🎚️ פתח בסטודיו חכם · כיווץ, קריוקי ועוד",async()=>{if(save.busy)toast("רגע, הקליפ עוד נשמר בגלריה…",4000);const ok=await(savedP||save());if(ok&&ex)shareExported(ex,STUDIO_PKG)}]]:[]),["💾 שמור שוב",save],["סגור",busyOff]]);$("#bar").hidden=true;window.__lastExport=blob;save()}

/* ---------- סידור התמונות והסרטונים בגרירה (לחיצה ארוכה ואז גרירה) ---------- */
{const g=$("#grid");let st=null,dg=null,tm=0;
  const cleanup=()=>{clearTimeout(tm);if(dg){dg.el.classList.remove("drag");dg.gh.remove()}st=null;dg=null;document.body.classList.remove("dragging")};
  g.addEventListener("pointerdown",e=>{const t=e.target.closest(".th[data-id]");if(!t||e.target.closest(".x"))return;st={x:e.clientX,y:e.clientY,el:t,id:e.pointerId};
    tm=setTimeout(()=>{if(!st)return;const r=t.getBoundingClientRect(),gh=t.cloneNode(true);gh.className="th ghost";gh.style.cssText="position:fixed;z-index:70;pointer-events:none;width:"+r.width+"px;height:"+r.height+"px;left:"+r.left+"px;top:"+r.top+"px";document.body.appendChild(gh);
      dg={el:t,gh,dx:st.x-r.left,dy:st.y-r.top};t.classList.add("drag");document.body.classList.add("dragging");try{g.setPointerCapture(st.id)}catch(x){}try{navigator.vibrate&&navigator.vibrate(18)}catch(x){}},260)});
  g.addEventListener("pointermove",e=>{if(!st)return;if(!dg){if(Math.hypot(e.clientX-st.x,e.clientY-st.y)>9){clearTimeout(tm);st=null}return}
    e.preventDefault();dg.gh.style.left=(e.clientX-dg.dx)+"px";dg.gh.style.top=(e.clientY-dg.dy)+"px";
    const o=document.elementFromPoint(e.clientX,e.clientY),t=o&&o.closest&&o.closest(".th[data-id]");if(t&&t!==dg.el){const r=t.getBoundingClientRect(),after=(e.clientX<r.left+r.width/2)===(getComputedStyle(g).direction==="rtl");t.parentNode.insertBefore(dg.el,after?t.nextSibling:t)}});
  const end=()=>{if(dg){window.__dragEnd=Date.now();P.order=[...g.querySelectorAll(".th[data-id]")].map(x=>x.dataset.id);if(P.clips.length){const ix=c=>P.order.indexOf(c.m);P.clips.sort((a,b)=>ix(a)-ix(b));layout()}saveSoon();cleanup();renderStart();toast("הסדר עודכן")}else cleanup()};
  g.addEventListener("pointerup",end);g.addEventListener("pointercancel",end);
  g.addEventListener("touchmove",e=>{if(dg)e.preventDefault()},{passive:false});
  g.addEventListener("contextmenu",e=>{if(e.target.closest(".th"))e.preventDefault()})}
/* ---------- קליף חכם: שואל סגנון ואורך סרטונים, ובונה הכול כולל מוזיקה ---------- */
function smartSheet(){curOpen={id:"smart",f:()=>smartSheet()};const vis=[...M.values()].filter(m=>m.kind!=="audio");if(!vis.length){toast("קודם בוחרים תמונות או סרטונים");return}
  const hasVid=vis.some(m=>m.kind==="video"),own=[...M.values()].filter(m=>m.kind==="audio"&&m.id!==P.autoTune).length;
  const b=sheet("🪄 קליף חכם","בוחרים סגנון, והאפליקציה בונה הכול לבד: מוזיקה מתאימה, קצב החיתוכים, מעברים, תנועה ואפקטים. אחר כך אפשר לשנות כל דבר ידנית.");
  const h=t=>{const x=el("div","row");x.style.cssText="margin:8px 0 4px;font-weight:700";x.textContent=t;b.appendChild(x)};
  h("1. איזה סגנון?");chipGrid(b,Object.entries(STYLES).map(([k,s])=>[k,s.n]),P.style,x=>{P.style=x});
  if(hasVid){h("2. הסרטונים");chipGrid(b,[["short","✂️ מקוצר חכם"],["full","🎬 מלא, באורך המקורי"]],P.opts.full?"full":"short",x=>{P.opts.full=x==="full"})}
  if(hasVid){h("3. הקול של הסרטונים");chipGrid(b,[["auto","🎵 אוטומטי + רגעי דיבור"],["on","🔊 עם קול"],["off","🔇 בלי קול"]],P.opts.vmode||"auto",x=>{P.opts.vmode=x;P.vm={}});const t=el("div","row");t.style.cssText="font-size:12.5px;color:var(--mut);margin-top:-2px";t.textContent="אוטומטי: המוזיקה מתנגנת, ומדי פעם, כשמדברים בסרטון, היא יורדת כדי לשמוע אותו וחוזרת. אחר כך אפשר לשנות במיקסר.";b.appendChild(t)}
  if(own){h("אורך הקליפ");chipGrid(b,[["fill","🔁 כל אורך השיר"],["vis","✂️ לפי התמונות והסרטונים"]],P.opts.fill!==false?"fill":"vis",x=>{P.opts.fill=x==="fill"});
    const t=el("div","row");t.style.cssText="font-size:12.5px;color:var(--mut);margin-top:-2px";t.textContent="כל אורך השיר: הסרטון או התמונות חוזרים על עצמם עד שהשיר נגמר.";b.appendChild(t)}
  const mi=el("div","row");mi.style.cssText="font-size:13.5px;color:var(--mut)";mi.textContent=own?"🎵 ישתמש בשיר שהעלית":"🎵 תיבחר לבד מנגינה מתאימה לסגנון מהספרייה";b.appendChild(mi);
  h((hasVid?"4":"2")+". מה בא לך? (לא חובה)");const ta=el("textarea");ta.rows=2;ta.placeholder="כתוב כמה מילים, למשל: טראנס מהיר עם פמפום";ta.value=P.prompt||"";ta.style.cssText="width:100%;box-sizing:border-box;border-radius:12px;padding:10px;font:inherit;font-size:15px;background:var(--card,#1d1830);color:inherit;border:1px solid #ffffff30;resize:vertical";ta.oninput=()=>{P.prompt=ta.value;hint()};b.appendChild(ta);
  const sg=el("div","row");sg.style.flexWrap="wrap";for(const x of PROMPT_EX){const c=el("button","chip",x);c.style.fontSize="13px";c.onclick=()=>{ta.value=x;P.prompt=x;hint()};sg.appendChild(c)}b.appendChild(sg);
  const hn=el("div","row");hn.style.cssText="font-size:13px;color:var(--mut);min-height:18px";b.appendChild(hn);
  const hint=()=>{const r=parsePrompt(ta.value);hn.textContent=r.tags.length?"🧠 הבנתי: "+r.tags.join(" · "):(ta.value.trim()?"🧠 לא זיהיתי מילים מוכרות, אבנה לפי הסגנון שבחרת":"")};hint();
  btnRow(b,[["✨ צור לי קליף",smartCreate,1]])}
async function smartCreate(){if(P.clips.length&&!confirm("ליצור קליף חדש מכל הקבצים? השינויים הידניים שעשית בקליף הקודם יימחקו."))return;
  shSnap=null;closeSheet();const prm=parsePrompt(P.prompt||"");if(prm.style)P.style=prm.style;const st=STYLES[P.style]||STYLES.happy;
  if(P.autoTune&&M.has(P.autoTune)){const id=P.autoTune;P.autoTune="";await removeMedia(id)}
  const own=[...M.values()].filter(m=>m.kind==="audio");
  if(!own.length){busy("בוחר מנגינה מתאימה…","");$("#bar").hidden=true;let pool=LIB.filter(t=>t.cat===st.cat);if(!pool.length)pool=LIB;const t=pool[Math.floor(Math.random()*pool.length)];
    try{const r=await fetch("music/"+t.id+".mp3");if(!r.ok)throw 0;const m=await importFile(new File([await r.blob()],t.n,{type:"audio/mpeg",lastModified:Date.now()}),null,true);P.autoTune=m.id}
    catch(e){toast("לא הצלחתי להוריד מנגינה, הקליף נבנה בלי מוזיקה",4000)}busyOff()}
  if((P.opts.vmode||"auto")==="auto"&&[...M.values()].some(m=>m.kind==="video"&&m.abuf===undefined)){busy("מקשיב לסרטונים…","מחפש רגעים שמדברים בהם");await scanTalk(n=>busyP(0,n));busyOff()}
  undo=[];redo=[];P.ratio=startRatio;autoBuild(false);const sum=smartRefine(P.style,prm);if(P.opts.fill!==false&&P.tracks.length){const n=fillToMusic();layout();if(n)setTimeout(()=>toast("הסרטונים משוכפלים בעדינות עד סוף השיר ("+fmt(L.total)+")",4500),1200)}else addOutro();sel=0;pos=0;show("edit");saveSoon();smartSummary(sum)}
/* ---------- רגעי דיבור: המוזיקה יורדת ושומעים את הסרטון ---------- */
const duckLv=()=>P.opts.duck==null?.12:P.opts.duck;
function duckPlan(){const out=[];if(!P.clips.length)return out;P.clips.forEach((c,i)=>{if(c.duck&&isVid(c)&&effV(c)>0){const s=L.s[i]+(i>0?L.T[i-1]*.4:0),e=L.s[i]+cdur(c)-(L.T[i]||0)*.4;if(e-s>.8){const z=out[out.length-1];if(z&&s-z[1]<1.2)z[1]=e;else out.push([s,e])}}});return out}
function duckPts(){const lv=duckLv(),pts=[[0,1]];for(const[s,e]of duckPlan()){pts.push([Math.max(0,s-.35),1],[s+.25,lv],[Math.max(s+.25,e-.25),lv],[e+.7,1])}return pts}
function duckAt(t,pts){for(let i=pts.length-1;i>=0;i--)if(pts[i][0]<=t){const a=pts[i],b=pts[i+1];if(!b)return a[1];return a[1]+(b[1]-a[1])*clamp((t-a[0])/Math.max(1e-3,b[0]-a[0]),0,1)}return 1}
function duckNode(ctx,dest,from,base){const g=ctx.createGain();g.connect(dest);const pts=duckPts();g.gain.setValueAtTime(duckAt(from,pts),base+from);for(const[t,v]of pts)if(t>from+.001)g.gain.linearRampToValueAtTime(v,base+t);return g}
async function vAudio(m){if(m.abuf===undefined){try{if(m.file.size>250e6)throw 0;const oc=new OfflineAudioContext(1,1,48000);m.abuf=await oc.decodeAudioData(await m.file.arrayBuffer())}catch(e){m.abuf=null}}return m.abuf}
// מעטפת קול כל 50ms
function speechEnv(m){if(m.senv!==undefined)return m.senv;const b=m.abuf;if(!b)return m.senv=null;const sr=b.sampleRate,h=Math.floor(sr/20),n=Math.floor(b.length/h),a=b.getChannelData(0),o=new Float32Array(n);
  for(let i=0;i<n;i++){let s=0,c=0;for(let j=i*h;j<(i+1)*h;j+=4){s+=a[j]*a[j];c++}o[i]=Math.sqrt(s/Math.max(1,c))}return m.senv=o}
// ציון "יש כאן דיבור/קול חי" בחלון [a,b] — קול חזק מספיק שעולה ויורד כמו הברות
function talkScore(m,a,b){const e=speechEnv(m);if(!e||!e.length)return 0;const i0=Math.max(0,Math.floor(a*20)),i1=Math.min(e.length,Math.ceil(b*20));if(i1-i0<10)return 0;
  let s=0,s2=0,act=0;for(let i=i0;i<i1;i++){s+=e[i];s2+=e[i]*e[i];if(e[i]>.012)act++}const n=i1-i0,mu=s/n,sd=Math.sqrt(Math.max(0,s2/n-mu*mu)),cv=sd/Math.max(1e-4,mu),fr=act/n;
  if(mu<.008||fr<.3)return 0;return clamp(fr,0,1)*clamp((cv-.25)/.6,0,1)*clamp(mu/.04,.3,1)}
function bestTalkWin(m,len){const e=speechEnv(m);if(!e)return 0;const W=Math.round(len*20);if(e.length<=W)return 0;let best=0,bi=0;for(let i=0;i+W<=e.length;i+=5){const sc=talkScore(m,i/20,(i+W)/20);if(sc>best){best=sc;bi=i}}return bi/20}
async function scanTalk(note){const vids=[...M.values()].filter(m=>m.kind==="video"&&m.abuf===undefined);for(let i=0;i<vids.length;i++){note&&note("מקשיב לסרטונים… "+(i+1)+"/"+vids.length);await vAudio(vids[i]);speechEnv(vids[i])}}
function pickTalk(prm,sum){if(!P.tracks.length||(P.opts.vmode||"auto")!=="auto"||prm.talk===0)return;const n=P.clips.length;
  const cand=P.clips.map((c,i)=>({c,i})).filter(x=>isVid(x.c)&&media(x.c).abuf&&media(x.c).dur>=2.5).map(x=>{const m=media(x.c);const sc=talkScore(m,0,m.dur);return{...x,sc}}).filter(x=>x.sc>.18).sort((a,b)=>b.sc-a.sc);
  const max=prm.talk>1?cand.length:Math.max(1,Math.round(n/4));const used=new Set();let k=0;
  for(const x of cand){if(k>=max)break;if(used.has(x.i-1)||used.has(x.i+1))continue;if(x.i===0&&n>2)continue;const c=x.c,m=media(c);
    c.speed=1;c.rev=false;if(!P.opts.full){const len=clamp(m.dur,3,7);c.a=bestTalkWin(m,len);c.b=Math.min(m.dur,c.a+len)}
    c.duck=true;c.vol=1;if(c.fx!=="none"&&!/^(fadeIn|whiteIn|irisOut|fadeOut|whiteOut)$/.test(c.fx))c.fx="none";
    if(x.i>0){const pv=P.clips[x.i-1];pv.tr={t:"fade",d:Math.max(.5,pv.tr.d)}}c.tr={t:"fade",d:Math.max(.5,c.tr.d)};used.add(x.i);k++}
  sum.talk=k}
/* ---------- מנוע הקליף החכם ---------- */
const RX={
  calm:{min:3,bpi:8,soft:["fade","blur","memory","glow","leak","ink","drop","white","flood"],strong:["circle","cover","page","rotY"],pulse:[],amb:["bokeh","leak"],pulseP:0,ambP:.15,mk:.7,filt:"story",slow:[.35,.6],fast:[0,1],rev:0,trB:2,viz:["wave","silver"]},
  happy:{min:1.8,bpi:4,soft:["fade","pushL","pushR","circle","cover","page","glow","leak","blinds","door"],strong:["cube","zoomIn","heart","star","clock","windmill","pane","rotY","fastL","fastR","roll"],pulse:["heart","sway"],amb:["sparkle","confetti","bokeh"],pulseP:.25,ambP:.3,mk:1.1,filt:"bright",slow:[.15,.6],fast:[.15,1.6],rev:.05,trB:1,viz:["bars","rainbow"]},
  energy:{min:1.2,bpi:2,soft:["zoomIn","zoomOut","fastL","fastR","scanR","scanL","cube"],strong:["flash","glitch","spin","spinL","radial","swirlR","swirlL","fastU","fastD","diagDR","diagUL","pixels","rotX"],pulse:["heart","rgb","dazzle","shake","ghost"],amb:["disco","scan"],pulseP:.6,ambP:.15,mk:1.6,filt:"drama",slow:[.2,.5],fast:[.35,1.8],rev:.12,trB:.5,viz:["mirror","neon"]},
  soul:{min:3.2,bpi:8,soft:["fade","memory","glow","leak","blur","white","drop","ink","flood"],strong:["circle","page"],pulse:["soul"],amb:["leak","bokeh"],pulseP:.25,ambP:.25,mk:.6,filt:"warm",slow:[.4,.6],fast:[0,1],rev:0,trB:2,viz:["circle","gold"]},
  moving:{min:2.4,bpi:6,soft:["fade","memory","glow","leak","white","blur"],strong:["heart","circle","star","page","rotY"],pulse:["heart"],amb:["sparkle","bokeh","leak"],pulseP:.15,ambP:.4,mk:.9,filt:"dream",slow:[.35,.55],fast:[0,1],rev:0,trB:1.5,viz:["rings","gold"]},
  kids:{min:1.8,bpi:4,soft:["circle","pushL","pushR","page","drop","blinds"],strong:["heart","star","cube","pane","windmill","clock"],pulse:["heart","sway"],amb:["confetti","hearts","sparkle","bokeh"],pulseP:.25,ambP:.5,mk:1.1,filt:"bright",slow:[.2,.6],fast:[.1,1.5],rev:.05,trB:1,viz:["dots","rainbow"]},
  funny:{min:1.2,bpi:2,soft:["fastL","fastR","zoomIn","pushL","pushR"],strong:["spin","spinL","glitch","flash","pixels","swirlR","radial","fastU"],pulse:["shake","heart","sway","rgb"],amb:["fisheye"],pulseP:.45,ambP:.15,mk:1.4,filt:"bright",slow:[.15,.5],fast:[.35,2],rev:.25,trB:.5,viz:["led","rainbow"]}
};
const PROMPT_EX=["טראנס מהיר עם פמפום","ילדים חמודים, צבעוני ושמח","חתונה מרגשת עם זהב ולבבות","ניגון שבת רגוע וחם","פספוסים מצחיקים עם הפוך","טיול בטבע, הילוך איטי"];
// מילון מילים: [מילים, פעולה, תיאור]
const LEX=[
  [["טראנס","מסיבה","ריקוד","רוקד","רוקדים","אנרגטי","אנרגיה","דאנס","אקשן","ספורט","כדורגל","מועדון","היפ הופ","ראפ","רוק"],{st:"energy"}],
  [["ילד","ילדה","ילדים","חמוד","חמודה","חמודים","תינוק","תינוקת","פעוט","גן","קטנטנים","נכד","נכדה","נכדים"],{st:"kids"}],
  [["חתונה","חופה","בר מצווה","בת מצווה","מרגש","מרגשת","ריגוש","אהבה","כלה","חתן","אירוסין","זוג","הורים","סבא","סבתא"],{st:"moving"}],
  [["ניגון","ניגונים","שבת","חסידי","חסידית","חסידות","ברסלב","רבנו","צדיק","צדיקים","אומן","תפילה","נשמה","קודש","רוחני","הילולא","התבודדות"],{st:"soul"}],
  [["מצחיק","מצחיקה","מצחיקים","פספוס","פספוסים","מתיחה","מתיחות","צחוק","הומור","משוגע","מטורף","קומי","שטויות"],{st:"funny"}],
  [["רגוע","רגועה","שקט","שקטה","טבע","ים","נוף","שקיעה","זריחה","טיול","יער","פרחים","מדבר"],{st:"calm"}],
  [["יום הולדת","שמח","שמחה","חגיגה","חגיגי","חג","כיף","פורים","חנוכה","מסיבת גן"],{st:"happy"}],
  [["מהיר","מהירה","קצבי","קצבית","סוער","חזק","בקצב"],{pace:.65},"קצב מהיר"],
  [["איטי","איטית","לאט","עדין","עדינה","רך","רכה"],{pace:1.4},"קצב איטי"],
  [["שחור לבן"],{filt:"bw"},"שחור־לבן"],
  [["וינטג","וינטג'","ישן","ישנים","נוסטלגי","נוסטלגיה","רטרו","זיכרונות"],{filt:"vintage"},"וינטג'"],
  [["זהב","זהוב","זהובה","מוזהב"],{filt:"gold"},"גוון זהוב"],
  [["חם","חמים","חמימות"],{filt:"warm"},"גוון חם"],
  [["קר","קריר","כחול","חורפי"],{filt:"cool"},"גוון קריר"],
  [["דרמטי","דרמטית","דרמה","אפל","קולנועי","סרט"],{filt:"drama"},"דרמטי"],
  [["חלומי","חלומית","חלום","קסום","קסם"],{filt:"dream"},"חלומי"],
  [["צבעוני","צבעונית","צבעים","בהיר"],{filt:"bright"},"צבעוני ובהיר"],
  [["קונפטי"],{amb:"confetti"},"קונפטי"],
  [["לבבות","לב"],{amb:"hearts",tr:"heart"},"לבבות"],
  [["שלג","חורף"],{amb:"snow"},"שלג"],
  [["זיקוק","זיקוקים"],{amb:"fireworks"},"זיקוקים"],
  [["נצנוץ","נצנוצים","נוצץ","מנצנץ","ברק","ברקים"],{amb:"sparkle"},"נצנוצים"],
  [["בועות","בוקה"],{amb:"bokeh"},"בועות אור"],
  [["דיסקו","אורות","לייזר","לייזרים"],{amb:"disco"},"אורות דיסקו"],
  [["סרט ישן"],{amb:"oldfilm"},"סרט ישן"],
  [["vhs","וידאו ישן"],{amb:"vhs"},"וידאו ישן"],
  [["בלי דיבור","רק מוזיקה","בלי קול"],{talk:0},"רק מוזיקה, בלי רגעי דיבור"],
  [["דיבור","מדבר","מדברת","מדברים","שומעים","קולות","צוחק","צוחקים","שר","שרים"],{talk:2},"יותר רגעי דיבור"],
  [["פמפום","מפמפם","פועם","פעימות","בס","באס","דופק","בומים"],{pulse:2},"פמפום על הביט"],
  [["גלי קול","גלים","אקולייזר","גלי מוזיקה"],{viz:1},"גלי קול"],
  [["בלי אפקטים","בלי אפקט","נקי","פשוט","מינימלי"],{noFx:1},"בלי אפקטים"],
  [["הילוך איטי","סלואו","סלו מושן","סלומו"],{slow:3},"הילוך איטי"],
  [["הילוך מהיר","מואץ","מהירות"],{fast:3},"הילוך מהיר"],
  [["הפוך","הפוכה","ריוורס","אחורה","רוורס"],{rev:4},"הרצה לאחור"]
];
function parsePrompt(txt){const r={talk:1,style:"",pace:1,filt:"",amb:[],tr:[],pulse:1,viz:0,noFx:0,slow:1,fast:1,rev:1,tags:[]};
  let t=" "+String(txt||"").toLowerCase().replace(/[^֐-׿a-z0-9' ]+/g," ").replace(/\s+/g," ")+" ";if(!t.trim())return r;
  const vote={},hit=(e)=>{const a=e[1];if(a.st)vote[a.st]=(vote[a.st]||0)+1;if(a.pace)r.pace=a.pace;if(a.filt)r.filt=a.filt;if(a.amb&&!r.amb.includes(a.amb))r.amb.push(a.amb);if(a.tr)r.tr.push(a.tr);
    if(a.pulse)r.pulse=a.pulse;if(a.viz)r.viz=1;if(a.noFx)r.noFx=1;if(a.slow)r.slow=a.slow;if(a.fast)r.fast=a.fast;if(a.rev)r.rev=a.rev;if(a.talk!=null)r.talk=a.talk;if(e[2]&&!r.tags.includes(e[2]))r.tags.push(e[2])};
  // ביטויים של כמה מילים קודם, ומוחקים אותם מהטקסט
  for(const e of LEX)for(const k of e[0])if(k.includes(" ")){const re=new RegExp(" [והבלמשכ]?"+k+" ","g");if(re.test(t)){hit(e);t=t.replace(re," ")}}
  const toks=t.trim().split(" ").filter(Boolean);
  const match=(w,k)=>w===k||(k.length>=3&&w.startsWith(k)&&w.length-k.length<=2);
  for(const w of toks){const cand=[w];if(w.length>=3&&"והבלמשכ".includes(w[0]))cand.push(w.slice(1));if(w.length>4&&["וה","שה","כש","מה","וב","ול","של"].some(x=>w.startsWith(x)))cand.push(w.slice(2));
    for(const e of LEX){if(e[0].some(k=>!k.includes(" ")&&cand.some(c=>match(c,k)))){hit(e)}}}
  const best=Object.entries(vote).sort((a,b)=>b[1]-a[1])[0];if(best){r.style=best[0];r.tags.unshift(STYLES[best[0]].n)}
  return r}
function rmsOf(m){if(m.rms)return m.rms;const b=m.buf;if(!b)return m.rms=new Float32Array(1).fill(.5);const sr=b.sampleRate,h=Math.floor(sr/2),n=Math.max(1,Math.floor(b.length/h)),a=b.getChannelData(0),o=new Float32Array(n);
  for(let i=0;i<n;i++){let s=0,c=0;for(let j=i*h;j<Math.min(b.length,(i+1)*h);j+=16){s+=a[j]*a[j];c++}o[i]=Math.sqrt(s/Math.max(1,c))}
  const srt=[...o].sort((x,y)=>x-y),p=srt[Math.floor(n*.9)]||1;for(let i=0;i<n;i++)o[i]=Math.min(1,o[i]/(p||1));return m.rms=o}
function energyAt(t,segs){for(const s of segs)if(t>=s.at&&t<s.at+s.dur){const r=rmsOf(s.m),k=Math.floor((s.off+t-s.at)*2);return r[Math.min(r.length-1,Math.max(0,k))]||0}return -1}
function clipEnergy(t0,d,segs){let s=0,n=0;for(let x=t0;x<t0+Math.max(.5,d);x+=.5){const e=energyAt(x,segs);if(e>=0){s+=e;n++}}return n?s/n:-1}
function smartRefine(sk,prm){prm=prm||parsePrompt("");const st=STYLES[sk]||STYLES.happy,R=RX[sk]||RX.happy;P.smart={sk,prompt:P.prompt||""};
  const tm=P.tracks.length&&M.get(P.tracks[0].m);let bpm=tm&&tm.bpm||0;if(bpm>0){while(bpm>165)bpm/=2;while(bpm<65)bpm*=2}const bl=bpm?60/bpm:.6;
  const pick=(a,not)=>{if(!a.length)return"";let x,g=0;do{x=a[Math.floor(Math.random()*a.length)]}while((x===not)&&a.length>1&&g++<20);return x};
  const sum={style:st.n,bpm:Math.round(bpm),tune:tm?tm.name:"",pace:prm.pace,tr:{},fx:{},slow:0,fast:0,rev:0,filt:"",viz:"",prompt:P.prompt||"",tags:prm.tags};
  // שלב 1: אורך לכל קטע לפי הביט והקצב
  const bpi=Math.max(1,Math.round(R.bpi*prm.pace));
  P.clips.forEach(c=>{if(!isVid(c))c.dur=bpi*bl});layout();
  let segs=musicSegs(L.total+30);const raw=P.clips.map((c,i)=>clipEnergy(L.s[i],cdur(c),segs));
  const ok=raw.filter(x=>x>=0),srt=[...ok].sort((a,b)=>a-b),rank=x=>{if(x<0||!srt.length)return .35+Math.random()*.3;let k=0;while(k<srt.length&&srt[k]<x)k++;return .5*x+.5*(k/Math.max(1,srt.length-1))};
  const E=raw.map(rank);
  // שלב 2: מהירות, מעברים, אפקטים
  const n=P.clips.length;let lastT="",lastF="";const ambPool=prm.amb.length?prm.amb:R.amb,ambP=prm.amb.length?Math.max(.55,R.ambP):R.ambP;
  const pulsePool=R.pulse.length?R.pulse:(prm.pulse>1?["heart","dazzle"]:[]);
  P.clips.forEach((c,i)=>{const e=E[i],m=media(c);
    if(!isVid(c)){let k=bpi;if(e>.72&&bpi>1)k=Math.max(1,Math.round(bpi*.5));else if(e<.3)k=Math.round(bpi*1.5);c.dur=clamp(k*bl,R.min,7.5);if(i===P.clips.length-1)c.dur=Math.min(8,c.dur*1.6);c.mk=R.mk*(prm.pace<1?1.2:1)}
    else{c.speed=1;c.rev=false;
      if(!P.opts.full){const len=c.b-c.a,r=Math.random();
        if(r<R.slow[0]*prm.slow&&e<.75&&len>1.2){c.speed=R.slow[1];c.b=c.a+Math.max(1,Math.min(len,len*c.speed*1.3));sum.slow++}
        else if(R.fast[0]&&r<(R.slow[0]*prm.slow+R.fast[0]*prm.fast)&&(e>.5||prm.fast>1)){c.speed=R.fast[1];c.b=Math.min(m.dur,c.a+len*c.speed);sum.fast++}
        if(R.rev*prm.rev>0&&Math.random()<Math.min(.6,R.rev*prm.rev)&&cdur(c)<6&&c.speed>=1){c.rev=true;sum.rev++}}}
    // מעבר
    let pool=e>.55?R.strong:R.soft;if(prm.tr.length&&Math.random()<.4)pool=prm.tr;const t=pick(pool,lastT)||"fade";lastT=t;
    let d=clamp(R.trB*bl*(prm.pace<1?.8:prm.pace>1?1.2:1),.25,1.6);c.tr={t,d};sum.tr[t]=1;
    // אפקט
    let f="none";if(!prm.noFx){const p=Math.random();
      if(pulsePool.length&&e>.5&&p<Math.min(.9,R.pulseP*prm.pulse+(prm.pulse>1?.2:0)))f=pick(pulsePool,lastF);
      else if(ambPool.length&&p<ambP+(pulsePool.length&&e>.5?R.pulseP:0))f=pick(ambPool,lastF)}
    if(f===lastF&&f!=="none"&&!(prm.amb.length===1&&f===prm.amb[0]))f="none";
    c.fx=f;c.fxs=f!=="none"&&pulsePool.includes(f)?clamp(bpm/100,.8,1.6):1;c.fxi=f!=="none"&&pulsePool.includes(f)?clamp(.8+.6*e,.8,1.4):1;if(f!=="none"){lastF=f;sum.fx[f]=1}
    c.filt=prm.filt||R.filt});
  layout();{const ML=musicLen(),ims=P.clips.filter(c=>!isVid(c));if(ML>0&&ims.length&&ML>L.total*1.15){let it=0;ims.forEach(c=>it+=c.dur);const f=clamp((ML-(L.total-it))/it,1,2);ims.forEach(c=>c.dur=Math.min(9,c.dur*f))}}
  sum.filt=FILT[prm.filt||R.filt][0];
  if(n){const a=P.clips[0];if(a.fx==="none")a.fx=sk==="energy"||sk==="funny"?"whiteIn":"fadeIn";if(n>1&&st.end){const z=P.clips[n-1];z.fx=st.end;z.tr={t:"fade",d:.5}}}
  // גלי קול
  const vz=VZ();if(prm.viz){vz.type=R.viz[0];vz.col=prm.filt==="gold"?"gold":R.viz[1];sum.viz=(VIZ_T.find(x=>x[0]===vz.type)||[])[1]+" · "+(VIZ_C.find(x=>x[0]===vz.col)||[])[1]}else if(P.smart.vizOn)vz.type="none";P.smart.vizOn=!!prm.viz;
  P.clips.forEach(c=>{if(c.duck)c.duck=false});pickTalk(prm,sum);
  fitToMusic(st,true);return sum}
function smartSummary(sum){curOpen={id:"smartsum",f:()=>smartSummary(sum)};const b=sheet("✨ כך בניתי את הקליף","אפשר לנגן, לבקש גרסה אחרת, או לשנות כל דבר בעצמך.");
  const trN=Object.keys(sum.tr).map(k=>(TR.find(x=>x[0]===k)||[,k])[1]),fxN=Object.keys(sum.fx).map(k=>(FX.find(x=>x[0]===k)||[,k])[1]);
  const lines=[["🎨 סגנון",sum.style],sum.tags.length>1||sum.prompt?["🧠 הבנתי מהבקשה",sum.tags.length?sum.tags.join(" · "):"לא זיהיתי מילים מוכרות, בניתי לפי הסגנון"]:null,
    ["🎵 מנגינה",sum.tune?sum.tune+(sum.bpm?" · "+sum.bpm+" פעימות לדקה":""):"בלי מוזיקה"],["⏱️ קצב החיתוכים",sum.pace<1?"מהיר, על כל ביט":sum.pace>1?"איטי ונינוח":"לפי הביט של השיר"],
    ["🔀 מעברים",trN.slice(0,8).join(", ")+(trN.length>8?" ועוד":"")],["✨ אפקטים",fxN.length?fxN.join(", "):"בלי אפקטים"],
    (sum.slow||sum.fast||sum.rev)?["🎬 מהירות סרטונים",[sum.slow?sum.slow+" בהילוך איטי":"",sum.fast?sum.fast+" בהילוך מהיר":"",sum.rev?sum.rev+" לאחור":""].filter(Boolean).join(" · ")]:null,
    sum.talk?["🗣️ רגעי דיבור",sum.talk+" · המוזיקה יורדת, שומעים את הסרטון, והמוזיקה חוזרת"]:null,
    ["🖼️ פילטר",sum.filt],sum.viz?["🎚️ גלי קול",sum.viz]:null].filter(Boolean);
  for(const[k,v]of lines){const r=el("div","row");r.style.cssText="display:block;margin:6px 0;font-size:14.5px;line-height:1.45";const s=el("b","",k+": ");r.appendChild(s);r.appendChild(document.createTextNode(v));b.appendChild(r)}
  btnRow(b,[["▶ נגן",()=>{closeSheet();pos=0;play()},1],["🎲 גרסה אחרת",smartAgain],["✏️ ערוך בעצמי",()=>closeSheet()]])}
function smartAgain(){const prm=parsePrompt(P.prompt||"");const sk=prm.style||(P.smart&&P.smart.sk)||P.style;P.style=sk;pause();autoBuild(false);const sum=smartRefine(sk,prm);if(P.opts.fill!==false&&P.tracks.length)fillToMusic();else addOutro();sel=0;pos=0;live();smartSummary(sum);toast("🎲 הנה גרסה חדשה",2000)}
/* ---------- תצוגה מקדימה צפה ---------- */
let pvTmp=null,pvRaf=0,pvOpen=false;
function pvFit(){const st=$("#pvStage"),oa=outAspect();cv.style.width="0px";cv.style.height="0px";const bw=st.clientWidth,bh=st.clientHeight;let w=bw,h=w/oa;if(h>bh){h=bh;w=h*oa}cv.style.width=Math.floor(w)+"px";cv.style.height=Math.floor(h)+"px"}
function pvLoop(){cancelAnimationFrame(pvRaf);const f=()=>{if(!pvOpen)return;const t=playing?now():pos;$("#pvTm").textContent=fmt(t)+" / "+fmt(L.total);if(!pvSeeking)$("#pvSeek").value=L.total?Math.round(t/L.total*1000):0;$("#pvPlay").textContent=playing?"⏸":"▶";pvRaf=requestAnimationFrame(f)};pvRaf=requestAnimationFrame(f)}
let pvSeeking=false;
function pvBuild(){P.ratio=startRatio;autoBuild(false);addOutro();layout()}
async function openPreview(){if(pvOpen)return;if(![...M.values()].some(m=>m.kind!=="audio"))return;libStop();
  if(!P.clips.length){pvTmp=snap();pvBuild();$("#pvNote").textContent="כך ייראה הקליף לפי הסגנון שבחרת. כל ערבוב בוחר מעברים חדשים.";$("#pvShuffle").hidden=false;$("#pvGo").textContent="✨ זה הקליף, לעריכה"}
  else{pvTmp=null;layout();$("#pvNote").textContent="זה הקליף שבעריכה, בדיוק כפי שייצא.";$("#pvShuffle").hidden=true;$("#pvGo").textContent="✏️ לעריכת הקליף"}
  pvOpen=true;navGuard();$("#pv").hidden=false;$("#pvStage").appendChild(cv);fitCanvas();pvFit();pos=0;redraw();pvLoop();await play()}
function closePreview(keep){if(!pvOpen)return;pause();pvOpen=false;cancelAnimationFrame(pvRaf);$("#pv").hidden=true;$("#stage").appendChild(cv);
  if(pvTmp&&!keep){P=JSON.parse(pvTmp);layout()}pvTmp=null;pos=0;fitCanvas();renderStart()}
$("#eyeB").onclick=openPreview;
$("#pvClose").onclick=()=>closePreview(false);
$("#pv").addEventListener("click",e=>{if(e.target.id==="pv")closePreview(false)});
$("#pvPlay").onclick=()=>playing?pause():play();
$("#pvSeek").oninput=()=>{pvSeeking=true;if(playing)pause();pos=$("#pvSeek").value/1000*L.total;layout();prepare(pos);drawFrame(pos)};$("#pvSeek").onchange=()=>{pvSeeking=false;redraw()};
$("#pvShuffle").onclick=()=>{pause();P=JSON.parse(pvTmp);pvBuild();fitCanvas();pvFit();pos=0;play()};
$("#pvGo").onclick=()=>{const wasTmp=!!pvTmp;closePreview(true);if(wasTmp){undo=[];redo=[];sel=0}show("edit");if(wasTmp)toast("הקליף מוכן לעריכה")};
addEventListener("resize",()=>{if(pvOpen)pvFit()});
/* ---------- חיבורים ---------- */
let pickInto=false;
function pickFiles(into,accept){pickInto=into;const p=$("#pick");p.accept=accept||"image/*,video/*,audio/*";p.value="";p.click()}
$("#pick").onchange=async e=>{const f=[...e.target.files];if(!f.length)return;
  if(pickLib){pickLib=false;let n=0,dup=0;busy("שומר בספרייה שלך…","");$("#bar").hidden=true;for(const x of f){if(kindOf(x)!=="audio")continue;if(await libPut(x,await audDur(x)))n++;else dup++}busyOff();toast(n?n+" שירים נשמרו בספרייה שלך":(dup?"השירים האלה כבר בספרייה שלך":"לא נמצאו קובצי שיר"));libSheet(libInto);return}await addFiles(f,pickInto);if(pickInto&&!$("#sheet").hidden&&$("#shT").textContent.includes("מוזיקה")&&musicSheet.draw)musicSheet.draw()};
$("#drop").onclick=()=>pickFiles(false);
$("#libB").onclick=()=>{const x=$("#libBox");x.hidden=!x.hidden;if(!x.hidden)navGuard();if(x.hidden)libStop();else libSheet(false)};
for(const ev of["dragover","dragenter"])addEventListener(ev,e=>{e.preventDefault();$("#drop").classList.add("over")});
addEventListener("dragleave",()=>$("#drop").classList.remove("over"));
addEventListener("drop",e=>{e.preventDefault();$("#drop").classList.remove("over");if(e.dataTransfer&&e.dataTransfer.files.length)addFiles(e.dataTransfer.files,!$("#edit").hidden)});
$("#go").onclick=smartSheet;
$("#resume").onclick=()=>show("edit");
/* מהירות משתנה באותו סרטון: מחלקים את הסרטון לחלקים צמודים (בלי מעבר), לכל חלק מהירות משלו */
const RAMPS=[["n-s-n","רגיל ← איטי ← רגיל",[1,.35,1]],["f-s-f","מהיר ← איטי ← מהיר",[2.5,.4,2.5]],["s-n","איטי ← רגיל",[.4,1]],["n-f","רגיל ← מהיר",[1,2.5]],["f-n-s","מהיר ← רגיל ← איטי",[2.5,1,.35]],["n-s-f","רגיל ← איטי ← מהיר",[1,.35,2.5]]];
function applyRamp(i,sp){const c=P.clips[i];if(!c||!isVid(c))return;pushUndo();if(lpN(c)>1){c.loop=1;c.pp=false}
  const w=sp.map(x=>x<1?.6:1),W=w.reduce((a,b)=>a+b,0),len=c.b-c.a;let cum=0;const parts=sp.map((x,k)=>{const d=JSON.parse(JSON.stringify(c));if(k)d.id=uid();
    const s0=cum/W*len,s1=(cum+w[k])/W*len;cum+=w[k];if(c.rev){d.a=c.b-s1;d.b=c.b-s0}else{d.a=c.a+s0;d.b=c.a+s1}d.speed=x;d.ramp=1;
    if(k<sp.length-1)d.tr={t:"none",d:c.tr.d};if(k&&!/^(fadeOut|whiteOut|irisOut)$/.test(d.fx))d.fx="none";if(k<sp.length-1&&/^(fadeOut|whiteOut|irisOut)$/.test(d.fx))d.fx="none";return d});
  P.clips.splice(i,1,...parts);sel=i;changed(true);pos=L.s[i]+(i>0?L.T[i-1]:0)+.01;
  toast("⏩ הסרטון חולק ל־"+parts.length+" חלקים צמודים. אפשר לבחור כל חלק למטה ולשנות לו מהירות",4500)}
function speedBox(b,c,after){const h=el("div","row");h.style.cssText="margin:14px 0 4px;font-weight:700;font-size:15px";h.textContent="⏩ מהירות משתנה באותו סרטון";b.appendChild(h);
  const n=el("div","row");n.style.cssText="font-size:12.5px;color:var(--mut);margin-bottom:6px";n.textContent="בוחרים תבנית, והסרטון מתחלק לחלקים צמודים בלי מעבר ביניהם, כל חלק במהירות שלו. אפשר גם לחתוך בעצמך: מעמידים את הסמן במקום הרצוי ולוחצים \"חתוך כאן\", ואז בוחרים כל חלק ונותנים לו מהירות.";b.appendChild(n);
  chipGrid(b,RAMPS.map(r=>[r[0],r[1]]),"",k=>{const r=RAMPS.find(x=>x[0]===k);closeSheet();applyRamp(sel,r[2]);play()});b.lastChild.style.gridTemplateColumns="1fr 1fr";
  btnRow(b,[["✂️ חתוך כאן",()=>{const i=sel,t=now(),tau=t-L.s[i];if(!(tau>.3&&cdur(c)-tau>.3)){toast("הזז את הסמן לאמצע הסרטון, למקום שבו רוצים שהמהירות תשתנה",4000);return}
    if(lpN(c)>1){c.loop=1;c.pp=false}openTool("split");const d=P.clips[i+1];if(d)d.tr={t:"none",d:d.tr.d};P.clips[i].tr={t:"none",d:P.clips[i].tr.d};changed(true);toast("✂️ נחתך. עכשיו בחר חלק למטה ושנה לו מהירות",3500);after&&after()}]])}


/* ---------- חיתוך סרטון בגרירה: פס תמונות עם ידיות ---------- */
async function stripOf(m){if(m.strip)return m.strip;if(m._stripP)return m._stripP;m._stripP=(async()=>{const out=[];try{const v=document.createElement("video");v.muted=true;v.playsInline=true;v.preload="auto";v.src=m.url;
    await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=j;setTimeout(r,4000)});const N=10,cw=64,ch=Math.round(cw*(v.videoHeight||9)/(v.videoWidth||16))||64,cn=document.createElement("canvas");cn.width=cw;cn.height=ch;const x=cn.getContext("2d");
    for(let i=0;i<N;i++){v.currentTime=Math.min(m.dur-.05,(i+.5)/N*m.dur);await new Promise(r=>{const t=setTimeout(r,1500);v.onseeked=()=>{clearTimeout(t);r()}});try{x.drawImage(v,0,0,cw,ch);out.push(cn.toDataURL("image/jpeg",.6))}catch(e){}}
    v.removeAttribute("src");v.load()}catch(e){}m.strip=out;return out})();return m._stripP}
function trimDrag(b,c,m){const w=el("div","trim");w.innerHTML='<div class="strip"></div><div class="sh l"></div><div class="sh r"></div><div class="win"><b class="tk l"></b><b class="tk r"></b></div>';b.appendChild(w);
  const lab=el("div","row");lab.style.cssText="justify-content:space-between;font-size:13.5px;direction:ltr;margin-top:6px";b.appendChild(lab);
  const nt=el("div","row");nt.style.cssText="font-size:12.5px;color:var(--mut)";nt.textContent="גוררים את הידית השמאלית או הימנית כדי לקצר מההתחלה או מהסוף, וגוררים את האמצע כדי להזיז את כל הקטע. לדיוק של אלפית שנייה עוברים ל\"סרגלים מדויקים\".";b.appendChild(nt);
  stripOf(m).then(a=>{const st=w.querySelector(".strip");st.innerHTML="";for(const u of a){const im=el("img");im.src=u;st.appendChild(im)}});
  const D=m.dur,MIN=.3,place=()=>{const L0=c.a/D*100,R0=(1-c.b/D)*100,win=w.querySelector(".win");win.style.left=L0+"%";win.style.right=R0+"%";w.querySelector(".sh.l").style.width=L0+"%";w.querySelector(".sh.r").style.width=R0+"%";
    lab.innerHTML="";const f=x=>x.toFixed(2)+"s",a=el("span","",f(c.a)),mid=el("b","",(c.b-c.a).toFixed(2)+"s"),z=el("span","",f(c.b));lab.append(a,mid,z)};place();
  let st=null;w.addEventListener("pointerdown",e=>{const h=e.target.closest(".tk"),inWin=e.target.closest(".win");if(!h&&!inWin)return;e.preventDefault();st={k:h?(h.classList.contains("l")?"l":"r"):"m",x:e.clientX,a:c.a,b:c.b,W:w.clientWidth};if(playing)pause();try{w.setPointerCapture(e.pointerId)}catch(q){}});
  w.addEventListener("pointermove",e=>{if(!st)return;const d=(e.clientX-st.x)/st.W*D;// הפס משמאל לימין כמו ציר זמן
    if(st.k==="l")c.a=clamp(st.a+d,0,c.b-MIN);else if(st.k==="r")c.b=clamp(st.b+d,c.a+MIN,D);else{const len=st.b-st.a;const a=clamp(st.a+d,0,D-len);c.a=a;c.b=a+len}
    place();live();const i=P.clips.indexOf(c);pos=st.k==="r"?Math.max(0,L.s[i]+cdur(c)-.05):L.s[i]+(i>0?L.T[i-1]:0)+.01;redraw()});
  const up=()=>{if(st){st=null;renderTL();saveSoon()}};w.addEventListener("pointerup",up);w.addEventListener("pointercancel",up)}
/* ---------- גזירה במספריים: גוררים את הצדדים על המסך ---------- */
let CROP_RECT=null,cropOv=null,cropLock=0,cropRaf=0;
function cropStart(c){if(playing)pause();const i=P.clips.indexOf(c);layout();if(!(pos>=L.s[i]&&pos<L.s[i]+cdur(c)))pos=L.s[i]+(i>0?L.T[i-1]:0)+.05;
  if(!c.cr)c.cr=[0,0,0,0];const before=JSON.stringify(c.cr);
  const b=sheet("⛶ גזירה – מספריים","גוררים את הקווים מהצדדים, מלמעלה או מלמטה, ומה שבחוץ (הכהה) נגזר. אפשר גם לגרור את המלבן כולו כדי להזיז אותו. בסיום לוחצים \"✓ סיום\".");
  chipGrid(b,[["0","✂️ גזירה חופשית"],["1","📐 בדיוק בצורת המסך"]],String(cropLock),k=>{cropLock=+k;if(cropLock)cropFitLock(c);cropPlace()});
  const info=el("div","row");info.style.cssText="font-size:13px;color:var(--mut)";b.appendChild(info);cropStart.info=()=>{const r=c.cr;info.textContent="נגזר: ימין "+Math.round(r[2]*100)+"% · שמאל "+Math.round(r[0]*100)+"% · למעלה "+Math.round(r[1]*100)+"% · למטה "+Math.round(r[3]*100)+"%"};cropStart.info();
  btnRow(b,[["↺ בלי גזירה",()=>{c.cr=[0,0,0,0];cropPlace();cropStart.info()}],["החל את הגזירה על כל הקטעים",()=>{P.clips.forEach(x=>{if(x!==c&&effAspect(x,1).toFixed(2)===effAspect(c,1).toFixed(2))x.cr=c.cr.slice()});toast("הוחל על כל הקטעים באותה צורה")}],["✓ סיום",()=>closeSheet()]]);
  const fr=el("div","row");fr.style.cssText="font-size:12.5px;color:var(--mut);margin-top:6px";fr.textContent="אחרי הגזירה, בכלי \"🖼️ גודל וחיתוך\" בוחרים אם החלק שנשאר ימלא את כל המסך או יופיע עם רקע.";b.appendChild(fr);
  cropEdit=c.id;cropOv&&cropOv.remove();cropOv=el("div","cropov");cropOv.innerHTML='<b class="sh"></b><b class="sh"></b><b class="sh"></b><b class="sh"></b><div class="cbox"><i class="h l"></i><i class="h r"></i><i class="h t"></i><i class="h b"></i><i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i></div>';
  $("#stage").appendChild(cropOv);cropDrag(c);cropStart.before=before;cropStart.c=c;
  const loop=()=>{if(!cropEdit)return;cropPlace();cropRaf=requestAnimationFrame(loop)};redraw();loop()}
function cropFitLock(c){const R=CROP_RECT;if(!R)return;const oa=cv.width/cv.height,ia=R.w*oa/R.h;// יחס התמונה המלאה (רוחב/גובה)
  let w=1,h=1;if(ia>oa)w=oa/ia;else h=ia/oa;const r=c.cr,cx=(r[0]+1-r[2])/2,cy=(r[1]+1-r[3])/2;let x0=clamp(cx-w/2,0,1-w),y0=clamp(cy-h/2,0,1-h);c.cr=[x0,y0,1-x0-w,1-y0-h];cropStart.info&&cropStart.info()}
function cropPlace(){if(!cropOv||!CROP_RECT)return;const sr=$("#stage").getBoundingClientRect(),cr=cv.getBoundingClientRect();const R=CROP_RECT;
  const W=cr.width*R.w,H=cr.height*R.h,L0=cr.left-sr.left+(cr.width-W)/2,T0=cr.top-sr.top+(cr.height-H)/2;
  Object.assign(cropOv.style,{left:L0+"px",top:T0+"px",width:W+"px",height:H+"px"});const r=cropStart.c.cr;
  const bx2=cropOv.querySelector(".cbox");Object.assign(bx2.style,{left:r[0]*100+"%",top:r[1]*100+"%",right:r[2]*100+"%",bottom:r[3]*100+"%"});
  const sh=cropOv.querySelectorAll(".sh"),P_=x=>x*100+"%";
  Object.assign(sh[0].style,{left:0,right:0,top:0,height:P_(r[1])});Object.assign(sh[1].style,{left:0,right:0,bottom:0,height:P_(r[3])});
  Object.assign(sh[2].style,{left:0,width:P_(r[0]),top:P_(r[1]),bottom:P_(r[3])});Object.assign(sh[3].style,{right:0,width:P_(r[2]),top:P_(r[1]),bottom:P_(r[3])})}
function cropDrag(c){let st=null;
  cropOv.addEventListener("pointerdown",e=>{const h=e.target.closest(".h"),bx=e.target.closest(".cbox");if(!h&&!bx)return;e.preventDefault();const k=h?h.className.replace("h ",""):"move";st={k,x:e.clientX,y:e.clientY,r:c.cr.slice(),W:cropOv.clientWidth,H:cropOv.clientHeight};try{cropOv.setPointerCapture(e.pointerId)}catch(x){}});
  cropOv.addEventListener("pointermove",e=>{if(!st)return;const dx=(e.clientX-st.x)/st.W,dy=(e.clientY-st.y)/st.H,r=st.r.slice(),k=st.k,MIN=.08;
    if(k==="move"){const w=1-r[0]-r[2],h=1-r[1]-r[3];const x0=clamp(r[0]+dx,0,1-w),y0=clamp(r[1]+dy,0,1-h);c.cr=[x0,y0,1-x0-w,1-y0-h]}
    else{if(k.includes("l"))r[0]=clamp(st.r[0]+dx,0,1-r[2]-MIN);if(k.includes("r"))r[2]=clamp(st.r[2]-dx,0,1-r[0]-MIN);
      if(k.includes("t"))r[1]=clamp(st.r[1]+dy,0,1-r[3]-MIN);if(k.includes("b"))r[3]=clamp(st.r[3]-dy,0,1-r[1]-MIN);
      if(cropLock&&CROP_RECT){const oa=cv.width/cv.height,ia=CROP_RECT.w*oa/CROP_RECT.h,ratio=oa/ia;// w/h בשברים
        let w=1-r[0]-r[2],h=1-r[1]-r[3];if(k==="t"||k==="b")w=h*ratio;else h=w/ratio;if(w>1){w=1;h=w/ratio}if(h>1){h=1;w=h*ratio}
        const cx=k.includes("l")?1-r[2]-w/2:k.includes("r")?r[0]+w/2:(st.r[0]+1-st.r[2])/2,cy=k.includes("t")?1-r[3]-h/2:k.includes("b")?r[1]+h/2:(st.r[1]+1-st.r[3])/2;
        const x0=clamp(cx-w/2,0,1-w),y0=clamp(cy-h/2,0,1-h);c.cr=[x0,y0,1-x0-w,1-y0-h]}else c.cr=r}
    cropPlace();cropStart.info&&cropStart.info()});
  const up=()=>{st=null};cropOv.addEventListener("pointerup",up);cropOv.addEventListener("pointercancel",up)}
function cropEnd(){const c=cropStart.c;cropEdit=null;cancelAnimationFrame(cropRaf);if(cropOv){cropOv.remove();cropOv=null}
  if(c&&c.cr&&JSON.stringify(c.cr)!==cropStart.before){c.fa=false;if(c.cr.some(x=>x>.001))toast("⛶ הגזירה נשמרה",2000)}cropStart.info=null;live();redraw()}

/* ---------- טקסט: פונטים, עיצוב והנפשות כניסה/יציאה ---------- */
const FONTS=[["SecularOne","סקולר"],["Rubik","רוביק"],["Heebo","היבו שחור"],["SuezOne","סואץ"],["VarelaRound","וראלה עגול"],["Fredoka","פרדוקה"],["PlaypenSansHebrew","כתב יד"],["Karantina","קרנטינה"],["AmaticSC","אמטיק"],["FrankRuhlLibre","פרנק רוהל"],["DavidLibre","דוד"],["Bellefair","בלפייר"],["Alef","אלף"],["NotoRashiHebrew","כתב רש״י"],["Solitreo","סוליטראו"],
  ["RubikBubbles","בועות"],["RubikGlitch","גליץ'"],["RubikWetPaint","צבע נוזל"],["RubikPuddles","שלוליות"],["RubikBeastly","מפלצתי"],["RubikMoonrocks","סלעי ירח"],["RubikVinyl","ויניל"],["RubikGemstones","יהלומים"],["RubikDoodleShadow","שרבוט צל"],["RubikBurned","שרוף"],["RubikStorm","סערה"],["RubikSprayPaint","ספריי"],["RubikMarkerHatch","טוש"],["RubikIso","תלת־ממד"],["RubikScribble","קשקוש"],["RubikMaze","מבוך"],["RubikMicrobe","חיידקים"],["RubikDirt","מלוכלך"],["Rubik80sFade","שנות ה־80"],["RubikPixels","פיקסלים"]];
const FST={};// מצב טעינה לכל פונט
function fontLoad(f){if(FST[f])return FST[f];const srcs=["fonts/"+f+".woff2","https://emona501-prog.github.io/klip-chacham/fonts/"+f+".woff2","https://raw.githubusercontent.com/emona501-prog/klip-chacham/main/fonts/"+f+".woff2"];
  const tryAt=async i=>{if(i>=srcs.length)return false;try{const x=await new FontFace("kf_"+f,"url("+srcs[i]+") format('woff2')").load();document.fonts.add(x);FST[f].ok=true;redraw();if(textList.refresh)textList.refresh();return true}catch(e){return tryAt(i+1)}};
  FST[f]=tryAt(0);return FST[f]}
const fontOk=f=>FST[f]&&FST[f].ok;
const TGRAD={none:null,gold:["#fff7cc","#ffd54a","#c8921a","#ffe9a0"],silver:["#ffffff","#d9dde3","#8e96a3","#f1f3f6"],fire:["#fff36b","#ff9a1f","#e0251b"],rainbow:"rainbow",ocean:["#c9f6ff","#36c6f0","#1b5fd1"],pink:["#ffe1f1","#ff6fb5","#b5179e"],mint:["#eafff5","#4ee6a5","#0f9d6b"],sunset:["#ffd36e","#ff7a59","#a73cff"]};
const TGRAD_N=[["none","צבע אחד"],["gold","זהב"],["silver","כסף"],["fire","אש"],["rainbow","קשת"],["ocean","ים"],["pink","ורוד"],["mint","מנטה"],["sunset","שקיעה"]];
const TANIM=[["none","בלי"],["fade","דעיכה"],["up","מלמטה"],["down","מלמעלה"],["right","מימין"],["left","משמאל"],["zoom","זום"],["pop","קפיצה"],["bounce","נפילה עם קפיץ"],["spin","סיבוב"],["blur","טשטוש"],["type","מכונת כתיבה"],["letters","אות אחר אות"],["drop","אותיות נופלות"],["wipe","חשיפה"],["flip","היפוך"],["stretch","מתיחה"],["glitch","גליץ'"],["neon","הבהוב ניאון"]];
const TLOOP=[["none","בלי"],["beat","פועם עם הביט"],["pulse","נושם"],["float","מרחף"],["wave","גל באותיות"],["swing","מתנדנד"],["shake","רועד"],["glowp","זוהר פועם"],["hue","צבעים מתחלפים"],["blink","מהבהב"]];
const TCOL=["#ffffff","#000000","#ffd54a","#ff4d6d","#ff9a1f","#4ee6a5","#36c6f0","#a855f7","#ec4899","#8b5a2b"];
const TPRESET=[["gold","✨ זהב מלכותי",{f:"FrankRuhlLibre",grad:"gold",stw:.25,stc:"#5a3a00",sh:.6,gl:.3,box:0,ai:"zoom",ao:"fade",lp:"glowp"}],
  ["neon","💡 ניאון",{f:"VarelaRound",grad:"none",col:"#ffffff",stw:0,sh:0,gl:1,glc:"#ec4899",box:0,ai:"neon",ao:"neon",lp:"glowp"}],
  ["comic","💥 קומיקס",{f:"RubikBubbles",grad:"none",col:"#ffd54a",stw:.6,stc:"#000000",sh:.8,gl:0,box:0,ai:"pop",ao:"zoom",lp:"swing"}],
  ["movie","🎬 קולנועי",{f:"Bellefair",grad:"silver",stw:0,sh:.7,gl:.15,box:0,ai:"blur",ao:"fade",lp:"none"}],
  ["kids","🧒 ילדים",{f:"Fredoka",grad:"rainbow",stw:.35,stc:"#ffffff",sh:.5,gl:0,box:0,ai:"bounce",ao:"pop",lp:"wave"}],
  ["sub","📺 כתובית",{f:"Heebo",grad:"none",col:"#ffffff",stw:0,sh:0,gl:0,box:2,boxc:"#000000",boxa:.6,ai:"fade",ao:"fade",lp:"none",sz:.05,y:.86}],
  ["fire","⚡ אש",{f:"RubikBurned",grad:"fire",stw:.2,stc:"#3a0a00",sh:.5,gl:.6,glc:"#ff7a00",box:0,ai:"glitch",ao:"blur",lp:"beat"}],
  ["party","🎉 מסיבה",{f:"RubikBeastly",grad:"sunset",stw:.3,stc:"#2a0040",sh:.6,gl:.3,box:0,ai:"drop",ao:"spin",lp:"beat"}],
  ["love","💖 חתונה",{f:"PlaypenSansHebrew",grad:"pink",stw:0,sh:.4,gl:.5,glc:"#ffb3d9",box:0,ai:"letters",ao:"fade",lp:"float"}],
  ["clean","מינימלי",{f:"Rubik",grad:"none",col:"#ffffff",stw:0,sh:.35,gl:0,box:0,ai:"up",ao:"down",lp:"none"}],
  ["holy","🕯️ קודש",{f:"NotoRashiHebrew",grad:"gold",stw:0,sh:.5,gl:.4,glc:"#ffd54a",box:0,ai:"type",ao:"fade",lp:"none"}],
  ["tag","תגית צבעונית",{f:"SecularOne",grad:"none",col:"#ffffff",stw:0,sh:0,gl:0,box:2,boxc:"#a855f7",boxa:.95,ai:"wipe",ao:"wipe",lp:"none"}]];
const TXL=()=>P.texts||(P.texts=[]);
function newText(at){const t=now(),i=selIdx(t);const d=Math.min(4,Math.max(1.5,L.total-t||3));
  const x={id:uid(),t:"הטקסט שלך",s:clamp(at!=null?at:t,0,Math.max(0,L.total-.5)),d,f:"SecularOne",sz:.075,col:"#ffffff",grad:"none",stw:.25,stc:"#000000",sh:.5,gl:0,glc:"",box:0,boxc:"#000000",boxa:.55,x:.5,y:.5,rot:0,op:1,ai:"pop",ao:"fade",ad:.6,lp:"none",al:"center"};TXL().push(x);return x}
function selIdx(t){layout();for(let i=P.clips.length-1;i>=0;i--)if(t>=L.s[i])return i;return 0}
const ease=p=>1-Math.pow(1-p,3),eBack=p=>{const c=1.7;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)},eEl=p=>p<=0?0:p>=1?1:Math.pow(2,-10*p)*Math.sin((p*10-.75)*2.094)+1,
  eBounce=p=>{const n=7.5625,d=2.75;if(p<1/d)return n*p*p;if(p<2/d)return n*(p-=1.5/d)*p+.75;if(p<2.5/d)return n*(p-=2.25/d)*p+.9375;return n*(p-=2.625/d)*p+.984375};
function graphemes(s){if(window.Intl&&Intl.Segmenter){return[...new Intl.Segmenter("he",{granularity:"grapheme"}).segment(s)].map(x=>x.segment)}const o=[];for(const ch of s){if(/[֑-ׇ]/.test(ch)&&o.length)o[o.length-1]+=ch;else o.push(ch)}return o}
let TXC=null,TXX=null,txTex=null,txBox={};
function drawTexts(t){const list=(P.texts||[]).filter(x=>t>=x.s&&t<=x.s+x.d&&x.t.trim());if(!list.length)return;
  const W=cv.width,H=cv.height;if(!TXC){TXC=document.createElement("canvas");TXX=TXC.getContext("2d")}if(TXC.width!==W||TXC.height!==H){TXC.width=W;TXC.height=H}
  const c=TXX;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);for(const x of list){try{drawText1(c,x,t,W,H)}catch(e){}}
  if(!PR.img)return;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(PR.img.p);gl.activeTexture(gl.TEXTURE0);if(!txTex)txTex=mkTex();gl.bindTexture(gl.TEXTURE_2D,txTex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,TXC);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.uniform1i(PR.img.u.uS,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);quadDraw();gl.disable(gl.BLEND)}
function hexA(h,a){const n=parseInt((h||"#000000").slice(1),16);return"rgba("+(n>>16&255)+","+(n>>8&255)+","+(n&255)+","+a+")"}
function drawText1(c,x,t,W,H){const lt=t-x.s,ad=Math.max(.05,Math.min(x.ad||.6,x.d/2)),pin=clamp(lt/ad,0,1),pout=clamp((x.d-lt)/ad,0,1);
  if(!fontOk(x.f))fontLoad(x.f);const px=Math.max(6,x.sz*H),fam=fontOk(x.f)?'"kf_'+x.f+'"':"sans-serif";c.font=px+"px "+fam;c.textBaseline="middle";
  const lines=x.t.split("\n"),lh=px*1.22,ws=lines.map(l=>c.measureText(l).width),mw=Math.max(...ws),th=lh*lines.length;
  // מצב הנפשה: in ואז out
  const st={a:1,dx:0,dy:0,sx:1,sy:1,r:0,blur:0,cut:1,type:1,let:null,glitch:0,flick:1,wipe:1};
  const apply=(k,p,isOut)=>{const e=ease(p);switch(k){case"fade":st.a*=p;break;case"up":st.dy+=(1-e)*H*.12*(isOut?-1:1);st.a*=Math.min(1,p*2);break;case"down":st.dy-=(1-e)*H*.12*(isOut?-1:1);st.a*=Math.min(1,p*2);break;
      case"right":st.dx+=(1-e)*W*.4;st.a*=Math.min(1,p*2);break;case"left":st.dx-=(1-e)*W*.4;st.a*=Math.min(1,p*2);break;case"zoom":{const s=isOut?e:eBack(p);st.sx*=s;st.sy*=s;st.a*=Math.min(1,p*3);break}
      case"pop":{const s=isOut?e:eEl(p);st.sx*=s;st.sy*=s;break}case"bounce":st.dy-=(1-(isOut?e:eBounce(p)))*H*.5;st.a*=Math.min(1,p*4);break;case"spin":st.r+=(1-e)*Math.PI*1.5;st.sx*=e;st.sy*=e;break;
      case"blur":st.blur=Math.max(st.blur,(1-e)*px*.4);st.a*=p;st.sx*=1+(1-e)*.15;st.sy*=1+(1-e)*.15;break;case"type":st.type=Math.min(st.type,p);break;case"letters":case"drop":st.let={k,p};break;
      case"wipe":st.wipe=Math.min(st.wipe,e);break;case"flip":st.sy*=e;break;case"stretch":st.sx*=1+(1-e)*2;st.sy*=.6+.4*e;st.a*=p;break;
      case"glitch":if(p<1){st.glitch=1-p;st.dx+=(Math.random()-.5)*W*.06*(1-p);st.a*=Math.random()<.25*(1-p)?.2:1}break;case"neon":if(p<1){st.flick=(Math.random()<.5+.5*p)?1:.15}break}};
  if(lt<ad)apply(x.ai,pin,false);if(x.d-lt<ad)apply(x.ao,pout,true);
  // אפקט מתמשך
  const bp=beatPhase(t),lp=x.lp;let hue=0,wave=0,gp=1;
  if(lp==="beat"){const k=1+.12*Math.exp(-bp*6);st.sx*=k;st.sy*=k}else if(lp==="pulse"){const k=1+.05*Math.sin(lt*3.2);st.sx*=k;st.sy*=k}else if(lp==="float")st.dy+=Math.sin(lt*2)*H*.012;
  else if(lp==="swing")st.r+=Math.sin(lt*2.4)*.07;else if(lp==="shake"){st.dx+=(Math.random()-.5)*px*.08;st.dy+=(Math.random()-.5)*px*.08}else if(lp==="wave")wave=1;else if(lp==="glowp")gp=.55+.45*Math.sin(lt*4);
  else if(lp==="hue")hue=(lt*90)%360;else if(lp==="blink")st.a*=Math.sin(lt*6)>-.6?1:.25;
  c.save();c.globalAlpha=clamp(st.a*(x.op==null?1:x.op)*st.flick,0,1);c.translate(x.x*W+st.dx,x.y*H+st.dy);c.rotate((x.rot||0)*Math.PI/180+st.r);c.scale(st.sx,st.sy);
  if(st.blur>.5&&"filter" in c)c.filter="blur("+st.blur.toFixed(1)+"px)";if(hue&&"filter" in c)c.filter=(c.filter&&c.filter!=="none"?c.filter+" ":"")+"hue-rotate("+hue.toFixed(0)+"deg)";
  const al=x.al||"center",ax=al==="right"?mw/2:al==="left"?-mw/2:0;
  // רקע מאחורי הטקסט
  if(x.box){const pad=px*.35,bw=mw+pad*2,bh=th+pad*.9,r=x.box===2?bh/2.2:px*.18;c.save();c.fillStyle=hexA(x.boxc,x.boxa==null?.55:x.boxa);c.beginPath();
    if(c.roundRect)c.roundRect(-bw/2,-bh/2,bw,bh,Math.min(r,bh/2));else c.rect(-bw/2,-bh/2,bw,bh);c.fill();c.restore()}
  if(st.wipe<1){c.beginPath();c.rect(mw/2+px-(mw+2*px)*st.wipe,-th,(mw+2*px)*st.wipe,th*2);c.clip()}
  // מילוי
  const g=TGRAD[x.grad||"none"];let fill=x.col||"#fff";
  if(g==="rainbow"){const gr=c.createLinearGradient(-mw/2,0,mw/2,0);["#ff3b3b","#ff9a1f","#ffe14a","#4ee66b","#36c6f0","#7a5cff","#ff4dd2"].forEach((cc,i,a)=>gr.addColorStop(i/(a.length-1),cc));fill=gr}
  else if(g){const gr=c.createLinearGradient(0,-th/2,0,th/2);g.forEach((cc,i)=>gr.addColorStop(i/(g.length-1),cc));fill=gr}
  const glc=x.glc||(typeof fill==="string"?fill:(g&&g!=="rainbow"?g[1]:"#ffffff"));
  const drawLine=(s,lx,ly,mode)=>{if(mode==="stroke")c.strokeText(s,lx,ly);else c.fillText(s,lx,ly)};
  const pass=(mode)=>{lines.forEach((ln,li)=>{const ly=-th/2+lh*(li+.5),lw=ws[li];let s=ln;
      const rtl=/[֐-׿]/.test(ln);c.direction=rtl?"rtl":"ltr";
      const lineX=al==="right"?ax:al==="left"?ax+lw:lw/2;// נקודת ההתחלה בצד ימין של השורה (לעברית)
      if(st.type<1){const gs=graphemes(ln),n=Math.round(gs.length*st.type);s=gs.slice(0,n).join("");c.textAlign=rtl?"right":"left";drawLine(s,rtl?lineX:lineX-lw,ly,mode);return}
      if(st.let||wave){const gs=graphemes(ln),pure=rtl&&!/[A-Za-z0-9]/.test(ln);if(pure||!rtl){let cx=rtl?lineX:lineX-lw;c.textAlign=rtl?"right":"left";
          gs.forEach((ch,k)=>{const w=c.measureText(ch).width;let oy=0,ok=1,sc=1;
            if(st.let){const n=gs.length,q=clamp(st.let.p*(n+3)/1-k,0,1)*1;const pp=clamp((st.let.p*(n*.6+4))-k*.6,0,1);if(st.let.k==="drop"){oy=-(1-eBounce(pp))*px*2.2;ok=pp>0?1:0}else{sc=eBack(pp);ok=pp>0?1:0}}
            if(wave)oy+=Math.sin(lt*5-k*.6)*px*.12;
            if(ok){c.save();c.translate(rtl?cx-w/2:cx+w/2,ly+oy);c.scale(sc,sc);c.textAlign="center";drawLine(ch,0,0,mode);c.restore()}cx+=rtl?-w:w});return}}
      c.textAlign=rtl?"right":"left";drawLine(s,rtl?lineX:lineX-lw,ly,mode)})};
  c.lineJoin="round";c.miterLimit=2;
  // צל
  if(x.sh>0){c.save();c.shadowColor="rgba(0,0,0,"+(.35+.4*x.sh)+")";c.shadowBlur=px*.25*x.sh;c.shadowOffsetX=px*.05*x.sh;c.shadowOffsetY=px*.07*x.sh;c.fillStyle="rgba(0,0,0,.01)";if(x.stw>0){c.lineWidth=px*.14*x.stw;c.strokeStyle=x.stc;pass("stroke")}c.fillStyle=fill;pass("fill");c.restore()}
  // זוהר
  if(x.gl>0){c.save();c.shadowColor=glc;c.shadowBlur=px*.6*x.gl*gp;c.fillStyle=fill;pass("fill");c.shadowBlur=px*.25*x.gl*gp;pass("fill");c.restore()}
  if(x.stw>0){c.lineWidth=px*.14*x.stw;c.strokeStyle=x.stc||"#000";pass("stroke")}
  c.fillStyle=fill;pass("fill");
  if(st.glitch>0){c.save();c.globalCompositeOperation="lighter";c.globalAlpha*=.6*st.glitch;c.translate(px*.06,0);c.fillStyle="#ff0040";pass("fill");c.translate(-px*.12,0);c.fillStyle="#00e5ff";pass("fill");c.restore()}
  c.restore();txBox[x.id]={x:x.x,y:x.y,w:(mw+(x.box?px*.7:0))*Math.abs(st.sx||1)/W,h:(th+(x.box?px*.45:0))/H}}
/* חלון הטקסטים */
function textList(){const b=sheet("✏️ טקסט על הקליף","מוסיפים כותרות וכתוביות עם פונטים מיוחדים, צבעים והנפשות כניסה ויציאה. לוחצים על טקסט כדי לערוך אותו.");
  btnRow(b,[["➕ טקסט חדש כאן",()=>{const x=newText();live();textEdit(x.id)},1],["➕ כותרת פתיחה",()=>{const x=newText(0);Object.assign(x,{t:"הכותרת שלי",d:Math.min(3.5,L.total),y:.42,sz:.1});applyPreset(x,"gold");live();textEdit(x.id)}],["➕ כיתוב סיום",()=>{const x=newText(Math.max(0,L.total-3.5));Object.assign(x,{t:"תודה שצפיתם",d:3.5,y:.5});applyPreset(x,"love");live();textEdit(x.id)}]]);
  const ts=TXL().slice().sort((a,b)=>a.s-b.s);if(!ts.length){const n=el("div","row");n.style.cssText="color:var(--mut);font-size:14px;margin-top:8px";n.textContent="עדיין אין טקסטים בקליף.";b.appendChild(n);return}
  for(const x of ts){const r=el("button","btn");r.style.cssText="width:100%;text-align:right;display:flex;gap:10px;align-items:center;margin:6px 0;justify-content:space-between";
    const nm=el("span");nm.textContent=x.t.replace(/\n/g," ").slice(0,28)||"(ריק)";nm.style.cssText="font-family:"+(fontOk(x.f)?"kf_"+x.f:"inherit")+";font-size:18px";fontLoad(x.f).then(()=>nm.style.fontFamily="kf_"+x.f);
    const tm=el("span");tm.textContent=fmt(x.s)+"–"+fmt(x.s+x.d);tm.style.cssText="font-size:12.5px;color:var(--mut);direction:ltr";r.append(nm,tm);r.onclick=()=>{pos=x.s+Math.min(x.d/2,1);redraw();textEdit(x.id)};b.appendChild(r)}}
function applyPreset(x,k){const p=TPRESET.find(q=>q[0]===k);if(!p)return;Object.assign(x,{glc:"",col:"#ffffff",boxc:"#000000",boxa:.55},p[2]);fontLoad(x.f)}
let textSel=null,txOv=null;
function textEdit(id){const x=TXL().find(q=>q.id===id);if(!x)return textList();if(playing)pause();curOpen={id:"text:"+id,f:()=>textEdit(id)};
  const b=sheet("✏️ עריכת טקסט","כותבים, בוחרים סגנון ופונט, וגוררים את הטקסט על המסך למקום הרצוי. כל שינוי נראה מיד.");textSel=id;const R=()=>{live()};
  const ta=el("textarea");ta.rows=2;ta.dir="rtl";ta.value=x.t;ta.style.cssText="width:100%;box-sizing:border-box;border-radius:12px;padding:10px;font:inherit;font-size:17px;background:var(--card,#1d1830);color:inherit;border:1px solid #ffffff30;resize:vertical";ta.oninput=()=>{x.t=ta.value;R()};b.appendChild(ta);
  const H=t=>{const h=el("div","row");h.style.cssText="margin:14px 0 4px;font-weight:700;font-size:15px";h.textContent=t;b.appendChild(h)};
  H("✨ סגנונות מוכנים");chipGrid(b,TPRESET.map(p=>[p[0],p[1]]),"",k=>{applyPreset(x,k);R();textEdit(id)});
  H("פונט");const fg=el("div","gridc");fg.style.gridTemplateColumns="1fr 1fr 1fr";for(const[f,n]of FONTS){const bt=el("button","chip"+(x.f===f?" on":""));bt.style.cssText="padding:8px 4px;line-height:1.1";const a=el("div");a.textContent="אבג";a.style.cssText="font-size:22px";const s=el("div");s.textContent=n;s.style.cssText="font-size:11px;opacity:.75;font-family:inherit";bt.append(a,s);
    fontLoad(f).then(()=>a.style.fontFamily="kf_"+f);bt.onclick=()=>{x.f=f;fg.querySelectorAll(".chip").forEach(q=>q.classList.remove("on"));bt.classList.add("on");fontLoad(f).then(R);R()};fg.appendChild(bt)}b.appendChild(fg);
  H("גודל ומיקום");slider(b,"גודל",.02,.3,.005,x.sz,v=>Math.round(v*1000)/10+"",v=>{x.sz=v;R()},.001);slider(b,"סיבוב",-45,45,1,x.rot||0,v=>Math.round(v)+"°",v=>{x.rot=v;R()},1);slider(b,"שקיפות",.1,1,.01,x.op==null?1:x.op,v=>Math.round(v*100)+"%",v=>{x.op=v;R()},.01);
  btnRow(b,[["למעלה",()=>{x.y=.15;R()}],["באמצע",()=>{x.y=.5;R()}],["למטה",()=>{x.y=.85;R()}],["מרכז אופקי",()=>{x.x=.5;R()}]]);
  chipGrid(b,[["right","יישור לימין"],["center","מרכז"],["left","יישור לשמאל"]],x.al||"center",k=>{x.al=k;R()});
  H("🎨 צבע");const sw=(host,cur,on)=>{const r=el("div","row");r.style.flexWrap="wrap";for(const col of TCOL){const s=el("button","sw"+(cur===col?" on":""));s.style.background=col;s.onclick=()=>{r.querySelectorAll(".sw").forEach(q=>q.classList.remove("on"));s.classList.add("on");on(col)};r.appendChild(s)}
    const pk=el("input");pk.type="color";pk.value=cur||"#ffffff";pk.style.cssText="width:34px;height:30px;border:0;background:none;padding:0";pk.oninput=()=>on(pk.value);r.appendChild(pk);host.appendChild(r)};
  sw(b,x.col,col=>{x.col=col;x.grad="none";R()});chipGrid(b,TGRAD_N,x.grad||"none",k=>{x.grad=k;R()});
  H("מסגרת, צל וזוהר");slider(b,"עובי מסגרת",0,1,.01,x.stw||0,v=>Math.round(v*100)+"",v=>{x.stw=v;R()},.01);sw(b,x.stc,col=>{x.stc=col;if(!x.stw)x.stw=.3;R()});
  slider(b,"צל",0,1,.01,x.sh||0,v=>Math.round(v*100)+"",v=>{x.sh=v;R()},.01);slider(b,"זוהר",0,1,.01,x.gl||0,v=>Math.round(v*100)+"",v=>{x.gl=v;R()},.01);
  H("רקע מאחורי הטקסט");chipGrid(b,[["0","בלי"],["1","מלבן"],["2","כמוסה עגולה"]],String(x.box||0),k=>{x.box=+k;R()});sw(b,x.boxc,col=>{x.boxc=col;if(!x.box)x.box=1;R()});slider(b,"שקיפות הרקע",0,1,.01,x.boxa==null?.55:x.boxa,v=>Math.round(v*100)+"%",v=>{x.boxa=v;R()},.01);
  H("🎬 הנפשת כניסה");chipGrid(b,TANIM,x.ai,k=>{x.ai=k;R();pos=x.s;play()});
  H("הנפשת יציאה");chipGrid(b,TANIM,x.ao,k=>{x.ao=k;R();pos=Math.max(x.s,x.s+x.d-1.2);play()});
  slider(b,"משך ההנפשה",.1,2,.01,x.ad||.6,v=>v.toFixed(2)+" שנ'",v=>{x.ad=v;R()},.01);
  H("✨ תנועה בזמן שהטקסט על המסך");chipGrid(b,TLOOP,x.lp||"none",k=>{x.lp=k;R();pos=x.s+.01;play()});
  H("⏱️ מתי הטקסט מופיע");const s1=slider(b,"התחלה",0,Math.max(.1,L.total),.05,x.s,v=>v.toFixed(3)+" שנ'",v=>{x.s=v;R()},.001);const s2=slider(b,"משך",.3,Math.max(.5,L.total),.05,x.d,v=>v.toFixed(3)+" שנ'",v=>{x.d=v;R()},.001);
  btnRow(b,[["מהסמן הנוכחי",()=>{x.s=clamp(now(),0,L.total-.3);s1.value=x.s;s1.oninput()}],["כל הקטע הנוכחי",()=>{const i=selIdx(now());x.s=L.s[i];x.d=cdur(P.clips[i]);s1.value=x.s;s1.oninput();s2.value=x.d;s2.oninput()}],["כל הקליף",()=>{x.s=0;x.d=L.total;s1.value=0;s1.oninput();s2.value=x.d;s2.oninput()}]]);
  btnRow(b,[["▶ הצג",()=>{pos=x.s;play()},1],["⧉ שכפל",()=>{const y=JSON.parse(JSON.stringify(x));y.id=uid();y.s=Math.min(L.total-.3,x.s+x.d);TXL().push(y);R();textEdit(y.id)}],["🗑️ מחק",()=>{P.texts=TXL().filter(q=>q.id!==id);R();textList()}],["כל הטקסטים",()=>textList()]]);
  txOverlay();if(!(now()>=x.s&&now()<=x.s+x.d)){pos=x.s+Math.min(x.ad||.6,x.d/2)+.02}redraw()}
// גרירת הטקסט על המסך
function txOverlay(){if(txOv)txOv.remove();txOv=el("div","txov");txOv.innerHTML='<div class="tbox"></div>';$("#stage").appendChild(txOv);let st=null;
  const place=()=>{if(!txOv)return;if($("#sheet").hidden||!textSel){txEnd();return}const x=TXL().find(q=>q.id===textSel);if(!x){txEnd();return}const sr=$("#stage").getBoundingClientRect(),cr=cv.getBoundingClientRect();
    Object.assign(txOv.style,{left:cr.left-sr.left+"px",top:cr.top-sr.top+"px",width:cr.width+"px",height:cr.height+"px"});const bx=txBox[x.id],tb=txOv.firstChild,vis=now()>=x.s&&now()<=x.s+x.d;
    if(bx&&vis){tb.style.display="";Object.assign(tb.style,{left:(x.x-bx.w/2)*100+"%",top:(x.y-bx.h/2)*100+"%",width:bx.w*100+"%",height:bx.h*100+"%",transform:"rotate("+(x.rot||0)+"deg)"})}else tb.style.display="none";
    txOverlay.raf=requestAnimationFrame(place)};
  txOv.addEventListener("pointerdown",e=>{const x=TXL().find(q=>q.id===textSel);if(!x)return;e.preventDefault();st={x:e.clientX,y:e.clientY,ox:x.x,oy:x.y,W:txOv.clientWidth,H:txOv.clientHeight};try{txOv.setPointerCapture(e.pointerId)}catch(q){}});
  txOv.addEventListener("pointermove",e=>{if(!st)return;const x=TXL().find(q=>q.id===textSel);if(!x)return;x.x=clamp(st.ox+(e.clientX-st.x)/st.W,0,1);x.y=clamp(st.oy+(e.clientY-st.y)/st.H,0,1);
    if(Math.abs(x.x-.5)<.015)x.x=.5;if(Math.abs(x.y-.5)<.015)x.y=.5;if(playing)pause();redraw()});
  const up=()=>{if(st){st=null;saveSoon()}};txOv.addEventListener("pointerup",up);txOv.addEventListener("pointercancel",up);place()}
function txEnd(){cancelAnimationFrame(txOverlay.raf);if(txOv){txOv.remove();txOv=null}textSel=null}

/* עריכה ידנית: בלי קסם – קטעים נקיים לפי הסדר, ואתה בוחר הכל בעצמך */
function manualEdit(focusId){const vis=orderVis();if(!vis.length)return;let fresh=false;
  if(!P.clips.length){fresh=true;const st=Object.assign({},STYLES.calm,{img:3.5,T:.6});undo=[];redo=[];
    P.ratio=ratioVal(startRatio)?startRatio:autoRatio();P.tracks=[...M.values()].filter(m=>m.kind==="audio").map(m=>({m:m.id,a:0,b:m.dur,vol:1}));
    P.clips=vis.map((m,i)=>mkClip(m,st,i));P.clips.forEach(c=>{if(c.fa)autoFit(c)});addOutro()}
  else if(focusId&&!P.clips.some(c=>c.m===focusId)){const m=M.get(focusId);if(m){pushUndo();const c=mkClip(m,Object.assign({},STYLES.calm,{img:3.5,T:.6}),P.clips.length);if(c.fa)autoFit(c);P.clips.push(c)}}
  layout();let i=focusId?P.clips.findIndex(c=>c.m===focusId):-1;if(i<0)i=0;sel=i;pos=L.s[i]+(i>0?L.T[i-1]:0)+.01;show("edit");saveSoon();
  toast(fresh?"✏️ עריכה ידנית: בחר קטע למטה ובחר כלי – מעבר, אפקט, פילטר, מהירות, לופ ועוד":(isVid(P.clips[i])?"✏️ הסרטון נבחר. כאן יש מהירות, לופ, אפקט ועוד":"✏️ התמונה נבחרה. בחר כלי למטה"),4500)}
$("#manB").onclick=()=>manualEdit();$("#manB2").onclick=()=>manualEdit();
$("#grid").addEventListener("click",e=>{const t=e.target.closest(".th[data-id]");if(!t||e.target.closest("button"))return;if(Date.now()-(window.__dragEnd||0)<500)return;manualEdit(t.dataset.id)});
$("#homeB").onclick=()=>show("start");
$("#playB").onclick=()=>playing?pause():play();
$("#expB").onclick=exportSheet;
$("#musicBar").onclick=()=>openTool("music");
$("#undoB").onclick=()=>{if(!undo.length)return;closeSheet();redo.push(snap());restore(undo.pop())};
$("#redoB").onclick=()=>{if(!redo.length)return;closeSheet();undo.push(snap());restore(redo.pop())};
const sk=$("#seek");sk.oninput=()=>{seeking=true;if(playing)pause();pos=sk.value/1000*L.total;redraw()};sk.onchange=()=>{seeking=false};
cv.onclick=()=>{if(vizEdit)return;playing?pause():play()};
{const pts=new Map();let d0=0,s0=1,off=[0,0];
  const rel=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
  const dist=()=>{const a=[...pts.values()];return Math.hypot(a[0].clientX-a[1].clientX,a[0].clientY-a[1].clientY)};
  const upd=()=>{if(!playing)redraw();saveSoon()};
  cv.addEventListener("pointerdown",e=>{if(!vizEdit||VZ().type==="none")return;try{cv.setPointerCapture(e.pointerId)}catch(x){}pts.set(e.pointerId,e);const z=VZ();
    if(pts.size===2){d0=dist();s0=z.s||1}else{const q=rel(e);off=[z.x-q[0],z.y-q[1]];if(Math.abs(off[0])>z.w*(z.s||1)/2+.08||Math.abs(off[1])>z.h*(z.s||1)/2+.12)off=[0,0];z.x=clamp(q[0]+off[0],0,1);z.y=clamp(q[1]+off[1],0,1);upd()}e.preventDefault()});
  cv.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,e);const z=VZ();
    if(pts.size>=2&&d0>0){z.s=clamp(s0*dist()/d0,.2,3);if(vizSz){vizSz.value=z.s;vizSz.parentNode.querySelector(".val").textContent=Math.round(z.s*100)+"%"}}
    else if(pts.size===1){const q=rel(e);z.x=clamp(q[0]+off[0],0,1);z.y=clamp(q[1]+off[1],0,1)}upd();e.preventDefault()});
  for(const ev of["pointerup","pointercancel"])cv.addEventListener(ev,e=>{pts.delete(e.pointerId);d0=0;if(pts.size===1){const q=rel([...pts.values()][0]),z=VZ();off=[z.x-q[0],z.y-q[1]]}})}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&playing)pause()});
/* כפתור "חזרה" באנדרואיד */
window.__klipBack=()=>{if(pvOpen){closePreview(false);return true}if(!$("#sheet").hidden){sheetBack();return true}
  if(!$("#libBox").hidden){$("#libBox").hidden=true;libStop();return true}if(!$("#projBox").hidden){$("#projBox").hidden=true;return true}
  if(!$("#edit").hidden&&!exporting){show("start");return true}return false};
/* כפתור "חזור" של הטלפון: תמיד צעד אחד אחורה בתוך האפליקציה */
const atRoot=()=>$("#edit").hidden&&$("#sheet").hidden&&!pvOpen&&$("#libBox").hidden&&$("#projBox").hidden;
function navGuard(){try{if(!(history.state&&history.state.klip))history.pushState({klip:1},"")}catch(e){}}
addEventListener("popstate",()=>{if(exporting){navGuard();toast("הייצוא בעיצומו. אפשר לבטל אותו בכפתור ביטול");return}
  if(!$("#busy").hidden){navGuard();return}const h=window.__klipBack();if(h&&!atRoot())navGuard()});
/* קבצים ששותפו אל האפליקציה */
window.__klipAddFiles=f=>addFiles(f,!$("#edit").hidden);

/* סרטון הפתיחה: מתנגן בפעם הראשונה, ואפשר לראות שוב מהכפתור */
function showIntro(withSound){const box=$("#intro"),v=box.querySelector("video");const done=()=>{try{v.pause()}catch(e){}box.hidden=true;try{localStorage.setItem("klip.intro","1")}catch(e){}};
  v.src="intro.mp4";v.muted=!withSound;$("#introSnd").hidden=!!withSound;v.onended=done;v.onerror=done;$("#introSkip").onclick=done;$("#introSnd").onclick=()=>{v.muted=false;$("#introSnd").hidden=true};
  box.hidden=false;v.currentTime=0;v.play().catch(()=>{v.muted=true;$("#introSnd").hidden=false;v.play().catch(done)})}
$("#introB").onclick=()=>showIntro(true);
/* עדכון גרסה: בודק מול האתר אם יש גרסה חדשה וטוען אותה */
const verOf=t=>{const m=/class="ver">\D*(\d+\.\d+\.\d+)/.exec(t);return m?m[1]:""};
const newer=(a,b)=>{a=a.split(".").map(Number);b=b.split(".").map(Number);for(let i=0;i<3;i++){if((a[i]||0)!==(b[i]||0))return(a[i]||0)>(b[i]||0)}return false};
/* עדכון אוטומטי: בכל כניסה, וכשחוזרים לאפליקציה, בודק בשקט אם יש גרסה חדשה ונטען אליה */
const CURV=verOf(document.documentElement.outerHTML);
async function latestVer(){try{const r=await fetch(location.pathname+"?chk="+Date.now(),{cache:"no-store"});if(!r.ok)return"";return verOf(await r.text())}catch(e){return""}}
let updReady="";
async function autoUpdate(fromResume){if(window.KlipApp||exporting||!navigator.onLine)return;const v=await latestVer();if(!v||!newer(v,CURV))return;
  let tried="";try{tried=sessionStorage.getItem("klip.tried")||""}catch(e){}
  if(tried===v){updReady=v;markUpd(v);return}            // כבר ניסינו – לא נכנסים ללולאה
  const idle=$("#edit").hidden&&$("#busy").hidden&&$("#sheet").hidden;
  if(fromResume&&!idle){updReady=v;markUpd(v);return}     // באמצע עבודה: לא מפריעים, רק מסמנים
  try{sessionStorage.setItem("klip.tried",v);sessionStorage.setItem("klip.updated",v)}catch(e){}
  try{await saveNow()}catch(e){}location.replace(location.pathname+"?v="+v)}
function markUpd(v){const b=$("#updB");b.textContent="🔄 גרסה חדשה "+v+" מוכנה · לחץ לעדכון";b.classList.add("pri");b.onclick=()=>{try{sessionStorage.removeItem("klip.tried")}catch(e){}saveNow().finally(()=>location.replace(location.pathname+"?v="+v+"&t="+Date.now()))}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)autoUpdate(true)});
setTimeout(()=>{try{const u=sessionStorage.getItem("klip.updated");if(u&&u===CURV){sessionStorage.removeItem("klip.updated");toast("האפליקציה עודכנה לגרסה "+CURV)}}catch(e){}autoUpdate(false)},1500);
$("#updB").onclick=async()=>{const b=$("#updB"),cur=verOf(document.documentElement.outerHTML),t0=b.textContent;b.disabled=true;b.textContent="בודק…";
  if(window.__appCheckUpdate){window.__appCheckUpdate(m=>{toast(m,5000);b.textContent=t0;b.disabled=false});return}   // בתוך אפליקציית האנדרואיד: העדכון הוא של האפליקציה עצמה
  try{const r=await fetch(location.pathname+"?chk="+Date.now(),{cache:"no-store"});if(!r.ok)throw 0;const v=verOf(await r.text());
    if(v&&newer(v,cur)){b.textContent="⬇️ יש גרסה חדשה "+v+" · לחץ לעדכון";b.classList.add("pri");b.disabled=false;b.onclick=()=>{location.replace(location.pathname+"?v="+v)}}
    else{toast("האפליקציה מעודכנת · גרסה "+cur);b.textContent=t0;b.disabled=false}}
  catch(e){toast("אין חיבור. נסה שוב כשיש אינטרנט");b.textContent=t0;b.disabled=false}};
let inboxBusy=false;
async function checkInbox(){if(inboxBusy)return;inboxBusy=true;try{await checkInbox1()}finally{inboxBusy=false}}
window.__klipInbox=()=>{if(!exporting)checkInbox()};
async function checkInbox1(){
  if(window.__appShared){try{await window.__appShared()}catch(e){}}   // באפליקציית האנדרואיד: מה ששותף אליה נכנס לאותה תיבה
  if(!("caches" in window))return;let c,keys;try{c=await caches.open("klip-inbox");keys=await c.keys()}catch(e){return}
  if(!keys.length)return;const files=[];
  for(const k of keys){try{const r=await c.match(k);if(r){const b=await r.blob();let n="";try{n=decodeURIComponent(r.headers.get("x-name")||"")}catch(e){}
      files.push(new File([b],n||"song",{type:r.headers.get("content-type")||b.type||"",lastModified:Date.now()}))}}catch(e){}await c.delete(k)}
  try{history.replaceState(history.state,"",location.pathname)}catch(e){}
  if(!files.some(kindOf))return;
  // שיר שכבר מחכה (למשל מסטודיו חכם) + סרטונים/תמונות שמגיעים עכשיו = אותו קליפ. בכל מקרה אחר מתחילים קליפ חדש
  const waitSong=M.size&&!P.clips.length&&[...M.values()].every(m=>m.kind==="audio")&&!files.some(f=>kindOf(f)==="audio");
  if((M.size||P.clips.length)&&!waitSong)await newClip();
  const got=await addFiles(files,false);if(!got.length)return;
  if(got.some(m=>m.kind==="audio")){P.opts.fill=true;P.opts.full=true;P.opts.vmode="off";P.opts.vAsked=true;saveSoon();renderStart();
    if(!got.some(m=>m.kind!=="audio"))toast("השיר נכנס 🎵 עכשיו מוסיפים סרטון או תמונות, ולוחצים על יצירת הקליף",7000)}
  show("start")}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!exporting)checkInbox()});
if("serviceWorker" in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register("sw.js").catch(()=>{});
(async function boot(){
  try{if(!localStorage.getItem("klip.intro"))showIntro(false)}catch(e){}
  try{initGL()}catch(e){alert("שגיאה בהפעלת הגרפיקה: "+e.message)}
  renderStart();renderTools();updUndo();
  try{await db();try{PIDX=JSON.parse(await idb("kv","readonly",s=>s.get("projects"))||"[]")}catch(e){PIDX=[]}
    try{MYLIB=JSON.parse(await idb("kv","readonly",s=>s.get("mylib"))||"[]")}catch(e){MYLIB=[]}
    let cur=await idb("kv","readonly",s=>s.get("cur"));
    // מעבר מהגרסה הישנה (קליפ אחד) לריבוי קליפים
    const old=await idb("kv","readonly",s=>s.get("proj")),orph=(await filesOf(null)).filter(x=>!x[1].pid);
    if(old||orph.length){const id=uid();await idb("files","readwrite",s=>{for(const[k,v]of orph){v.pid=id;s.put(v,k)}});
      PIDX.unshift({id,name:pname(),upd:Date.now(),n:orph.length,thumb:""});await idb("kv","readwrite",s=>{if(old)s.put(old,"proj:"+id);s.delete("proj");s.put(JSON.stringify(PIDX),"projects");s.put(id,"cur")});cur=id}
    if(cur&&PIDX.find(x=>x.id===cur))await loadProject(cur);else{PID=uid();renderStart()}
  }catch(e){console.warn(e);busyOff();if(!PID)PID=uid()}
  try{await checkInbox()}catch(e){console.warn(e)}
})();
