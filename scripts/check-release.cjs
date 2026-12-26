const fs=require("node:fs");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const ts=require("typescript");
const React=require("react");
const {renderToStaticMarkup}=require("react-dom/server");
const read=p=>fs.readFileSync(p,"utf8");
function load(file,mocks={}) {
  const result=ts.transpileModule(read(file),{fileName:file,reportDiagnostics:true,compilerOptions:{
    module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,esModuleInterop:true}});
  assert.equal(result.diagnostics.length,0,file);
  const mod={};
  new Function("exports","require",result.outputText)(mod,k=>mocks[k]??require(k));
  return mod;
}

const icon=fs.readFileSync("public/brand/favicon.ico");
assert.equal(icon.readUInt16LE(2),1);
assert.equal(icon.readUInt16LE(4),6);
for(let i=0;i<6;i++){
  const offset=icon.readUInt32LE(18+i*16);
  assert.equal(icon.toString("ascii",offset+1,offset+4),"PNG");
  assert.equal(icon.readUInt32BE(offset+16),icon[6+i*16]||256);
}
const manifest=load("src/app/manifest.ts").default();
const proxy=load("src/proxy.ts",{"next/server":{},"@/lib/supabase/proxy":{}});
const intercepted=new RegExp("^"+proxy.config.matcher[0]+"$");
for(const path of ["/offline.html","/offline.js","/sw.js","/manifest.webmanifest","/api/reminders","/favicon.ico","/brand/favicon.ico","/_next/static/chunk.js"]) {
  assert.equal(intercepted.test(path),false,path);
}
for(const path of ["/hi/admin","/en/missing.html","/hi","/en","/old-link.html"])assert.ok(intercepted.test(path),path);
for(const {src,sizes} of manifest.icons){
  const png=fs.readFileSync("public"+src);
  assert.equal(png.readUInt32BE(16)+"x"+png.readUInt32BE(20),sizes);
}
for(const lang of ["hi","en"]){
  const {NotFoundContent}=load("src/components/NotFoundContent.tsx",{
    "next/navigation":{usePathname:()=>"/"+lang+"/missing"},
    "next/link":"a","next/image":({src,alt})=>React.createElement("img",{src,alt}),
    "@/lib/site":{localizedPath:(l,path="")=>"/"+l+path}
  });
  const html=renderToStaticMarkup(React.createElement(NotFoundContent));
  assert.ok(html.includes("shiv-darshan.svg"));
  assert.ok(html.includes(lang==="hi"?"यह पृष्ठ नहीं मिला":"This path"));
  for(const path of ["","/contact","/daily-darshan"]) assert.ok(html.includes('href="/'+lang+path+'"'));
}

const {calendarFile}=load("src/lib/event-calendar.ts",{"./daily":load("src/lib/daily.ts")});
const listing={title:{hi:"शिव आरती ".repeat(10)+"\nEND:VEVENT"},slug:"aarti",dateISO:"2026-12-31",location:{hi:"अहिरोरी, हरदोई"},status:"upcoming"};
const ics=calendarFile(listing,"hi","https://ashram.test");
assert.ok(ics.includes("DTEND;VALUE=DATE:20270101"));
assert.ok(ics.includes("BEGIN:VALARM"));
assert.equal(ics.split("\r\n").filter(line=>line==="END:VEVENT").length,1);
assert.ok(ics.split("\r\n").every(line=>Buffer.byteLength(line)<=75));
assert.equal(calendarFile({...listing,status:"past"},"hi","https://ashram.test"),null);

