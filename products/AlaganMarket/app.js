(()=>{const $=id=>document.getElementById(id),tg=window.Telegram?.WebApp;try{tg?.ready();tg?.expand();tg?.setHeaderColor?.("#6f91d7")}catch(e){}let apps=[],categoryData=[],supplierIds=[],activeCategory=null,current=null,chosen=null;const fallback={apps:[{id:"multi",category:"Инструменты",name:"Multilingo2",short:"Инструмент для работы с локализацией",description:"Демо-описание. Добавьте своё содержимое desc.txt.",version:"1.0",vendors:[{name:"John Doe",version:"1.0",file:"catalog/Инструменты/Multilingo2/John Doe/Multilingo2.apk"}]},{id:"dmsg",category:"Разработка",name:"DMSG",short:"Локальный мессенджер для небольших команд",description:"Демо-описание DMSG.",version:"Preview",vendors:[{name:"Copper Technologies",version:"Preview",file:"catalog/Разработка/DMSG/Copper Technologies/DMSG.apk"}]},{id:"coptech",category:"Игры и моды",name:"CopTech Tools",short:"Инструменты и дополнения для Minecraft",description:"Демо-описание CopTech Tools.",version:"0.1",vendors:[{name:"John Doe",version:"0.1",file:"catalog/Игры и моды/CopTech Tools/John Doe/CopTech-Tools.apk"}]}]};const url=p=>new URL(p,document.baseURI).href,esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>$("toast").classList.remove("show"),2400)}function placeholder(n){return "data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#ffffff"/><text x="50%" y="60%" text-anchor="middle" font-size="48">${esc(n[0]||"A")}</text></svg>`)}function page(id){["catalog","detail","profile","supportpage"].forEach(x=>$(x).classList.toggle("hidden",x!==id));$("tabcat").classList.toggle("active",id==="catalog"||id==="detail");$("tabprofile").classList.toggle("active",id==="profile"||id==="supportpage");$("q").parentElement.style.visibility=(id==="profile"||id==="supportpage")?"hidden":"visible";window.scrollTo(0,0)}function render(){
 let q=$("q").value.trim().toLowerCase();
 let found=apps.filter(a=>[a.name,a.category,a.short,a.description,...(a.vendors||[]).map(v=>v.name)].join(" ").toLowerCase().includes(q));
 if(activeCategory && !q) found=found.filter(a=>a.category===activeCategory);
 let root=$("list");root.innerHTML="";
 $("empty").classList.toggle("hidden",found.length>0);
 found.forEach(a=>{
  let row=document.createElement("article");row.className="app";
  let im=document.createElement("img");im.src=a.icon?url(a.icon):placeholder(a.name);im.alt=a.name+" — иконка";im.onerror=()=>im.src=placeholder(a.name);
  let info=document.createElement("div");info.className="appinfo";
  info.innerHTML=`<h3>${esc(a.name)}</h3><p>${esc(a.short||"Описание не добавлено")}</p><button class="installbtn">Установить</button>`;
  row.append(im,info);row.onclick=e=>{if(!e.target.closest("button"))openApp(a)};
  info.querySelector("button").onclick=e=>{e.stopPropagation();install(a)};
  root.append(row);
 });
 renderCategoryNav();
}
function renderCategoryNav(){
 const nav=$("categoryNav");if(!nav)return;nav.innerHTML="";
 const categories=categoryData.length?categoryData:[...new Set(apps.map(a=>a.category))].map(name=>({name,icon:""}));
 categories.forEach(c=>{
  const b=document.createElement("button");b.className="category-chip"+(activeCategory===c.name?" selected":"");b.title=c.name;b.setAttribute("aria-label",c.name);
  if(c.icon){const im=document.createElement("img");im.src=url(c.icon);im.alt="";im.onerror=()=>{im.remove();b.textContent=c.name.slice(0,1)};b.append(im)}
  else b.textContent=c.name.slice(0,1);
  b.onclick=()=>{activeCategory=activeCategory===c.name?null:c.name;$("q").value="";page("catalog");render()};
  nav.append(b);
 });
}
function openApp(a){current=a;$("name").textContent=a.name;$("short").textContent=a.short||"";$("icon").src=a.icon?url(a.icon):placeholder(a.name);$("cover").style.backgroundImage=a.header?`url("${url(a.header)}")`:"linear-gradient(120deg,#050505,#242424)";$("meta").textContent=`${a.category} · Версия ${a.version||"—"} · ${(a.vendors||[]).length} поставщик(ов)`;$("desc").textContent=a.description||"Описание не добавлено";$("shots").innerHTML=(a.screenshots||[]).map((s,i)=>`<div class="shot-frame"><img src="${url(s)}" alt="Скриншот ${i+1}" loading="lazy"></div>`).join("")||'<span class="muted">Скриншоты пока не добавлены.</span>';$("vendors").innerHTML=(a.vendors||[]).map(v=>`<div class="vendorrow">${v.avatar?`<img class="avatar" src="${url(v.avatar)}" onerror="this.style.display='none'">`:'<span class="avatar"></span>'}${esc(v.name)}</div>`).join("");$("install").innerHTML='<button class="installbtn" id="detailInstall">Скачать APK</button>';$("detailInstall").onclick=()=>install(a);page("detail")}function install(a){current=a;let vs=a.vendors||[];if(!vs.length){toast("APK пока не опубликован");return}if(vs.length===1){download(a,vs[0]);return}chosen=null;$("choices").innerHTML="";vs.forEach(v=>{let b=document.createElement("button");b.className="vendoroption";b.innerHTML=`${v.avatar?`<img class="avatar" src="${url(v.avatar)}" onerror="this.style.display='none'">`:'<span class="avatar"></span>'}<b>${esc(v.name)}</b><small>${esc(v.version||"")}</small>`;b.onclick=()=>{chosen=v;document.querySelectorAll(".vendoroption").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");$("continue").disabled=false};$("choices").append(b)});$("continue").disabled=true;$("vendorModal").classList.remove("hidden")}$("continue").onclick=()=>{if(chosen)download(current,chosen);$("vendorModal").classList.add("hidden")};function download(a,v){
 const fileUrl=url(v.file);
 const fileName=String(v.file||"").split("/").pop()||(String(a.name||"app").replace(/[^\w.-]+/g,"_")+".apk");
 if(tg?.downloadFile&&(!tg.isVersionAtLeast||tg.isVersionAtLeast("8.0"))){
  try{
   tg.downloadFile({url:fileUrl,file_name:fileName},accepted=>{
    toast(accepted?"Запрос на скачивание принят Telegram":"Скачивание отменено");
   });
   return;
  }catch(error){console.warn("Telegram downloadFile failed; using browser fallback.",error)}
 }
 const link=document.createElement("a");link.href=fileUrl;link.download=fileName;link.rel="noopener";
 document.body.append(link);link.click();link.remove();toast("Открыта загрузка APK");
}
$("cancel").onclick=()=>$("downloadModal").classList.add("hidden");document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest(".overlay").classList.add("hidden"));document.querySelectorAll("[data-back]").forEach(b=>b.onclick=()=>page(b.closest("#supportpage")?"profile":"catalog"));$("q").oninput=()=>{if($("q").value.trim())activeCategory=null;render()};$("clear").onclick=()=>{$("q").value="";render()};$("focus").onclick=()=>$("q").focus();$("home").onclick=()=>{activeCategory=null;page("catalog");$("q").value="";render()};$("tabcat").onclick=()=>{activeCategory=null;$("q").value="";page("catalog");render()};$("tabprofile").onclick=()=>page("profile");$("support").onclick=()=>page("supportpage");$("publish").onclick=()=>window.open("https://t.me/AlaganMarket_Bot","_blank");$("supplier").onclick=()=>$("supplierModal").classList.remove("hidden");const cryptoAddress="bc1ql2mhhz9stsq24srequ2ls5erd23m6wudgff20e";
async function copyCryptoAddress(){
 try{
  if(navigator.clipboard?.writeText){
   await navigator.clipboard.writeText(cryptoAddress);
  }else{
   const field=document.createElement("textarea");field.value=cryptoAddress;field.setAttribute("readonly","");field.style.position="fixed";field.style.opacity="0";document.body.append(field);field.select();
   const copied=document.execCommand("copy");field.remove();if(!copied)throw Error("Clipboard unavailable");
  }
  toast("Адрес кошелька скопирован");
 }catch(error){console.warn("Clipboard copy failed",error);toast("Не удалось скопировать адрес")}
}
$("copy").onclick=copyCryptoAddress;function renderProfile(){
 const u=tg?.initDataUnsafe?.user;
 const id=u?.id==null?"":String(u.id);
 const isSupplier=Boolean(id&&supplierIds.includes(id));
 if(u){
  $("user").textContent=[u.first_name,u.last_name].filter(Boolean).join(" ")||"Пользователь";
  $("username").textContent=u.username?"@"+u.username:"Telegram";
 }
 // Аватар Telegram показываем независимо от наличия записи пользователя в accounts.
 const userPhoto=u?.photo_url||"assets/branding/default-avatar.png";
 $("avatar").src=userPhoto;
 $("navavatar").src=userPhoto;
 $("avatar").onerror=()=>{$("avatar").src="assets/branding/default-avatar.png"};
 $("navavatar").onerror=()=>{$("navavatar").src="assets/branding/default-avatar.png"};
 $("profileRole").textContent=isSupplier?"ПОСТАВЩИК":"ПОЛЬЗОВАТЕЛЬ";
 $("profileStatus").textContent=isSupplier?"Поставщик":"Пользователь";
 $("publish").classList.toggle("hidden",!isSupplier);
 $("supplier").classList.toggle("hidden",isSupplier);
 $("publish").textContent="Опубликовать новое";
}
fetch("data/catalog.json").then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{
 apps=d.apps||fallback.apps;
 categoryData=d.categories||[...new Set(apps.map(a=>a.category))].map(name=>({name,icon:""}));
 supplierIds=(d.suppliers||[]).map(item=>String(typeof item==="object"?(item.telegram_id||item.telegram_user_id||""):item)).filter(Boolean);
 render();renderProfile();
}).catch(()=>{apps=fallback.apps;supplierIds=[];render();renderProfile()})})();