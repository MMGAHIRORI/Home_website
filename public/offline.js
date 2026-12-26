const lang = location.pathname.startsWith("/en") ? "en":"hi";
const hi = lang === "hi";
document.documentElement.lang = lang;
document.querySelector("button").onclick = () => location.reload();
document.querySelector("h1").textContent = hi ? "महर्षि मंगल गिरि आश्रम":"Maharshi Mangal Giri Ashram";
document.getElementById("note").textContent = hi ?
 "आप ऑफलाइन हैं। सहेजी गई जानकारी बदल सकती है। यात्रा से पहले पुष्टि करें।" :
 "You’re offline. Saved details may have changed. Confirm before travelling.";
function show(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  document.querySelector("main").append(node);
}
for(const key of ["visit","events"]) {
  try {
    const raw = localStorage.getItem("mmg:"+key+":"+lang);
    if(!raw) continue;
    const info = JSON.parse(raw);
    if (!info.lines.length) continue;
    show("h2", key==="visit" ? (hi?"दर्शन और संपर्क":"Visit and contact") : (hi?"कार्यक्रम":"Events"));
    show("p",info.lines.join("\n"));
    show("small",(hi?"सहेजा गया · ":"Saved · ")+new Date(info.saved).toLocaleString(hi?"hi-IN":"en-IN"));
  } catch {}
}
if (!document.querySelector("main").children.length) show("p",hi?"अहिरोरी, हरदोई, उत्तर प्रदेश":"Ahirori, Hardoi, Uttar Pradesh");
