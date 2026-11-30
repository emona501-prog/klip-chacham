/* קליפ חכם — the link between the page and the Android app (runs only inside the app) */
(function(){
  "use strict";
  var A=window.KlipApp;if(!A)return;
  window.__KLIP_APP=true;
  var M={saved:"נשמר בטלפון: ",film:"הקליפ נשמר בגלריה 🎬 ",fail:"השמירה לא הצליחה",upd:"גרסה חדשה של קליפ חכם: ",go:"עדכן עכשיו",later:"אחר כך",
    dl:"מוריד את העדכון… ",inst:"פותח את ההתקנה…",perm:"אשר \"התקנה ממקור זה\" וחזור, ואז לחץ שוב \"עדכן עכשיו\"",err:"ההורדה נכשלה. נסה שוב",
    none:"האפליקציה מעודכנת · גרסה ",off:"אין חיבור. נסה שוב כשיש אינטרנט"};

  /* a file made in the app goes to the phone in pieces, then into the gallery or to the share menu */
  function send(blob,name,mode,onP){
    var id=A.saveBegin(name,blob.type||"");if(!id)return Promise.reject(new Error("begin"));
    var CH=1536*1024,o=0;
    function next(){
      if(onP)try{onP(Math.min(1,o/Math.max(1,blob.size)))}catch(e){}
      if(o>=blob.size)return Promise.resolve(A.saveEnd(id,mode));
      var part=blob.slice(o,o+CH);o+=CH;
      return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){var s=String(r.result),i=s.indexOf(",");ok(i>=0?s.slice(i+1):"")};r.onerror=function(){no(r.error)};r.readAsDataURL(part)})
        .then(function(b64){if(b64&&!A.saveChunk(id,b64))throw new Error("write");return next()});
    }
    return next();
  }
  window.__appSave=send;
  var click0=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
    var h=this.href||"";
    if(this.hasAttribute("download")&&/^(blob:|data:)/.test(h)){
      var name=this.getAttribute("download")||"file";
      fetch(h).then(function(r){return r.blob()}).then(function(b){var film=/^video\//.test(b.type)||/\.mp4$/i.test(name);
          return send(film&&!b.type?b.slice(0,b.size,"video/mp4"):b,name,"save").then(function(n){A.toast(n?(film?M.film:M.saved)+n:M.fail)})})
        .catch(function(){A.toast(M.fail)});
      return;
    }
    return click0.call(this);
  };
  try{
    Object.defineProperty(navigator,"canShare",{configurable:true,value:function(d){return !!(d&&d.files&&d.files.length)}});
    Object.defineProperty(navigator,"share",{configurable:true,value:function(d){
      var f=d&&d.files&&d.files[0];if(!f)return Promise.reject(new DOMException("nothing to share","NotAllowedError"));
      return send(f,f.name||"file","share").then(function(n){if(!n)throw new DOMException("share failed","AbortError")})}});
  }catch(e){}

  /* keep the screen on (and the work alive in the background) while a clip is being made */
  var locks=0;
  try{Object.defineProperty(navigator,"wakeLock",{configurable:true,value:{request:function(){
    locks++;A.keepAwake(true);
    var L={released:false,type:"screen",onrelease:null,addEventListener:function(){},removeEventListener:function(){},
      release:function(){if(!L.released){L.released=true;locks=Math.max(0,locks-1);if(!locks)A.keepAwake(false)}return Promise.resolve()}};
    return Promise.resolve(L)}}})}catch(e){}

  /* files shared into the app (a song from סטודיו חכם, films and photos from the gallery) wait in the same inbox the site uses */
  window.__appShared=function(){
    var L=[];try{L=JSON.parse(A.takeShared()||"[]")}catch(e){}
    if(!L.length)return Promise.resolve(0);
    return caches.open("klip-inbox").then(function(c){
      return L.reduce(function(p,f,i){return p.then(function(){
        return fetch(f.url).then(function(r){return r.blob()}).then(function(b){
          return c.put("/__in/"+Date.now()+"_"+i,new Response(b,{headers:{"content-type":f.type||b.type||"application/octet-stream","x-name":encodeURIComponent(f.name)}}))})})},Promise.resolve())
    }).then(function(){return L.length});
  };
  window.__appOnShare=function(){if(window.__klipInbox)window.__klipInbox()};

  /* the phone's back button: one step back inside the app */
  window.__appBack=function(){
    var b=document.getElementById("busy");if(b&&!b.hidden)return true;
    var i=document.getElementById("intro");if(i&&!i.hidden){var s=document.getElementById("introSkip");if(s)s.click();return true}
    try{return !!(window.__klipBack&&window.__klipBack())}catch(e){return false}
  };

  /* updates: the newest version from the app's download page on GitHub */
  var REPO="emona501-prog/klip-chacham";
  function newer(a,b){a=String(a).split(".").map(Number);b=String(b).split(".").map(Number);
    for(var i=0;i<Math.max(a.length,b.length);i++){var x=a[i]||0,y=b[i]||0;if(x!==y)return x>y}return false}
  function banner(ver,url){
    if(document.getElementById("appUpd"))return;
    var d=document.createElement("div");d.id="appUpd";d.dir="rtl";
    d.style.cssText="position:fixed;left:10px;right:10px;top:10px;z-index:99999;background:linear-gradient(135deg,#8b5cf6,#ec4899);color:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 8px 30px rgba(0,0,0,.5);font:600 15px/1.4 Assistant,Arial,sans-serif";
    var t=document.createElement("div");t.textContent=M.upd+ver;d.appendChild(t);
    var row=document.createElement("div");row.style.cssText="display:flex;gap:8px;margin-top:10px";
    function btn(txt,bg,fn){var b=document.createElement("button");b.type="button";b.textContent=txt;b.style.cssText="flex:1;border:0;border-radius:10px;padding:10px;font:700 15px Assistant,Arial,sans-serif;background:"+bg+";color:"+(bg==="#fff"?"#6d28d9":"#fff");b.onclick=fn;row.appendChild(b);return b}
    var go=btn(M.go,"#fff",function(){go.disabled=true;t.textContent=M.dl+"0%";A.updateDownload(url)});
    btn(M.later,"rgba(255,255,255,.2)",function(){d.remove()});
    d.appendChild(row);document.body.appendChild(d);
    window.__appUpd=function(p){
      if(p==="done"){t.textContent=M.inst;go.disabled=false}
      else if(p==="perm"){t.textContent=M.perm;go.disabled=false}
      else if(p==="err"){t.textContent=M.err;go.disabled=false}
      else t.textContent=M.dl+(p>=0?p+"%":"");
    };
  }
  /* manual=true: the person asked, so always look now and always answer */
  function check(manual,say){
    var last=0;try{last=+localStorage.getItem("klip.updCheck")||0}catch(e){}
    if(!manual&&Date.now()-last<30*60e3)return;
    var b=document.getElementById("busy");if(!manual&&b&&!b.hidden)return;
    fetch("https://api.github.com/repos/"+REPO+"/releases/latest",{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("http");return r.json()}).then(function(j){
      try{localStorage.setItem("klip.updCheck",String(Date.now()))}catch(e){}
      var v=String(j.tag_name||"").replace(/^v/,""),a=(j.assets||[]).filter(function(x){return /\.apk$/i.test(x.name)})[0];
      if(v&&a&&newer(v,A.version())){var old=document.getElementById("appUpd");if(old&&manual)old.remove();banner(v,a.browser_download_url);say&&say(M.upd+v)}
      else say&&say(M.none+A.version());
    }).catch(function(){say&&say(M.off)});
  }
  window.__appCheckUpdate=function(say){check(true,say)};
  function start(){setTimeout(check,3000)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
  document.addEventListener("visibilitychange",function(){if(!document.hidden)check()});
})();