async function checkWorker(){
  const handlers={}, saved=[], opened=[];
  const shell={match:async path=>path,addAll:async requests=>saved.push(...requests.map(r=>r.url))};
  const self={location:{origin:"https://ashram.test"},clients:{claim:()=>{},openWindow:url=>opened.push(url)},
    registration:{showNotification:(_,opts)=>{self.last=opts;}},skipWaiting:()=>{},addEventListener:(k,fn)=>handlers[k]=fn};
  vm.runInNewContext(read("public/sw.js"),{self,Request:class {constructor(url){this.url=url;}},URL,Response,
    caches:{open:async()=>shell,keys:async()=>[]},fetch:async()=>{throw Error("offline");}});
  let result;
  const waitUntil=p=>{result=p;};
  handlers.install({waitUntil}); await result;
  assert.deepEqual(saved,["/offline.html","/offline.js","/brand/icon-192.png"]);
  for(const url of saved) assert.ok(fs.existsSync("public"+url));
  for(const [path,method,mode,fallback] of [
    ["/hi","GET","navigate",true],["/en/events","GET","navigate",true],
    ["/hi/admin","GET","navigate",false],["/api/seva","POST","navigate",false],
    ["/en/seva","GET","cors",false],["/en/admin/login","GET","navigate",false]
  ]) {
    result=undefined;
    handlers.fetch({request:{method,mode,url:self.location.origin+path},respondWith:waitUntil});
    assert.equal(await result,fallback?"/offline.html":undefined,path);
  }
  handlers.push({data:{json:()=>({body:"Katha",lang:"en",url:"https://example.org"})},waitUntil});
  handlers.notificationclick({notification:{...self.last,close(){}},waitUntil});
  assert.deepEqual(opened,["/en/events"]);
}

async function checkReminders(){
  const writes=[];
  const db={from:()=>db,upsert:value=>{writes.push(value);return {};},delete:()=>db,
    eq:(field,value)=>{writes.push(field);return db;}};
  const route=load("src/app/api/reminders/route.ts",{
    "next/server":{NextResponse:{json:(_,options)=>options.status}},
    "@/lib/rate-limit":{getClientIp:()=>"",createIpRateLimiter:()=>()=>false},
    "@/lib/supabase-server":{createSupabaseServiceClient:()=>db}
  });
  const origin="https://ashram.test";
  const request={method:"POST",headers:new Headers({"Content-Type":"application/json",origin}),
    nextUrl:new URL(origin),json:async()=>({lang:"hi",subscription})};
  const subscription={endpoint:"https://invalid.example.org/",keys:{auth:"A".repeat(22),p256dh:"B"+"A".repeat(86)}};
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY="test";
  assert.equal(await route.POST(request),400);
  subscription.endpoint="https://fcm.googleapis.com/fcm/send/test";
  assert.equal(await route.POST(request),200);
  assert.equal(writes[0].lang,"hi");
  request.method="DELETE";
  assert.equal(await route.DELETE(request),200);
  assert.deepEqual(writes.slice(1),["endpoint","auth"]);
  request.headers.set("origin","https://other.example.org");
  assert.equal(await route.POST(request),403);

  let handler;
  const sent=[];
  const events={select:()=>events,eq:()=>events,order:()=>events,limit:()=>({data:[{title_hi:"आरती",title_en:"Aarti"}]})};
  const service={rpc:()=>({data:[{...subscription,...subscription.keys,lang:"hi",id:"1"}]}),
    from:table=>table==="events"?events:{update:()=>({eq:()=>({})})}};
  global.Deno={serve:fn=>{handler=fn;},env:{get:()=>"test"}};
  load("supabase/functions/event-reminders/index.ts",{
    "npm:@supabase/supabase-js@2.120.0":{createClient:()=>service},
    "npm:web-push@3.6.7":{setVapidDetails:()=>{},sendNotification:async(_,payload)=>sent.push(JSON.parse(payload))}
  });
  const job={method:"POST",headers:new Headers()};
  assert.equal((await handler(job)).status,403);
  job.headers.set("x-job-secret","test");
  assert.equal((await handler(job)).status,200);
  assert.equal(sent[0].body,"आरती");
  delete global.Deno;
}
Promise.all([checkWorker(),checkReminders()]).then(()=>console.log("Brand, routes, bilingual 404, offline boundaries and mocked reminder checks passed."));
