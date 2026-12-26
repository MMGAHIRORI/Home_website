// Run with node scripts/check-visitor-upgrade.cjs after installing dependencies.
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

function load(file, mocks = {}) {
  const source = fs.readFileSync(file, "utf8");
  const code = ts.transpileModule(source, { fileName: file, compilerOptions: {
    module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  }}).outputText;
  const out = {};
  new Function("require", "exports", code)(key => mocks[key] ?? require(key), out);
  return out;
}

const { scheduleEvents, validatedPin, profileLink } = load("src/lib/visitor.ts");
const events = [null, "2026-12-27", "2026-12-26"].map(dateISO => ({dateISO, status: "upcoming"}));
assert.equal(scheduleEvents(events, new Date("2026-12-26T18:29:59Z"))[0].dateISO, "2026-12-26");
const nextDay = scheduleEvents(events, new Date("2026-12-26T18:30:00Z"));
assert.deepEqual(nextDay.map(e => e.status), ["upcoming", "upcoming", "past"]);
assert.equal(nextDay[1].dateISO, null);
assert.equal(validatedPin("12.3, 45.6"), "12.3,45.6");
assert.equal(validatedPin("91, 30"), undefined);
assert.equal(profileLink("youtube", "https://youtube.com.example.org/name"), "");
assert.equal(profileLink("instagram", "https://www.instagram.com/ashram/"), "https://www.instagram.com/ashram/");

const { DonationHub } = load("src/components/donate/DonationHub.tsx");
for (const lang of ["hi", "en"]) {
  const html = renderToStaticMarkup(React.createElement(DonationHub, {lang}));
  assert.match(html, /<svg[^>]*[\s\S]*UPI [^<]+1,100/);
  assert.match(html, /UTR/);
  assert.doesNotMatch(html, /qrserver|donation-receipt|RESEND_API_KEY/);
}

async function checkApi() {
  process.env.SUPABASE_URL = "https://example.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-only";
  let row, error = null;
  const db = {
    from: () => db, select: () => db,
    insert: data => { if (!error) row = data; return {error}; },
    eq: (key, value) => { assert.equal(row[key], value); return db; },
    maybeSingle: () => ({data: row, error}),
  };
  const { POST } = load("src/app/api/donate-inquiry/route.ts", {
    "@supabase/supabase-js": {createClient: () => db},
    "@/lib/content-fetch": {}, "@/lib/email-templates": {},
    "@/lib/rate-limit": {getClientIp: () => "test", createIpRateLimiter: () => () => false},
    "@/lib/resend": {getResendConfig: () => ({}), createResendClient: () => null},
  });
  const body = {email:"Donor@example.org", utr:"abc123456789", name:"Test", phone:"",
    purpose:"Seva", amount:501, paymentMethod:"upi", lang:"en", receiptNumber:"untrusted"};
  const call = (checking = false, input = body) => POST({
    nextUrl: new URL("https://example.invalid/?status=" + Number(checking)), json: async () => input,
  });
  assert.equal((await call(false, {...body, amount: 0.5})).status, 400);
  assert.equal((await call(false, {...body, utr: ""})).status, 400);
  error = { code:"failure" };
  assert.equal((await call()).status, 503);
  error = null;
  assert.deepEqual(await (await call()).json(), {ok:true, stored:true, status:"pending"});
  assert.equal(row.receipt_number, undefined);
  assert.equal(row.utr, "ABC123456789");
  assert.equal(row.email, "donor@example.org");
  assert.deepEqual(await (await call(true)).json(), {ok:true, status:"pending"});
  row.status = "rejected";
  assert.equal((await (await call(true)).json()).status, "review");
  row.status = "verified";
  assert.equal((await (await call(true)).json()).receipt, undefined);
  Object.assign(row, {receipt_number:"MMG-TEST", verified_at:new Date().toISOString()});
  assert.equal((await (await call(true)).json()).receipt.receiptNumber, "MMG-TEST");
  error = {code:"23505"};
  assert.equal((await call()).status, 409);
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  assert.equal((await call()).status, 503);
}
checkApi().then(() => console.log("Visitor, bilingual QR rendering and mocked donation checks passed."));

