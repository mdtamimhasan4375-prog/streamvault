const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem("sv_"+k))??d}catch(e){return d}},set(k,v){localStorage.setItem("sv_"+k,JSON.stringify(v))}};
const money=n=>"৳"+Math.round(n).toLocaleString("en-IN");
function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return"h"+h.toString(16)}
const byId=id=>TITLES.find(t=>t.id===id);
const planById=id=>PLANS.find(p=>p.id===id);
let mylist=store.get("mylist",[]),downloads=store.get("downloads",[]),ratings=store.get("ratings",{}),progress=store.get("progress",{});
function toast(msg,ok=true){let t=$("#toast");if(!t){t=document.createElement("div");t.id="toast";document.body.appendChild(t)}t.textContent=msg;t.className="show "+(ok?"ok":"err");clearTimeout(t._h);t._h=setTimeout(()=>t.className="",3600)}
function currentUser(){return store.get("session",null)}
function subscription(){return store.get("subscription",null)}
function profiles(){return store.get("profiles",[])}
function activeProfile(){const ps=profiles(),id=store.get("activeProfile",null);return ps.find(p=>p.id===id)||ps[0]||null}
function requireAuth(next){if(!currentUser()){toast("Sign in to start watching",false);setTimeout(()=>location.href="login.html?next="+encodeURIComponent(next||location.pathname.split("/").pop()+location.search),800);return false}return true}
function toggleList(id,btn){if(!requireAuth())return;if(mylist.includes(id)){mylist=mylist.filter(x=>x!==id);toast("Removed from My List")}else{mylist.push(id);toast(byId(id).title+" added to My List")}store.set("mylist",mylist);$$("[data-list-btn]").forEach(b=>{const on=mylist.includes(b.dataset.listBtn);b.classList.toggle("on",on);b.textContent=on?"✓ My List":"+ My List"});if(window.onListChange)onListChange()}
function toggleDownload(id,btn){if(!requireAuth())return;if(!subscription()){toast("Downloads are included with every plan — pick yours to continue",false);setTimeout(()=>location.href="plans.html",900);return}
 if(downloads.includes(id)){downloads=downloads.filter(x=>x!==id);toast("Download removed from this device")}else{downloads.push(id);toast("Downloading "+byId(id).title+" in "+byId(id).quality+"… saved to your downloads")}store.set("downloads",downloads);$$("[data-dl-btn]").forEach(b=>{const on=downloads.includes(b.dataset.dlBtn);b.classList.toggle("on",on);b.textContent=on?"✓ Downloaded":"⬇ Download"});if(window.onListChange)onListChange()}
function cardHTML(t){const p=progress[t.id];return`<article class="tcard">
<a class="thumb" href="title.html?id=${t.id}" style="display:block"><img src="images/${t.img}" alt="${t.title}" loading="lazy"><span class="playdot"><span>▶</span></span></a>
<div class="body"><h3><a href="title.html?id=${t.id}">${t.title}</a></h3>
<div class="m"><span class="match" style="color:var(--green);font-weight:800">${t.match}% Match</span><span class="star">★ ${t.rating}</span><span>${t.year}</span><span class="age" style="border-color:var(--line)">${t.age}</span><span>${t.dur}</span></div>
<div class="m" style="margin-top:3px">${t.genre} · ${t.type} · ${t.quality}</div>
${p?`<div class="progress"><i style="width:${p.pct}%"></i></div><div class="left-note">${p.ep?("S1:E"+p.ep+" · "):""}${p.left} left</div>`:""}
<div class="card-actions"><button class="mini-btn" onclick="playTitle('${t.id}')">▶ Play</button>
<button class="mini-btn ${mylist.includes(t.id)?"on":""}" data-list-btn="${t.id}" onclick="toggleList('${t.id}',this)">${mylist.includes(t.id)?"✓ My List":"+ My List"}</button></div>
</div></article>`}
function playTitle(id,ep){if(!requireAuth("watch.html?id="+id+(ep?"&ep="+ep:"")))return;location.href="watch.html?id="+id+(ep?"&ep="+ep:"")}
function railHTML(el,list){if(el)el.innerHTML=list.map(cardHTML).join("")}
function validEmail(e){return/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)}
function fieldError(id,msg){const f=$("#f-"+id);if(!f)return;f.classList.toggle("invalid",!!msg);const e=f.querySelector(".err");if(e)e.textContent=msg||""}
function initChrome(){
 const th=store.get("theme","dark");document.documentElement.dataset.theme=th;
 const tb=$("#theme-btn");if(tb){tb.textContent=th==="dark"?"☀":"☾";tb.onclick=()=>{const n=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=n;store.set("theme",n);tb.textContent=n==="dark"?"☀":"☾"}}
 const u=currentUser(),al=$("#account-link");
 if(al){if(u){const p=activeProfile();al.textContent=p?("👤 "+p.name):("Hi, "+u.name.split(" ")[0]);al.href="dashboard.html"}else{al.textContent="Sign in";al.href="login.html"}}
 const mb=$("#menu-btn");if(mb)mb.onclick=()=>$("#main-nav").classList.toggle("open");
 const hs=$("#header-search");if(hs)hs.addEventListener("keydown",e=>{if(e.key==="Enter"&&hs.value.trim())location.href="browse.html?q="+encodeURIComponent(hs.value.trim())});
 const yr=$("#year");if(yr)yr.textContent=new Date().getFullYear();
}
document.addEventListener("DOMContentLoaded",initChrome);
function signOut(){store.set("session",null);toast("Signed out. See you at the next premiere.");setTimeout(()=>location.href="index.html",700)}
function ensureProfiles(user){let ps=profiles();if(!ps.length){ps=[{id:"p1",name:user.name.split(" ")[0],kids:false,color:"#0ea5c6"},{id:"p2",name:"Kids",kids:true,color:"#ec4899"}];store.set("profiles",ps);store.set("activeProfile","p1")}}
