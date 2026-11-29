/* קליפ חכם: קבלת קבצים ששותפו אל האפליקציה (שיר מסטודיו חכם, סרטונים ותמונות מהגלריה). שום דבר אחר לא עובר כאן. */
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="POST"||!u.pathname.endsWith("/share"))return;
  e.respondWith((async()=>{
    try{const fd=await e.request.formData(),c=await caches.open("klip-inbox");let i=0;
      for(const f of fd.getAll("files")){if(!f||!f.size)continue;
        await c.put("/__in/"+Date.now()+"_"+(i++),new Response(f,{headers:{"content-type":f.type||"application/octet-stream","x-name":encodeURIComponent(f.name||"")}}))}
    }catch(err){}
    return Response.redirect("./?inbox=1",303)})());
});