const { settings } = load("src/lib/site.ts");
const { homePage } = load("src/content/pages.ts");
const siteMocks = {
  "next/link": "a",
  "next/image": ({src, alt}) => React.createElement("img", {src,alt}),
  "@/lib/site": load("src/lib/site.ts"),
  "@/lib/utils": load("src/lib/utils.ts"),
  "@/lib/ui": load("src/lib/ui.ts"),
};
const { AshramHero } = load("src/components/AshramHero.tsx", siteMocks);
const { VisitHours } = load("src/components/VisitHours.tsx", siteMocks);
const { Logo } = load("src/components/Logo.tsx", siteMocks);
for (const lang of ["hi","en"]) {
  const { Header } = load("src/components/Header.tsx", {
    ...siteMocks, "./Logo": {Logo}, "next/navigation": {usePathname: () => "/" + lang},
  });
  const render = (component, props) => renderToStaticMarkup(React.createElement(component, {lang, ...props}));
  const header = render(Header, {siteSettings: settings});
  const dock = header.match(/<nav class="mobile-dock".*?<\/nav>/s)?.[0];
  assert.ok(dock);
  for (const target of ["", "/daily-darshan", "#live-katha", "/donate"]) {
    assert.ok(dock.includes('href="/' + lang + target + '"'));
  }
  assert.match(dock, /aria-controls="mobile-navigation"/);
  const home = {...homePage, primaryCtaHref:"/services/darshan", heroImage:"/images/baba-bhuthnath.webp"};
  const hero = render(AshramHero, {home, live:false});
  assert.match(hero, /<h1 id="ashram-name">/);
  assert.doesNotMatch(hero, /programme-note/);
  const event = {dateISO:"2027-01-01", slug:"example", title:{hi:"Test",en:"Test"}};
  assert.ok(render(AshramHero, {home,event}).includes("/" + lang + "/events/example"));
  assert.match(render(AshramHero, {home,event,live:true}), /href="#live-katha"/);
  assert.match(render(VisitHours, {settings}), /href="tel:/);
  assert.match(render(VisitHours, {settings:{...settings,mapPin:"10,20"}}), /destination=10%2C20/);
}
console.log("Bilingual hero, announcement, navigation and visit link checks passed.");

// Daily Darshan and scheduling. A fixed sky position isolates Panchang arithmetic
// from the ephemeris so an incorrect boundary cannot hide behind a live result.
const daily = load("src/lib/daily.ts");
const today = "2026-12-26";
assert.equal(daily.indiaDay(new Date("2026-12-25T18:30:00Z")), today);
assert.equal(daily.validDay("2026-02-29"), false);
assert.equal(daily.validDay("2028-02-29"), true);
assert.equal(daily.shiftDay(today,6),"2027-01-01");
const weekly = {weekday:"6",day:null,morning:"06:30",evening:"18:00",note_hi:"",note_en:"",cancelled:false};
const override = {...weekly,weekday:"date",day:today,morning:"",evening:"19:00"};
const cancelled = {...override,cancelled:true,evening:""};
assert.equal(daily.scheduleFor(today,[weekly]).hours.en, "06:30 · 18:00");
assert.equal(daily.scheduleFor(today,[weekly,override]).hours.en, "19:00");
assert.equal(daily.scheduleFor(today,[weekly,cancelled]).hours.en, "No aarti");
assert.equal(daily.scheduleFor("2026-12-27",[weekly]).hours,undefined);
const sky = {
  Observer: class {}, Body:{Sun:"Sun"},
  SearchRiseSet: (_body,_observer,direction) => ({date:new Date(today+(direction===1?"T07:00":"T17:20")+":00+05:30")}),
  EclipticGeoMoon: () => ({lon:128}), MoonPhase: () => 209, SearchMoonPhase: () => null,
};
const mockSky = {"astronomy-engine": sky,"./daily": daily};
const calendar = load("src/lib/panchang.ts",mockSky);
assert.equal(calendar.lunarParts("en", 180, 100).paksha,"Krishna Paksha");
assert.equal(calendar.lunarParts("en", 359.5, 120).tithi,"Amavasya");
assert.equal(calendar.lunarParts("en", 168, 120).tithi,"Purnima");
assert.equal(calendar.lunarParts("en", 360, 0).tithi,"Pratipada");
assert.equal(calendar.lunarParts("hi", 209, 104).nakshatra,"पुष्य");
assert.equal(calendar.panchang(today,"en").sunrise,"07:00");
for (let i=0;i<360;i++) {
  for (const lang of ["hi","en"]) {
    assert.ok(Object.values(calendar.lunarParts(lang,i,i)).every(Boolean));
  }
}
if (process.argv.includes("--ephemeris")) {
  const real = load("src/lib/panchang.ts",{"./daily":daily});
  const day = real.panchang(today,"en");
  assert.equal(day?.tithi,"Tritiya");
  assert.equal(day?.paksha,"Krishna Paksha");
  assert.equal(day?.nakshatra,"Pushya");
  assert.ok(day.sunrise >= "06:45" && day.sunrise <= "07:15");
  assert.ok(day.sunset >= "17:10" && day.sunset <= "17:35");
  console.log("Ahirori ephemeris comparison passed.");
}
async function checkDarshan() {
  const photo = {day:"2026-12-25",session:"evening",src:"/images/baba-bhuthnath.webp",caption_en:"Example",caption_hi:""};
  const mods = {...siteMocks, "@/lib/daily":daily, "@/lib/panchang":calendar,
    "@/lib/content-fetch":{getSchedule: async()=>[weekly,override],getDarshan:async()=>[photo]}};
  const {DailyGuide} = load("src/components/DailyGuide.tsx", mods);
  const {DarshanPhoto} = load("src/components/DarshanPhoto.tsx", mods);
  for(const lang of ["hi","en"]){
    const props={lang,settings,today};
    const home = renderToStaticMarkup(await DailyGuide(props));
    assert.ok(home.includes('href="/'+lang+'/daily-darshan"'));
    assert.ok(home.includes(lang==="hi"?"नवीनतम दर्शन":"Latest darshan"));
    assert.ok(home.includes("07:00"));
    const week = renderToStaticMarkup(await DailyGuide({...props,full:true}));
    assert.ok(week.includes("19:00") && !week.includes("06:30"));
    const image = renderToStaticMarkup(React.createElement(DarshanPhoto,{photo,lang}));
    assert.ok(image.includes("https://wa.me/") && image.includes("2026-12-25%23evening"));
  }
  console.log("Daily Darshan, date overrides and fixed-position Panchang checks passed.");
}
checkDarshan();

const { collections } = load("src/lib/admin/config.ts");
const { createLocalAdapter } = load("src/lib/admin/local-adapter.ts");
async function checkAdmin() {
  const adapter = createLocalAdapter({daily_darshan:[],aarti_schedule:[]});
  for(const [key,data] of [["daily_darshan",{day:today,session:"morning"}],["aarti_schedule",override]]) {
    const collection = collections.find(c => c.key === key);
    assert.ok(collection?.ownership);
    const row = await adapter.save(collection,data);
    await assert.rejects(adapter.save(collection,data),/already exists/);
    await adapter.save(collection,{...row,published:true});
    assert.equal((await adapter.list(collection))[0].published,true);
    await adapter.remove(collection,row);
    assert.equal((await adapter.list(collection)).length,0);
  }
  console.log("Admin creation, duplicate, update and removal checks passed locally.");
}
checkAdmin();

const live = load("src/lib/live-stream.ts");
const feeds = load("src/lib/broadcasts.ts", {"./live-stream":live});
const start = "2027-03-01T01:30:00Z";
const base = {id:"test", platform:"youtube", streamId:"abc12345678",
  streamUrl:"https://www.youtube.com/watch?v=abc12345678", scheduledAt:start, status:"scheduled",
  title:{hi:"कथा",en:"Katha"},speaker:{hi:"",en:""},recordingUrl:""};
assert.deepEqual(live.countdown(start,Date.parse(start)-90061000),{days:1,clock:"01:01:01"});
assert.equal(live.countdown(start,Date.parse(start)),null);
assert.equal(feeds.programmeFeed([base],Date.parse(start)).live,null);
assert.equal(feeds.programmeFeed([base],Date.parse(start)+86400000).upcoming.length,0);
const activeVideo = {id:base.streamId,liveStreamingDetails:{actualStartTime:start}};
assert.equal(feeds.withVideoStatus(base,activeVideo).status,"live");
const ended = feeds.withVideoStatus(base,{...activeVideo,liveStreamingDetails:{actualStartTime:start,actualEndTime:start}});
assert.equal(ended.status,"ended");
assert.equal(feeds.programmeFeed(Array(9).fill(ended)).previous.length,9);
const {ProgrammeCalendar,monthCells} = load("src/components/ProgrammeCalendar.tsx",{...siteMocks,"@/lib/daily":daily});
assert.equal(monthCells("2028-02").filter(Boolean).length,29);
assert.equal(monthCells("2026-02").filter(Boolean).length,28);
const {EventRegistration} = load("src/components/EventRegistration.tsx",siteMocks);
const {RecordingArchive} = load("src/components/BroadcastTools.tsx",{...siteMocks,
  "next/navigation":{}, "@/lib/live-stream":live, "./LivePlayer":load("src/components/LivePlayer.tsx",siteMocks)});
for(const lang of ["hi","en"]){
  const item = {day:today,title:"Festival",slug:"festival",open:true,upcoming:true};
  const html = renderToStaticMarkup(React.createElement(ProgrammeCalendar,{lang,today,entries:[item,{...item,slug:"second"}]}));
  assert.ok(html.includes("/events/festival") && html.includes("/events/second"));
  assert.match(renderToStaticMarkup(React.createElement(EventRegistration,{lang,day:today,slug:"festival"})),/name="consent"/);
  assert.match(renderToStaticMarkup(React.createElement(RecordingArchive,{lang,entries:[ended]})),/abc12345678/);
}

async function checkBroadcasts(){
  const originalFetch = global.fetch, originalKey = process.env.YOUTUBE_API_KEY;
  try {
    process.env.YOUTUBE_API_KEY = "test";
    global.fetch = async () => ({ok:true,json:async()=>({items:[activeVideo]})});
    assert.equal((await feeds.refreshVideos([base]))[0].status,"live");
    global.fetch = async () => ({ok:true,json:async()=>({items:[]})});
    assert.equal((await feeds.refreshVideos([base])).length,0);
    global.fetch = async () => {throw Error("offline")};
    assert.equal((await feeds.refreshVideos([base]))[0].status,"scheduled");
  } finally {
    global.fetch = originalFetch;
    if(originalKey===undefined)delete process.env.YOUTUBE_API_KEY;
    else process.env.YOUTUBE_API_KEY=originalKey;
  }
  console.log("Broadcast status, countdown, archive and calendar checks passed.");
}

async function checkRegistration(){
  let saved, error=null, available=true;
  const filters = {};
  const db = {from:()=>db,select:()=>db,eq:(field,value)=>{filters[field]=value;return db;},
    maybeSingle:()=>({data:available?{id:"event"}:null}),insert:row=>{saved=row;return {error}}};
  const {POST}=load("src/app/api/register-event/route.ts",{
    "@/lib/daily":{...daily,indiaDay:()=>today},
    "@/lib/supabase-server":{createSupabaseServiceClient:()=>db},
    "@/lib/rate-limit":{createIpRateLimiter:()=>()=>false,getClientIp:()=>"test"},
  });
  const input={slug:"festival",day:today,name:"Test",phone:"+91 9000000000",guests:2,lang:"hi",consent:true,website:""};
  const call=(patch={})=>POST({json:async()=>({...input,...patch})});
  for(const patch of [{consent:false},{phone:"bad"},{guests:0},{guests:11},{day:"2026-02-30"},{website:"bot"}]){
    assert.equal((await call(patch)).status,400);
  }
  assert.equal((await call({day:"2026-12-24"})).status,409);
  available=false;
  assert.equal((await call()).status,409);
  assert.equal(saved,undefined);
  available=true;
  assert.equal((await call({status:"confirmed"})).status,200);
  assert.equal(saved.status,undefined);
  assert.equal(saved.phone,"9000000000");
  assert.deepEqual(filters,{slug:"festival",date_iso:today,status:"upcoming",published:true,registration_open:true});
  error={code:"23505"};
  assert.equal((await call()).status,200);
  error={code:"P0001"};
  assert.equal((await call()).status,409);
  error={code:"database_error"};
  assert.equal((await call()).status,503);
  console.log("Registration validation, availability, duplicate and failed write checks passed.");
}
checkBroadcasts();
checkRegistration();

// Seva requests, private reference lookup and admin scheduling
const seva = load("src/lib/seva.ts");
const {SevaDesk} = load("src/components/SevaDesk.tsx",{
  ...siteMocks, "@/lib/daily":daily,"@/lib/seva":seva,
});
for (const lang of ["hi","en"]) {
  for (const initial of ["puja","rudrabhishek","bhandara","volunteer","status","jaap","events"]) {
    const view = renderToStaticMarkup(React.createElement(SevaDesk,{lang,initial,today}));
    assert.ok(view.includes('name="phone"'));
    assert.equal(view.includes('name="sankalp"'),["puja","rudrabhishek","jaap"].includes(initial));
    assert.equal(view.includes('name="consent"'),initial!=="status");
    assert.ok(view.includes("/" + lang + "/privacy"));
  }
}
assert.equal(seva.sevaSelection("events").category,"volunteer");
assert.equal(seva.sevaSelection("__proto__").category,"puja");
const sevaConfig = collections.find(c=>c.key==="seva_requests");
assert.deepEqual(sevaConfig.fields.filter(f=>!f.readOnly).map(f=>f.name),["status","scheduled_at","visitor_note"]);
assert.ok(!sevaConfig.supportsCreate && !sevaConfig.supportsDelete);

async function checkSevaApi(){
  const reference = "d23ee298-1314-4f1f-929f-1212ca5757e1";
  const input={token:"339dd1b5-f14f-4d05-9841-03f7140a5610",name:"Test",phone:"+91 9000000000",lang:"hi",
    category:"rudrabhishek",interest:"rudrabhishek",day:today,period:"morning",sankalpName:"Test",gotra:"Private",
    sankalp:"Private intention",details:"Example",consent:true,website:""};
  let saved, error, missing=false;
  const filters = {};
  const db = {
    from:(table)=>{assert.equal(table,"seva_requests");for(const field of Object.keys(filters))delete filters[field];return db;},
    insert:payload=>{if(!error) saved={...payload,id:reference,status:"pending"};return db;},
    select:()=>db,eq:(key,value)=>{filters[key]=value;return db;},
    single:()=>({data:error?null:saved,error}),
    maybeSingle:()=>({data:Object.entries(filters).every(([key,value])=>saved[key]===value)?saved:null}),
  };
  const {POST}=load("src/app/api/seva/route.ts",{
    "@/lib/daily":{...daily,indiaDay:()=>today},"@/lib/seva":seva,
    "@/lib/supabase-server":{createSupabaseServiceClient:()=>missing?null:db},
    "@/lib/rate-limit":{createIpRateLimiter:()=>()=>false,getClientIp:()=>"test"},
  });
  const call = (body,check=false)=>POST({nextUrl:new URL("https://example.invalid/?status="+Number(check)),json:async()=>body});
  for(const values of [{day:"2026-02-30"},{phone:"invalid"},{consent:false},{website:"bot"},{category:"volunteer"},{interest:"toString"},{sankalp:"x".repeat(401)}])
    assert.equal((await call({...input,...values})).status,400);
  assert.equal((await call({...input,day:"2026-12-25"})).status,422);
  assert.equal(saved,undefined);
  const response = await call({...input,status:"scheduled",visitor_note:"untrusted"});
  assert.equal(response.status,201);
  assert.deepEqual(await response.json(),{ok:true,reference});
  assert.equal(saved.status,"pending");
  assert.equal(saved.visitor_note,undefined);
  assert.equal(saved.gotra,"Private");
  assert.equal(saved.phone,"9000000000");
  error={code:"23505"};
  assert.equal((await call(input)).status,200);
  assert.equal((await call({...input,name:"Different"})).status,409);
  error=null;
  const lookup={phone:input.phone,reference};
  assert.equal((await call({...lookup,phone:"9000000001"},true)).status,404);
  saved.status="scheduled"; saved.scheduled_at="2026-12-27T08:00:00Z";saved.visitor_note="Confirmed";
  const status=await call(lookup,true);
  assert.match(status.headers.get("cache-control"),/no-store/);
  assert.deepEqual(await status.json(),{ok:true,status:"scheduled",category:"rudrabhishek",scheduledAt:saved.scheduled_at,note:"Confirmed"});
  for(const [category,interest] of [["volunteer","distribution"],["bhandara","meals"]]){
    assert.equal((await call({...input,category,interest})).status,201);
    assert.equal(saved.sankalp,null);
    assert.equal(saved.gotra,null);
    assert.equal(saved.sankalp_name,null);
  }
  error={code:"failure"};
  assert.equal((await call(input)).status,503);
  missing=true;
  assert.equal((await call(input)).status,503);
  console.log("Puja, Bhandara, volunteer, privacy and retry checks passed.");
}
checkSevaApi();

async function checkSevaReview() {
  const {createSupabaseAdapter} = load("src/lib/admin/supabase-adapter.ts",{
    "./operations":load("src/lib/admin/operations.ts"),
    "../visitor":load("src/lib/visitor.ts"), "@/lib/live-stream":live,
  });
  const row = {id:"req",updated_at:"2026-12-26T01:00:00Z",status:"scheduled",scheduled_at:"2026-12-27T05:00:00Z",visitor_note:"See you then",phone:"ignored"};
  let patch, changed=false;
  const db = {
    from:()=>db,update:obj=>{patch=obj;return db;},select:()=>db,
    eq:(key,value)=>{assert.equal(value,row[key]);return db;},
    maybeSingle:()=>({data:changed?null:row}),
  };
  const admin = createSupabaseAdapter(db,{role:"admin",userId:"manage"});
  const editor = createSupabaseAdapter(db,{role:"editor",userId:"edit"});
  assert.equal(editor.operations,undefined);
  assert.equal(admin.operations,db);
  await assert.rejects(editor.save(sevaConfig,row),/administrator/);
  await admin.save(sevaConfig,row);
  assert.deepEqual(patch,{status:"scheduled",scheduled_at:"2026-12-27T05:00:00.000Z",visitor_note:"See you then"});
  changed=true;
  await assert.rejects(admin.save(sevaConfig,row),/request changed/);
  console.log("Seva admin permissions, editable fields and concurrent review checks passed with a mock database.");
}
checkSevaReview();

async function checkOperations() {
  const xlsx=require("xlsx");
  let workbook;
  const reports=load("src/lib/admin/reports.ts",{"../daily":daily,xlsx:{...xlsx,writeFile:book=>{
    workbook=xlsx.read(xlsx.write(book,{type:"buffer",bookType:"xlsx"}));
  }}});
  const p={status:"verified",amount:500,utr:"000000001234",payment_method:"upi",receipt_number:"MMG-1",verified_at:"2026-12-31T18:30:00Z"};
  const claims=[p,{...p,utr:"BANK1234",payment_method:"bank",verified_at:"2026-12-31T18:29:59Z",receipt_number:"MMG-2"},
    {...p,status:"new",utr:"WAIT1234",verified_at:null,receipt_number:null}];
  const r=reports.report(claims,"2027-01");
  assert.equal(r.pending,1);
  assert.equal(r.total,500);
  assert.deepEqual(reports.report(claims,"2026").monthly,[["2026-12",1,0,500,500]]);
  assert.throws(()=>reports.report([p,p],"2027"),/Duplicate/);
  assert.throws(()=>reports.report([{...p,amount:null}],"2027"),/Incomplete/);
  const compare=s=>reports.compareStatement(s,claims,r.rows);
  assert.throws(()=>compare("BANK1234,500\nbank1234,500"),/Duplicate/);
  assert.throws(()=>compare("BANK1234,1,200"),/Check/);
  assert.deepEqual(compare("BANK1234,499.50").map(row=>row[3]),["Amount mismatch","Missing from statement"]);
  const matches=compare("UTR,Amount\n000000001234\t500.00\nwait1234,500\nBANK1234,500\nOTHER123,100");
  assert.deepEqual(matches.map(row=>row[3]),["Matched","Unverified · new","Verified outside period","No claim"]);
  await reports.exportReport("2027-01",r,matches);
  assert.equal(workbook.Sheets.Receipts.C2.v,p.utr);
  assert.equal(workbook.Sheets.Receipts.E2.v,500);
  assert.equal(workbook.Sheets.Comparison.D2.v,"Matched");
  const ops=load("src/lib/admin/operations.ts");
  const db={from:()=>db,select:()=>db,order:()=>db,range:start=>({count:3,data:[{id:String(start)}]})};
  assert.equal((await ops.allRows(db,"test","id")).length,3);
  db.range=()=>({count:2,data:[]});
  await assert.rejects(ops.allRows(db,"test","id"),/incomplete/);
  const Desk=load("src/components/admin/OperationsDesk.tsx",{"@/lib/daily":daily,"@/lib/admin/reports":reports,"@/lib/admin/operations":ops,"./operations.css":{}}).default;
  assert.match(renderToStaticMarkup(React.createElement(Desk,{db})),/Loading records/);
  console.log("Operations reports, reconciliation, Excel round trip, pagination and initial dashboard render passed.");
}
checkOperations();
